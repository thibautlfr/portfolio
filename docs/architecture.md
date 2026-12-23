# Architecture

How the V2 site is organised and the conventions every change follows. Read this before adding code; read [`content.md`](content.md) before adding content, and [`design/system.md`](design/system.md) before touching the visuals.

## Stack

Astro 7, static output, deployed to GitHub Pages from `main`. TypeScript strict. Native CSS on Radix Colors, no CSS framework, no UI framework. Page transitions run through Astro's `ClientRouter`, so navigation between pages stays in one document. Every dependency is listed with its reason in the [dependencies table](#dependencies).

## Source tree

```
src/
├── content.config.ts         # Collection schemas: the single source of truth for content shape
├── content/                  # One folder per entry, its assets beside it, in English and French
│   ├── projects/<slug>/      # index.mdx, index.fr.mdx, cover, preview video
│   │   └── _template/        # Copy this folder to add a project (ignored by the loader)
│   ├── playground/<slug>/    # index.md, index.fr.md, thumbnail, preview video
│   ├── artworks/<slug>/      # index.md, index.fr.md, image
│   └── notes/<slug>/         # index.mdx, index.fr.mdx and any assets
├── i18n/
│   ├── locales.ts            # The languages, the path from a page to its other language, the Open Graph path
│   ├── ui.ts                 # Every piece of UI copy, English and French, typed key for key
│   └── content.ts            # Collections as a page in one language reads them (the French file over the English entry)
├── data/
│   ├── profile.ts            # Identity, contact, location, socials, stack, legal: typed, read by pages and JSON-LD; localProfile() for French
│   ├── legacy-redirects.ts   # V1 URLs sent to the home page (read by astro.config.ts)
│   └── design-system.ts      # What /design-system/ says about each token, pair and component (never the values)
├── assets/
│   ├── fonts/                # Instanced and subset woff2 files (see Fonts)
│   └── images/               # Site-level images: portrait, avatar, static shader frame
├── layouts/
│   └── BaseLayout.astro      # Document shell: head, skip link, main, footer (no header by design; inner pages pin their breadcrumbs)
├── components/
│   ├── seo/                  # SeoHead, JsonLd
│   ├── site/                 # SiteFooter, SkipLink, Breadcrumbs, LanguageSwitch, LanguageHint
│   ├── ui/                   # Small shared pieces: Sheet, Cell, Media, LoopMedia, ZoomMedia, ScrambleText, FactList, TagList, CodeText, ArticleBody, SectionIndex
│   ├── design-system/        # Parts of the design system page: ColorRole, ContrastPair, TokenList
│   ├── home/                 # One component per home section: Hero, WorkSection, ProjectRow, AboutSection, TestimonialSection, PlaygroundSection, ArtworkSection, NotesSection, ContactSection
│   ├── project/              # Case study parts: ProjectBrief (decisions and figures), ProjectIndex (the list of every project)
│   ├── note/                 # NoteListItem
│   ├── mdx/                  # Components available inside MDX bodies: Figure, Video
│   └── demos/                # Live demos, each imported by the one entry it belongs to: LensDemo
├── lib/                      # Plain TypeScript, no Astro imports where avoidable, unit tested
│   ├── content.ts            # Queries: draft filtering, featured and order sorting, in one place; mergeTranslation
│   ├── language-hint.ts      # Whether an English page offers its French version
│   ├── media.ts              # Resolves colocated videos to built URLs
│   ├── css-tokens.ts         # Reads custom properties out of the token stylesheets
│   ├── contrast.ts           # WCAG contrast between two colours
│   ├── design-system.ts      # The model of /design-system/: tokens, colour roles, measured pairs
│   ├── og-colors.ts          # The Open Graph images' colours, compared to the tokens by a test
│   ├── seo/json-ld.ts        # Builders for ProfilePage, Person, projects, notes, BreadcrumbList
│   ├── transition-direction.ts # Whether a page sits above or below another
│   └── format.ts             # Dates, in either language
├── scripts/                  # Client-side behaviour, one folder or module per feature
│   ├── hero-shader/          # boot.ts (inlined by the build, decides when), index.ts, renderer.ts, warp.frag
│   ├── loop-video.ts         # Project and playground previews: play on mouse hover or keyboard focus
│   ├── project-index.ts      # The list of projects: the cover follows the cursor and slides to the next one
│   ├── scramble.ts           # Mono data resolves when pointed at (handles, coordinates)
│   ├── lens-demo/            # The 3D carousel's fragment shader, live, its uniforms on sliders
│   ├── back-link.ts          # A breadcrumb back to the previous page acts as history.back()
│   ├── transition-direction.ts # A page transition follows the site's tree: up is back, down is forward
│   ├── desktop-room.ts       # Framed in the desktop room: Escape passed on, counted once seated
│   ├── image-viewer.ts       # Case study covers, gallery and body figures open larger in a dialog
│   ├── analytics-opt-out.ts  # The legal notice's switch that stops Umami for this browser
│   ├── language-hint.ts      # The one-time offer of the French page
│   └── section-index.ts      # The list of sections beside a long read marks the one being read
├── styles/
│   ├── global.css            # Layer order and imports, nothing else
│   ├── tokens/               # color, typography, space, layout, motion
│   ├── base/                 # reset, elements, prose, transitions
│   └── utilities.css         # visually-hidden and the card link, nothing else unless it earns its place
└── pages/
    ├── [...locale]/          # Every page served in both languages: English at the root, French under /fr/
    │   ├── index.astro
    │   ├── legal-notice.astro
    │   ├── work/index.astro  # Every project; the home page shows the featured ones
    │   ├── work/[slug].astro
    │   ├── notes/index.astro
    │   └── notes/[slug].astro
    ├── 404.astro             # One page for every missing address, in both languages
    ├── design-system.astro   # The design system, read from the tokens at build time, English only
    ├── [mediakit].astro      # Composition page for project media, dev only (see Project media)
    ├── rss.xml.ts, robots.txt.ts, llms.txt.ts   # English only
    └── og/[...path].png.ts   # Open Graph images, rendered at build time, one per page and language
```

Outside `src/`: `astro.config.ts`, `public/` (CNAME, `.nojekyll`, the CV under `public/cv/`), `media/` (see [Project media](#project-media)), `docs/`, `.github/workflows/`.

## Conventions

**Naming.** English everywhere in the code, file names, folders and slugs included, French pages too. Components in PascalCase, one per file. TypeScript modules, folders, routes and slugs in kebab-case. The `@/*` alias points to `src/*`.

**Components.** Small and single-purpose, with an exported `interface Props`. A component never holds copy or data: UI copy comes from the dictionary (`src/i18n/ui.ts`), content from collections, identity from `profile.ts`. Any logic beyond a `map` or a simple condition moves to `src/lib`, where it is tested.

**Content, presentation, behaviour.** Content in `src/content` and `src/data`; presentation in `.astro` components and CSS; behaviour in `src/scripts`. Scripts find their elements through `data-*` attributes, never through class names. Component variants go through custom properties (for example `--cell-span`), not modifier soup.

**Comments** explain why, never what. No dead code: knip runs in CI.

## Languages

The site is in English and French. English is at the root, French under `/fr/` with the same slugs (`/fr/work/youbook/`), through Astro's i18n routing with `prefixDefaultLocale: false`, so no English URL moved. `/design-system/`, the media kit, `llms.txt` and the RSS feed stay in English.

- **Pages.** A page served in both languages lives in `src/pages/[...locale]/`: its `getStaticPaths` lists one path per language (`localeStaticPaths`, or `localeParam` for pages with a slug), and it reads its language with `localeOf(Astro.url)`. It passes `locales` to `BaseLayout`, which sets `<html lang>`, the `hreflang` alternates, `og:locale` and the switch; a page that leaves `locales` out exists in English only.
- **UI copy.** `useTranslations(locale)` returns `t(key, values)` over `src/i18n/ui.ts`. English is the reference: a key missing in French fails `astro check`, and a test checks that every key is written and keeps the same `{placeholders}` in both. French copy uses a narrow no-break space (`\u202f`) before `: ; ? !`.
- **Content.** Each entry has a French file beside its English one (`index.fr.mdx`), loaded as a collection of its own (`projectsFr`, `notesFr`…) with the entry's id. It holds only what reads differently: titles, summaries, decisions, figure labels, link labels, `alt` texts and the body. `getLocalizedCollection(collection, locale)` lays it over the English entry (`mergeTranslation`: objects key by key, lists of objects item by item, lists of words replaced whole) and `renderLocalized` renders its body. `src/lib/translations.test.ts` fails when a published entry has no French file. Media are shared: only their `alt` texts are translated.
- **Identity.** `localProfile(locale)` returns the profile with its French role, positioning, availability, mobility, credits, `alt` texts and the recommendation as Nicolas Péridont wrote it.
- **Machines.** One Open Graph card per page and language (`ogPath`), `inLanguage` in the structured data, and the sitemap lists each page's other language.
- **Finding the other language.** No redirect: GitHub Pages has no server, and a script redirect hurts search engines and visitors whose browser language is not their reading language. The `LanguageSwitch` (`EN / FR`) sits beside the role in the hero, at the end of the breadcrumb bar and in the footer, and leads to the same page in the other language. On an English page, `LanguageHint` offers the French page once to a browser whose first language is French; `?lang-hint` in the address forces it, to check it.

## CSS

- Global styles live in cascade layers: `@layer reset, tokens, base, layout, utilities;`.
- Component styles are Astro scoped styles, unlayered, so they win over the base on purpose.
- Two token levels. Radix primitives (`--teal-9`) are only read by the token files. Everything else uses semantic tokens: `--color-text`, `--color-surface`, `--color-line`, `--font-title`, `--step-3`, `--space-4`, `--duration-quick`, `--ease-snap`. Names are chosen to be extracted as they are into a design system.
- No raw values: Stylelint with `declaration-strict-value` rejects literal colours, font sizes, spacing, durations and z-indexes outside `src/styles/tokens/`.
- Light theme only; `color-scheme: light`. A dark theme is one more token file.
- Code blocks use Shiki's `dark-plus` theme (`astro.config.ts`), VS Code's default dark theme, in the system's monospace (`--font-code`): the one place the site does not set its own colours, so a developer reads the code at a glance.

## Fonts

Five OFL faces (see [`design/direction.md`](design/direction.md)). The upstream files are variable and much heavier than what the site uses, so they are instanced and subset once with fonttools and committed to `src/assets/fonts/`:

- Archivo, weight 800 and width 125%, subset to the glyphs of the name.
- Stack Sans Notch, weight 700, subset to the glyphs of the email address.
- Stack Sans Headline (700) and Text (300 to 600: light for running text, 600 for its bold), Latin subset.
- Fragment Mono, Latin subset.

`scripts/fonts.sh` documents and reruns the process (`uvx --from fonttools`, no project dependency). Astro's Fonts API serves them through the local provider, generates metric-adjusted fallbacks, and preloads the faces of the first viewport: body text everywhere, the wordmark and the email on the home page, Headline on inner pages. Every face swaps in: `font-display: optional` was tried for body text and mono and kept Arial and Courier New on screen on most visits.

## Client JavaScript

As little as possible. Each script is isolated, justified here, and loaded as late as possible.

| Script                 | Why                                                                        | Loaded                                                                                                                                                      | Budget      |
| ---------------------- | -------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- |
| `ClientRouter`         | Page transitions that do not flash                                         | Module on every page (5.7 KB)                                                                                                                               | 6 KB gzip   |
| `hero-shader`          | The signature domain warp                                                  | Boot step minified and inlined by the build (no request); the module (2.6 KB) after `load`, the largest paint and idle                                      | 6 KB gzip   |
| `loop-video`           | Project and playground previews on hover                                   | Module, on pages with a preview                                                                                                                             | 1 KB gzip   |
| `project-index`        | The cover of the project pointed at, on the list of projects               | Module, `/work/` only; does nothing until a mouse or the keyboard reaches a row                                                                             | 1.5 KB gzip |
| `scramble`             | Handles and coordinates resolve on hover                                   | Module, home page and design system page                                                                                                                    | 1 KB gzip   |
| `back-link`            | A breadcrumb back restores the previous page                               | Module                                                                                                                                                      | 1 KB gzip   |
| `transition-direction` | A step up the tree transitions as a step back                              | Module on every page                                                                                                                                        | 0.5 KB gzip |
| `desktop-room`         | Framed in the desktop room: Escape stands up, the visit counts once seated | Module on every page; binds only inside an iframe                                                                                                           | 0.6 KB gzip |
| `image-viewer`         | Project images seen larger                                                 | Inlined, case studies and notes with figures (1 KB); the large image on opening                                                                             | 1.5 KB gzip |
| `section-index`        | The section being read, beside a long read                                 | Module, case studies and notes with sections                                                                                                                | 1 KB gzip   |
| `lens-demo`            | The shader a note explains, to play with                                   | Module, on that note only; WebGL starts when the demo nears the viewport (2.4 KB, shader included)                                                          | 3 KB gzip   |
| `analytics-opt-out`    | Stop Umami for this browser                                                | Inlined by the build, legal notice only (0.4 KB)                                                                                                            | 1 KB gzip   |
| `language-hint`        | Offer the French page once                                                 | Module on English pages that exist in French; remembers the answer in `localStorage`                                                                        | 0.5 KB gzip |
| Umami                  | Cookieless analytics                                                       | `defer`, third party; counts visits on the production domain only (`data-domains`), and in the desktop room only once the visitor sits (`data-before-send`) | 2.3 KB      |

**Page transitions.** Astro's `ClientRouter` fetches the next page and swaps it into the current document inside a View Transition. Native cross-document View Transitions were tried first and dropped: Vivaldi showed a flash on every click, which same-document transitions do not have. The cost is the router's script and the loss of the Content Security Policy, which Astro does not support with the `ClientRouter`; for a static site with no form, account or user content, the policy protected little. The animation itself, the sheet, is in `src/styles/base/transitions.css`: the next page slides up over the current one, and going back lifts it off. Back means up the site's tree as well as back in the history: `transition-direction` sets the router's direction when one page is the other's parent, so the breadcrumb from a note to the list of notes lifts the note off even when the visitor came from the home page. View transitions are judged on a production build (`pnpm build && pnpm preview`): in dev, Vite re-injects every page's styles with JavaScript after the first render, which makes them flash.

**Scripts under the router.** A bundled module runs once per visit, not once per page. A script that binds to elements of the page binds again after `astro:after-swap` (or `astro:page-load`), and a script that keeps running stops on `astro:before-swap`: the hero shader disposes of its WebGL context there. Inline scripts run again on every page that contains them.

Scroll reveals use CSS scroll-driven animations behind `@supports`.

## Project media

Covers, preview loops, body figures and playground thumbnails are drawn in the site's art direction (see [`design/system.md`](design/system.md#images)), on one development page, `/media-kit/` (`src/pages/[mediakit].astro` and `src/scripts/media-kit.ts`). It reads the real tokens, fonts and components, so a piece of media cannot drift from the site. It exists only under `astro dev`; its script is loaded as it is from the dev server, so a build carries nothing of it.

The page composes one piece at the ratio of its `ratio` parameter, filling the window, in one of two ways:

- `src`: a capture (image or video) set in the sheet, a white cell with a hairline on the ground, with optional `data` items in mono under it.
- `scene`: a scene module, a plain ES module that receives the canvas, the colour roles, the shader's palette (`src/scripts/hero-shader/palette.ts`), the font stacks and the type scale, and draws the piece at any time `t`. Opened without `render`, it plays live.

Each entry's sources live in `media/<slug>/`: `media.mjs`, the recipe (captures to take, outputs to write next to the entry), and its scenes. A scene imports the project's own published package from a CDN at a pinned version, never from `package.json`. The rendering itself (headless Chrome through `playwright-core`, then ffmpeg) runs from Thibaut's private `studio` repository, with the Claude Code skills that drive it, so it adds no dependency here; it reads the specs of [`content.md`](content.md#images-and-video) at every run. The same page renders what is made around the site (profile banners, social previews, post images, documents' colours), whose recipes live in `studio`: the media kit's `kit-wordmark`, `kit-tags`, `kit-status` and `kit-address` classes are there for them. `media/` holds the portfolio entries' recipes only; it is formatted and linted with the rest, and ignored by knip.

## Design system page

`/design-system/` (`src/pages/design-system.astro`) is public, indexed, and generated: `src/lib/design-system.ts` imports the token stylesheets and Radix's scales as text (`?raw`), `src/lib/css-tokens.ts` reads their custom properties, and the page paints each specimen with the token it names. The hex values, the type ranges, the spacing and the durations are never written by hand. `src/lib/contrast.ts` measures every colour pair at build time against WCAG 2.2 AA.

Only what a token is for is written by hand, in `src/data/design-system.ts`, and `src/lib/design-system.test.ts` keeps the two in step: it fails when a token has no entry or an entry has no token, when a pair the system uses fails AA, when a pair it refuses starts to pass (the refusal would be stale), when a shared component of `ui/` or `site/` is undocumented, and when the Open Graph images' literal colours (`src/lib/og-colors.ts`) differ from the stylesheets. Vitest returns an empty string for stylesheets by default, so `vitest.config.ts` lets the token files and Radix's through.

The page ships no script of its own: the breadcrumb and the scramble demo bring theirs.

## Tooling

| Script                         | Runs                                              |
| ------------------------------ | ------------------------------------------------- |
| `pnpm format` / `format:check` | Prettier with the Astro plugin                    |
| `pnpm lint`                    | ESLint: typescript-eslint and eslint-plugin-astro |
| `pnpm lint:css`                | Stylelint, including the no-raw-value rule        |
| `pnpm lint:unused`             | knip: unused files, exports and dependencies      |
| `pnpm check`                   | `astro check`, zero errors and zero warnings      |
| `pnpm test`                    | Vitest on `src/lib`                               |
| `pnpm verify`                  | All of the above, in CI order                     |

eslint-plugin-jsx-a11y is left out: it does not support ESLint 10, which eslint-plugin-astro requires. Accessibility is enforced by Lighthouse CI on every pull request and by the axe audit of Phase 5.

CI (`.github/workflows/ci.yml`) runs `verify`, then `build`, then Lighthouse CI with budgets on every pull request and on every push to `main`. The deploy job runs on a push to `main` only, after the same checks, and refuses to ship if `src/content` still contains lorem ipsum. A ruleset protects `main` and `v2`: changes land through a pull request whose `verify` check passed, with no force push and no deletion.

## Dependencies

| Package                                                                                                                                                                                                                                                       | Why                                                       | Ships to the client |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- | ------------------- |
| `astro`                                                                                                                                                                                                                                                       | Framework                                                 | no                  |
| `@radix-ui/colors`                                                                                                                                                                                                                                            | Colour scales behind the tokens                           | CSS only            |
| `@astrojs/mdx`                                                                                                                                                                                                                                                | `Figure` and `Video` inside case studies                  | no                  |
| `@astrojs/sitemap`, `@astrojs/rss`                                                                                                                                                                                                                            | Official, small                                           | no                  |
| `satori`, `@resvg/resvg-js`                                                                                                                                                                                                                                   | Open Graph images at build time                           | no                  |
| Dev: `typescript`, `@astrojs/check`, `prettier`, `prettier-plugin-astro`, `eslint`, `typescript-eslint`, `eslint-plugin-astro`, `stylelint`, `stylelint-config-standard`, `postcss-html`, `stylelint-declaration-strict-value`, `knip`, `vitest`, `@lhci/cli` | Each one makes a rule of this file checkable by a machine | no                  |

Not used on purpose: Tailwind (the tokens are the system), GSAP (CSS covers the motion), Three.js or OGL (one fullscreen triangle in raw WebGL2), any UI framework.

## Git

`main` is what is published: a push to `main` deploys. `develop` follows `main` and is where work starts: every change is a feature branch cut from `develop` and merged through a pull request, whose `verify` check must pass. After a deploy, `develop` is brought back up to date from `main`, so the next branch starts from what is in production. Small commits in English, conventional prefixes (`feat:`, `fix:`, `chore:`, `refactor:`, `docs:`).
