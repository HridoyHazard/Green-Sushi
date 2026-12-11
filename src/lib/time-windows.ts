function formatWindow(start: Date) {
  const end = new Date(start.getTime() + 30 * 60_000);
  const fmt = (date: Date) =>
    `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
  return `${fmt(start)}–${fmt(end)}`;
}

/**
 * Checkout time choices: ASAP plus the next few 30-minute windows today
 * (from 30 minutes out, rounded to the next :00/:30, until 20:30) and
 * four tomorrow-morning windows from 11:30. Kitchen batches nearby orders
 * into the same window.
 */
export function buildTimeWindows(now: Date = new Date()): string[] {
  const options = ["As soon as possible"];
  const start = new Date(now.getTime() + 30 * 60_000);
  if (start.getMinutes() <= 30) {
    start.setMinutes(30, 0, 0);
  } else {
    start.setMinutes(0, 0, 0);
    start.setHours(start.getHours() + 1);
  }
  const close = new Date(start);
  close.setHours(20, 30, 0, 0);
  let cursor = new Date(start);
  let todayCount = 0;
  while (cursor <= close && todayCount < 4) {
    options.push(`Today ${formatWindow(cursor)}`);
    cursor = new Date(cursor.getTime() + 30 * 60_000);
    todayCount += 1;
  }
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  tomorrow.setHours(11, 30, 0, 0);
  for (let i = 0; i < 4; i += 1) {
    options.push(`Tomorrow ${formatWindow(tomorrow)}`);
    tomorrow.setTime(tomorrow.getTime() + 30 * 60_000);
  }
  return options;
}
