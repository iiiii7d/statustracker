import { z } from "zod";
import { getPercentOnlineChart } from "shared/backend/db/percentOnline.ts";
import logger from "shared/logger.ts";
import { now } from "shared/index.ts";
import { defineHandler, getValidatedQuery } from "nuxt/server";
import { ChartDimensions, Datetime, refineFromTo } from "shared/zod.ts";

export const schema = z
  .object({
    from: Datetime,
    to: Datetime.default(now().add({ minutes: 1 })),
    chartDimensions: ChartDimensions,
  })
  .check(refineFromTo);

export default defineHandler(async (event) => {
  logger.verbose(`Processing ${event.url.pathname}`);

  const { from, to, chartDimensions } = await getValidatedQuery(event, (body) =>
    schema.parse(body),
  );

  return getPercentOnlineChart(from, to, chartDimensions);
});
