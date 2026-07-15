export function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

const SHORT_DATE_FORMATTER = new Intl.DateTimeFormat("en-US", { day: "numeric", month: "short" });

export function formatShortDate(value: string | null): string {
  if (!value) return "Never";
  return SHORT_DATE_FORMATTER.format(new Date(value));
}
