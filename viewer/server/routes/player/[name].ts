import { z } from "zod";
import { sql } from "kysely";
import db, { SQLZonedDateTime } from "shared/backend/db/index.ts";
import { currentTimestamp, nameToUUID } from "shared/backend/index.ts";
import { playerAPI, type PlayerAPIJson } from "shared/api.ts";
import logger from "shared/logger.ts";
import { now } from "shared/index.ts";
import {
  defineHandler,
  getValidatedQuery,
  getRouterParam,
  createError,
} from "nuxt/server";
import { Datetime, PlayerUsername, refineFromTo } from "shared/zod.ts";

const schema = z
  .object({
    from: Datetime,
    to: Datetime.default(now()),
  })
  .check(refineFromTo);

// eslint-disable-next-line max-lines-per-function
export default defineHandler(async (event): Promise<PlayerAPIJson> => {
  logger.verbose(`Processing ${event.url.pathname}`);
  const player = PlayerUsername.parse(getRouterParam(event, "name")!);

  const { from, to } = await getValidatedQuery(event, (body) =>
    schema.parse(body),
  );

  const uuid = await nameToUUID(player);
  if (uuid === null) {
    throw createError({
      statusCode: 404,
      message: `no UUID for ${player}`,
    });
  }

  const playTimesP = db
    .selectFrom("players")
    .select(["join", "leave"])
    .where((eb) =>
      eb.or([
        eb.between(
          "join",
          new SQLZonedDateTime(from),
          new SQLZonedDateTime(to),
        ),
        eb.between(
          "leave",
          new SQLZonedDateTime(from),
          new SQLZonedDateTime(to),
        ),
      ]),
    )
    .where("uuid", "=", uuid)
    .orderBy("join", "asc")
    .execute();

  const playDurationP = db
    .with("ft", (qc) =>
      qc
        .selectFrom("players")
        .select((eb) =>
          eb
            .case()
            .when("leave", "is", null)
            .then(currentTimestamp)
            .when("leave", ">", currentTimestamp)
            .then(currentTimestamp)
            .when("leave", ">", new SQLZonedDateTime(to))
            .then(new SQLZonedDateTime(to))
            .else(eb.ref("leave"))
            .end()
            .as("leave"),
        )
        .select((eb) =>
          eb
            .case()
            .when("join", "<", new SQLZonedDateTime(from))
            .then(new SQLZonedDateTime(from))
            .else(eb.ref("join"))
            .end()
            .as("join"),
        )
        .where("uuid", "=", uuid)
        .where((eb) =>
          eb.or([
            eb.between(
              "join",
              new SQLZonedDateTime(from),
              new SQLZonedDateTime(to),
            ),
            eb.between(
              "leave",
              new SQLZonedDateTime(from),
              new SQLZonedDateTime(to),
            ),
          ]),
        ),
    )
    .selectFrom("ft")
    .select(
      sql<number>`(EXTRACT(EPOCH FROM SUM(ft.leave - ft."join"))/60)::int`.as(
        "playDuration",
      ),
    )
    .executeTakeFirstOrThrow();
  const [playTimes, { playDuration }] = await Promise.all([
    playTimesP,
    playDurationP,
  ]);

  return playerAPI.ser({
    playTimes,
    playDuration,
  });
});
