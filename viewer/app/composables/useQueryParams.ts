import { now } from "shared/index.ts";
import { Datetime, refineFromTo, MovingAverages } from "shared/zod.ts";
import { z } from "zod";

export default () => {
  const { query: routeQuery } = useRoute();

  const result = z
    .object({
      from: Datetime.default(now().subtract({ days: 1 })),
      to: Datetime.default(now().add({ minutes: 1 })),
      movingAverages: MovingAverages,
      player: z.string().nonempty().optional(),
    })
    .check(refineFromTo)
    .safeParse(routeQuery);

  if (!result.success)
    throw createError({
      statusCode: 400,
      message: z.prettifyError(result.error),
      data: JSON.parse(result.error.message),
    });

  return result.data;
};
