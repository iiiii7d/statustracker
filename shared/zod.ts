import { z } from "zod";
import * as dt from "@internationalized/date";

export const Datetime = z.iso
  .datetime({ local: false, offset: true })
  .transform((s) => dt.parseAbsoluteToLocal(s));

export const refineFromTo = z.refine<{
  from: dt.ZonedDateTime;
  to: dt.ZonedDateTime;
}>(
  ({ from: f, to: t }) =>
    !(f instanceof dt.ZonedDateTime) ||
    !(t instanceof dt.ZonedDateTime) ||
    f.compare(t) < 0,
  { error: "`to` is earlier than `from`" },
);

export const MovingAverage = z.preprocess(
  (a) => (typeof a === "string" ? parseInt(a) : a),
  z.int().gte(0).default(0),
);

export const MovingAverages = z
  .preprocess(
    (a) => (typeof a === "string" ? a.split(",").map((b) => parseInt(b)) : a),
    z
      .int()
      .gte(0)
      .array()
      .max(5)
      .refine((arr) => arr.length === new Set(arr).size),
  )
  .default([0, 1]);

export const ChartDimensions = z
  .preprocess(
    (a) => (typeof a === "string" ? a.split(",").map((b) => parseInt(b)) : a),
    z.tuple([z.number().gt(0).lte(4096), z.number().gt(0).lte(4096)]),
  )
  .default([1920, 1080]);

export const UUID = z
  .union([z.uuid(), z.string().regex(/^[0-9a-f]{32}$/u)])
  .transform((u) => u.replaceAll("-", ""));

export const PlayerUsername = z.string().regex(/^[A-Za-z0-9_]{3,16}$/u);
