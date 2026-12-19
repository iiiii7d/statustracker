import { z } from "zod";
import type { PercentOnlineAPI } from "shared/api.ts";
import { getPercentOnline } from "shared/backend/db/percentOnline.ts";
import logger from "shared/logger.ts";
import { now } from "shared/index.ts";
import { defineHandler, getValidatedQuery } from "nuxt/server";
import { Datetime, refineFromTo } from "shared/zod.ts";

const schema = z
  .object({
    from: Datetime,
    to: Datetime.default(now().add({ minutes: 1 })),
  })
  .check(refineFromTo);

export default defineHandler(async (event): Promise<PercentOnlineAPI> => {
  logger.verbose(`Processing ${event.url.pathname}`);

  const { from, to } = await getValidatedQuery(event, (body) =>
    schema.parse(body),
  );

  return getPercentOnline(from, to);
});
