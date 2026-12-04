/**
 * Fixes an Apple Hermes (`PlatformIntlApple`) bug in `Intl.DateTimeFormat.prototype.formatToParts`
 * that breaks `dayjs/plugin/timezone` (>= 1.11.22) on iOS.
 *
 * When `timeZoneName` is present alongside `minute` (e.g. `GMT+5:30` for Asia/Kolkata or `GMT+1`
 * for Europe/Paris), Apple Hermes tags the timezone offset's hour digit (`"5"`, `"1"`, etc.) as
 * `{ type: "minute" }` after the real `minute` part. `dayjs` loops over all parts and overwrites
 * its parsed minute with that offset digit, shifting midnight `startDate` backward into the
 * previous day and `23:59` `endDate` forward into the next day.
 *
 * We probe `formatToParts` once at startup; on engines without the bug (Android, Web, Node/Jest),
 * nothing is patched.
 */

const DATE_PART_TYPES: Record<string, boolean> = {
  year: true,
  month: true,
  day: true,
  hour: true,
  minute: true,
  second: true,
  dayPeriod: true,
};

const OFFSET_SIGN_CHARS: Record<string, boolean> = {
  "+": true,
  "-": true,
  "\u2212": true, // Unicode minus sign used in some locales (e.g. fr "UTC−5")
};

type PatchedFormatToParts = Intl.DateTimeFormat["formatToParts"] & {
  __rnDateRangeInputPatched?: boolean;
};

function hasDuplicateMinuteInTimeZoneBug(): boolean {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      hour12: false,
      timeZone: "Asia/Kolkata",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      timeZoneName: "short",
    }).formatToParts(new Date(0));

    let minuteCount = 0;
    for (let i = 0; i < parts.length; i += 1) {
      if (parts[i].type === "minute") {
        minuteCount += 1;
      }
    }
    return minuteCount > 1;
  } catch {
    return false;
  }
}

export function applyAppleHermesIntlFix(): void {
  if (typeof Intl === "undefined" || typeof Intl.DateTimeFormat !== "function") {
    return;
  }

  const proto = Intl.DateTimeFormat.prototype as {
    formatToParts?: PatchedFormatToParts;
  };
  if (!proto || typeof proto.formatToParts !== "function") {
    return;
  }
  if (proto.formatToParts.__rnDateRangeInputPatched) {
    return;
  }
  if (!hasDuplicateMinuteInTimeZoneBug()) {
    return;
  }

  const origFormatToParts = proto.formatToParts;

  const patchedFormatToParts: PatchedFormatToParts = function (
    this: Intl.DateTimeFormat,
    date?: Date | number,
  ): Intl.DateTimeFormatPart[] {
    const parts = origFormatToParts.call(this, date);
    let seenTimeZone = false;
    let inOffsetSuffix = false;
    const seenDateParts: Record<string, boolean> = {};
    let changed = false;
    const result: Intl.DateTimeFormatPart[] = [];

    for (let i = 0; i < parts.length; i += 1) {
      const part = parts[i];

      if (part.type === "timeZoneName") {
        seenTimeZone = true;
        inOffsetSuffix = true;
        result.push(part);
        continue;
      }

      if (inOffsetSuffix) {
        if (
          part.type === "literal" &&
          (OFFSET_SIGN_CHARS[part.value] || part.value === ":")
        ) {
          result.push(part);
          continue;
        }
        if (
          DATE_PART_TYPES[part.type] &&
          i > 0 &&
          parts[i - 1].type === "literal" &&
          OFFSET_SIGN_CHARS[parts[i - 1].value]
        ) {
          changed = true;
          result.push({ type: "literal", value: part.value });
          continue;
        }
        inOffsetSuffix = false;
      }

      if (seenTimeZone && DATE_PART_TYPES[part.type] && seenDateParts[part.type]) {
        changed = true;
        result.push({ type: "literal", value: part.value });
        continue;
      }

      if (DATE_PART_TYPES[part.type]) {
        seenDateParts[part.type] = true;
      }
      result.push(part);
    }

    return changed ? result : parts;
  };

  patchedFormatToParts.__rnDateRangeInputPatched = true;
  proto.formatToParts = patchedFormatToParts;
}

applyAppleHermesIntlFix();
