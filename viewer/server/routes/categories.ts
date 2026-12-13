import type { CategoriesAPI } from "shared/api.ts";
import logger from "shared/logger.ts";
import config from "shared/backend/config.ts";
import { z } from "zod";
import { now } from "shared/index.ts";
import { defineHandler, getValidatedQuery } from "nuxt/server";
import { Datetime } from "shared/zod.ts";

const schema = z.object({
  asOf: Datetime.default(now()),
});

export default defineHandler(async (event): Promise<CategoriesAPI> => {
  logger.verbose(`Processing ${event.url.pathname}`);

  const { asOf } = await getValidatedQuery(event, (body) => schema.parse(body));

  return config.categoriesAsOf(asOf);
});
