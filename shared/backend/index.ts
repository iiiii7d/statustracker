import { sql } from "kysely";
import type * as dt from "@internationalized/date";
import logger from "../logger.ts";
import config from "./config.ts";
import { PlayerUsername } from "../zod.ts";
import { LRUCache } from "lru-cache";

export const currentTimestamp = sql<dt.ZonedDateTime>`date_trunc('minute', now())`;
export const previousTimestamp = sql<dt.ZonedDateTime>`date_trunc('minute', now() - INTERVAL '1 minute')`;

const cache = new LRUCache<string, string>({ max: 100 });

// eslint-disable-next-line max-statements
export async function nameToUUID(
  nameUnchecked: string,
): Promise<string | null> {
  const name = PlayerUsername.parse(nameUnchecked);
  const c = cache.get(name);
  if (c !== undefined) return c || null;

  const res = await fetch(
    `https://api.minecraftservices.com/minecraft/profile/lookup/name/${name}`,
  );
  if (res.status !== 200 && res.status !== 404)
    throw Error(
      `${config.dynmapLink} returned ${res.status}:\n${await res.text()}`,
    );
  const uuid = res.status === 404 ? null : ((await res.json()).id as string);
  cache.set(name, uuid ?? "");
  if (uuid === null) {
    logger.verbose(`Found that \`${name}\` has unknown UUID`);
  } else {
    logger.verbose(`Found that \`${name}\` has UUID \`${uuid}\``);
  }
  return uuid;
}
