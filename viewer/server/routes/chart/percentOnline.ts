import * as dt from "@internationalized/date";
import { z } from "zod";
import { getPercentOnlineChart } from "shared/backend/db/percentOnline.ts";
import logger from "shared/logger.ts";
import { now } from "shared/index.ts";
import { defineHandler, getValidatedQuery } from "nuxt/server";
import { FONT_DIR } from "#server/routes/chart/index.ts";

export const schema = z
  .object({
    from: z.iso
      .datetime({ local: false, offset: true })
      .transform((s) => dt.parseAbsoluteToLocal(s)),
    to: z.iso
      .datetime({ local: false, offset: true })
      .transform((s) => dt.parseAbsoluteToLocal(s))
      .default(now().add({ minutes: 1 })),
    chartDimensions: z
      .tuple([z.number().gt(0), z.number().gt(0)])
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

  const { from, to, chartDimensions } = await getValidatedQuery(event, (body) =>
    schema.parse(body),
  );

  return getPercentOnlineChart(from, to, chartDimensions, FONT_DIR);
});
