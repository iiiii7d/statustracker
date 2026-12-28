import type * as dt from "@internationalized/date";
import config from "shared/backend/config.ts";
import db, {
  SQLZonedDateTime,
  type Database,
} from "shared/backend/db/index.ts";
import {
  type InsertResult,
  type SimplifyResult,
  sql,
  type Transaction,
} from "kysely";
import { now } from "shared/index.ts";
import logger from "shared/logger.ts";

function getImportantDates(): dt.ZonedDateTime[] {
  const out = Object.values(config.categories).flatMap((catInfo) =>
    catInfo.players.flatMap((player) =>
      typeof player === "string"
        ? []
        : [
            ...(player.from ? [player.from] : []),
            ...(player.to ? [player.to] : []),
          ],
    ),
  );
  out.sort((a, b) => a.compare(b));
  return out.filter((a, i, arr) => i !== 0 && a.compare(arr[i - 1]!) !== 0);
}

function getBatches(
  dates: dt.ZonedDateTime[],
): [dt.ZonedDateTime | null, dt.ZonedDateTime | null][] {
  if (dates.length === 0) return [[null, null] as const];
  const batches: [dt.ZonedDateTime | null, dt.ZonedDateTime | null][] = [
    [null, dates[0]!] as const,
  ];
  for (let i = 1; i < dates.length; i += 1) {
    batches.push([dates[i - 1]!, dates[i]!] as const);
  }
  batches.push([dates[dates.length - 1]!, null] as const);
  return batches;
}

// eslint-disable-next-line max-params,max-lines-per-function
function getQuery(
  trx: Transaction<Database>,
  from: dt.ZonedDateTime | null,
  to: dt.ZonedDateTime | null,
  category?: { name: string; uuids: string[] },
): Promise<SimplifyResult<InsertResult>[]> {
  const timestampsCte = trx.with("timestamps", (qc) => {
    let cteQuery = qc
      .selectFrom("counts")
      .select("timestamp")
      .where("category", "=", "all");

    if (from !== null && to !== null) {
      cteQuery = cteQuery.where((eb) =>
        eb.and([
          eb("timestamp", ">=", new SQLZonedDateTime(from)),
          eb("timestamp", "<", new SQLZonedDateTime(to)),
        ]),
      );
    } else if (from !== null) {
      cteQuery = cteQuery.where("timestamp", ">=", new SQLZonedDateTime(from));
    } else if (to !== null) {
      cteQuery = cteQuery.where(
        "timestamp",
        "<",
        new SQLZonedDateTime(to!.subtract({ minutes: 1 })),
      );
    }

    return cteQuery;
  });
  const newCountsCte = timestampsCte.with("newCounts", (qc) =>
    qc
      .selectFrom("timestamps")
      .select((eb) => eb.ref("timestamps.timestamp").as("timestamp"))
      .select(sql.lit(category?.name ?? "all").as("category"))
      .select((eb) => {
        let subQuery = eb
          .selectFrom("players")
          .select((eb2) => eb2.fn.count<number>("uuid").distinct().as("value"))
          .where((eb2) =>
            eb2.and([
              eb2("timestamps.timestamp", ">=", eb2.ref("players.join")),
              eb2.or([
                eb2("players.leave", "is", null),
                eb2("timestamps.timestamp", "<", eb2.ref("players.leave")),
              ]),
            ]),
          );
        if (category !== undefined) {
          subQuery = subQuery.where("uuid", "in", category.uuids);
        }
        return subQuery.as("value");
      }),
  );
  const query = newCountsCte
    .insertInto("counts")
    .expression((eb) => eb.selectFrom("newCounts").selectAll())
    .onConflict((oc) =>
      oc
        .columns(["timestamp", "category"])
        .doUpdateSet((eb) => ({ value: eb.ref("excluded.value") })),
    );
  return query.execute();
}

export async function recalculateCounts() {
  const importantDates = getImportantDates();
  logger.success("Retrieved important dates");
  logger.debug(importantDates.map((d) => d.toAbsoluteString()));

  const batches = getBatches(importantDates);
  logger.success("Calculated batches");
  logger.debug(
    batches.map(([d1, d2]) => [d1?.toAbsoluteString(), d2?.toAbsoluteString()]),
  );

  await Promise.all(
    batches.map(async ([from, to]) => {
      // eslint-disable-next-line init-declarations
      let categories;
      if (from === null) {
        if (to === null) {
          categories = config.categoriesAsOf(now());
        } else {
          categories = config.categoriesAsOf(to.subtract({ minutes: 1 }));
        }
      } else {
        categories = config.categoriesAsOf(from);
      }

      await db.transaction().execute((trx) => {
        const out = [getQuery(trx, from, to)];
        out.push(
          ...Object.entries(categories).map(([name, { uuids }]) =>
            getQuery(trx, from, to, { name, uuids }),
          ),
        );

        logger.success(`Constructed queries for batch: ${from} -> ${to}`);
        return Promise.all(out);
      });
      logger.success(`Executed queries for batch: ${from} -> ${to}`);
    }),
  );
  logger.success("Done");
}

if (import.meta.main) {
  // logger.warn("NOT TESTED! RUN AT YOUR OWN RISK");
  // logger.warn("This script will start in 10 seconds...");
  // await new Promise((res) => {
  //   setTimeout(res, 10000);
  // });

  await recalculateCounts();
}
