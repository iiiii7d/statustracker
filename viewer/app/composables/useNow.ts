import { now } from "shared/index.ts";
export default () => {
  const timeZone = useTimeZone();
  return now(timeZone.value);
};
