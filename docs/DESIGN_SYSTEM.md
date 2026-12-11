# Design System

## 1. Approved Decisions vs. Recommendations

### 1.1 Approved Decisions

- **Visual Personality**: **Premium Focus** — calm, minimal, distraction-free, original identity (not a Pomofocus clone).
- **Hybrid Timer**: Large countdown (`tabular-nums`) paired with a subtle circular progress indicator.
- **Equal Theme Priority**: Light (warm-neutral) and Dark (deep charcoal) themes are equally supported.
- **Mode Accents**:
  - **Focus**: Terracotta
  - **Short Break**: Teal
  - **Long Break**: Slate Blue
- **Typography**: Native system font initially (no custom font dependencies).
- **Surface & Motion Style**: Minimal shadows, restrained borders, refined `4px`-grid spacing, and subtle animations.
- **Architecture**: Semantic tokens mapped to `constants/theme.ts`; no raw hex values in UI components.

### 1.2 Remaining Recommendations (Subject to Contrast & Device Review)

- Exact contrast verification of all light/dark mode accent combinations on physical iOS and Android screens before v1 release.
- Standardizing icon usage on `@expo/vector-icons` (included with Expo) to avoid extra icon dependencies.
- Subtle haptic feedback (`expo-haptics`) on primary timer actions and mode switches (configurable in Settings).

---

## 2. Visual Identity & Principles

1. **Minimalism**: Remove visual clutter so the timer and active task remain the focal point.
2. **Clarity**: Primary actions and remaining time are immediately scannable.
3. **Consistency**: Reuse the same tokens and component patterns across all screens.
4. **Calmness**: Neutral surfaces, restrained borders, and gentle transitions.
5. **Functionality**: Usability and legibility take priority over decoration.

---

## 3. Color System

Both themes share **identical semantic keys** so components adapt seamlessly without conditional hex logic.

### 3.1 Semantic Color Tokens (Light & Dark)

| Semantic Key | Light Theme | Dark Theme | Purpose |
| :--- | :--- | :--- | :--- |
| `background.primary` | `#FAFAFA` | `#18181B` | Main screen background |
| `background.surface` | `#FFFFFF` | `#27272A` | Cards and elevated containers |
| `background.secondary` | `#F4F4F5` | `#303036` | Secondary surfaces, input fills |
| `text.primary` | `#18181B` | `#F4F4F5` | Main headings and body text |
| `text.secondary` | `#52525B` | `#D4D4D8` | Supporting text and subtitles |
| `text.tertiary` | `#71717A` | `#A1A1AA` | Metadata and muted labels |
| `border.default` | `#D4D4D8` | `#52525B` | Standard input and button borders |
| `border.subtle` | `#E4E4E7` | `#3F3F46` | Dividers and subtle card outlines |

### 3.2 Mode-Specific Colors

| Semantic Key | Light Theme | Dark Theme | Purpose |
| :--- | :--- | :--- | :--- |
| `mode.focus` | `#B9433E` | `#F07B73` | Focus sessions (Terracotta) |
| `mode.shortBreak` | `#247579` | `#65B9B4` | Short breaks (Teal) |
| `mode.longBreak` | `#315F85` | `#79A9D2` | Long breaks (Slate Blue) |

### 3.3 Semantic Status Colors

| Semantic Key | Light Theme | Dark Theme | Purpose |
| :--- | :--- | :--- | :--- |
| `status.success` | `#16803C` | `#4ADE80` | Completed tasks, goal reached |
| `status.warning` | `#A16207` | `#FBBF24` | Attention or gentle alerts |
| `status.danger` | `#B42318` | `#F87171` | Destructive actions (delete) |
| `status.info` | `#2563EB` | `#60A5FA` | Informational states |

### 3.4 Color Usage Rules

- Neutral colors form the foundation; mode accents highlight the active mode, circular progress ring, and primary CTA—never every element on screen.
- Define clear **default, pressed, disabled, and focused** states for all interactive controls.
- Never rely on color alone to communicate state (pair with labels, icons, or weight changes).

---

## 4. Typography

Uses the native system font for platform consistency and zero bundle overhead.

| Token | Size (pt) | Line Height | Weight | Usage |
| :--- | ---: | ---: | :--- | :--- |
| `timerDisplay` | 64 | 72 | Bold | Main countdown (`tabular-nums`) |
| `displayLarge` | 32 | 40 | Bold | Key statistics / totals |
| `heading1` | 24 | 32 | Semibold | Screen headings |
| `heading2` | 20 | 28 | Semibold | Section headings |
| `heading3` | 18 | 24 | Semibold | Card headings |
| `body` | 16 | 24 | Regular | Main content, task titles |
| `bodyMedium` | 16 | 24 | Medium | Emphasized content, buttons |
| `secondary` | 14 | 20 | Regular | Supporting descriptions |
| `caption` | 12 | 16 | Medium | Badges, pomodoro counts (`2 / 4`) |

**Typography Rules**:
- Always apply `fontVariant: ['tabular-nums']` to `timerDisplay` and numeric stats to prevent digit jitter.
- Allow dynamic font scaling for accessibility; avoid fixed-height text containers that clip enlarged text.
- Scale `timerDisplay` down gracefully on compact screens (e.g., `48–56pt` when viewport width < `360pt`).

---

## 5. Spacing, Layout, Radius & Elevation

### 5.1 Spacing (`4px` Base Grid)

| Token | Value | Usage |
| :--- | ---: | :--- |
| `xs` | 4 | Minimal gaps (icon-to-label) |
| `sm` | 8 | Tight element spacing |
| `md` | 16 | Standard component padding and screen margins |
| `lg` | 24 | Section separation |
| `xl` | 32 | Major layout blocks |
| `2xl` | 48 | Large vertical breathing room |

### 5.2 Border Radius

| Token | Value | Usage |
| :--- | ---: | :--- |
| `sm` | 8 | Inputs, chips, small badges |
| `md` | 12 | Cards, standard buttons |
| `lg` | 20 | Bottom sheets, modals |
| `full` | 9999 | Pills, circular icon buttons, mode selector |

### 5.3 Elevation (Minimal Shadows & Restrained Borders)

| Level | Light Theme | Dark Theme | Usage |
| :--- | :--- | :--- | :--- |
| `none` | No shadow, `border.subtle` (`1px`) | No shadow, `border.subtle` (`1px`) | Flat cards, list items |
| `sm` | `shadowOpacity: 0.06`, `shadowRadius: 4`, `elevation: 2` | `border.default` (`1px`) | Primary timer card, floating controls |
| `md` | `shadowOpacity: 0.10`, `shadowRadius: 8`, `elevation: 4` | `border.default` (`1px`) | Modals, action sheets |

---

## 6. Hybrid Timer Visual Hierarchy

1. **Primary Focus**: Large `timerDisplay` countdown centered inside a subtle circular progress ring colored with the active `mode.*` accent (muted track using `border.subtle`).
2. **Mode Context**: Compact `ModeSelector` pill above the timer (`Focus` | `Short Break` | `Long Break`) clearly indicating the active state.
3. **Active Task Anchor**: Single-line active task chip below the ring (or `"No task selected"` prompt) so the user knows what they are working on.
4. **Primary Controls**: Prominent Start / Pause button (`mode.*` accent fill) flanked by secondary Reset and Skip icon/text buttons.

---

## 7. Reusable Component Specifications

- **`ThemedText`**: Wraps React Native `Text` with typography tokens and `text.primary` / `text.secondary` / `text.tertiary`.
- **`Card`**: Container using `background.surface`, `radius.md`, `spacing.md` padding, and `elevation.none` or `elevation.sm`.
- **`Button`**: Variants `primary` (mode accent fill), `secondary` (`background.secondary` + `border.default`), `ghost` (transparent). Minimum height `44pt`; clear pressed (`opacity: 0.85`) and disabled (`opacity: 0.45`) states.
- **`TimerDisplay`**: Hybrid circular progress ring + `tabular-nums` countdown.
- **`ModeSelector`**: Segmented pill bar for Focus / Short Break / Long Break; active tab uses `mode.*` accent + bold/medium label.
- **`TaskItem`**: Displays completion toggle, task title, `completed / estimated` pomodoro badge, and active-task indicator.
- **`Badge`**: Compact `radius.full` or `radius.sm` pill for counts and status.

---

## 8. Screen-Specific Guidelines

- **Timer Screen (`app/index.tsx`)**: Centered hybrid timer, mode selector at top, active task card and quick task list preview below without crowding the countdown.
- **Tasks Screen / Section**: Clear distinction between Today's / Active tasks and Completed tasks; quick-add input and daily focus goal progress bar at the top.
- **Statistics Screen**: Summary cards (`displayLarge` numbers) for Today's Focus Time, Completed Pomodoros, and Weekly Trend using `mode.focus` accents.
- **Settings Screen (`app/settings.tsx`)**: Grouped `Card` sections (Timer Durations, Auto-Start, Notifications & Sound, Theme) with clear labels and accessible toggles/steppers.

---

## 9. Icons, Animations & Accessibility

- **Icons**: Use `@expo/vector-icons` (e.g., `Ionicons` or `Feather`) with consistent stroke weight and `20–24pt` sizing.
- **Animations**: Subtle, short (`150–250ms`) transitions for mode color shifts, button press feedback, and progress ring updates; respect reduced-motion preferences.
- **Accessibility & Responsive Layout**:
  - Minimum touch target of `44x44pt` for all interactive elements.
  - WCAG AA contrast (`>= 4.5:1` for normal text, `>= 3:1` for large text/UI).
  - Meaningful `accessibilityLabel` and `accessibilityRole` on timer controls, mode tabs, and task toggles.
  - Safe-area padding (`SafeAreaView`) and scrollable containers on small viewports.

---

## 10. Intended TypeScript Theme Structure (`constants/theme.ts`)

Light and dark themes must implement the exact same `ThemeColors` interface:

```typescript
export interface ThemeColors {
  background: {
    primary: string;
    surface: string;
    secondary: string;
  };
  text: {
    primary: string;
    secondary: string;
    tertiary: string;
  };
  border: {
    default: string;
    subtle: string;
  };
  mode: {
    focus: string;
    shortBreak: string;
    longBreak: string;
  };
  status: {
    success: string;
    warning: string;
    danger: string;
    info: string;
  };
}

export interface AppTheme {
  colors: ThemeColors;
  typography: typeof typography;
  spacing: typeof spacing;
  radius: typeof radius;
}
```

---

## 11. Design-System Maintenance Rules

1. **Single Source of Truth**: Update `docs/DESIGN_SYSTEM.md` and `constants/theme.ts` together whenever tokens change.
2. **No Hardcoded Styles**: Components must reference semantic tokens, never raw hex colors or arbitrary spacing numbers.
3. **Parity Check**: Any new color token must be added to **both** `lightTheme` and `darkTheme` with identical keys.
4. **Verify on Device**: Visual changes must be checked in both Light and Dark themes on mobile viewports.
