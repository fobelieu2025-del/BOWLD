# BOWL’D – a healthy café in Madrid

BOWL’D is a **fictional** café website made for a school project. Visitors can browse the menu, build their own salad, grain bowl, açaí bowl or smoothie and watch it appear live, add things to a bag and go through a (mock) checkout.

> Everything about the café is made up: the name, address, phone number, email address, social media accounts, prices and dietary information. No real payment or personal data is collected or sent anywhere.

## Pages

| Page | What it does |
| --- | --- |
| **Home** | Logo, two picture cards (Menu and Build Your Own) and links to the mock social pages. |
| **Menu** | Choose Bowls, Drinks or Bites. Drinks can be filtered by type, and every category can be filtered by dietary needs. |
| **Build Your Own** | Three steps: *Choose* (Bowls or Drinks), *Pick* (salad, grain bowl, açaí bowl or smoothie) and *Build* (choose ingredients and watch the live preview). |
| **Checkout** | Review the bag, change quantities, fill in a name and pick-up time. A mock order – nothing is sent. |
| **About** | Who we are and what we want. |
| **Contact** | Address, opening hours, email, phone and an OpenStreetMap map. |
| `social/` | Four stand-alone mock pages showing what the café’s Instagram, TikTok, Facebook and Pinterest could look like. |

## How to run it

No build step and no installs are needed.

1. Download or clone the repository.
2. Open `index.html` in a browser (double-click it).

Or serve it locally: `python3 -m http.server`, then visit `http://localhost:8000`.

It also works on **GitHub Pages**: *Settings → Pages → Deploy from branch → `main` / root*. The map and the fonts need an internet connection.

## Project structure

```
index.html        All pages of the site (each page is a <section class="view">)
styles.css        All styling for the main site
script.js         All behaviour and the menu / ingredient data
assets/           Pictures (see assets/README.md)
social/           The four mock social media pages (own HTML + social.css)
README.md         This file
CREDITS.md        Sources, licences and AI disclosure
```

## How the code works (short version)

- **One page, several views.** `index.html` contains every page as a `<section class="view">`. `script.js` reads the part of the address after `#` (for example `#menu`), shows the matching section and hides the others. Because it is a plain `#` link, the back button and bookmarks work.
- **Data first.** The menu and ingredients live in tables at the top of `script.js` (`MODES`, `SIGNATURES`, `CATEGORIES`, `DIET_FILTERS`). The pages are built from these tables, so adding a menu item means adding one entry rather than editing HTML.
- **The live preview is a stack of pictures.** Every ingredient has a transparent image (`assets/layer-*.webp`). When you pick something, its layer is added on top of the others in the right order (`layersFor()` and `paint()`). Toppings are pulled toward the middle so they overlap and look piled up, and smoothies are tinted by the boosters you choose.
- **Condensation.** The droplets on a glass fade in two minutes after the drink first appears, as if it is getting colder.
- **The bag** is saved in the browser’s `localStorage` (key `bowld-bag`), so it survives reloading the page. If storage is blocked, the bag still works until the page is closed.
- **Filters** on the Menu page are real checkboxes inside a small panel, so they work with a keyboard and screen readers.
- **Phones.** Below 760px the navigation turns into a hamburger menu, and the builder’s preview sticks to the top of the screen.

## Accessibility

- Semantic HTML (`header`, `nav`, `main`, `section`, `footer`, `fieldset`/`legend`) and a “Skip to main content” link.
- Every interactive element works with the keyboard and shows a visible focus outline.
- Pictures have text alternatives; decorative pictures use empty `alt` text.
- Text and background colour pairs reach at least 4.5:1 contrast (WCAG AA); most are well above it.
- Animations are reduced when the visitor’s system asks for less motion.
- Details such as “(opens in a new tab)” are announced for links that leave the page.

## Credits and AI disclosure

See [`CREDITS.md`](CREDITS.md).
