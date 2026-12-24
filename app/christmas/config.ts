export const season = {
  mode: "automatic" as "automatic" | "always" | "disabled",
  timezone: "Australia/Adelaide",
  start: [11, 25],
  end: [1, 5],
  reducedMotion: false,
  snow: true,
  flight: true,
  truck: true,
  animals: true,
  lights: true,
  gift: true,
  surprises: true,
};

// Self-contained so the exact same check can run before first paint and on client navigation.
export function active(
  config: typeof season,
  search: string,
  now = new Date(),
) {
  if (config.mode === "disabled") return false;
  if (
    config.mode === "always" ||
    new URLSearchParams(search).get("christmas") === "preview"
  )
    return true;
  const parts = new Intl.DateTimeFormat("en-AU", {
    timeZone: config.timezone,
    month: "numeric",
    day: "numeric",
  }).formatToParts(now);
  const today =
    Number(parts.find((p) => p.type === "month")?.value) * 100 +
    Number(parts.find((p) => p.type === "day")?.value);
  const from = config.start[0] * 100 + config.start[1];
  const to = config.end[0] * 100 + config.end[1];
  return from <= to
    ? today >= from && today <= to
    : today >= from || today <= to;
}
