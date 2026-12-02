# Bee Prepared: design decisions

How to run the app is in [README.md](README.md).

## Screens

Splash, Log in, Create account, Home, Calendar (day/week/month, classes/tasks), Hives, Hive, Subject, Task, Class, Focus, Focus session, Profile, Settings.

## Concept
- A semester is a **hive**, each subject is a **block** of cells, and each task is a **cell**. A finished task fills its cell with honey.
- **The semester hive is a skep** (a dome-shaped beehive). It fills with honey from the bottom up as tasks get done. It stays the same size however many tasks the semester has; a full honeycomb would keep growing and become unreadable.
- **The honeycomb lives on each subject's page.** There, every task is a cell you can tap.
- The hive is the one bold, memorable element. The rest of the interface stays quiet so the hive stands out.
- Hexagons appear only where they mean "a cell":
  - The subject honeycomb.
  - The task checkbox: checking it fills the cell.
  - The Add button: adding something adds a cell.
  - The subject color swatches.
- A finished task is not crossed out. Its title fades to the secondary text color and its hexagon fills with honey, so finished work still reads as an achievement, not a deletion.

## Color
Yellow and brown, as the brief asks. Every color is a token in `src/index.css` with a light and a dark value.

| Token | Light | Dark | Use |
|---|---|---|---|
| wax | `#FFFCF2` | `#1F150B` | background (dark mode is deep brown, not black) |
| comb | `#FFF1C9` | `#2E2013` | cards, sheets |
| honey | `#F5B301` | `#FFC629` | primary fill: buttons, progress, filled cells |
| propolis | `#3B2410` | `#FCEFD4` | text, and the text color on honey |
| bark | `#7A5A35` | `#C9B08A` | secondary text |
| sting | `#B3261E` | `#FF8A80` | destructive actions, overdue |

- Honey is used only as a fill. It is never used for text on light backgrounds, because it would be unreadable there.
- Subjects use a separate "meadow" palette of 12 colours (cornflower, sage, apricot, clover, lavender, poppy, mint, iris, rose, moss, hazel, stone), so subject colors never compete with the honey progress color.
- All text/background pairs meet WCAG AA (4.5:1) in both themes. The lowest is bark on comb-strong at 4.97:1.

## Typography
- **Bagel Fat One** is used only for the wordmark and for large numbers (timer, hive %). Its round, heavy shapes look like dripping honey.
- **Atkinson Hyperlegible Next** is used for everything else. It was designed for low-vision readers, so it answers the accessibility requirement directly. Its slashed zero keeps times like 10:00 unambiguous.
- Type scale: 13 / 15 / 17 / 20 / 24 / 32 px. Text is in sentence case, with no all-caps labels.

## Changes from the wireframes
- **The Add button moved** from the middle of the tab bar to a floating hex button at the bottom right:
  - It sits within thumb reach.
  - The tab bar now holds only places to go (Home, Calendar, Hives, Focus).
  - The button changes with the screen:
    - On Home and Calendar it adds a task or class, and you choose the subject.
    - On a subject page the subject is already filled in.
    - On Hives it adds a semester or subject.
    - It is hidden where adding makes no sense (Focus, Profile, Settings, details).
- **The "Progress / list" tab became Hives:** Hives list (one skep per semester), then Hive, then Subject (its honeycomb of tasks), then Task.
- **Home** has the current hive's fill level on top, as the brief asks; tapping it opens the hive. A bee marks days in the week strip that have open tasks (the wireframe's "Ötlet").
- **Calendar:**
  - The Tasks/Classes toggle has text labels, not only icons.
  - Classes are shown in a time grid.
  - Tasks are shown as a day-by-day list, because they are deadlines, not time blocks.
  - The week number has an Odd/Even badge, because classes can repeat on odd or even weeks only.
- **Focus** combines both wireframe ideas:
  - The running timer is a flower whose petals fill with nectar.
  - The bee rides the progress ring.
  - Sessions add up toward a daily goal, and reaching it earns a honey jar.
  - A session can be linked to a task, and its time is then tracked on that task. Without a task, the time counts only toward the daily goal.
- **Notifications:**
  - Default reminders are set in Settings.
  - Each task can use the defaults or its own list, for example "3 days before, 1 hour before".

## Accessibility
- Touch targets are at least 44 px.
- Every control shows one consistent focus ring (a brown line with a honey halo).
- All icon buttons have labels.
- Sheets and dialogs keep keyboard focus inside them and close with Esc.
- Progress is always written out in text, never shown by color alone.
- `prefers-reduced-motion` turns off the animations.
- Theme: Light or Dark, chosen in Profile. On first launch the app follows the device's setting.

## Placeholder
The logo is `public/logo.png`, shown by `src/components/Logo.tsx`. The favicon (`public/favicon.png`), the iOS home-screen icon (`public/apple-touch-icon.png`) and the PWA icons (`public/icon-192.png`, `public/logo.png`) are cropped from it.

## Stack
Vite, React 19, TypeScript, Tailwind CSS 4, React Router, Motion, Phosphor icons, Zustand (localStorage persistence), date-fns, vite-plugin-pwa.
