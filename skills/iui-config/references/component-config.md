# component.config.ts reference

<!-- toc:start -->
**Contents**

- [Shape](#shape)
- [cTags](#ctags)
- [Resolution order](#resolution-order)
- [Badge status presets](#badge-status-presets)
- [Components that read a cTag](#components-that-read-a-ctag)
- [Examples](#examples)
- [What iui doctor checks](#what-iui-doctor-checks)
<!-- toc:end -->

`component.config.ts` holds **project-level prop sets for components**: named cTag variants, and the Badge status presets. It never holds asset libraries, alias maps or theme colors.

```ts
import type { ComponentConfig } from "@inventive-ui/components/config";

export const componentConfig = {
  Button: {
    primary: { variant: "solid", appearance: "strong", color: "brand" },
    quiet: { variant: "ghost", size: "sm" },
  },
} satisfies ComponentConfig;
```

- Keep the **named export `componentConfig`**. The CLI-generated bootstrap imports it by that name and passes it to `IUIProvider`.
- List only the components you customize.
- `satisfies ComponentConfig` checks the shape only. Prop values are typed `unknown`, so a misspelled prop or value is not a type error. Check prop names against the component's types.

## Shape

```ts
type ComponentConfigEntry = {
  default?: Record<string, unknown>;
  presets?: Record<string, Record<string, unknown>>;
  [cTag: string]: unknown;   // any other key is a cTag: a prop set
};
type ComponentConfig = Record<string, ComponentConfigEntry>;
```

| Level | Key | Meaning |
|---|---|---|
| 1 | Component config name, e.g. `Button`, `TabsTrigger` | Which component reads the entry. Names are listed [below](#components-that-read-a-ctag). |
| 2 | Any name you choose, e.g. `primary` | A **cTag**: props merged in when the component gets `cTag="primary"` |
| 2 | `presets` | Named preset dictionary. Only `Badge` reads it (status presets). |
| 2 | `default` | Reserved by the type. No component applies it automatically (see [Resolution](#resolution-order)). |

## cTags

A cTag is a named prop set. Pass `cTag` at the call site and the component merges `componentConfig.<Name>[cTag]` **under** the props you pass:

```tsx
<Button cTag="primary">Save</Button>                  // variant solid, appearance strong, color brand
<Button cTag="primary" color="danger">Delete</Button> // explicit color wins
```

- `cTag` itself is removed and never reaches the DOM.
- A cTag with no entry in the config merges nothing.
- Values can be anything the component accepts as props, including asset slots with `@alias` names (`"@check"`), which resolve through `assets.config.json`.

## Resolution order

For a component that reads cTags, props resolve as:

1. Component built-in defaults (lowest)
2. `componentConfig.<Name>[cTag]`, when `cTag` is passed
3. Props passed at the call site (always win)

`default` is not applied on its own. Because it is just a key of the entry, it is merged only when a call site passes `cTag="default"`. To set house defaults, define a named cTag and use it consistently, or wrap the component.

## Badge status presets

`Badge.presets` defines the statuses `BadgeStatusIndicator` can show. A status is chosen by the `status` prop, or by `cTag` when `status` is not given. With neither, it shows `"online"`.

| Preset field | Type | Notes |
|---|---|---|
| `color` | palette name | Required. `success`, `warning`, `danger`, `info`, `brand`, `neutral`, or an accent key. |
| `label` | `string` | Accessible name and tooltip text, e.g. `"Online"` |
| `icon` | `string` | Icon name; use an `@alias`. `""` renders a plain dot. |
| `library` | `string` | Avoid it. `iui doctor` rejects any `library: "…"` in this file, and aliases already resolve in the configured library. |

Lookup order for a status: the `customPresets` prop, then `Badge.presets`, then the built-in `online` preset. An explicit `color` prop wins over the preset's color.

The CLI seeds these presets:

```ts
export const componentConfig = {
  Badge: {
    presets: {
      online: { color: "success", icon: "@check", label: "Online" },
      away: { color: "warning", icon: "@help", label: "Away" },
      busy: { color: "danger", icon: "@minus", label: "Busy" },
      offline: { color: "neutral", icon: "@close", label: "Offline" },
    },
  },
} satisfies ComponentConfig;
```

```tsx
<BadgeStatusIndicator status="away" subject="Sarah" />
```

Every `@alias` used here must resolve: `check`, `close` and `minus` are framework built-in icon aliases, and `help` is seeded by the CLI into `assets.config.json` `globalIcons`.

## Components that read a cTag

The config name is the key to use at level 1. Sub-parts have their own names (for example `TabsTrigger`, not `Tabs`).

| Family | Config names |
|---|---|
| Accordion | `Accordion`, `AccordionItem`, `AccordionHeader`, `AccordionPanel` |
| Alert | `Alert`, `AlertActions`, `AlertBody`, `AlertContent`, `AlertDescription`, `AlertIndicator`, `AlertTitle` |
| Anchor | `Anchor`, `AnchorHeading`, `AnchorLink` |
| Avatar | `Avatar`, `AvatarGroup`, `AvatarImage`, `AvatarFallback` |
| Badge | `Badge` (shared by `BadgeDot`, `BadgeCounter`, `BadgeLabel`, `BadgeRibbon`, `BadgeCorner`, `BadgeStatusIndicator`) |
| Breadcrumb | `Breadcrumb` |
| Button | `Button`, `ButtonGroup` |
| Carousel | `Carousel` |
| Cascader | `Cascader` |
| Checkbox | `Checkbox`, `CheckboxCard`, `CheckboxGroup`, `CheckboxIndicator`, `CheckboxLabel`, `CheckboxDescription`, `CheckboxSlot` |
| CodeBlock | `CodeBlock`, `CodeBlockGroup`, `CodeBlockInline` |
| Color | `ColorPicker`, `ColorPickerArea`, `ColorPickerContrast`, `ColorSwatch`, `AngularSwatch`, `MixedSwatch`, `OpacitySwatch` |
| ContextMenu | `ContextMenu` |
| Date | `Datepicker`, `DateField`, `MonthPicker`, `MonthRangePicker`, `QuarterPicker`, `WeekPicker`, `WeekRangePicker`, `YearPicker` |
| Divider | `Divider` |
| Drawer | `Drawer` |
| Emptystate | `Emptystate` |
| Field | `Field`, `FieldContent`, `FieldControl`, `FieldDescription`, `FieldError`, `FieldLabel`, `FieldMessage` |
| Gridbox | `Gridbox`, `GridboxInput`, `GridboxPopover` |
| Infotip | `Infotip` |
| InlineMessage | `InlineMessage`, `InlineMessageBody`, `InlineMessageContent`, `InlineMessageDescription`, `InlineMessageIndicator`, `InlineMessageTitle` |
| Input | `InputText`, `InputEmail`, `InputPassword`, `InputNumber`, `InputSearch`, `InputUrl`, `InputTelephone`, `InputTag`, `InputColor`, `InputCard`, `InputOtp`, `InputRange` |
| Kbd | `Kbd`, `KbdGroup` |
| Label | `Label`, `LabelFloat` |
| Link | `Link` |
| List | `List`, `ListItem`, `ListIcon` |
| Listbox | `Listbox`, `ListboxItem`, `ListboxList`, `ListboxHeader`, `ListboxToolbar`, `ListboxViewport`, `ListboxSelectAll`, `ListboxEmpty`, `ListboxLabel`, `ListboxDivider` |
| Menu | `Menu`, `MenuList`, `MenuItem` |
| Modal | `Modal`, `ModalDialog` |
| NativeSelect | `NativeSelect` |
| Pagination | `Pagination` |
| Popover | `Popover`, `PopoverTrigger`, `PopoverSurface` |
| Progress | `Progress`, `ProgressCircular`, `ProgressDashed`, `ProgressLabel`, `ProgressDescription` |
| Radio | `Radio`, `RadioCard`, `RadioGroup`, `RadioIndicator`, `RadioLabel`, `RadioDescription`, `RadioSlot` |
| Rating | `Rating`, `RatingAlphabet`, `RatingEmoji`, `RatingIcon`, `RatingNumber` |
| ScrollArea | `ScrollArea` |
| SegmentedControl | `SegmentedControl`, `SegmentedControlItem` |
| Select | `Select`, `SelectIconButton` |
| Sidebar | `SidebarProvider` |
| Slider | `Slider`, `SliderRange`, `SliderColor`, `SliderGradient`, `SliderOpacity`, `SliderLabel`, `SliderDescription` |
| Steps | `Steps` |
| Switch | `Switch` (default and raised variants), `SwitchCard`, `SwitchGroup`, `SwitchIndicator`, `SwitchLabel`, `SwitchDescription`, `SwitchSlot` |
| Tabs | `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`, `TabsContentGroup` |
| Tag | `Tag`, `TagGroup`, `TagSplit` |
| Text | `Text` |
| Textarea | `Textarea` |
| Time | `Timepicker`, `TimepickerRange`, `TimeField`, `TimeFieldPicker`, `TimeFieldRange`, `TimeList` |
| Toast | `Toast` |
| Tooltip | `Tooltip`, `TooltipTrigger`, `TooltipContent`, `TooltipIcon`, `TooltipTitle`, `TooltipDescription` |
| Transfer | `Transfer` |
| Tree | `Tree`, `TreeSelect` |

Only `Badge` reads `presets`.

## Examples

House variants for buttons and tags:

```ts
export const componentConfig = {
  Button: {
    primary: { variant: "solid", appearance: "strong", color: "brand" },
    danger: { variant: "solid", appearance: "strong", color: "danger" },
    toolbar: { variant: "ghost", size: "sm" },
  },
  Tag: {
    status: { color: "info" },
  },
} satisfies ComponentConfig;
```

Button prop values for reference: `variant` is `"solid" | "solid-outline" | "outline" | "ghost"`, `appearance` is `"soft" | "strong" | "dualTone" | "onColor"`, `size` is `"xs" | "sm" | "base" | "lg" | "xl"`.

Adding a status preset:

```ts
Badge: {
  presets: {
    dnd: { color: "danger", icon: "@close", label: "Do not disturb" },
  },
},
```

## What `iui doctor` checks

| Check | Fails when |
|---|---|
| File exists | `component.config.ts` is missing |
| Type check | `tsc` reports errors in `component.config.ts` (installs TypeScript with `--fix` if absent) |
| Tier bleed | The file contains `globalIcons:`, `globalLogos:`, `globalEmojis:` or a `library: "…"` assignment |

Focus-ring and disabled/loading styling per component is not configured here. Use `states.components` in `theme.config.ts`.
