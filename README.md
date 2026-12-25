# Punggol in Plain Sight

An illustrated web trail about one question: what should a town put underground, and what should everyone get to see? Visitors open a miniature Punggol, choose one of six places and look beneath the surface. It needs no server, account, camera or location.

This is a student concept for the HDB Sustainability Trails project. It is not an official HDB guide.

![The town model](docs/screenshots/town.png)

More screenshots: [N2 cutaway](docs/screenshots/n2-cutaway.png), [W2 eco-drain](docs/screenshots/w2-eco-drain.png), [phone, N2](docs/screenshots/phone-n2.png), [phone, town](docs/screenshots/phone-town.png).

## Run it

You need Node.js 22.12 or later (built and tested on Node 24).

```
npm install
npm run dev
```

Open the address that Vite prints.

| Script | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Type check, then production files in `dist/` |
| `npm run serve:subpath` | Serves `dist/` at `http://127.0.0.1:4188/trails/punggol/`, as a static host with a subpath would |
| `npm test` | Content, routing, storage and camera tests |
| `npm run test:e2e` | Browser tests against `dist/`, so build first |
| `npm run check` | Build and all tests |

The browser tests use the installed Microsoft Edge. Set `PW_CHANNEL=chrome` to use Chrome instead, or set it to an empty value to use Playwright's own Chromium after `npx playwright install chromium`.

`dist/` works from any static host and any folder, because asset paths are relative and routes use the hash. It must be served over HTTP; opening the file directly will not work.

## Put it online

`.github/workflows/pages.yml` builds, tests and publishes the app to GitHub Pages on every push to `main`. In the repository, set **Settings > Pages > Source** to **GitHub Actions**. If the first run failed because Pages was off, open **Actions** and run it again. The published site is public.

## Links you can share

- `#/stop/N2` opens a stop. Add `?mode=student` or `?mode=educator` for a pathway. A shared link always starts before the answer.
- `#/compare`, `#/notes`, `#/worksheet/waterway`, `#/worksheet/northshore`

## Three-minute demo

1. **0:00** Click the tall Northshore block (N2). Ask where yesterday's rubbish went. Choose **Go to the residential block**, then **Look inside the block**.
2. **0:30** Choose **Reveal the waste route** and step to the collection point. Ask who still needs to separate recyclables, then answer it on screen.
3. **1:10** Go back to town and open the Cube (W1). Let the audience choose a pipeline or a waterway. Try the other one, then compare them side by side.
4. **2:00** Continue to W2. Choose **Make it rain**, then **Look under the path**, and follow the drop. Select the aerator to show it does a different job.
5. **2:35** Switch to **Educator** and choose **Show teacher notes**. Ask what the audience would put underground in their own neighbourhood.

Before presenting, open **Field notes** and clear them so the count starts at zero.

## Edit the content

All visitor copy lives in `src/content/punggol.content.json`. The original `punggol.content.json` in the project root is unchanged, and a test confirms that the live file still contains its copy. If you change the original wording on purpose, update both files.

- `trails[].stopIds` sets the order. `stops[].kind` picks the scene in `src/scenes/`.
- `sourceIds` decides which references a stop shows. Records are in `sources`. A `linkNote` adds a visible warning beside a link.
- `teacherNote` appears only when an educator asks for it. `studentPrompt` appears after the activity and on the worksheet. Use `worksheetPrompt` where the student prompt would give away the answer.
- A few labels and scene descriptions sit beside their drawings in `src/scenes/`.

## Where things are

`src/art` holds the drawings, `src/scenes` the six activities, `src/pages` the town, exhibit shell, comparison, field notes and worksheet, `src/components/Stage.tsx` the scene camera and labels, and `src/state` the routes and saved progress. The browser stores only the pathway and discovered stop IDs, under `punggol-in-plain-sight:v1`.

## Credits

- All illustrations are original inline SVG drawn for this project. There are no photographs, and nobody shown is a real person.
- Fonts: Fraunces and DM Sans, bundled through Fontsource under the SIL Open Font License 1.1.
- Built with React, TypeScript and Vite.

## Checks

Last run on 25 December 2026, on Windows 11 with Node 24 and Microsoft Edge: all 15 unit tests and all 75 browser tests passed, and the production build succeeded.

| Check | How it was tested |
| --- | --- |
| A1 | Browser test at 360 px with touch: both routes, all six activities, no location, camera or notification request |
| A2 | Browser tests from the block and from the list by keyboard, with replay and a single count |
| A3 | Browser tests of W1 in both orders |
| A4 | Browser tests with normal and reduced motion |
| A5 | Browser tests of the short stops, filters and six discoveries |
| A6 | Browser tests of pathway switching, all six shared links and worksheet text. Printed layout checked by eye |
| A7 | Unit and browser tests of reload, replay, reset, blocked and corrupted storage |
| A8 | Automated check of every activity state at 320, 360, 720, 768, 1100 and 1440 px for clipping, overlap and target size. Focus test, axe scan and screenshot review. The 720 and 320 px widths stand in for browser zoom |
| A9 | Browser test under a subpath. Every cited link was opened on 25 December 2026. S4 and S5 were replaced, see below |

Not tested: real phones, screen readers, Firefox, Safari, a physical printer, and use by real visitors.

## Before public release

**Replaced references.** Two addresses in the handover returned "page not found" on 25 December 2026. The live content file now uses pages that open and support the copy. The team should confirm the choice.

- S4, Treelodge@Punggol design, now points to HDB's Treelodge@Punggol brochure. It calls the Eco-Deck the landscaped roof of the car park, and its section drawing shows the car park beneath.
- S5, Northshore Residences precinct panel, has no working copy, so N2 no longer cites it. Its record stays in the data file. N2 cites these instead:
  - S15, Ministry of National Development, 2024: suction through underground pipes, collection from one central location, and Punggol among the towns that have it.
  - S16, National Environment Agency, 2017: all new HDB flats since the 2014 announcement have recycling chutes beside the refuse chutes, with openings on each level.
  - S17, HDB, 2014: the first Punggol Northshore housing projects would include the system. This was a plan. No page we found confirms the finished system in a named Northshore block. The team saw the pipe there, so ask the guides for something to cite.

**What the team saw.** N2 follows the team's visit, not a published source. The part of the waste pipe that they saw runs along the side wall of the basement car park, where it can be reached for maintenance. The first scene shows that pipe, and the bag later travels through it. The rest of the route, from the car park to the collection building, is illustrative. This replaces the handover wording "underground pipe" in the N2 reveal and second step. The published sources describe the wider system as underground.

The team also recalls that Treelodge, an older precinct, has no such system. HDB's brochure lists two rubbish chutes there and does not mention one. The app makes no claim either way.

**Copy to verify.** The prototype adds text that was not in the handover: glossary entries, prediction questions, "Read a little more" passages, the aerator text, the order of places in the N1 route, the dragonfly's needs, and the courtyard activity. Check these and the exact route with the guides.

**Held back, as the handover asks.** Nothing in the app mentions negative ions, playground rankings, façade material, Treelodge lift energy or car park fan controls. It gives no measured savings. It says that recyclables have a separate chute and does not show where that chute leads.

**Limits of the drawings.** The town and sections are illustrative. They are not to scale and are not a map to walk by.
