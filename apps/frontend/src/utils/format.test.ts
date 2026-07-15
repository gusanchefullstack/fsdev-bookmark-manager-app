import { describe, expect, it } from "vitest";
import { formatShortDate, getHostname } from "./format";

describe("getHostname", () => {
  it("strips protocol and path from a URL", () => {
    expect(getHostname("https://react.dev/learn")).toBe("react.dev");
  });

  it("strips a leading www.", () => {
    expect(getHostname("https://www.smashingmagazine.com")).toBe("smashingmagazine.com");
  });

  it("falls back to the raw input for an invalid URL", () => {
    expect(getHostname("not-a-url")).toBe("not-a-url");
  });
});

describe("formatShortDate", () => {
  it("returns 'Never' for null", () => {
    expect(formatShortDate(null)).toBe("Never");
  });

  it("formats an ISO date as day + short month", () => {
    expect(formatShortDate("2024-02-20T12:00:00Z")).toBe("Feb 20");
  });
});
