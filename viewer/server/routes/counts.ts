import { z } from "zod";
import { countsAPI, type CountsAPIJson } from "shared/api.ts";
import logger from "shared/logger.ts";
import { getCounts } from "shared/backend/db/counts.ts";
import { defineHandler, getValidatedQuery } from "nuxt/server";

import { now } from "shared/index.ts";
import { Datetime, MovingAverage, refineFromTo } from "shared/zod.ts";

const schema = z
  .object({
    from: Datetime,
    to: Datetime.default(now().add({ minutes: 1 })),
    movingAverage: MovingAverage,
  })
  .check(refineFromTo);

export default defineHandler(async (event): Promise<CountsAPIJson> => {
  logger.verbose(`Processing ${event.url.pathname}`);

  const { from, to, movingAverage } = await getValidatedQuery(event, (body) =>
    schema.parse(body),
  );
  const result = await getCounts(from, to, movingAverage);

  return countsAPI.ser(result);
});
