import { Datetime, refineFromTo, MovingAverages } from "shared/zod.ts";
import { z } from "zod";
import useNow from "~/composables/useNow.ts";

export default () => {
  const { query: routeQuery } = useRoute();
  const now = useNow();

  const result = z
    .object({
      from: Datetime.default(now.subtract({ days: 1 })),
      to: Datetime.default(now.add({ minutes: 1 })),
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
