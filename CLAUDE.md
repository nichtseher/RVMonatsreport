# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project

**RV Monatsreport ("RV Mobil")** – a barrier-free (screen-reader-optimized) Progressive Web App that replaces a company-internal Excel monthly report for field-service employees. Product goal: let field staff enter counts, notes, and working time *immediately after an appointment* (mobile-first, no laptop needed) so numbers don't have to be reconstructed from memory at month-end. See `README.md` for the German user-facing feature description.

The UI is German and addresses the user formally ("Sie"). Spoken announcements and help texts are user-facing product surface — write them in that register.

**Non-negotiable constraint: serverless / GDPR ("DSGVO").** All report data lives only in the browser (`localStorage` for settings, IndexedDB via `idb-keyval` for the report + archive). There is no backend API and must not be one — `server.ts` only serves static files and security headers, it never touches user data. Any new feature that would send report data to a server, third-party API, or external font/CDN breaks this constraint. Device-to-device sync intentionally uses only QR codes / copy-paste text codes / WebRTC with `iceServers: []` (no STUN/TURN) — never add a relay/signaling server for sync.

## Commands

```bash
npm install
npm run dev        # tsx server.ts — dev server on http://localhost:3000 (Express + Vite middleware, HMR)
npm run lint       # tsc --noEmit (covers src/, scripts/, tests/); no ESLint config
npm run check      # tsx scripts/pruefen.ts — 456 checks (measured 2026-11-30), no test framework
npm run check:ui   # playwright test — 1629 UI/a11y checks over three profiles (817 run, 812 skipped by profile), ~36 min (measured 2026-11-30) (starts the dev server itself)
npm run check:breite # the FULL responsiveness matrix (3 templates × 14 views × 6 widths × 3 font sizes, Chromium + WebKit, with content, ~37 min); the gate (check:ui) runs a slim subset of it (126 cases)
npm run check:prod # builds, then playwright against `vite preview` of dist/ — the BUILT app, with the CSP, minified, with the service worker (4 cases, ~26 s). In the deploy workflow since 0.9.72 as the step "Gebauten Stand pruefen" between "Build Application" and "Setup Pages" (same call, without building twice).
npm run build      # vite build + scripts/csp-pruefen.ts + esbuild bundles server.ts -> dist/server.cjs
npm run start      # node dist/server.cjs — serve the production build
```

`npm run check` covers the pure functions where a mistake does real damage: sync merge (including the per-field timestamps), Excel sum formulas, working-time math across midnight, backup encryption, and a scan of the whole project for double-encoded characters and BOMs (only `src/` until 0.9.33 — the one real find sat in `vite.config.ts`, right next to it). Add cases there rather than writing another throwaway script. `scripts/checks/kodierung.ts` has **no allowlist any more**: the one deliberate mojibake lived in the 0.7.0 changelog entry, and that entry became one line with the shorter changelog policy in 0.9.40. An exception without a case is an open door.

`npm run check:ui` (added 0.9.18) covers what a pure-function check cannot: horizontal overflow at 360 px across all three font sizes, WCAG 2.5.5 target sizes (**one threshold, 44 px, for everything** — see the target-size note at the end of this file), an axe-core pass per view, and — since 2026-09-02 — a `color-contrast` pass per view in each of the three non-default colour schemes. That last axis exists because the plain axe pass runs without `data-theme` and therefore only ever saw the default scheme: the two high-contrast schemes, the ones built for this app's users, were the only part not continuously covered. Set the scheme through `localStorage` as the tests do, never by writing `data-theme` by hand — the app also sets `data-dark`, which drives Tailwind's `dark:` variants, and setting only one produces a combination that never occurs in the running app. It runs **serially on purpose** — with parallel workers, 9 of 30 checks failed erratically because concurrent page loads tore the execution context out from under Vite's on-demand transforms; the same checks passed with one worker. Three device profiles: `handy` (360×780, `hasTouch`, `isMobile`), `schreibtisch` (1280×900) and `handy-webkit` (same 360×780, but WebKit — the engine the colleagues' iPhones actually run). **Measuring by hand at 360 px is not the same as checking the app**: on 2026-09-02 a hand sweep across all five views and three font sizes found nothing, and the gate then found three targets under 44 px in the `schreibtisch` profile on its first run. Do not run `check:ui` while editing files — Playwright reuses a dev server that is already running (`reuseExistingServer`), and a save during the run tears the execution context out of the page. That failure reads as an axe violation and is not one. Note that Playwright's device emulation really does flip `@media (pointer: coarse)` — the ROADMAP long assumed those branches were untestable, which was true only for a resized browser window. `tests/oberflaeche.spec.ts` proves it rather than asserting it.

**A hand-maintained list of states is not a safety net — it has been forgotten three times.** `EINSTIEGE` missed `ManageModal` entirely (0.9.18–0.9.21, three versions measuring the wrong view), `ZUSTAENDE_MIT_SCHRIFT` missed the first-run wizard in the very version that introduced the list and told the reader to keep it current, and `RUECKFRAGEN` missed the seventh confirmation on 2026-09-12 while its own DEVLOG entry claimed "all six". Every time the run stayed green, because a gate measures what its list names and cannot notice an omission. The answer is a counting check that compares source against list — `scripts/checks/zustandsdeckung.ts` counts `useState` switches, `scripts/checks/rueckfrage.ts` counts `setConfirmRequest` call sites against `RUECKFRAGEN` (fourteen at 0.9.77, ten since 0.9.33; it reported the three missing entries itself on the first run). **Add one whenever you add a list.**

**And a view is not the smallest thing that goes unchecked — a state inside it is.** Eight times now the defect has sat one level below what `?tab=` or a menu click reaches: `manage`, the time-clock forms, the sync states, the archive with content, the form states, the first-run wizard, the shift log, and — in 0.9.32 — the confirmations. The last one is the sharpest example of the pattern, because 0.9.22 had already written down that no check ever opened a `ConfirmDialog`, and it stayed that way for ten versions. When you add a state that a `useState` switch or a click produces, add it to the matching `*_ZUSTAENDE` list in `tests/oberflaeche.spec.ts`; `scripts/checks/zustandsdeckung.ts` counts the switches so a new one cannot pass unnoticed.

**The app has thirteen views, not five.** `activeTab` takes thirteen values (eleven until 0.9.36 added `bestand`, twelve until 0.9.47 added `erklaerung`); only six are reachable through `?tab=` (the switch in `App.tsx` accepts exactly those). The other seven — `manage`, `help`, `sync`, `backup`, `carryover`, `changelog`, `erklaerung` — have to be clicked, and that is precisely why they went unchecked until 2026-09-02. `ManageModal`, `HistoryModal`, `StatsModal` and `TimeModal` are **not dialogs** despite their names; they are full views. Covering the six behind their entry points found six real defects on the first run, four of which hit the target group directly (keyboard-unreachable scroll region, two reflow failures at "Extra groß", a shrunken back button). When you add a view, add it to `EINSTIEGE` in `tests/oberflaeche.spec.ts` — nothing else will notice it exists.

**And an entry in `EINSTIEGE` is not proof that the view is covered.** From 0.9.18 to 0.9.21 this file claimed all eleven were checked; ten were. The entry named "Formular anpassen" clicks a menu row in `A11yModal` and lands on a **submenu of the same name** — not a separate `activeTab` at all. `ManageModal` sits one level below it, behind "Eigene Felder löschen", and is headed "Formularfelder verwalten" (since 0.9.68: "Eigene Felder löschen" — every view heading now equals the menu entry that leads to it, via `AnsichtsKopf`). The test waited for the heading "Formular anpassen", found it immediately, and measured the wrong view for three versions. **Assert on a heading that only the intended view has**, and when a view needs two clicks, use the `dann` field. The first real run against `manage` produced six failures and five defects, including the keyboard trap that had been removed from `CarryoverModal` a week earlier.

**A container that scrolls sideways on purpose must say so** with `data-scroll-x="absicht"`; the overflow check treats every other `overflow-x: auto` as the accident it usually is.

**axe-core finds a subset of WCAG failures, never all of them.** A green run is not a conformance claim; the NVDA/VoiceOver pass is still what decides 1.0.

**And axe measures a page with a modal open in ways you will misread.** Two separate traps, both found on 2026-09-12 by the confirmation-dialog work:
- **`target-size` fires for background elements.** The backdrop is `bg-black/60`; a translucent layer does not count as obscuring for axe, but the opaque dialog card does. Wherever the card's edge crosses a row of buttons behind it, axe reports the remaining strip (measured: `217.2px by 17.5px` for a button that is genuinely 44 px tall) — and which row that is depends on line wrapping, so it fires on the CI runner and not locally, *even with the forced wide font*. That broke the 0.9.32 deploy. Scope the confirmation's axe pass with `.include('[role="alertdialog"]')`; the background is measured in its own right by `ANSICHTEN` and `FORMULAR_ZUSTAENDE`.
- **`color-contrast` is silently unavailable inside a modal.** Through the translucent backdrop axe cannot determine the effective background, so it reports `incomplete`, never `violation` — and `incomplete` is not what the contrast tests assert on. The dialogs were therefore never contrast-checked at all, which is exactly why the 0.9.22 bug (a confirm button at 1.00:1 in two schemes) had to be found by hand. Contrast inside a dialog needs its own computation that composites translucent layers over the first opaque ancestor; `tests/oberflaeche.spec.ts` has one.

**A camera can be supplied — "no camera" was never the blocker.** `--use-file-for-fake-video-capture=<file.y4m>` feeds Chromium a video as a webcam, **but only with `--use-fake-device-for-media-stream` alongside it**; the file flag alone yields `NotFoundError: Requested device not found` — the very message this project cited for three versions as proof the QR path was untestable. Resolution decides whether it works: at 640×480 with a 240 px QR only the short final chunk decoded; 800×600 with 460 px reads all of them. That is a property of the simulation, not of the app — but it does say that raising `CHUNK_SIZE` spends that margin.

The deploy workflow runs `lint`, `check`, `check:ui` and `npm audit` **before** building, so a failure leaves the previous version online. Anything not expressible in those (screen-reader behavior, real devices, camera flows) still has to be verified by hand — see below.

**Every push to `main` publishes to production immediately.** `.github/workflows/deploy.yml` runs `npm ci && npm run build` and publishes via `actions/deploy-pages` on every push — verified 2026-08-02: after a plain `git push origin main` (no `npm run deploy`), the workflow finished in ~33s and the live site served assets byte-identical to a local build. Never push work that isn't verified.

**But "~33s" is from before `check:ui` joined the gate — budget ~30 minutes.** Measured 2026-09-17: `e74c579` ran 20:28:25 → 20:51:57 (about 23 min); since the suite grew, the runs of 2026-09-26/27 took 24–30 min (`9946f78`: 30 min), and a local full `check:ui` took 26.3 min on 2026-10-02 and 33.6 min on 2026-10-10 (799 checks run), 35.5 min on 2026-11-30 (817 run; the suite keeps growing). The gate runs `lint`, `check`, **`check:ui`** and `audit` before building, and the UI run alone is ~26 minutes; since 0.9.72 the built `dist/` is checked once more (`check:prod`'s spec) before it is uploaded. Waiting 8 minutes and then finding the old bundle still live looks exactly like the lost deploy of 2026-08-08 and is nothing of the sort — that false alarm happened here. Poll the run's `status`/`conclusion` (authenticated, so the 60/hour cap does not bite), and only look at the served bundle once the run reports `completed success`.

**But a successful push does not guarantee a run was created.** On 2026-08-08 the push of `cc5f2b0` (0.9.8) reported `7aade11..cc5f2b0 main -> main` and no workflow run for that SHA ever appeared — checked against the last 12 runs, the list jumps straight from `7aade11` (0.9.7, 2026-08-03) to `63b11a9` (0.9.9, minutes after the 0.9.8 push). Cause unknown; Actions worked again for the very next push. 0.9.8 only reached production because 0.9.9 is a descendant and carried it along. **Confirm the run exists for the SHA you pushed** rather than assuming the push implies a deploy.

**Since 0.9.35 a failed deploy files its own report.** The workflow has an `if: failure()` step that opens a GitHub issue (or comments on the open one labelled `deploy-fehler`), because GitHub notifies repo watchers about issues on its own — the account-level workflow-notification setting is outside the repo and cannot be set from here. **The trigger is verified since 2026-09-15**: the failed deploy of `3101833` (0.9.45) opened issue #1 "Deploy fehlgeschlagen", labelled `deploy-fehler`, naming the SHA and the run URL. **What follows from that is a duty, not a comfort:** the workflow comments on the *open* issue carrying that label instead of opening a new one, so an issue left open turns the next failure into a comment under a headline everyone has already read. Close it once the deploy that follows is green — and check that it is, rather than assuming.

**And "it exists" is not "it worked" — check the conclusion.** On 2026-09-07 the deployment history showed that `f8ae712` and `e638f68` (both 2026-09-02) had runs, had deployment records, and carried the state `failure`: production had been sitting on `497fef3` for five days and nobody had noticed. Both died on the same step, `npm run check:ui`, with the same message — `Formular: per Tabulator nicht erreichbar — BUTTON"RV Archiv" | BUTTON"Optionen"` — a timing race that the loaded runner exposes and this machine does not. The DEVLOG entry for that commit reports a green local run, and it *was* green locally. **A green local gate is not a green deploy gate.** Two calls settle it; the second is the one that actually answers "what is live":

```
/actions/runs?per_page=5     -> status + conclusion per SHA
/deployments?per_page=4      -> then each statuses_url -> state (success | failure)
```

Job logs need authentication (403 without). The push credential works as a bearer token: `printf 'protocol=https\nhost=github.com\n\n' | git credential fill` yields it — never echo it, and read the log via `/actions/jobs/<id>/logs`. `npm run deploy` **is gone** (removed in 0.9.20, along with the `gh-pages` devDependency). It published to a `gh-pages` branch that has determined nothing since 0.9.2, and it read like the real deploy path — the ROADMAP called it a trap for anyone who believed it. The only thing that publishes is a push to `main`.

**Comparing the live build against a local one only works from a clean install.** The deploy builds from `package-lock.json`; a `node_modules` that has drifted from the lockfile produces different chunk hashes, which looks exactly like a broken deploy and isn't. Run `npm ci` before building the reference. (`npm ci` fails while the dev server is running — stop it first.)

The `gh` CLI is **not** installed here. Confirm a deploy through the public REST API instead, then compare the live bundle filename against `dist/assets/`:
`https://api.github.com/repos/nichtseher/RVMonatsreport/actions/runs?per_page=5`

**A rate-limited API answer is indistinguishable from a lost deploy — do not poll.** Unauthenticated requests are capped at **60 per hour** per IP. On 2026-09-07 a polling loop with no delay spent ~65 of them in two minutes; from then on the endpoint returned `{"message":"API rate limit exceeded …"}` with no `workflow_runs` key, and the checking script duly reported *no run for this SHA* — the exact symptom of the genuine 2026-08-08 failure documented above. Acting on that (pushing again, raising an alarm) would be acting on a non-measurement. Poll at 30 s or slower, count the calls, and **treat a missing `workflow_runs` key as an error, never as an empty result**.

The way around it needs no quota at all, and measures the thing that actually matters — what is being served. Fetch the live `index.html`, take the asset filename out of it, fetch that bundle, and grep it for a marker that only the new version has (or, for a removal, must no longer have):

```
curl -s https://nichtseher.github.io/RVMonatsreport/ | grep -o 'assets/index-[A-Za-z0-9._-]*\.js'
curl -s https://nichtseher.github.io/RVMonatsreport/assets/index-<hash>.js | grep -c '<marker>'
```

For 0.9.24 the marker was the *absence* of `GPS-Standort`. A changed bundle hash alone proves a new build was published; a marker proves it is the build you meant.

## Verification expectations

There is no test runner. The project owner's standing rule is that nothing is reported as working until it has actually been exercised — reading the code is not enough.

- **Logic changes** (`src/utils/merge.ts`, date/hours math, crypto): write a throwaway script and run `npx tsx <script>.ts` from the repo root (imports resolve against the project's `node_modules`; a script outside the project will fail). Delete it afterwards.
- **Refactors that must change nothing: diff the rendered DOM, before and after.** A refactor has no new state to look at, so every difference is a defect — and `tsc` sees types, `check` sees pure functions, `check:ui` sees geometry and axe. None of them would notice a dropped `aria-live` or a hint that stopped rendering. Take `document.getElementById("root").outerHTML` (one element per line, `replace(/></g, ">\n<")`) in a handful of states and compare. 0.9.42 did this across five states — form at 360, form at 360 **with the time clock switched off**, options, form at 1280 (sidebar instead of bottom bar), archive at 1280 — and got 0 differences three times running. Include a state that exercises each conditional you are touching: the "clock off" state is what would have caught the `.filter(tab => tab.visible)` that the rewrite script silently ate. Expect the wall clock in "Automatisch lokal gesichert (hh:mm:ss)" to differ; that is the one known false positive.
- **UI changes:** measure in the browser rather than eyeballing — element geometry, contrast, `document.documentElement.scrollWidth` for horizontal overflow. Check at 360 px width and across all three font-size settings (`data-size` = `normal` / `large` / `extra-large`), because rem-based sizing has repeatedly pushed controls off-screen at the larger settings.
- **Anything touching defaults** (`DEFAULT_FIELDS_CONFIG`, initial settings, first-run): verify with `localStorage.clear()` **and** a deleted `keyval-store` IndexedDB, not just a reload — stored state masks the regression.
- **Sync changes:** two browser tabs can be paired for real via the text code (`RVC1:`) path; instrument `RTCDataChannel.prototype.send` to count traffic. Idle should produce **zero** messages.

Measurement traps, all of which have produced false findings:

- The page renders at a scale factor of ~0.99993, so a 44 px element measures 43.997. Compare touch targets against 43.5, not 44.
- Until 0.9.76, modals animated with framer-motion stayed at their entry state `scale(0.95)`, `opacity: 0` while the browser pane isn't compositing, and everything inside them measured 5 % too small — an artifact, not a defect. framer-motion is gone (the two entry animations that remain are CSS, `animate-slide-up`), so the app's own dialogs no longer do this; the next bullet stays, because a future JS-driven animation would bring the trap back. An entry animation must be named `fade-in` or `slide-up`: `warteAufEinblendAnimation` in `tests/oberflaeche.spec.ts` waits for exactly those two, and any other name puts axe back in the middle of the transition.
- **`getBoundingClientRect()` multiplies both of the above in; `offsetWidth`/`offsetHeight` do not**, because they report the layout box and ignore transforms. On 2026-09-02 the first trap listed above was written down here and *still* broke the deploy: `check:ui` measured a `w-11 h-11 min-w-[44px] min-h-[44px]` button as 41.8 px — exactly 44 × 0.95 — because the headless CI runner never composites the modal out of its entry state, so waiting does not help. `findeZuKleineZiele` therefore measures the layout box against a clean 44, and the scale factor stops mattering. The cost is one blind spot: a control shrunk by a *permanent* transform would go unnoticed. Nothing here does that.
- **A `page.addInitScript` written in a standalone `tsx` script dies with `__name is not defined` — and dies silently.** esbuild (which `tsx` uses) wraps named functions in a `__name()` helper that does not exist in the browser, so the whole init script aborts at the first such function. On 2026-09-15 that made three rounds of "reproduced with the forced wide font" measure plain Segoe UI, and the deploy failed on exactly the case those measurements had cleared. Playwright's own runner compiles spec files differently and is **not** affected — verified with a throwaway spec that printed the effective font (`Verdana, "DejaVu Sans"`, one style element, no page errors), so `erzwingeBreiteSchrift` in the gate does work. Two rules follow: read `page.on("pageerror")` when an injected script seems to do nothing, and prefer a throwaway **spec file** over a standalone script whenever the measurement must match what the gate sees.
- **The CI runner does not have your fonts.** `ubuntu-latest` has neither "Segoe UI" nor "Segoe UI Variable Text" and falls back to something wider, so text-driven overflow shows up there and nowhere else — three reflow failures reached production-gate this way on 2026-09-02, all invisible locally. Reproduce it before pushing by forcing a wide face in the page: `*{font-family:Verdana,DejaVu Sans,sans-serif !important}`. Measured 408 px against the runner's 412 — close enough to work with instead of guessing.
- **`break-words` is not enough against long German compounds.** `overflow-wrap: break-word` wraps an over-long word but leaves the element's *intrinsic minimum width* at the longest word, so a flex or grid parent still sizes to it. The changelog went 408 → 381 px with `break-words` and only reached 360 with `[overflow-wrap:anywhere]`.
- **A selector that matches nothing is a green check.** `verdecktNavigation` (update notice vs. main navigation) took the first `[aria-label="Hauptnavigation"]`; in the `schreibtisch` profile that was the hidden bottom bar (0 × 0 px), so the check measured nothing there — until 0.9.90 gave the sidebar the same name, and then it measured the sidebar's stretched box (`flex-1`) instead of its buttons and failed the first complete run (2026-11-30). A geometric check must count what it measured (`gemessen > 0`) and name the element it took. Found only because the complete run was repeated; the aborted run of 2026-10-30 had left 0.9.85–0.9.90 unpublished for a month.
- **Excel through COM from PowerShell: `Workbooks.Open` with positional parameters and `[Type]::Missing` fails even on an intact file (800A03EC).** Use named parameters via `InvokeMember` (`Filename`, `UpdateLinks`, `ReadOnly`, `CorruptLoad = 0` — no repair attempt, so a damaged package throws), and always run an untouched control file and a deliberately truncated one alongside: on 2026-11-30 the first pass reported "no file opens", which was the probe, not the files. Measured the same day: Excel 16 opens a package whose `pageSetup` points at a missing printer-settings part without complaint.

## Editing hazards (learned the hard way)

**Never write source files with PowerShell `Set-Content` / `Out-File` / `>` redirection.** On this German Windows setup, PowerShell 5.1 read the UTF-8 file as CP1252 and wrote it back as UTF-8, double-encoding every non-ASCII character and prepending a BOM — it silently destroyed all German umlauts in user-facing strings (`"Anzahl VorfÃ¼hrungen …"`) and all 72 emojis in `DEFAULT_FIELDS_CONFIG`. `tsc` and `vite build` both passed, and browser tests *looked* fine because existing `localStorage` still held the old correct field labels. It shipped to production before anyone noticed.

**The same encoding trap ruins *measurements*, not just writes.** `Get-Content -Raw` (and `Select-String`) read UTF-8 files as ANSI on this machine, so every umlaut and emoji inflates the character count. Comparing a downloaded asset against a local one that way reported bundles as "different sizes, not identical" when they were byte-identical — the pure-ASCII chunk was the only one that "matched", which made the false finding look credible. Read both sides explicitly:
`[System.IO.File]::ReadAllText($p, [System.Text.Encoding]::UTF8)` and `[System.Text.Encoding]::UTF8.GetString($response.RawContentStream.ToArray())`.

**A dev server that has been running across your edits can serve a stale module — and then you measure the old code.** On 2026-09-07 five class strings were replaced in `DeviceSyncModal.tsx`, `tsc` was clean, the old strings were gone from the file and present in no other file — and the browser still rendered them. Three rounds of "the fix has no effect" went into that before the cause was obvious. The counter-check is one line: read the live `className` in the page and compare it with the file. If they differ, kill the server on port 3000 and let Playwright start a fresh one. This is the mirror image of the "don't edit during a run" rule above: the run itself is not the only thing that goes wrong.

**Line endings are a property of the last write, not of the file — measured 2026-09-17.** `core.autocrlf=true` and there is no `.gitattributes`, so whatever git checks out (or restores from a stash) lands in the working tree as **CRLF**, while every Write/Edit and every `writeFileSync` from a script lands as **LF**. The same file measured 0 of 3447 lines with `\r` right after an editing round and 3467 of 3467 after a single `git stash push` / `pop`. So a multi-line anchor built with `\n` works or fails depending on what touched the file last, and the failure looks exactly like a wrong anchor — three attempts went into that on 2026-09-07 before the cause was obvious. Never assume either: detect the ending (`s.includes('\r\n')`) and build anchors from it, or keep anchors single-line, where the difference cannot bite. An edit can also leave a file **mixed**, which is why a grep for `\r` counts lines rather than answering yes or no. In the Bash tool ask git instead: `git ls-files --eol <file>` (`i/` = committed, `w/` = on disk). `grep -c $'\r'` matched every line there — even for files git listed as `w/lf` (measured 2026-10-10: "CR in every line" for eleven files, while git listed the four it was asked about as `w/lf`) — so a count from it proves nothing.

**`command | tail` hides the exit code.** On 2026-09-07 the gate reported `exited with code 0` while its own output said `1 failed` — a pipeline returns the status of its *last* member, and that was `tail`. Read the summary line, or drop the pipe when the exit code is what you are checking.

**A case-sensitive grep against JSX is a measurement, and it lies.** Searching `src/` for `autocomplete=` returns nothing — React writes `autoComplete`. On 2026-09-02 that produced a confident, wrong finding in the conformance report ("no autocomplete attribute exists anywhere"), when both name fields have carried one all along. The same trap waits for `tabindex`/`tabIndex`, `readonly`/`readOnly`, `maxlength`/`maxLength`, `for`/`htmlFor`, `class`/`className`. Search case-insensitively, and treat an empty result as a hypothesis until you have confirmed the search could have matched at all.

**A Git-Bash path is not a path for Windows Python — and the failure reads as something else entirely.** `python -c "...open(r'/c/Users/...')"` from the Bash tool dies on a path that `ls` in the same shell resolves fine: MSYS rewrites `/c/...` for its own binaries, native Python never sees a drive. On 2026-09-17 a deploy watcher built that way reported *"API answer unusable"* for a deploy that was running normally. Pipe the data in on **stdin** (`curl … | python -c "json.load(sys.stdin)"`) or hand Python a `C:\...` path; and when a watcher reports an infrastructure problem, check its own plumbing before believing it.

**Equally: don't do bulk edits with `node -e "…"` in the Bash tool.** The shell eats backticks and backslashes — template literals and `\s` vanished from `App.tsx` silently, leaving `const fileName = ;`. Write the script to a file and run `node script.js`.

Use the Edit/Write tools for source changes. When a bulk change is genuinely necessary, a file-based Node script with explicit `fs.readFileSync(f,'utf8')` / `writeFileSync(f,s,'utf8')` is the safe path — and have it verify its anchors before writing.

**Long commit messages:** pass them via `git commit -F <file>` (written with the Write tool). PowerShell here-strings mangle multi-line messages containing quotes.

## Architecture

**Single monolithic state container.** `src/App.tsx` (~3070 lines at 0.9.84; ~3500 at 0.9.71) composes the application state; most of it lives in seven hooks under `src/hooks/` (report data and archive, settings, time clock, export, device sync, speech output, shift form), `App.tsx` itself holds navigation, dictation and the glue, and passes state + handlers down as props to view components in `src/components/`. There is no router — navigation is a single `activeTab` string switched by the bottom nav / sidebar, with each tab's component rendered conditionally at the bottom of `App.tsx`'s JSX. When adding a feature, the handler belongs in the matching hook under `src/hooks/` (`useBerichtsdaten`, `useEinstellungen`, `useStempeluhr`, `useExport`, `useGeraeteSync`, `useSprachausgabe`, `useSchichtFormular`) — `App.tsx` keeps navigation, dictation and the view glue — and is threaded down via props, following the existing `handleXxx` naming convention.

Two lists inside it are the shape everything repetitive should take: `bereiche` (the four report sections, rendered through one `BerichtsBereich`) and `hauptnavigation` (the five main views, rendered by *both* nav bars). Before 0.9.42 each of those existed as near-identical JSX — four blocks and two bars — and the navigation had already drifted apart between mobile and desktop (see 0.9.41). Put the differences in the data (`hinweis`/`fuss`, `ansage`), not in a branch inside the component, and never write the second copy.

**Persistence has two tiers, not one:**
- `localStorage` (via the `safeSetItem` helper in `utils/speicher.ts`, which catches `QuotaExceededError`) — small settings: `aussendienst_pwa_fields`, `aussendienst_pwa_a11y`, `aussendienst_pwa_carryover_v2`, `aussendienst_pwa_goals_v2`, `aussendienst_pwa_quick_v1`, compact/comfort-mode flags, clock-in timestamp.
- IndexedDB via `idb-keyval`'s `get`/`set` — the actual report data (`aussendienst_pwa_data`) and the full archive/history (`aussendienst_pwa_history`), loaded async on mount.
- A synchronous `localStorage` "emergency save" (`aussendienst_pwa_emergency_data`) written on `visibilitychange` to survive iOS Safari killing the tab mid-edit; consumed and cleared on the next load. This path once caused data loss (a near-empty state overwriting real data) — don't remove the guard that only applies it when present. **It must also disappear once a regular write is confirmed** (`schreibeBericht` in `useBerichtsdaten.ts`, with the `notfallFolge` counter so a copy written *after* a save started survives it): until 0.9.72 it outlived every hide → show cycle, and after a crash without a hide event it beat the newer IndexedDB state — 1 of 5 taps survived, reproduced.

**Wiping the device goes through `loescheAllesLokal()` (`src/utils/allesLoeschen.ts`)** — used by "Alle Daten von diesem Gerät löschen" in the options (0.9.43) and by the crash screen. It clears **IndexedDB first, then `localStorage`**, and that order is the reason the failure path can be honest: IndexedDB is the half that can fail (locked database, private mode), and if it does, nothing is gone yet. The other way round the app would sit there without settings but with a full archive, and every message about it would be wrong. **Since 0.9.88 the wipe also sets a module flag (`loeschvorgangLaeuft()`) that makes `darfSchreiben()` and `safeSetItem` refuse to write until the reload** — in the 1.6 s between the wipe and the reload the app still held the full state, and a hide event or a live message wrote it back. A window whose `localStorage` another window cleared (`storage` event with `key === null`) now reloads instead of taking over the write lock.

**Every archive write must go through `persistHistory(data, handleHistoryPersistFailure, context)`.** A swallowed `.catch(() => {})` means the UI reports success while the data is gone after the next reload — that exact bug existed twice (backup restore and sync merge) until 0.9.3. The failure handler raises a persistent warning banner and announces it.

**Data model** (`src/types.ts`): `ReportData` (one month's working state) and `HistoryRecord` (archived month, keyed by `"YYYY-MM"`) are structurally similar but distinct — a `HistoryRecord` additionally carries `fieldsSnapshot` (the field config at save time, since custom fields change over time) and `savedAt`. `SectionsConfig` defines four fixed sections (`s1`..`s4`) of `FieldConfig` counters; users can add custom fields to any section. `TimeLog` entries (clock-in/out shifts) live inside `ReportData.timeLogs`. Since 0.9.72 both types also carry `nameUpdatedAt`, `notesUpdatedAt` and `geloeschteSchichten` (shift id → deletion time), and deleted archive months live **outside** the archive in `aussendienst_pwa_archiv_geloescht_v1` / the payload field `geloeschteMonate` (a reserved key inside the archive would have been rejected by an older version's `pruefeSyncPaket`). `activeTab` is typed `AppTab` (`types.ts`), the single list of views; `scripts/checks/ansichtsfokus.ts` reads it from there.

`monthHasContent()` decides whether a month is worth **creating** in the archive. **The employee name deliberately does not count** — it is carried over to every new month, so counting it meant every fresh month was archived empty. It must NOT gate *updating* an existing entry: until 0.9.72 the mirror stopped as soon as the month was empty, so emptying the last counter (or deleting the only shift) left the old numbers in the archive, and the next merge brought the deleted shift back. `spiegleMonat` (`archivEintrag.ts`) is the one place that decides; the mirror effect and the month change both use it.

### Sync

Two independent transfer modes share one payload shape:

1. **One-shot transfer** — QR chunks (`RV1|<id>|<seq>|<total>|<z|u>|<data>`, `CHUNK_SIZE` in `utils/syncCode.ts`) or an equivalent copy/paste text code (`RVC1:<z|u>:<base64>`), compressed with `CompressionStream`. The receiver chooses "merge" or "replace".
2. **Live connection** — WebRTC `RTCDataChannel`, no ICE servers, paired via an offer/answer exchange sent through the same QR/text-code mechanism. Two codes are structurally unavoidable without a signaling server; see ROADMAP.md before revisiting that.

Code building/parsing lives in `src/utils/syncCode.ts` (not in the modal). A text code is `RVC1:` (compressed + base64, **not encrypted** — anyone holding it can read everything) or `RVC2:` (AES-GCM via the same `crypto.ts` as the backup, password optional and applied at copy time, because PBKDF2 must not run on every keystroke). Pairing codes stay unencrypted on purpose: they carry no report data.

**Backup files and text codes use two encryption formats on purpose (0.9.72).** Files: `RVB2:` + base64(version, rounds, salt, iv, ciphertext), 600,000 PBKDF2 rounds, the round count read from the header (an input from outside — bounded to 100,000–2,000,000 *before* deriving). Legacy files (no marker, 100,000 rounds) stay readable forever; a fixed vector made with the 0.9.71 code sits in `scripts/checks/backup.ts`. Text codes `RVC2` stay on the legacy format: they live minutes, and a new version would tell a not-yet-updated one "wrong password" for a RIGHT password — the failure class of 0.9.48. Restoring decides "encrypted?" by **content** (JSON starts with `{`), never by the file name. `decompressString` caps the unpacked size (32 MiB) — a code is input from outside.

**Everything arriving from outside goes through `pruefeSyncPaket()` (`src/utils/syncSchema.ts`) before it touches state** — sync import (both strategies, including the live channel) and backup restore. Without it, a syntactically valid but structurally wrong packet crashed the app into the ErrorBoundary; that is reproduced as a check case. Payloads carry `app: "rvmobil"`, `fmt: 1`; a missing identifier means "pre-0.9.5" and is still accepted after the structural check. Unknown extra fields are deliberately tolerated so older and newer versions interoperate.

**The live connection belongs to `src/utils/liveSync.ts`, not to the sync window.** It is a module singleton exposed to React through `useSyncExternalStore`; `hooks/useGeraeteSync.ts` registers current export/merge callbacks via `registerLiveSyncHandlers` on every relevant state change. Closing the sync screen must not drop an established connection — the whole point is that you leave that screen to enter numbers.

Two subtleties in `liveSync.ts` that look like details and are not:
- `closePeerOnly()` detaches `onclose` / `onconnectionstatechange` **before** closing. Without that, the user's own "Verbindung trennen" fires the connection-lost path and warns them about something they did on purpose.
- `sendNow()` only transmits when the payload text differs from the last one sent. This is what keeps an idle connection silent — see `stableStringify` below.

### Merge semantics (`src/utils/merge.ts`)

`mergeSyncPayload` is idempotent — re-merging the same payload must be a no-op. Per archived month:

- **Counter values merge per field** via `valuesUpdatedAt` (ISO timestamp per field id). Two devices entering *different* categories within the same window both keep their entry; only a conflict on the *same* field is decided by the newer timestamp. Before this (up to 0.9.0) the whole record with the newer `savedAt` won, and one device's entry vanished silently — reproduced twice with two paired instances.
- **Name and notes merge per field too (0.9.72)**, via `nameUpdatedAt`/`notesUpdatedAt`. Until then the record's `savedAt` decided, and it moves on *every* edit: B counting one counter on Tuesday wiped A's Monday note on both devices (reproduced). A missing stamp counts as the **oldest** — never as `savedAt`, same trap as for counters — and on a tie a non-empty text beats an empty one. `savedAt` now only decides `fieldsSnapshot` (and ties between two unstamped, different texts), with a content-based tie-break so both devices pick the same record.
- `TimeLog`s union by `id` **minus the deletion marks** (`geloeschteSchichten`); archive months minus `geloeschteMonate`. A record survives a month tombstone only if it was saved *after* it, and the filter is applied **per side before merging** — applied to the result, old content of the other side flowed back into a month created after the deletion. Shifts sort by day, start, id (not locale-dependent), so both devices produce the same text.
- Custom/default field definitions union by id, **deliberately without tombstones**: the field config and the archive snapshot share one variable (`setAppFields(fieldsSnapshot)`), so a tombstone there would get lost — or hide fields of an old month from the view. The two delete confirmations say so honestly. See ROADMAP 0.9.72 before changing this.
- **The receiver's running report is its freshest state.** The archive copy lags it by up to 1 s (the mirror is throttled since 0.9.59; during continuous typing, for the whole time), and the report is rebuilt from the merged archive — so `mergeSyncPayload` lays both sides' running month over their archive entry first (`spiegleMonat` with `feldAufbauZaehlt = false`, only on a real content difference, otherwise every merge would mint a new `savedAt` and the live sync would never fall silent). Reproduced with two paired windows: the first 12 of 91 typed characters vanished on both devices.

**The trap, if you touch this:** a field without its own timestamp falls back to the record's `savedAt` — and that moves forward whenever *any other* field is edited, which hands a stale value a fresh timestamp and reintroduces the bug in subtler form. Missing timestamps are therefore backfilled **once at load time** (`stempelNachtragen` (`utils/zeitstempel.ts`, called from `hooks/useBerichtsdaten.ts`), using the stored `savedAt` before it can move), and `mergeValues` always returns a complete timestamp map. This was only caught by testing two live-paired instances; the unit-level checks were all green at the time.

`stableStringify` (`src/utils/stableJson.ts`) exists because change detection compares JSON text. Merging produces new objects whose keys can be ordered differently, so content-identical states looked different and both devices re-sent the full state every 3 seconds forever, writing to IndexedDB each time. Use it for anything whose textual form is compared.

### Shared entry points

- **Both Excel outputs** live in `src/utils/vorlageExport.ts` — the monthly report (sheet 1 *is* the company template, filled with ExcelJS since 0.9.11) and the separate timesheet (moved there in 0.9.33, when SheetJS was removed: the same shift table existed twice, in two libraries, 1.44 MB). `src/utils/excelUtils.ts` now holds only `triggerFileDownload`, which returns `"geteilt" | "heruntergeladen" | "abgebrochen"` so each caller can report the outcome honestly (a cancelled share is not an error and must not trigger a download). The shift table itself is one function, `baueZeitenBlatt`, used by sheet 3 and by the standalone file.
- **What leaves the device is a choice, not a default (0.9.33).** `erzeugeVorlagenDatei(data, appFields, umfang, vorlageId, mitZeitenblatt)` takes `umfang: "vorlage" | "alle"` **without a default value** — on purpose: a silent default that ships everything is exactly the failure this switch exists to prevent, so the compiler makes every caller decide. `"vorlage"` is sheet 1 alone; `"alle"` adds the two RV-Mobil sheets. Both export paths (form and archive) ask before every send, and "Nur Vorlage senden" is the proposed answer. The reason is not cosmetic: sheet 3 carries per-shift clock-in/clock-out/break/notes, and the company template itself only ever asks for working days (D18) and office hours (D19). That is the § 87 BetrVG surface, and it is now user-controlled — see ROADMAP open question 4.
- **A template reaches the recipient as the ORIGINAL package with only cell values replaced (0.9.73).** `utils/vorlagePaket.ts` opens the .xlsx zip (JSZip) and rewrites the named cells, the shared strings they need, cached SUM results and four document properties — every other part stays byte-identical. Measured with Excel itself (COM, cell by cell): the ExcelJS round trip changes the workbook's default font (Arial 10 → Calibri 11) and default column width and drops printer settings. "Alle Blätter" still goes through ExcelJS (it must append sheets) and so keeps that drift; "Nur Vorlage" is the proposed answer. `scripts/checks/vorlage.ts` proves the byte-identity per template. Templates are embedded with `scripts/vorlage-einbetten.ts <source.xlsx> <target.ts> <sheet> <cells to empty>` — sources are usually **filled-in reports from real people**, so the tool also purges their text from sharedStrings and removes `x15ac:absPath` (a local path) — and, since 0.9.87, creator / last-saved-by / last-printed and the printer-settings part (`scripts/vorlage-saeubern.ts`; those held the printer, Windows user and machine name of the source files). So the package is "the original minus person and printer data, plus values". `.xls` sources are converted once with Excel (COM `SaveAs` format 51) first. The app delivers `.xlsx`; the templates ask for `.xls` — as .xls the formatting/formula is lost (measured 2026-08-19).
- **The template decides the UI, not just the file (0.9.73).** Three teams, three forms, different numbers. `VorlageMeta.felder` holds each template's categories (= its rows, with the form's own wording as label), `bereiche` its four section names. Section 4 (working time) is the same in all templates — the time clock, Jahreskonto and the closing check compute with those six ids. **Every row of a template has a category, every category of sections 1–3 has a cell** (counting checks in `scripts/checks/vorlage.ts` and `felder.ts`; also: a category's label must match its row's text for the non-Team templates). The same id in two templates means the same activity (so a number stays visible after a switch); a merely similar row gets its own id (`akq_kontakte`, not `akquise`).
- **Per-template field storage and the shield against foreign sets.** The device's category set lives under `feldSchluessel(vorlageId)` (`utils/felder.ts`): the default template keeps the legacy key `aussendienst_pwa_fields`, the others use `…__<id>`. **Every write to the categories goes through `anVorlage`** (the `setAppFields` wrapper in `App.tsx`): an archive month of another template, a paired device or a backup delivers sets that belong to a different form, and the set is saved on every change — without the shield one glance into the archive would displace the user's setup. A category is "foreign" iff ANOTHER template knows its id and this one doesn't; a category no template knows is the user's and is kept — also without `isCustom` (the first full `check:ui` run caught the stricter rule discarding such a category). Switching (`waehleVorlage`) sets `vorlageId` and the categories in one batch (the persistence effect must never save the old categories under the new key), deletes nothing (numbers hang on the id in the report) and needs no confirmation. Renames are NOT carried over a switch: the label is the wording of that form's row.
- **Known edge:** the template choice is per device and not synced; the sync merges category definitions by id (union). A paired device on another template therefore delivers a foreign set — `anVorlage` replaces it by the own template's set plus customs, which resets that device's renamed/deleted standard categories. Same person ⇒ same team, so this should not occur in practice.
- **Templates are a catalog, chosen per device (0.9.73).** `src/utils/vorlagen.ts` holds everything that makes a template: id, display name ("Team Blindenhilfsmittel Monatsinfo"), `stand`, sheet name, the three fixed cells (month/name/comment) and `feldZuZelle` (field id → cell). The chosen id lives in `localStorage` (`aussendienst_pwa_vorlage_v1`, `useEinstellungen` → `vorlageId`/`setVorlageId`); it is deliberately **not** part of sync or backup. `erzeugeVorlagenDatei(data, appFields, umfang, vorlageId, mitZeitenblatt)` takes `vorlageId` **without a default**, same reasoning as `umfang`. The picker is `VorlagenWahl.tsx` (options → "Berichtsvorlage"; the first-run wizard gets the extra step **only when `VORLAGEN.length > 1`** — with one template it would be a question with one answer). **Adding a template:** convert to .xlsx, base64 into `src/utils/vorlagen/<name>.ts` (`export const VORLAGE_BASE64`), add one entry to `VORLAGEN`, measure its yellow input cells; `scripts/checks/vorlage.ts` runs its whole export suite once per catalog entry and rejects a mapped cell that holds a formula, an unknown field id, or a changed fill/merge count.
- **`vorlagen.ts` must stay light, and the blobs must stay out of the start bundle.** It is imported by the start bundle (picker, confirmations, delete-category warning); each template's base64 is reachable only through the dynamic `ladeDatei()`. A static import of a blob moves ~16 KB per template into the start bundle and out of the export chunk (measured 2026-09-14: 581,777 → 598,106 bytes) — grep the built start bundle for `UEsDB`. It also must not import `version.ts` (`__APP_VERSION__` exists only under Vite; `npm run check` runs under `tsx`).
- **`stand` of the chosen template must appear in every generated file.** Until 0.9.35 the provenance existed only in a source comment, which hit the product's core promise: if the company issues a new form, the app keeps filling the old one and the file still *looks* like their form. It goes into the workbook's document properties (subject, description — the only place that exists regardless of `umfang`), visibly on sheet 2, the pre-send confirmation (`umfangRueckfrage`) and the help. **Sheet 1 stays untouched.** `scripts/checks/vorlage.ts` asserts all of it per template. Whoever swaps a template changes its `stand` with it.
- **Sync/backup payload** is built in one place (`buildSyncPayload`, stable-sorted JSON) and restored in one place (`ersetzeGesamtstand`). Both the device sync's "replace" branch and the backup restore use them.
- **Month formatting** is `formatMonthGerman` in `src/utils/dateUtils.ts` — it previously existed three times, including one component that imported it and then shadowed it with a local copy.

**Lazy-loaded screens: eleven of the thirteen views** (all but the form view and `A11yModal`, the options hub; ten of twelve since 0.9.43, plus `erklaerung` in 0.9.47). Start bundle 563.67 → **382.26 KB** (145.77 → 111.34 gzipped) at the time; at 0.9.90 it measures 426.33 KB (125.93 gzipped, 2026-11-30). Keep new screens lazy too — but never without the second half of the deal: **a lazy chunk is not in `index.html`, so `sw.js` does not precache it**, and a colleague who updates and then drives into a dead spot would find that view missing. `App.tsx` therefore prefetches every lazy view in the background (`requestIdleCallback`, plain timer on Safari — which is what the colleagues actually run), and the service worker's fetch handler caches each one. Measured 2026-09-15 against the built app: all eight new chunks fetched within six seconds of an idle start. If you add a lazy view, add it to that prefetch list.

## Accessibility

This is a first-class requirement, not a nice-to-have — the primary users are blind/low-vision field staff using NVDA/JAWS/VoiceOver.

- Route interactive feedback through `announceToAriaAndSpeech(message, immediate?, fieldId?, newValue?)`, which drives both the ARIA live region and optional TTS.
- Buttons need real `aria-label`s. Prefer `aria-pressed` / `aria-expanded` over rendering an "Ein/Aus" badge — screen readers announce state for free and it costs no screen space.
- Audio "click" feedback for counters is centralized in `src/utils/audioFeedback.ts` (Web Audio oscillator tones) — reuse it.
- Modal dialogs need a real focus trap, not just `aria-modal="true"`; browsers do not enforce containment. **`OnboardingModal.tsx` is the reference implementation, not `ConfirmDialog.tsx`** — that was wrong here until 0.9.32. A trap that only compares `activeElement` against the first and last focusable element does nothing whenever focus is somewhere else entirely, and "somewhere else" includes the background. `OnboardingModal` has the branch that pulls an outside focus back in; `ConfirmDialog` did not, and that is exactly how the keyboard came to walk through the page *behind* a delete confirmation (measured 2026-09-12, two of five confirmations). Both have it now. The `tabindex="-1"` heading is one way to land in that state, not the only one.
- **A focus effect must not depend on a prop that is a fresh arrow every render.** Every `onClose` in `App.tsx` is inline (`onClose={() => setActiveTab("options")}`), so `useEffect(..., [isOpen, onClose])` re-ran on every App render — cleanup yanked focus back to the trigger, setup moved it again 50 ms later. Four of eleven views threw the keyboard focus back to their close button on *any* App re-render; an announcement was enough, and this app announces almost everything. Keep `onClose` in a ref and depend on `[isOpen]` alone. `useCallback` at the call site would fix the five known cases and leave the trap set for the sixth.
- **A view change moves focus to the new view's heading — centrally, in `useAnsichtsFokus`, not per view.** Every view marks its top heading with `data-ansicht-titel` + `tabIndex={-1}`; `scripts/checks/ansichtsfokus.ts` counts the `activeTab` values against that list, so a new view cannot ship without one. Three things that were measured on 2026-09-15 and are easy to get wrong again: a fixed `setTimeout` is not enough (the sync and backup views are `React.lazy` — the placeholder is what sits in the DOM 50 ms later, so the hook searches by `requestAnimationFrame` until the heading exists); the skip on page load must compare the **previous `activeTab`**, never a "has run before" flag, because `StrictMode` runs effects twice in dev and consumes the flag — that failure would have existed *only* in development; and a focus trap that only compares against first/last focusable lets Shift+Tab escape from a `tabindex="-1"` heading (`DeviceSyncModal`, the one real dialog, needed the `OnboardingModal` containment branch).
- **The bottom navigation has four stations and short labels, and both are measured, not styled.** Until 0.9.44 it had five (`RV Report · RV Zeit · RV Analyse · RV Archiv · Optionen`) and at "Extra groß" **every one of the five labels was clipped** — 51 px per button at 360 px, 44 px at 320 px, against 57–88 px needed. Nothing caught it in 1,086 checks: `truncate` overflows nothing (the overflow guard stays quiet), the accessible name stays complete (axe stays quiet), and the buttons themselves are big enough (the target-size guard stays quiet). The people it hurt were the ones who set the large font — sighted low-vision users, for whom five buttons reading "RV A…", "RV R…", "RV Ar…" differ only by icon. At 320 px the bar has 292 px inside: 49 px per button with five, 62 px with four. `Report` 53, `Analyse` 61, `Archiv` 49, `Zeit` 30, `Mehr` 42 — four fit, five never will. `tests/oberflaeche.spec.ts` now fails on any clipped label and on a fifth station; if you need one, take one away.
- **The content area is a real `<main>` (0.9.47), and `banner`/`contentinfo` do not belong inside it.** Until 0.9.46 `#main-content` was a `<div>` with an id: the skip link worked, the landmark did not exist, so the second route to the content — NVDA `D`, the VoiceOver rotor's "Landmarks" — found nothing. That was the gap the conformance report listed under 1.3.1. The form's header card carried `role="banner"` and the footer `role="contentinfo"`; both are *page* landmarks and are misplaced inside `main`, so they went with the change (the `<header>`/`<footer>` elements stay). The mobile bottom bar still sits inside `main` while the desktop sidebar sits outside it — allowed, asymmetric, and written down rather than silently fixed.
- **The bottom navigation is a navigation, not a tablist.** It claimed `role="tablist"`/`role="tab"`/`aria-selected` until 0.9.40 with no `role="tabpanel"`, no arrow keys and no roving tabindex — a promise the keyboard never kept, and one axe cannot see (a tablist with tab children is structurally complete). It is `aria-current="page"` now, in both the mobile bar and the desktop sidebar, and `ansichtsfokus.ts` rejects a `role="tab"` that comes back without a `tabpanel`.
- **While a `ConfirmDialog` is open, background keyboard handlers must stand down** — `rueckfrageOffen()` in `src/utils/rueckfrage.ts`, enforced for every `keydown` listener by a check in `scripts/checks/rueckfrage.ts`. Without it, one Escape closed the confirmation *and* the view behind it; in the sync view that discarded an already-received packet, so declining "replace everything" cost the whole transfer. `preventDefault` does not help (it stops the default action, not other listeners), and `stopImmediatePropagation` depends on registration order, which differs per view — `ManageModal` registers after the dialog, `DeviceSyncModal` long before it.
- Counter buttons use fixed pixel sizes on purpose: they contain icons, not text, so WCAG 1.4.4 does not require them to scale — and rem-based sizing pushed them off-screen at the larger font settings. The number input stays rem-based, because it *is* text.
- Nothing that hides content behind a collapse: it breaks the search and the screen-reader reading order (see ROADMAP.md, "Bewusst NICHT geplant").

## Security headers and dead code

**The security headers only exist in the build, and no gate sees them.** `server.ts` sets six headers and **is not the production server** — GitHub Pages serves the site and sets none of its own. Measured 2026-09-14 with `curl -I`: exactly one of the six arrived, and that one (HSTS) is Pages' own. Since 0.9.34 a Vite plugin injects a CSP and `Referrer-Policy` as `<meta>` at build time, with the `script-src` hash computed from the inline script in `index.html`. Three of six are now effective.

Three things about this that are easy to get wrong:

- **`apply: "build"` is not a detail.** A `<meta>` CSP in `index.html` would also apply in dev, and Vite needs inline scripts and `eval` there — the dev server, and therefore `check:ui` which runs against it, would die instantly.
- **Consequence: the CSP is active in production and nowhere else.** No `check:ui` run ever exercises it. `scripts/csp-pruefen.ts` runs as part of `npm run build` and asserts the policy, the hash and the absence of `'unsafe-inline'`; anything beyond that has to be measured against a served `dist/`, not against the dev server.
- **Hash the newline-normalized text, not the raw bytes.** The HTML parser normalizes newlines in text content to `\n`, so the browser hashes the normalized script while the file is CRLF. That mismatch blocked the update notice on the first attempt — `sha256-ZsPRt/...` written, `sha256-DPdrqS6l...` demanded — and it would have failed **only in production**. Chromium names the hash it expects in the console message; that is how it was found, not by reasoning.

**`frame-ancestors` and clickjacking protection are not achievable here at all** — `frame-ancestors` is ignored inside a `<meta>` by spec and `X-Frame-Options` has no `<meta>` form. Same for `X-Content-Type-Options` and `Permissions-Policy`. That is a hosting property, not a code smell; do not "fix" it in the page.

**`noUnusedLocals` / `noUnusedParameters` are on since 0.9.34**, so `npm run lint` — the deploy gate — rejects dead code. The sweep that preceded them removed 56 declarations across 18 files, including a dead handler in `App.tsx` and an import of `ClockInWidget` (1,130 lines) that was never rendered. Unused parameters forced by a foreign signature (Express) carry a leading underscore. When a script rewrites source automatically, run `tsc` straight after: the sweep broke two files (a default import left as `import  from "react"`, an emptied `import React, {  }`) and only the compiler noticed.

---

## PWA specifics

`public/sw.js` is a hand-written service worker (network-first, same-origin only, no external caching) — it lives in `public/`, it is not generated by a plugin. Manifest shortcuts (`public/manifest.webmanifest`) route via `?tab=` query params read once in `App.tsx`'s `useState` initializer for `activeTab`.

**A browser detects an update only from the bytes of `sw.js` — and that file changes almost never.** It was untouched from 2026-07-19 to 2026-09-07: 50 commits, versions 0.8.0 through 0.9.20, `dist/sw.js` byte-identical to `public/sw.js`. So for seven weeks **no user ever saw the update notice**; the whole flow was dead code. What actually shipped new versions was network-first fetching of `index.html`. Two consequences: don't reason about the notice as if users see it routinely, and know that **any edit to `sw.js` fires the update flow for every installed user** on their next online start.

**Applying an update while offline used to leave a white screen** (measured 2026-09-07: `#root` at 0 characters, two failed asset requests). `activate` deletes every cache but the new one, and `install` only precached the six-entry `ASSETS` shell — the new `index.html` then pointed at hashed chunks that existed neither on the network nor in any cache. `install` now also caches everything the freshly fetched `index.html` references under `assets/`. Lazy chunks (sync, backup, Excel) are dynamic imports, are not in that HTML, and still need the network once after an update.

**The cache grew with every release until 0.9.72.** The fetch handler stores every file it fetches, `CACHE_NAME` only changes with `sw.js` itself, and nothing ever removed an old hashed build file: 28 entries after a single session. `raeumeAlteFassungen` now deletes files with the same base name (`assets/<name>-<8 hash chars>.js|css`) *after* the new one is stored — never before, or there is a moment with no version at all — and `CACHE_NAME` became `rv-report-v6`, which also clears what had piled up (`activate` drops every other name). `scripts/checks/service-worker.ts` runs `public/sw.js` in a `vm` sandbox with a fake cache; it covers what only shows in operation. Edited `sw.js` ⇒ the update notice appears once for every installed user (see above).

**`server.ts` is not the production server, but `npm start` serves the built app through it** — and its header CSP used to forbid the inline script (hash only in the `<meta>`), so the page came up **without a service worker and without any error message** (measured). It now sets `frame-ancestors` only (a `<meta>` cannot do that one) and `microphone=(self)` (dictation).

**Update policy is three-staged, in `index.html`:** the notice reappears at every start (it evaluates `reg.waiting`, not just `updatefound` — that was the bug: after one "Später" it never returned), loses "Später" after 7 days, and applies itself at the next start after 14 days — announced, with 8 seconds' lead, **only at startup and only online**. Startup is the one safe moment: nothing is typed yet. Never force a reload into a running session. A tab left open for weeks without a reload is therefore *not* auto-updated by design; it only escalates via an hourly re-check.

The notice is created by plain DOM code, not React, and `check:ui` cannot reach it through any view — that is exactly how it came to have a 41 × 20 px button. `window.rvUpdateHinweis(art, tage)` exists as the seam the gate calls; keep it if you touch that script. Its styling lives in `src/index.css` as `.rv-update-hinweis`, under the same theme-variable rules as everything else.

## Documentation to keep current

- **`DEVLOG.md`** — the project owner expects development to be documented there, not only in commit messages. Entries record what was measured, not just what was changed, and state honestly what could not be verified.
- **`ROADMAP.md`** — measured findings and deliberate non-goals. Correct it when a premise turns out to be wrong rather than silently working around it.
- **`ChangelogModal.tsx`** — user-facing, plain language, every version tagged Beta. **Since 0.9.40 the depth depends on the release** (owner's decision): spell a version out only when the user can newly *do* something, or must newly *know* something in order to act — a new view, a new choice, a disclosure. Everything else gets a category and one line: `Fehlerbehebungen` / `Verbesserungen` / `Wartung`. Renames, layout, contrast, internal checks and security work that changes nothing visible are all "everything else". **Since 0.9.76 the list holds at most ten entries**, each an `<Eintrag nr="…" titel="…" symbol={…}>` — the component carries the box, the heading and the Beta tag, so never write that wrapper by hand. A new release adds its entry at the top and removes the oldest; the history lives in git. `scripts/checks/changelog.ts` counts the entries, their order, and that the top one equals the `package.json` version.

  Two consequences that are easy to miss when writing a new entry: a collapsed entry can orphan a later one that referred to it (0.9.37 announced a rename and became `Fehlerbehebungen`, so the 0.9.36 entry was rewritten to carry the *current* name — a reader searches for what is on their screen), and the judgement call belongs in the changelog file itself, not in a heuristic. Before the cap drops an entry, check that nothing a user must know exists *only* there, and that the kept entries do not use a word the dropped ones introduced (0.9.76 reworded two kept entries that said "Monatskarte", a word only the dropped 0.9.66 had explained). The dictation disclosure (0.9.38, which used to stay spelled out for exactly that reason) survives its entry because it also stands in the help, in the accessibility statement and in the confirmation before the first dictation.
- **`BARRIEREFREIHEITSERKLAERUNG.md` and `BarrierefreiheitModal.tsx` carry the same statement twice, on purpose** (0.9.47): the repo needs a file, the colleagues need a view (*Optionen → Erklärung zur Barrierefreiheit*). Duplication is a defect everywhere else in this project — what makes it tolerable here is `scripts/checks/erklaerung.ts`, which compares the load-bearing claims (the legal classification, the "teilweise vereinbar" status, the contact, the three outstanding proofs) and rejects leftover placeholders, while deliberately not comparing wording. **The classification is the hinge:** RV Mobil is an employee work tool, so neither BFSG nor BITV 2.0 applies and §§ 164 SGB IX / 3a ArbStättV do; the statement exists anyway, by the owner's decision. If the app is ever opened to people outside the company, that paragraph is the first thing that has to change.
- **`HelpModal.tsx` makes concrete factual claims** (keyboard shortcuts, what the time clock fills in automatically, file extensions, what a button does). Four of them had drifted out of date by 0.9.3. When behavior changes, check the help in the same change — a wrong help text produces wrong reports.

## TypeScript

**`tsconfig.json` has `"strict": true` since 0.9.13.** `npm run lint` is exactly that `tsc --noEmit`, so the deploy gate enforces it — no separate step needed.

Two things worth knowing about how it got there:

- **`@types/react` and `@types/react-dom` had never been installed.** Without them every JSX element is `any` and every hook untyped, and because `noImplicitAny` was off, nothing surfaced. `npm run lint` ran green over a codebase where React was effectively unchecked. Installing them immediately produced a real error `tsc` had been waving through: a tooltip written as a `title` *attribute* on an SVG `<circle>`, which does nothing — SVG needs a `<title>` *child element*. Those tooltips had never worked.
- **The measurement before that install was worthless.** Enabling `strict` reported 3022 errors, of which 2883 were just "JSX element implicitly has type any". With the React types present the real number was **57**, all but one in `App.tsx`, mostly null checks. If a similar number ever looks implausibly large, check the types packages first.

**Strict mode does not catch a dropped optional field.** `HistoryRecord` gains a field, somewhere a record is rebuilt by hand without it, and it silently disappears — that is type-correct. It happened twice (`sentAt` in 0.9.12 and again in 0.9.13) and was found by exercising the app, not by the compiler. Archive records are therefore built in exactly one place, `src/utils/archivEintrag.ts`, with a check that asserts every field of `HistoryRecord` is present.

---

## Claude Code Ergänzungsregeln: Effizienz, UI-Design & Architektur-Sicherheit

### 1. Token Economy & Code-Effizienz
- **Surgical Edits:** Lese und überschreibe NIEMALS die gesamte `App.tsx` auf einmal. Nutze ausschließlich gezielte Diffs/Replace-Blöcke für spezifische Zeilen oder fokussierte Anpassungen in `src/components/`.
- **Kompakte Antworten:** Keine Romane, keine langen Einleitungen. Gib nach Code-Änderungen nur eine kurze Bestätigung sowie die nötigen Test-Befehle (z.B. `npm run check`) aus.

### 2. Barrierefreiheit (A11y) & Modernes Design
- **Interaktives Feedback:** Jede Statusänderung muss zwingend über `announceToAriaAndSpeech` zurückgemeldet werden. Ton-Rückmeldungen für Zähler laufen strikt über `src/utils/audioFeedback.ts`.
- **Aria & Semantik:** Verwende `aria-pressed` oder `aria-expanded` anstelle visueller Ein/Aus-Text-Badges. Jedes Bedienelement braucht einen eindeutigen zugänglichen Namen — aber **nicht zwangsläufig ein `aria-label`**. Wo eine sichtbare Beschriftung existiert, ist sie der Name (`<label for>`, Button-Text). Ein `aria-label`, das die sichtbare Beschriftung ersetzt statt sie zu enthalten, verletzt WCAG 2.5.3 (Label in Name) und macht Sprachsteuerung unbedienbar: Der Nutzer sagt, was er liest, und trifft nichts. `aria-label` gehört dorthin, wo nur ein Symbol steht.
- **Tastatur-Fokus:** Modale Dialoge brauchen einen strikten Focus-Trap. Überschriften mit `tabindex="-1"` dürfen den Fokuszyklus nicht unterbrechen. Nutze für die Tastaturbedienung moderne, leuchtende `:focus-visible`-Effekte statt Standard-Outline.
- **Tastatur-Vollständigkeit:** Jede Funktion muss ohne Zeigegerät erreichbar sein. Ein `tabIndex={-1}` ist nur zulässig, wenn dieselbe Funktion über ein anderes, fokussierbares Element erreichbar bleibt — so wie die `±5`-Tasten in `CounterField.tsx`, deren Wirkung über `±1` und das Zahlenfeld vollständig abgedeckt ist. Ohne diese Gleichwertigkeit ist das Ausschließen aus dem Tab-Lauf ein Verstoß gegen 2.1.1, kein Aufräumen.
- **Inhalts-Struktur:** Verstecke absolut keine Inhalte hinter einklappbaren Akkordeons, da dies Screenreader und die Suche bricht. **Diese Regel gewinnt gegen „etablierte UI-Patterns".** Das Akkordeon ist das gängigste Muster für lange Formulare auf dem Handy und hier trotzdem verboten — eingeklappter Inhalt ist für Screenreader-Nutzer nicht erreichbar, und die Suche liefe ins Leere, wenn ein Treffer in einem geschlossenen Bereich liegt (`ROADMAP.md`, „Bewusst NICHT geplant"). Wer Länge reduzieren will, kürzt Inhalt oder trennt Ansichten, er versteckt nicht.
- **UI-Ästhetik:** Nutze klare Kontraste, großzügigen Weißraum, sanfte `border-radius`-Werte, dezente Schatten und serifenlose Schriften. Das UI muss professionell, clean und hochwertig wirken. Die konkreten Mittel dafür stehen in Abschnitt 5 — Ästhetik ist hier keine freie Wahl pro Komponente, sondern die vorhandene Variablenskala.

### 3. Responsive Layout & Skalierung (Cross-Platform)
- **Touch-Ziele — Stufe AAA (Entscheidung vom 2026-09-02):** Bindend ist **WCAG 2.5.5 „Target Size (Enhanced)", also 44 × 44 px**, nicht die 24 px der AA-Stufe 2.5.8. Gemessen wird über den Layout-Kasten gegen glatte 44 px. **Status (2026-09-07): für jedes Bedienelement der App erfüllt, ohne Ausnahme, und im Prüfgate mit genau einer Schwelle abgesichert.** Die Gleichwertigkeitsausnahme aus 2.5.5 ist damit unbenutzt — sie darf genutzt werden, muss dann aber im Quelltext an der Stelle selbst begründet und im Gate nachgetragen werden. Einzelheiten und die Messung dahinter: Abschnitt „Trefferflächen" am Ende dieser Datei.
- **Überprüfung & Breakpoints:** Teste Layouts immer bei 360 px Breite und über alle drei Schriftgrößen (`normal`, `large`, `extra-large`). Es darf NIEMALS ein horizontaler Scrollbar entstehen. Seit 0.9.20 läuft zusätzlich **320 px** (iPhone SE) bei „Extra groß" im Prüfnetz mit.
- **Der häufigste Layoutfehler dieses Projekts, mit Abstand: `min-width: auto` an Flex-Elementen.** Ein Flex-Kind gibt seine Breite standardmäßig **nicht** unter seinen Inhalt preis. Bei großer Schrift oder einer breiteren Schriftart sprengt es dann die Zeile, statt umzubrechen — die Seite wird waagerecht scrollbar (WCAG 1.4.10). Am 2026-09-02 war das **siebenmal** die Ursache: Überschrift im Jahreskonto, dessen Tastenzeile, die Versionsüberschriften im Changelog, die Zurück-Taste dort, die Reiter der Zeit-Ansicht, der Umschalter der Analyse und die Taste „Was gibt's Neues?" in den Optionen.

  Vier Gegenmittel, je nach Fall: `min-w-0` am Kind, wenn der Text umbrechen darf; `flex-wrap` am Container, wenn ganze Elemente untereinander sollen; `[overflow-wrap:anywhere]`, wenn ein einzelnes langes deutsches Wort nicht passt — `break-words` genügt dafür **nicht**, es ändert die intrinsische Mindestbreite nicht; und **Stapeln** (`flex-col` bis `sm:flex-row`), wenn keins davon greift.

  **`flex-wrap` wirkt nicht, wenn ein Geschwisterelement `flex-1` trägt.** Das kostete am 2026-09-02 einen roten Deploy: `flex-1` bedeutet Basisbreite 0, also passen rechnerisch alle Elemente in eine Zeile, es bricht nichts um — und ein Nachbar mit `flex-shrink-0` ragt trotzdem heraus. Gemessen an der Optionen-Kopfzeile bei 320 px: 324 px mit `flex-wrap`, 320 px gestapelt.

  Wer eine Zeile aus Icon, Text und Taste baut, prüft sie bei 320 px und „Extra groß", bevor er sie für fertig hält.
- **Vier Fallen, die 0.9.74 (2026-10-08) alle gefunden hat — `tests/vorlagen-breite.spec.ts` misst sie jetzt:**
  1. **`getBoundingClientRect` sieht keinen Text, der aus seinem Kasten ragt; `scrollWidth` schon.** Ein langes deutsches Wort ("Endkundenberatungen") schob die Seite 25 px nach rechts, und kein Element hatte einen Kasten über dem Rand. Ebenso: Text hinter `overflow-x-hidden` (Sync, Datensicherung) oder `truncate` ist **verlorene Information**, auch wenn die Seite nicht überläuft. `truncate` ist hier nicht mehr zulässig — `[overflow-wrap:anywhere]`.
  2. **`sm:py-6` überschreibt `pb-32`** (Tailwind: `py` setzt beide Seiten, die Medienabfrage kommt später). Zwischen 640 und 1023 px lag die letzte Zeile unter der festen Leiste und ließ sich nicht freischieben. Beim Überschreiben einer Seite immer `pt-`/`pb-` einzeln setzen.
  3. **`rem` auf `html` löst WebKit mit 16 px auf** (nicht mit der gesetzten Wurzelgröße). `scroll-padding-bottom` in `rem` war auf dem iPhone 112 statt 168 px. Auf dem Wurzelelement `em` verwenden.
  4. **Native Drehpfeile von `type=number` reservieren Breite** und kappen die dritte Ziffer bei 320 px / Extra groß. Sie sind ausgeblendet; Pfeiltasten und ±-Tasten bleiben.
  Und: **Eine neue Prüfung gegen den ALTEN Fehler laufen lassen, bevor man ihr traut.** Die erste Fassung der Fokus-Prüfung bemerkte den Tablet-Fehler nicht (sie prüfte nur die Mitte; 2.4.11 verlangt "nicht völlig verdeckt") und meldete in WebKit Fehlalarme (`focus()` scrollt dort anders — `scrollIntoView({block:"nearest"})` nimmt das Verhalten heraus).
- **Eigene Kategoriefarben sind optional, frei wählbar und trotzdem nie eine Lesbarkeitsfrage (0.9.74).** `FieldConfig.farbe` (`#rrggbb`, nur über `istFarbe` zugelassen — nie ungeprüft in einen Stil). Gespeichert wird die Wahl, angezeigt die Rechnung aus `utils/kategorieFarbe.ts`: je Schema `akzent` (Balken, Symbol, ≥ 3:1 gegen Karte und Grund), `fuell` (Schnell-Kachel als **Vollfarbe**, so nah an der Wahl wie möglich, ≥ 1,8:1 gegen die Karte) und `auf` (Weiß oder Schwarz auf der Fläche, ≥ 4,5:1 — der bessere von beiden erreicht nie weniger als 4,58:1). Ohne eigene Farbe zeigt die Kachel die Bereichsfarbe `--cat-1…4` mit `--card-bg` als Schrift (`check` rechnet beide Schemata nach). **Die Schnell-Kacheln stehen immer zu zweit:** `minmax(min(9rem, calc(50% - gap/2)), 1fr)` — ein festes `9rem` wuchs mit der Schriftgröße und ließ auf dem iPhone 17 Pro (402 px) in „Groß“ nur eine Kachel je Reihe. In den Hochkontrast-Schemata greifen die Regeln `.rv-kf*` in `index.css` bewusst nicht. Wer Farbwerte ändert, ändert `SCHEMA_WERTE` mit — `npm run check` vergleicht sie mit `index.css`. Die Farbe ist Zusatz: nie in einem vorgelesenen Namen, nie als einziger Träger.
- **Mobile Anpassung:** Nutze CSS Safe-Area-Insets (Padding für Notches/Home-Bars auf iOS/Android). Verwende CSS-Grid/Flexbox für eine saubere Darstellung vom Smartphone bis zum Mac-Desktop.

### 4. Datenarchitektur, Offline-First & Datensicherheit
- **Kein Backend:** Es gibt keine Server-Datenbank und darf keine geben. Alles bleibt im Browser (IndexedDB/localStorage).
- **Offline-First ist Pflicht, nicht Ausstattung:** Service Worker und lokale Speicherung sind zwingend. Der SW ist handgeschrieben (`public/sw.js`, network-first, ausschließlich same-origin) und wird **nicht** von einem Plugin generiert — kein `vite-plugin-pwa`, kein Precaching fremder Herkunft. Updates werden vom Nutzer bestätigt (Toast in `index.html`), niemals mitten in der Dateneingabe erzwungen. Berichtsdaten liegen in IndexedDB (`idb-keyval`), Einstellungen in `localStorage`; die synchrone Notrettung `aussendienst_pwa_emergency_data` bleibt bestehen, inklusive der Wächterbedingung, die einen fast leeren Stand nicht über echte Daten schreibt.
- **Archiv-Schreibschutz:** Schreibzugriffe aufs Archiv laufen ausnahmslos über `persistHistory(data, handleHistoryPersistFailure, context)`. Keine verschluckten `.catch(() => {})` Fehler.
- **Sync-Validierung:** Alle extern eingehenden Daten (QR, Backup, Sync) passieren zwingend `pruefeSyncPaket()`, bevor sie den State berühren.
- **Merge-Logik:** Zusammenführungen (`merge.ts`) müssen pro Feld zwingend den Zeitstempel `valuesUpdatedAt` berücksichtigen, um Datenverlust zu vermeiden.
- **Deploy-Gefahr:** Jeder Push auf `main` geht sofort auf GitHub Pages live. Vorher MÜSSEN `npm run check` und `npm run lint` lokal fehlerfrei durchlaufen.

### 5. Styling-Architektur: Tailwind UND Theme-Variablen (Entscheidung vom 2026-09-02)

Der gefundene Framework-Standard ist **Tailwind v4** (`@tailwindcss/vite`,
`@import "tailwindcss"` in `src/index.css`). Er gilt aber nicht überall. Die
Aufteilung ist verbindlich, weil die Alternative gemessene Kontrastfehler
erzeugt hat:

- **Tailwind-Utilities für Layout, Abstände, Flex/Grid, Typo-Größen.** Das ist
  der Standard, der zu nutzen ist. Kein eigenes Layout-CSS daneben.
- **Farben ausschließlich über Theme-Variablen** (`var(--accent)`,
  `var(--danger-text)` …), **niemals** über die Tailwind-Palette
  (`bg-slate-800`, `text-amber-800`). Palettenklassen ignorieren die
  Theme-Wahl der App: Im Theme „Gelb auf Schwarz" lagen dadurch 51 von 141
  Textelementen unter dem Mindestkontrast, der schlechteste bei 1,05:1.
  0.9.9/0.9.10 haben alle 278 verbliebenen Stellen ersetzt. Übrig sind genau
  drei, alle in der Theme-Vorschau von `A11yModal` — sie sollen zeigen, wie
  ein Design aussieht, und dürfen den Variablen deshalb nicht folgen.
- **Radien und Schatten über `--rv-radius-*` / `--rv-shadow-*`.** Das Präfix
  ist Pflicht, kein Stilmittel: In Tailwind 4 **sind** `--radius-*` und
  `--shadow-*` die Theme-Variablen hinter `rounded-*` und `shadow-*`. Ohne
  Präfix definiert man nicht daneben, sondern überschreibt die komplette
  Skala — gemessen sprang `rounded-xl` damit app-weit von 12 px auf 24 px.
- **`dark:` folgt `[data-dark="true"]`, nicht `prefers-color-scheme`**
  (`@custom-variant` in `src/index.css`). Sonst richtet sich die Variante nach
  dem Betriebssystem statt nach der Wahl in der App; gemessene Folge: fast
  schwarze Schrift auf dunkler Karte, 1,18:1.
- **Die Neutralisierungsschicht aus `!important` bleibt entfernt.** Sie stand
  bis 0.9.10 in `index.css` (rund 90 Selektoren), wirkte nur in den
  Hochkontrast-Themes und erfasste `bg-white` nicht — beides Lücken, durch die
  reale Fehler geschlüpft sind. Farbprobleme gehören an die Wurzel, nicht in
  eine Deckschicht.
- **Keine externen Schriften.** Systemschriftstapel in `@theme`; Google Fonts
  o. Ä. brechen die DSGVO-Zusage.
- **Keine Versalien, keine Sperrung, eine kleine Schriftstufe** (Entscheidung
  vom 2026-09-17, 0.9.47). `uppercase`, `lowercase`, `capitalize`, jedes
  `tracking-*` und `text-[0.6875rem]` sind in Klassenlisten unzulässig;
  `scripts/checks/typografie.ts` weist sie mit Dateinamen ab. Großbuchstaben
  nehmen dem Wort die Umrissform, an der geübte Leser es erkennen — für blinde
  Nutzer folgenlos (`text-transform` ändert den Text nicht), für die
  sehbehinderte Hälfte der Zielgruppe nicht. Die Sperrung war deren
  Gegenmittel und ist ohne sie nur noch schlechter lesbar. Gemessen vorher/
  nachher über sechs Ansichten und 182 Elemente: Versalien 19 → **0**,
  gesperrte Elemente 20 → **0**, Schriftgrößen 8 → **7**.

  Zwei Fallen, beide am 2026-09-17 zugeschnappt: Ein solcher Wächter darf
  **nur in Klassenlisten suchen**, sonst meldet er den Kommentar als Verstoß,
  der erklärt, warum die Klasse entfallen ist — und wer den Verstoß
  wegräumen will, löscht die Begründung. Und `lowercase` stand an einer
  Stelle **als Gegengift** zum `uppercase` der Elternzeile: Ohne sie schrieb
  es ein deutsches Substantiv klein. Nach einem solchen Umbau noch einmal im
  Browser messen, nicht im Quelltext.

### 6. Vorgehensweise: erst denken, dann Code — und dann messen

- **Sequential Thinking vor jeder Code-Ausgabe** (Entscheidung vom
  2026-09-02). Der Server ist in `.mcp.json` konfiguriert. Verpflichtend
  insbesondere bei Offline-Logik, Merge-/Sync-Semantik, Zeitrechnung über
  Mitternacht und Krypto.
- **Denken ersetzt keine Messung.** Die ältere Standing Rule bleibt
  übergeordnet: Nichts gilt als funktionierend, bevor es ausgeführt wurde. Ein
  durchdachter Plan ist kein Nachweis. Der Nachweis ist `npx tsx <script>.ts`,
  `npm run check`, `npm run check:ui` oder eine Messung im Browser.
- **Verhältnis zu Abschnitt 1:** Das Durchdenken kostet Token, das ist
  eingepreist. Die Sparsamkeit aus Abschnitt 1 betrifft das Lesen und
  Schreiben von Dateien (chirurgische Edits statt Volltext-Rewrites) und die
  Länge der Antworten — nicht die Gründlichkeit vor dem Schreiben.

### Trefferflächen: eine Schwelle, keine Ausnahme (Stand 2026-09-07)

**44 × 44 px für jedes Bedienelement, ohne Ausnahme.** Verbindlich ist WCAG
2.5.5 (Stufe AAA), nicht die 24 px der AA-Stufe 2.5.8. Das Prüfgate
(`findeZuKleineZiele` in `tests/oberflaeche.spec.ts`) kennt seit 0.9.22 genau
diese eine Schwelle.

Gemessen wird gegen glatte 44 über den **Layout-Kasten** (`offsetWidth` /
`offsetHeight`), nicht über `getBoundingClientRect()`. Der Unterschied ist
keine Feinheit: `getBoundingClientRect` rechnet CSS-Transformationen mit,
modale Fenster starten hier bei `scale(0.95)`, und wo nicht kompositiert wird
— im kopflosen CI-Lauf — bleiben sie darin stecken. Eine 44-px-Taste misst dann
41,8 px, also exakt 44 × 0,95. Genau das hat am 2026-09-02 einen Deploy
zerrissen, während lokal alles grün war. Der Layout-Kasten ist dagegen immun
und ist zugleich das, was WCAG meint. Erkauft wird das mit einer blinden
Stelle: ein dauerhaft per Transformation verkleinertes Bedienelement fiele
nicht auf. In dieser App gibt es das nicht.

**Die Ausnahme ist entfallen, weil ihr Fall entfallen ist.** Bis 0.9.21 liefen
die ±5-Tasten des Zählers unter der Gleichwertigkeitsausnahme aus 2.5.5:
`tabIndex={-1}`, `aria-hidden`, bei „Extra groß" 40,0 px, Funktion vollständig
über ±1 und das Zahlenfeld erreichbar. Mit 0.9.22 sind sie entfernt (Vorgabe
des Projektinhabers), und kein Bedienelement der App trägt mehr `tabindex="-1"`
oder `aria-hidden`. Eine Ausnahme ohne Fall ist eine offene Tür — deshalb steht
im Gate nur noch eine Zahl.

Wer sie wieder braucht, begründet sie **im Quelltext an der Stelle selbst** und
trägt sie hier UND im Gate nach. Eine Ausnahme, die man nur im Konzept findet,
wird beim nächsten Umbau übersehen; ein Gate, das etwas anderes durchsetzt als
dieses Dokument fordert, erzeugt das Gefühl von Deckung ohne die Deckung. Genau
dieser Widerspruch hat am 2026-09-02 die Grundsatzentscheidung ausgelöst.

**Was der Wegfall der ±5-Tasten gebracht hat** — gemessen am 2026-09-07 über
320 und 360 px × drei Schriftgrößen × „Segoe UI" und erzwungenes Verdana,
zwölf Kombinationen, kein Befund:

| | 0.9.21 | 0.9.22 |
|---|---|---|
| Elemente in der Bedienzeile | 5 | **3** |
| −1/+1 bei „Extra groß", 360 px | 53,6 × 56 px | **80 × 64 px** |
| −1/+1 bei „Normal", 360 px | 61,7 × 56 px | **88 × 64 px** |
| −1/+1 bei 320 px, „Extra groß" | ~53 px (±5: 40,4) | **60 × 64 px** |
| Zahlenfeld | 56–72 × 56 px | **76–96 × 64 px** |
| Reserve in der Zeile | 0 bzw. −2,1 px | **14 px überall** |

Drei Dinge, die dabei richtig bleiben und leicht falsch gelesen werden:

- **Zähler-Tasten in festen Pixeln, nicht in `rem`.** Sie enthalten Symbole,
  keinen Text; WCAG 1.4.4 verlangt für sie keine Skalierung, und `rem` schob
  sie bei „Extra groß" bis zu 163 px aus dem Bildschirm.
- **Das Zahlenfeld bleibt `rem`-basiert**, denn es *ist* Text. Die
  Pixelgrenzen begrenzen dort nur den Kasten, nicht die Schrift.

- **Ein Bedienelement in einem umschließenden `<label>`** wird über das Label
  gemessen, nicht über das Kästchen: Ein Klick irgendwo im Label schaltet die
  Auswahl, und 2.5.5 meint die Fläche, die die Eingabe entgegennimmt. Ohne
  diese Regel meldete das Gate die beiden Kästchen der Datensicherung mit
  24 × 24 und 20 × 20 px als Verstoß — sie auf 44 px aufzublasen hätte die
  Prüfung beruhigt und die Oberfläche verschlechtert.
