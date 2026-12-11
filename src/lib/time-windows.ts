const LONDON = "Europe/London";

const londonClock = new Intl.DateTimeFormat("en-GB", {
  timeZone: LONDON,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Minutes since midnight in the shop's UK time zone. */
function londonMinutes(date: Date) {
  const [hour, minute] = londonClock.format(date).split(":").map(Number);
  return hour * 60 + minute;
}

function clock(totalMinutes: number) {
  const inDay = ((totalMinutes % 1440) + 1440) % 1440;
  const hour = Math.floor(inDay / 60);
  const minute = inDay % 60;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

/**
 * Checkout time choices: ASAP plus the next few 30-minute windows today
 * (from 30 minutes out, rounded to the next :00/:30, until 20:30) and
 * four tomorrow-morning windows from 11:30. Kitchen batches nearby orders
 * into the same window.
 *
 * Slots are computed in UK local time so they read correctly even when the
 * server runs in UTC (which drifts an hour during British Summer Time).
 */
export function buildTimeWindows(now: Date = new Date()): string[] {
  const options = ["As soon as possible"];

  const candidate = londonMinutes(now) + 30;
  const remainder = candidate % 60;
  let start =
    remainder <= 30 ? candidate - remainder + 30 : candidate - remainder + 60;

  let todayCount = 0;
  while (start <= 20 * 60 + 30 && todayCount < 4) {
    options.push(`Today ${clock(start)}–${clock(start + 30)}`);
    start += 30;
    todayCount += 1;
  }

  let tomorrow = 11 * 60 + 30;
  for (let i = 0; i < 4; i += 1) {
    options.push(`Tomorrow ${clock(tomorrow)}–${clock(tomorrow + 30)}`);
    tomorrow += 30;
  }

  return options;
}
