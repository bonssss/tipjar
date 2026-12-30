# Design

At an azmari night, someone who loves a verse gets up and sticks a birr note on the singer's forehead. Tiply is built around that: an illustrated singer, bright banknotes and poster colours.

- **Light** is the painted poster: orange-red, pink and white.
- **Dark** is the room with the lights out: near-black, with an orange-red spotlight.

The banknotes stay bright in both.

## Colours

They're all defined in `src/app/globals.css`. Which kind you need depends on where you're drawing:

| Kind | Classes | Use for |
|---|---|---|
| Page | `bg-background`, `bg-card`, `bg-muted`, `text-foreground`, `text-muted-foreground`, `border-border` | Dashboard, forms and normal text |
| Poster | `bg-stage`, `bg-spot`, `bg-wall`, `bg-wall-violet`, `bg-wall-teal`, with `text-poster` | Large coloured areas |
| Strip | `bg-strip` with `text-strip-foreground` | A band that contrasts with the stage |
| Fixed | `bg-hot`, `bg-sun`, `bg-teal`, `bg-violet`, `bg-lime`, `bg-pink`, always with `text-ink` | Notes, badges and the balance card |

Page, poster and strip colours change with the theme. Fixed colours don't, so using one for a large area makes dark mode look broken.

## Buttons

| Variant | Use for |
|---|---|
| `default` | The main action on a normal page |
| `tip` | Actions that move money |
| `poster` | The main action on a poster colour |
| `ink` | Buttons on a fixed bright colour |
| `outline`, `secondary`, `ghost`, `destructive` | Everything else |

## Reusable pieces

| Piece | File | What it does |
|---|---|---|
| `<Azmari notes={[100, 50]} />` | `components/shared/azmari.tsx` | The singer, wearing up to 10 notes |
| `noteColor(amount)` | `components/shared/notes.tsx` | Note colour: under 100 yellow, under 200 teal, under 500 violet, then lime |
| `<NoteStrip />` | `components/shared/notes.tsx` | Progress as a row of ten notes |
| `note` class | `globals.css` | Turns any box into a banknote. Set its colour with `--note` |
| `<MessagePage />` | `components/shared/message-page.tsx` | Full-page message for errors and in-between states |
| `<ThemeToggle />` | `components/shared/theme-toggle.tsx` | The sun and moon switch |

Headings use Dela Gothic One, body text uses Figtree, and Amharic and Tigrinya use Noto Sans Ethiopic. All three are served by the app, not by an outside service.

## Themes

The `dark` class on `<html>` decides the theme. A small script sets it before the page appears, so there's no flash. It follows the visitor's device until they use the switch, then their choice is saved in the browser.

## Before you finish a page

- Look at it in both themes, and at 360 px wide.
- Use the Tab key to reach every control.
- Turn on "reduce motion" in your system settings. Nothing should depend on animation.
- Set `lang` on text that isn't English, such as `lang="am"`.
