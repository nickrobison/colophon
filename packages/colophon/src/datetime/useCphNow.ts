import { useEffect, useState } from "react";

import { millisecondsUntilNextClockTick } from "./calendar";
import { nowInZone } from "./construct";
import type { CphDateTime } from "./types";

export interface UseCphNowOptions {
  readonly isLive?: boolean;
  readonly showSeconds?: boolean;
  readonly timeZone?: string;
  readonly value?: CphDateTime;
}

export function useCphNow(options: UseCphNowOptions = {}): CphDateTime {
  const { isLive = true, showSeconds = true, timeZone, value } = options;
  const [now, setNow] = useState<CphDateTime>(() => nowInZone(timeZone));

  useEffect(() => {
    if (value !== undefined || !isLive) {
      return;
    }
    let active = true;
    let timer: number | undefined;

    const tick = (): void => {
      if (!active) {
        return;
      }
      const current = nowInZone(timeZone);
      setNow(current);
      const delay = millisecondsUntilNextClockTick(current.toMillis(), showSeconds);
      timer = window.setTimeout(tick, delay);
    };

    tick();
    return () => {
      active = false;
      if (timer !== undefined) {
        window.clearTimeout(timer);
      }
    };
  }, [isLive, showSeconds, timeZone, value]);

  if (value !== undefined) {
    return value;
  }
  return now;
}
