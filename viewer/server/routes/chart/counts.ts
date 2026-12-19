import { z } from "zod";
import { getCountsChart } from "shared/backend/db/counts.ts";
import logger from "shared/logger.ts";
import { now } from "shared/index.ts";
import { defineHandler, getValidatedQuery } from "nuxt/server";
import {
  ChartDimensions,
  Datetime,
  MovingAverages,
  refineFromTo,
} from "shared/zod.ts";

const schema = z
  .object({
    from: Datetime,
    to: Datetime.default(now().add({ minutes: 1 })),
    movingAverages: MovingAverages,
    chartDimensions: ChartDimensions,
  })
  .check(refineFromTo);

export default defineHandler(async (event) => {
  logger.verbose(`Processing ${event.url.pathname}`);

  const { from, to, movingAverages, chartDimensions } = await getValidatedQuery(
    event,
    (body) => schema.parse(body),
  );

  return getCountsChart(from, to, movingAverages, chartDimensions);
});
