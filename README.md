# react-native-date-range-input

[![npm version](https://img.shields.io/npm/v/react-native-date-range-input.svg)](https://www.npmjs.com/package/react-native-date-range-input)
[![npm downloads](https://img.shields.io/npm/dm/react-native-date-range-input.svg)](https://www.npmjs.com/package/react-native-date-range-input)
[![license](https://img.shields.io/npm/l/react-native-date-range-input.svg)](#license)

A themeable React Native date input available on [npm](https://www.npmjs.com/package/react-native-date-range-input). Renders a closed, single-line input that, on press, opens an
animated modal calendar (powered by
[`react-native-ui-datepicker`](https://github.com/farhoudshapouran/react-native-ui-datepicker)) for
picking either a single date or a start/end range, with explicit **Clear** / **Apply** actions.

Changes are staged locally inside the modal and only committed to your state via `onChange` when the
user presses **Apply** (or **Clear**) — dismissing the modal via the backdrop or back button discards
any un-applied selection, so your parent component never receives a half-picked range.

- **Single-date and range picking** from the same component (`mode="single"` / `mode="range"`).
- **Zero forced icon-font or i18n dependencies** — default labels are plain English strings and
  default icons are plain Unicode glyphs rendered in `<Text>`, both overridable via props.
- **Fully themeable** — colors and font families are deep-merged per top-level key via `theme`, with
  `defaultTheme` and `mergeTheme` exported for custom wrappers.
- **Built on `dayjs`** — `value`, `minDate`, and `maxDate` accept anything `dayjs()` accepts (ISO
  strings, `Date`, `dayjs` instances, epoch numbers, `null`/`undefined`).
- **iOS Hermes timezone safe** — includes an automatic runtime guard for the Apple Hermes
  `Intl.DateTimeFormat.prototype.formatToParts` bug affecting `dayjs/plugin/timezone` (`>=1.11.22`).
- **TypeScript ready** — ships compiled CommonJS + `.d.ts` declarations, no `@types/*` package
  needed.

## Table of contents

- [Installation](#installation)
  - [Option 1: From npm (recommended)](#option-1-from-npm-recommended)
  - [Option 2: From GitHub](#option-2-from-github)
  - [Peer dependencies](#peer-dependencies)
- [Quick start](#quick-start)
  - [Date range (default)](#date-range-default)
  - [Single date](#single-date)
- [How it works](#how-it-works)
- [Props](#props)
- [Types](#types)
  - [`DatePickerMode`](#datepickermode)
  - [`DatePickerValue`](#datepickervalue)
  - [`DatePickerInputLabels`](#datepickerinputlabels)
  - [`DatePickerInputIcons`](#datepickerinputicons)
- [Theming](#theming)
  - [`DateRangeInputTheme` reference](#daterangeinputtheme-reference)
  - [Per-call-site overrides](#per-call-site-overrides)
  - [App-wide default theme](#app-wide-default-theme)
- [Labels and i18n](#labels-and-i18n)
- [Locale-aware formatting](#locale-aware-formatting)
- [Custom icons](#custom-icons)
- [Min/max date constraints](#minmax-date-constraints)
- [Disabled state](#disabled-state)
- [Styling the container/input row](#styling-the-containerinput-row)
- [Both exported names — which to use](#both-exported-names--which-to-use)
- [Development](#development)
- [Troubleshooting](#troubleshooting)
- [License](#license)

## Installation

You can install `react-native-date-range-input` along with its peer dependencies (`react-native-ui-datepicker` and `dayjs`) either from **npm** or directly from **GitHub**.

### Option 1: From npm (recommended)

Install from the [npm registry](https://www.npmjs.com/package/react-native-date-range-input):

```bash
npm install react-native-date-range-input react-native-ui-datepicker dayjs
```

Using Yarn, pnpm, or Expo:

```bash
yarn add react-native-date-range-input react-native-ui-datepicker dayjs
```

```bash
pnpm add react-native-date-range-input react-native-ui-datepicker dayjs
```

```bash
npx expo install react-native-date-range-input react-native-ui-datepicker dayjs
```

### Option 2: From GitHub

Install directly from the [GitHub repository](https://github.com/raeeznazar/datePickerPacakge) (for example, to use an unreleased branch, tag, or commit):

```bash
npm install github:raeeznazar/datePickerPacakge react-native-ui-datepicker dayjs
```

Using an explicit git URL (you can append `#<branch|tag|commit>` to pin a specific ref), Yarn, or pnpm:

```bash
npm install git+https://github.com/raeeznazar/datePickerPacakge.git react-native-ui-datepicker dayjs
```

```bash
yarn add react-native-date-range-input@github:raeeznazar/datePickerPacakge react-native-ui-datepicker dayjs
```

```bash
pnpm add github:raeeznazar/datePickerPacakge react-native-ui-datepicker dayjs
```

When installing from GitHub, the package builds automatically via its `prepare` script (`tsc -p tsconfig.json` → `dist/`), so no manual build step is required.

No native linking step is required for either method — everything uses pure JS/TS React Native views (`View`,
`Text`, `Modal`, `Pressable`, `TouchableOpacity`, `Animated`), so it works out of the box with Expo Go,
`expo run:ios` / `expo run:android`, and bare React Native.

### Peer dependencies

| Peer dependency              | Version    |
| ---------------------------- | ---------- |
| `react`                      | `>=18.0.0` |
| `react-native`               | `>=0.73.0` |
| `react-native-ui-datepicker` | `>=2.0.0`  |
| `dayjs`                      | `>=1.11.0` |

## Quick start

### Date range (default)

```tsx
import { useState } from "react";
import {
  DateRangeInput,
  type DateRangeValue,
} from "react-native-date-range-input";

function ExpenseFilters() {
  const [range, setRange] = useState<DateRangeValue>({});

  return <DateRangeInput value={range} onChange={setRange} />;
}
```

- Before anything is picked, the closed input shows the placeholder text (`"Select date range"` by
  default).
- Opening the modal seeds the calendar from the current `value`, so reopening it resumes the existing
  selection instead of starting over.
- Once dates are picked and the user presses **Apply**, `onChange` fires with
  `{ startDate, endDate }` and the input displays `"<start>  →  <end>"` formatted with
  `displayFormat`.
- **Clear** resets the selection to `{ startDate: undefined, endDate: undefined }` and calls
  `onChange`, while keeping the modal open so the user can immediately pick a new range.

### Single date

```tsx
import { useState } from "react";
import {
  DatePickerInput,
  type DatePickerValue,
} from "react-native-date-range-input";

function BirthDateField() {
  const [value, setValue] = useState<DatePickerValue>({});

  return <DatePickerInput mode="single" value={value} onChange={setValue} />;
}
```

In `mode="single"`, the component renders a single-date calendar instead of a range calendar,
reads/writes `value.date` instead of `value.startDate`/`value.endDate`, and defaults the placeholder
to `"Select date"`. Everything else (theming, labels, icons, min/max, locale) works identically in
both modes.

## How it works

1. The closed state is a single `TouchableOpacity` row showing a calendar icon, the formatted value (or
   placeholder), and a chevron.
2. Pressing it opens a `Modal` with a fade/spring-animated card containing the calendar
   (`react-native-ui-datepicker`'s `<DateTimePicker mode="single" | "range" />`) plus a **Clear** /
   **Apply** button row.
3. Picking dates in the calendar updates only an internal draft — your `value` and `onChange` stay
   untouched until a button is pressed.
4. **Apply** calls `onChange` with the draft and closes the modal. **Clear** resets the draft, calls
   `onChange` with the empty value, and leaves the modal open for immediate re-selection. Tapping the
   dimmed backdrop (or triggering Android's back button via `onRequestClose`) closes the modal
   **without** calling `onChange`, discarding the draft.

## Props

| Prop             | Type                               | Default                                                                                 | Description                                                                                                |
| ---------------- | ---------------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `mode`           | `'single' \| 'range'`              | `'range'`                                                                               | Whether the modal shows one calendar for a single date or a range calendar for a start/end pair.           |
| `value`          | `DatePickerValue`                  | `undefined`                                                                             | `{ date }` when `mode="single"`, `{ startDate, endDate }` when `mode="range"`. Dayjs-compatible.           |
| `onChange`       | `(value: DatePickerValue) => void` | `undefined`                                                                             | Fired with the new value when **Apply** or **Clear** is pressed. Not fired on backdrop/back-button dismiss. |
| `label`          | `string`                           | —                                                                                       | Shorthand for `labels.placeholder`. If both are set, `label` wins.                                         |
| `labels`         | `DatePickerInputLabels`            | `{ placeholder: 'Select date' \| 'Select date range', clear: 'Clear', apply: 'Apply' }` | English defaults for the placeholder and the two button labels — override for i18n.                        |
| `icons`          | `DatePickerInputIcons`             | plain-glyph defaults (`📅` / `⌄`)                                                       | Replace the built-in leading calendar glyph and trailing chevron with your own `ReactNode`s.               |
| `theme`          | `Partial<DateRangeInputTheme>`     | `defaultTheme`                                                                          | Deep-merged (per top-level key: `colors`, `fonts`) with the package's default theme.                       |
| `displayFormat`  | `string`                           | `'DD MMM YYYY'`                                                                         | A [dayjs format string](https://day.js.org/docs/en/display/format) for the text shown in the closed input. |
| `locale`         | `string`                           | `'en'`                                                                                  | dayjs locale name used both for formatting the display text and passed through to the calendar.            |
| `minDate`        | `DateType`                         | —                                                                                       | Earliest selectable date, passed straight through to `react-native-ui-datepicker`.                         |
| `maxDate`        | `DateType`                         | —                                                                                       | Latest selectable date, passed straight through to `react-native-ui-datepicker`.                           |
| `disabled`       | `boolean`                          | `false`                                                                                 | Prevents the input from opening the modal and applies `disabledBackground` + 60% opacity.                  |
| `containerStyle` | `StyleProp<ViewStyle>`             | —                                                                                       | Style override merged onto the outermost `View` (width `100%` by default).                                 |
| `inputStyle`     | `StyleProp<ViewStyle>`             | —                                                                                       | Style override merged onto the closed input row (the `TouchableOpacity`).                                  |

`DateType` (re-exported by `react-native-ui-datepicker`) is
`string | number | Dayjs | Date | null | undefined` — i.e. anything `dayjs()` can parse.

## Types

All of these are exported from the package root (`react-native-date-range-input`).

### `DatePickerMode`

```ts
type DatePickerMode = "single" | "range";
```

### `DatePickerValue`

```ts
interface DatePickerValue {
  /** Selected date — read/written when mode === 'single' */
  date?: DateType;
  /** Range start — read/written when mode === 'range' */
  startDate?: DateType;
  /** Range end — read/written when mode === 'range' */
  endDate?: DateType;
}
```

The same shape is used for both modes (unused fields are left `undefined`) so you can keep one value
type in your form state even if you switch a field between single and range modes.

`DateRangeValue` is exported as an alias of `DatePickerValue`, kept for call sites that only ever use
`mode="range"` and prefer that name.

### `DatePickerInputLabels`

```ts
interface DatePickerInputLabels {
  placeholder?: string;
  clear?: string;
  apply?: string;
}
```

### `DatePickerInputIcons`

```ts
interface DatePickerInputIcons {
  calendar?: ReactNode;
  chevronDown?: ReactNode;
}
```

`DateRangeInputLabels`, `DateRangeInputIcons`, and `DateRangeInputProps` are exported as aliases of
the `DatePickerInput*` types above, purely for naming preference at the call site — they are the
exact same types.

## Theming

`defaultTheme` and `mergeTheme` are also exported from the package root if you need to inspect
defaults or build custom theme utilities.

### `DateRangeInputTheme` reference

```ts
interface DateRangeInputTheme {
  colors: {
    primary: string; // "Apply" button background
    accent: string; // selected day / range highlight
    surface: string; // modal card background
    inputBackground: string; // closed input row background
    border: string; // hairline borders (input row, "Clear" button)
    primaryText: string;
    secondaryText: string; // "Clear" button label
    mutedText: string; // placeholder text, icons, weekday labels
    disabledText: string; // outside-month / disabled day labels
    disabledBackground: string; // closed input row background when disabled
    scrim: string; // modal backdrop
    white: string; // text on top of `accent`/`primary` (e.g. selected day label)
  };
  fonts: {
    regular?: string;
    medium?: string;
    semibold?: string;
  };
}
```

Default values:

```ts
{
  colors: {
    primary: "#1F2937",
    accent: "#2563EB",
    surface: "#FFFFFF",
    inputBackground: "#FFFFFF",
    border: "#E5E7EB",
    primaryText: "#111827",
    secondaryText: "#4B5563",
    mutedText: "#9CA3AF",
    disabledText: "#D1D5DB",
    disabledBackground: "#F3F4F6",
    scrim: "rgba(0, 0, 0, 0.4)",
    white: "#FFFFFF",
  },
  fonts: {}, // undefined -> system default font
}
```

`fonts` entries left `undefined` fall back to the platform's default font — pass only the ones your
app actually has loaded.

### Per-call-site overrides

The `theme` prop is merged one level deep per top-level key (`colors`, `fonts`), so you only need to
specify the values you want to change:

```tsx
<DateRangeInput
  value={range}
  onChange={setRange}
  theme={{
    colors: { primary: "#0F1B2D", accent: "#1F5FD1" },
    fonts: {
      regular: "Inter-Regular",
      medium: "Inter-Medium",
      semibold: "Inter-SemiBold",
    },
  }}
/>
```

### App-wide default theme

If every usage in your app should share one theme, wrap the component once instead of repeating the
`theme` prop everywhere:

```tsx
// components/AppDateRangeInput.tsx
import {
  DateRangeInput,
  type DateRangeInputProps,
} from "react-native-date-range-input";

const appTheme = {
  colors: { primary: "#0F1B2D", accent: "#1F5FD1" },
  fonts: { regular: "Inter-Regular", semibold: "Inter-SemiBold" },
};

export function AppDateRangeInput(props: DateRangeInputProps) {
  return <DateRangeInput theme={appTheme} {...props} />;
}
```

## Labels and i18n

The package has no i18n dependency of its own — pass translated strings through `labels`:

```tsx
<DateRangeInput
  value={range}
  onChange={setRange}
  labels={{
    placeholder: "Choisir une période",
    clear: "Effacer",
    apply: "Appliquer",
  }}
  locale="fr"
/>
```

If you're wiring this up against an existing i18n setup (e.g. `i18next`, `react-intl`, or a custom
`t()`), pass the translated strings at the call site or wrap the component like the
`AppDateRangeInput` example above.

## Locale-aware formatting

`locale` is a plain dayjs locale name (default `'en'`), used both to format the closed-input display
text and passed straight through as the calendar's `locale` prop. `dayjs` does **not** bundle
non-English locales by default — import the ones you need once, early in your app's startup (this
package does not import them for you, avoiding unnecessary bundle bloat):

```ts
import "dayjs/locale/fr";
import "dayjs/locale/es";
```

## Custom icons

By default the leading/trailing icons are plain `<Text>` glyphs (`📅` and `⌄`) so the package has
zero dependency on an icon font. Swap in your own icon library via the `icons` prop:

```tsx
import { Ionicons } from "@expo/vector-icons";

<DateRangeInput
  value={range}
  onChange={setRange}
  icons={{
    calendar: <Ionicons name="calendar-outline" size={20} color="#9CA3AF" />,
    chevronDown: <Ionicons name="chevron-down" size={16} color="#9CA3AF" />,
  }}
/>;
```

Each icon is rendered as-is (no implicit sizing or coloring wrapper), so size and color are entirely
up to what you pass in.

## Min/max date constraints

```tsx
import dayjs from "dayjs";

<DateRangeInput
  value={range}
  onChange={setRange}
  minDate={dayjs().subtract(1, "year")}
  maxDate={dayjs()} // no future dates
/>;
```

`minDate` and `maxDate` are forwarded directly to `react-native-ui-datepicker` and accept the same
`DateType` values as `value`.

## Disabled state

```tsx
<DateRangeInput value={range} onChange={setRange} disabled={!canFilterByDate} />
```

When `disabled` is `true`, the input row switches to `theme.colors.disabledBackground`, dims to 60%
opacity, and no longer opens the modal on press.

## Styling the container/input row

```tsx
<DateRangeInput
  value={range}
  onChange={setRange}
  containerStyle={{ marginBottom: 12 }}
  inputStyle={{ height: 44, borderRadius: 12 }}
/>
```

`containerStyle` targets the outermost wrapping `View`; `inputStyle` targets the closed, touchable
input row itself. Both are merged after the component's own styles, so they can override height,
radius, border, background, margins, and more.

## Both exported names — which to use

`DateRangeInput` and `DatePickerInput` are **the exact same component** (and `DateRangeValue` /
`DatePickerValue`, `DateRangeInputProps` / `DatePickerInputProps`, etc. are the exact same types) —
exported under two names purely so imports read naturally at the call site:

```tsx
// Reads naturally for a range-only call site:
import { DateRangeInput } from "react-native-date-range-input";

// Reads naturally when using mode="single" (or switching between both):
import { DatePickerInput } from "react-native-date-range-input";
```

Pick whichever name matches how the field is used; there is no behavioral or bundle-size difference.

## Development

To work on the package locally from the [GitHub repository](https://github.com/raeeznazar/datePickerPacakge):

```bash
git clone https://github.com/raeeznazar/datePickerPacakge.git
cd datePickerPacakge
npm install
npm run build   # tsc -p tsconfig.json -> dist/
```

Type-checking and compilation via `tsc` (`npm run build`) is the current build verification step.

### Project layout

```text
src/
  DateRangeInput.tsx   # component, props, and value/label/icon types
  theme.ts             # DateRangeInputTheme type, defaultTheme, mergeTheme()
  fixHermesIntl.ts     # Apple Hermes Intl.DateTimeFormat.formatToParts guard for iOS
  index.ts             # public barrel — the only module consumers import from
```

## Troubleshooting

**The calendar renders in the wrong language / weekday names are in English despite `locale="fr"`.**
Make sure you have imported that dayjs locale file (`import "dayjs/locale/fr"`) somewhere that runs
before the component renders — see [Locale-aware formatting](#locale-aware-formatting).

**`onChange` isn't firing when I pick dates.** This is expected — picking dates only updates an
internal draft. `onChange` fires only on **Apply** or **Clear**; tapping the backdrop discards the
draft (see [How it works](#how-it-works)).

**TypeScript complains that `value.date` (or `.startDate`/`.endDate`) doesn't exist.**
`DatePickerValue` intentionally marks all three fields as optional regardless of `mode`, so this
shouldn't happen from the package's own types — double-check you haven't narrowed your local state
type to only one field.

**I need `mode="multiple"` (pick several non-contiguous dates).** Not currently exposed — this
package surfaces `single` and `range` from the underlying `react-native-ui-datepicker`, which also
supports `multiple`. Contributions via PR/issue are welcome; the `mode === 'single' ? ... : ...`
branches in `src/DateRangeInput.tsx` are structured to make adding another mode straightforward.

## License

MIT
