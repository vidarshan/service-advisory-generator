import { describe, expect, it } from "vitest";
import { generateFileName } from "./generateFileName";
import { formatDate } from "./formatDate";
import { formatTime } from "./formatTime";
import isRichTextEmpty from "./isRichTextEmpty";

const base = {
  serviceType: "Alert",
  external: false,
  internal: true,
  skipApproval: false,
  reviewPeriod: "next day",
  internalTitle: "Service Alert - Power Outage",
  externalTitle: "",
};

describe("generateFileName", () => {
  it("encodes type, audience, approval path and review period", () => {
    expect(generateFileName(base)).toBe("SAlert_000_PowerOutage");
    expect(generateFileName({ ...base, external: true, skipApproval: true, reviewPeriod: "same day" })).toBe(
      "SAlert_111_PowerOutage"
    );
    expect(generateFileName({ ...base, serviceType: "Advisory", internalTitle: "Service Advisory - VPN work" })).toBe(
      "SAdvisory_000_VpnWork"
    );
  });

  it("uses the student title for student-only advisories", () => {
    expect(generateFileName({ ...base, internal: false, external: true, externalTitle: "Portal down" })).toBe(
      "SAlert_100_portalDown"
    );
  });

  it("truncates to 60 characters", () => {
    expect(generateFileName({ ...base, internalTitle: "x ".repeat(80) }).length).toBe(60);
  });
});

describe("date and time formatting", () => {
  it("formats single days and ranges", () => {
    expect(formatDate(["2026-12-18", "2026-12-18"])).toBe("Friday, December 18");
    expect(formatDate(["2026-12-18", "2026-12-20"])).toBe("Friday, December 18 to Sunday, December 20");
    expect(formatDate([null, null])).toBe("");
  });
  it("formats time ranges", () => {
    expect(formatTime("20:00", "23:30")).toBe(", from 8:00 PM to 11:30 PM");
    expect(formatTime(null, "09:00")).toBe(", from 9:00 AM");
    expect(formatTime(null, null)).toBe("");
  });
});

describe("isRichTextEmpty", () => {
  it("ignores markup and whitespace", () => {
    expect(isRichTextEmpty("<p> </p>")).toBe(true);
    expect(isRichTextEmpty("<p>hi</p>")).toBe(false);
  });
});
