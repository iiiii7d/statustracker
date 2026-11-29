import * as dt from "@internationalized/date";
import { z } from "zod";
import { getCountsChart } from "shared/backend/db/counts.ts";
import logger from "shared/logger.ts";
import { now } from "shared/index.ts";
import { defineHandler, getValidatedQuery } from "nuxt/server";
import { FONT_DIR } from "#server/routes/chart/index.ts";

const schema = z
  .object({
    from: z.iso
      .datetime({ local: false, offset: true })
      .transform((s) => dt.parseAbsoluteToLocal(s)),
    to: z.iso
      .datetime({ local: false, offset: true })
      .transform((s) => dt.parseAbsoluteToLocal(s))
      .default(now().add({ minutes: 1 })),
    movingAverages: z
      .preprocess(
        (a) =>
          typeof a === "string" ? a.split(",").map((b) => parseInt(b)) : a,
        z
          .int()
          .gte(0)
          .array()
          .refine((arr) => arr.length === new Set(arr).size),
      )
      .default([0, 1]),
    chartDimensions: z
      .preprocess(
        (a) =>
          typeof a === "string" ? a.split(",").map((b) => parseInt(b)) : a,
        z.tuple([z.number().gt(0), z.number().gt(0)]),
      )
      .default([1920, 1080]),
  })
  .refine(
    ({ from: f, to: t }) =>
      !(f instanceof dt.ZonedDateTime) ||
      !(t instanceof dt.ZonedDateTime) ||
      f.compare(t) < 0,
    { error: "`to` is earlier than `from`" },
  );

export default defineHandler(async (event) => {
  logger.verbose(`Processing ${event.url.pathname}`);

  const { from, to, movingAverages, chartDimensions } = await getValidatedQuery(
    event,
    (body) => schema.parse(body),
  );

  return getCountsChart(from, to, movingAverages, chartDimensions, FONT_DIR);
});
