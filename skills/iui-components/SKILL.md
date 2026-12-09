---
name: iui-components
description: "Builds UI with @inventive-ui/components: picks the right component (Button, Input, Select, Modal, Menu, Tabs, Toast, Tree, Datepicker and 50+ more) and applies its exact props, slots, icons, accessibility requirements and composition patterns. Use when writing or reviewing JSX that imports from @inventive-ui/components, building forms, dialogs, navigation or any screen in an Inventive UI app, or replacing hand-built UI with Inventive UI components."
compatibility: "Projects using Inventive UI (@inventive-ui/framework, @inventive-ui/components) with React 19 and Node.js 20+, managed with the iui CLI (npm package inventive-ui)."
metadata:
  author: Inventive UI
  version: "0.2.0"
---

# Inventive UI components

`@inventive-ui/components` is the React component library of the Inventive UI design system. Every component has a full usage reference in `references/` — props, every variant, examples, JSON-driven configuration and gotchas.

## How to work

1. **Pick the component** with the tables below. Prefer an Inventive UI component over hand-built markup whenever one fits.
2. **Read its reference before writing code**: `references/<Component>.md` (Input variants: `references/Input/<variant>.md`). Never guess prop names or values — they differ from other libraries (e.g. `Button` takes `label`, not only children; `appearance` is separate from `variant`). The files are long; read the table of contents, then *Quick usage*, *Props reference* and the section you need.
3. **Follow the shared conventions** below.
4. Style the app around components with the `iui-styling` skill; set global defaults with the `iui-config` skill.

## Choose a component

### Actions
| Need | Use | Reference |
|---|---|---|
| Clickable action with a label | `Button` | [Button.md](references/Button.md) |
| Icon-only action | `IconButton` (requires `aria-label`) | [Button.md](references/Button.md) |
| Several joined buttons / split button | `ButtonGroup` | [ButtonGroup.md](references/ButtonGroup.md) |
| Button that opens a dropdown | `Menu` with `trigger={<Button indicator />}` | [Menu.md](references/Menu.md) |
| Right-click menu | `ContextMenu` | [ContextMenu.md](references/ContextMenu.md) |
| Switch between a few views/filters | `SegmentedControl` | [SegmentedControl.md](references/SegmentedControl.md) |
| Navigation link | `Link` | [Link.md](references/Link.md) |

### Forms
| Need | Use | Reference |
|---|---|---|
| Label + control + message wrapper | `Field` | [Field.md](references/Field.md) |
| Form label (required mark, infotip) | `Label` | [Label.md](references/Label.md) |
| Single-line text | `InputText` | [Input/text.md](references/Input/text.md) |
| Email / URL / phone | `InputEmail`, `InputUrl`, `InputTelephone` | [email](references/Input/email.md), [url](references/Input/url.md), [telephone](references/Input/telephone.md) |
| Password with reveal | `InputPassword` | [Input/password.md](references/Input/password.md) |
| Number with steppers | `InputNumber` | [Input/number.md](references/Input/number.md) |
| Search box | `InputSearch` | [Input/search.md](references/Input/search.md) |
| One-time code | `InputOtp` | [Input/otp.md](references/Input/otp.md) |
| Free-form tags / chips input | `InputTag` | [Input/tag.md](references/Input/tag.md) |
| Payment card | `InputCard` | [Input/card.md](references/Input/card.md) |
| Numeric range as inputs | `InputRange` | [Input/range.md](references/Input/range.md) |
| Input family overview | all `Input*` | [Input.md](references/Input.md) |
| Multi-line text | `Textarea` | [Textarea.md](references/Textarea.md) |
| Pick from a list (custom dropdown) | `Select` | [Select.md](references/Select.md) |
| Native `<select>` | `NativeSelect` | [NativeSelect.md](references/NativeSelect.md) |
| Pick a path in a hierarchy (Country / State / City) | `Cascader` | [Cascader.md](references/Cascader.md) |
| Pick tree nodes from a dropdown | `TreeSelect` | [TreeSelect.md](references/TreeSelect.md) |
| Move items between two lists | `Transfer` | [Transfer.md](references/Transfer.md) |
| Checkboxes, select-all | `Checkbox`, `CheckboxGroup` | [Checkbox.md](references/Checkbox.md) |
| One of several options | `Radio`, `RadioGroup` | [Radio.md](references/Radio.md) |
| On/off toggle | `Switch` | [Switch.md](references/Switch.md) |
| Value on a track | `Slider` | [Slider.md](references/Slider.md) |
| Score (stars, faces, numbers) | `Rating` | [Rating.md](references/Rating.md) |
| Date, week, month, quarter, year (and ranges) | `Datepicker` family | [Datepicker.md](references/Datepicker.md) |
| Time (and ranges) | `Timepicker` family | [Timepicker.md](references/Timepicker.md) |
| Full color editor | `ColorPicker` | [ColorPicker.md](references/ColorPicker.md) |
| Pick from color chips | `ColorSwatch` | [ColorSwatch.md](references/ColorSwatch.md) |
| Pick emoji / icons / logos / flags from a grid | `Gridbox` | [Gridbox.md](references/Gridbox.md) |
| Inline validation / hint line | `InlineMessage` | [InlineMessage.md](references/InlineMessage.md) |

### Feedback and overlays
| Need | Use | Reference |
|---|---|---|
| Status message or page banner | `Alert`, `AlertBanner` | [Alert.md](references/Alert.md) |
| Transient notification | `Toast`, `useToast`, `ToastProvider` | [Toast.md](references/Toast.md) |
| Modal dialog / confirm dialog | `Modal`, `ModalDialog` | [Modal.md](references/Modal.md) |
| Side panel | `DrawerOverlay`, `DrawerFloat`, `DrawerInline` | [Drawer.md](references/Drawer.md) |
| Rich floating panel anchored to a trigger | `Popover` | [Popover.md](references/Popover.md) |
| Short hint on hover/focus | `Tooltip` | [Tooltip.md](references/Tooltip.md) |
| "i" help icon with a tip | `Infotip` | [Infotip.md](references/Infotip.md) |
| Progress bar or ring | `Progress` | [Progress.md](references/Progress.md) |
| Empty / zero-data screen | `Emptystate` | [Emptystate.md](references/Emptystate.md) |

### Navigation and layout
| Need | Use | Reference |
|---|---|---|
| App side navigation | `Sidebar` | [Sidebar.md](references/Sidebar.md) |
| Tabbed content | `Tabs` | [Tabs.md](references/Tabs.md) |
| Breadcrumb trail | `Breadcrumb` | [Breadcrumb.md](references/Breadcrumb.md) |
| Paging through a list | `Pagination` | [Pagination.md](references/Pagination.md) |
| Multi-step process | `Steps` | [Steps.md](references/Steps.md) |
| In-page section navigation | `Anchor` | [Anchor.md](references/Anchor.md) |
| Collapsible sections | `Accordion` | [Accordion.md](references/Accordion.md) |
| Slideshow | `Carousel` | [Carousel.md](references/Carousel.md) |
| Custom scrollbars | `ScrollArea` | [ScrollArea.md](references/ScrollArea.md) |
| Separator line | `Divider` | [Divider.md](references/Divider.md) |

### Data display
| Need | Use | Reference |
|---|---|---|
| Typography (headings, body, caption) | `Text` | [Text.md](references/Text.md) |
| Bulleted / numbered / plain list | `List` | [List.md](references/List.md) |
| Selectable list driven by data | `Listbox` | [Listbox.md](references/Listbox.md) |
| A single selectable row | `ListboxItem` | [ListboxItem.md](references/ListboxItem.md) |
| Hierarchical data, drag & drop, lazy load | `Tree` | [Tree.md](references/Tree.md) |
| User picture / initials, stacked group | `Avatar`, `AvatarGroup` | [Avatar.md](references/Avatar.md) |
| Dot, counter, status, label badges | `Badge*` family | [Badge.md](references/Badge.md) |
| Pill label, filter chip, removable chip | `Tag`, `TagGroup` | [Tag.md](references/Tag.md) |
| Keyboard shortcut | `Kbd`, `KbdGroup` | [Kbd.md](references/Kbd.md) |
| Code listing / inline code | `CodeBlock`, `CodeBlockInline` | [CodeBlock.md](references/CodeBlock.md) |

## Shared conventions

### Imports
```tsx
import { Button, IconButton, Field, InputText } from "@inventive-ui/components";
import { Button } from "@inventive-ui/components/Button";   // per-component subpath also works
import type { ButtonProps } from "@inventive-ui/components";
```
- Always **named imports**. Never `import * as UI` — the CSS compiler then includes every component.
- Compound parts are separate named exports (`AlertTitle`, `MenuItem`, `TabsList`…). There is **no dot syntax** (`Button.Group` does not exist).

### Common props
Most components share this vocabulary; check each reference for the exact set it supports.

| Prop | Typical values | Meaning |
|---|---|---|
| `size` | `"xs" \| "sm" \| "base" \| "lg" \| "xl"` | Control size — **`base`, not `md`**, is the middle size |
| `color` | `"brand" \| "success" \| "warning" \| "danger" \| "info" \| "neutral"`, or an accent key defined in `theme.config.ts` | Color family, driven by `theme.config.ts` |
| `variant` | e.g. `"solid" \| "solid-outline" \| "outline" \| "ghost"` | Visual structure |
| `appearance` | `"strong" \| "soft" \| "dualTone" \| "onColor"` | Intensity of the color (independent of `variant`) |
| `radius` | `"none" \| "sm" \| "md" \| "lg" \| "full"` | Per-component corner override (global default comes from theme) |
| `disabled`, `loading` | boolean | Styled by the global `states` config — don't add your own disabled/loading classes |
| `cTag` | string | Opt into a named preset from `component.config.ts` |
| `className` | string | Extra utility classes for one-off layout adjustments |

Prefer semantic colors (`brand`, `danger`…) over raw palette names so the theme stays in control.

### Icons and other assets in slots
Slot props (`prefix`, `suffix`, `icon`, `slots`, …) accept an **asset** or **any React node**:

```tsx
<Button label="Save" prefix="@save" />                                    // alias string
<Button label="Save" prefix={{ type: "icon", name: "@save", style: "outlined" }} />
<Button label="GitHub" prefix={{ type: "logo", name: "github" }} />
<Button label="Profile" prefix={<Avatar name="AI" size="sm" />} />         // React element
```

| `type` | Example |
|---|---|
| `icon` | `{ type: "icon", name: "@save" }` — prefer `@alias` names resolved via `assets.config.json` |
| `loader` | `{ type: "loader", size: 24 }` |
| `flag` | `{ type: "flag", code: "US", shape: "rectangle" }` |
| `logo` / `color-logo` | `{ type: "logo", name: "github" }` |
| `emoji` | `{ type: "emoji", name: "rocket" }` |
| `file-type` | `{ type: "file-type", extension: "pdf" }` |

The matching asset package must be installed (`iui install assets icons-lucide flags logos …`). Use `@alias` icon names rather than hard-coding a `library`, so changing the icon set is a config change.

### Controlled vs uncontrolled
Form and selection components work both ways: `value` + `onChange` (controlled) or `defaultValue` (uncontrolled). Check each reference for the exact `onChange` signature — many pass the value, not a DOM event.

### Data-driven components
`Menu`, `Listbox`, `Select`, `Tree`, `Transfer`, `Cascader`, `Tabs` and others accept a data array of plain JSON — the prop name varies (`options` for most, `items` for `Tree`), so check each reference's *Props reference* and *Sample JSON configuration*. Prefer that for lists coming from an API.

### Accessibility — required
- `IconButton` and any icon-only control **must** have `aria-label` (or `aria-labelledby`).
- Wrap form controls in `Field` or give them a `label` so they have an accessible name.
- Overlays (`Modal`, `Drawer*`, `Popover`, `Menu`) already manage focus trap, Escape and focus return — don't re-implement them, and don't nest a custom focus trap inside.
- Keep the components' built-in roles and keyboard handling; don't override `role` or `tabIndex`.

### Reusable presets (cTags)
To avoid repeating the same prop combination, define a named preset in `component.config.ts` and opt in per element with `cTag`:

```tsx
// component.config.ts → Button: { primary: { color: "brand", variant: "solid", appearance: "strong" } }
<Button cTag="primary" label="Save" />
```

Presets apply **only** where `cTag` is passed — there is no global default. Explicit props win over the preset. See the `iui-config` skill.

## Before you finish

- Every prop you used exists in the component's reference.
- Icon names are `@alias` names present in `assets.config.json`, or glyphs from the installed library.
- No raw palette colors or dynamic class strings (see `iui-styling`).
- Icon-only controls have `aria-label`.
