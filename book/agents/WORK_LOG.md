# Agent handoffs

## 2026-11-10: canonical workspace initialization
- Selected public website repository: `streamDragon/Meta_Model_app`.
- Created a new clone under `C:\Users\nlpis\wkspaces\META_MODEL_PROJECT` because an older `META_MODEL_SLEIGHT_WORK` directory has a broken `.git` pointer to a missing worktree. Older directory retained for comparison; nothing deleted.
- Added book documentation and agent entrypoint, private source link index excluded by Git ignore.
- No website code changed. No deployment initiated. No private source materials committed.

## Pending
- Compare abandoned local worktree against canonical repo by content and revision before removing anything.
- Check remaining untracked and alternate site directories/branches before deciding cleanup.
- Map real application modules to chapter exercises, verifying implemented vs planned.
- Recover historical fourth-part heading, if any, from archival manuscripts.

## 2026-12-21: Phase 1 cleanup and documentation/CI alignment
- Aligned `book/AGENTS.md` and `book/README.md` with root `AGENTS.md`: canonical directory `C:\Users\nlpis\wkspaces\META_MODEL_SLEIGHT_WORK` and **MAIN ONLY** workflow (`main` synced with `origin/main`).
- Updated `README.md` to accurately note the optional serverless AI endpoint (`api/hidden-belief.mjs`, disabled by default / fail-closed).
- Excluded unreferenced `assets/Video_META_MODEL/` from `dist/` in `scripts/prepare-dist.mjs` (files kept locally pending approval).
- Removed exact duplicate JSONs `data/connectedBubblesCases.he.json` and `data/connectedBubblesCases_he.json` (kept `data/connected-bubbles-cases.json`, updated `js/app.js`).
- Removed unused type stub `src/utils/michaelHallImportShape.ts`. Kept `src/assets/iceberg.png` and `src/assets/teacher.png` (verified active imports in `CategoriesPage.tsx` and `TrainerPage.tsx`).
- Added `chromeqa/` to `.gitignore`.
- Added `node --test server/hidden-belief-core.test.mjs` and `npm run validate:michael-hall` to `.github/workflows/ci.yml`.
- Not committed or pushed yet (pending user review).

## 2026-12-21: Phase 2 UX integration (XP/streak, routing, RTL CSS, schema cleanup)
- Added XP reward entries in `src/store/progress.ts` and connected `useProgress` (`addXP` + `recordSession`, guarded against duplicate awards and preserving existing module persistence) to:
  `SleightOfMouthPage.tsx`, `RuptureWorkshop.tsx`, `BridgePage.tsx`, `BodyCueLab.tsx`, `CoachCrashGym.tsx`, `FramingToolPage.tsx`, `GForceClinicPage.tsx`, and `HiddenBeliefXrayPage.tsx`.
- Extended `resolveRoute` in `src/lib/navigation.ts` (and `src/App.tsx`) to support `/feature/<id>` paths alongside `#hash` and `?tab=`, preserving `ROUTE_ALIASES`, with new tests in `src/lib/navigation.test.ts`.
- Converted all physical directional CSS properties (`text-align: right`, `margin-left`, `border-right`) to logical properties (`start`, `margin-inline-end`, `border-inline-start`) in `src/styles/conversation-gym.css` (14) and `src/features/bridge/bridge.css` (13).
- Removed unused arguments from `value(...)` calls in `server/hidden-belief-core.mjs` (`verifyOutput` enforces lengths after response).
- Wrapped standalone component tests with `<ProgressProvider>`: `SleightOfMouthPage.test.tsx`, `RuptureWorkshopPage.test.tsx`, `BridgePage.test.tsx`, `CoachCrashGym.test.tsx`, `GForceClinicPage.test.tsx`, `hiddenBeliefEngine.test.tsx`.
- Verified: `npx tsc --noEmit` (0), `npm test` (40/40 files, 235/235 tests), `node --test server/hidden-belief-core.test.mjs` (8/8), `npm run validate:michael-hall` (passed).
- `git.exe` was not found on this machine, so `version.json` restore, commit, and push to `origin/main` remain pending Git installation.

## 2026-12-21: Phase 1 and 2 integration verification
- Git available system-wide; the existing repository was already synchronized with origin/main. Configured repository-local line-ending normalization to avoid unrelated diff churn.
- Reverified duplicate JSON blob identities and absence of code references to the removed filenames; checked the changed-file allowlist and scanned added lines for common secret/private-link patterns (no matches).
- Re-ran TypeScript, Vitest (40 files / 235 tests), server tests (8/8), Michael Hall validation, and the production build: all passed. dist is 93.86 MiB; heavy video directory is absent from dist. Vite reported a non-blocking large bundle warning.
- Restored generated version.json after build. Prepared one commit for both phases on main; remote push and deployment status are verified separately after commit.

## 2026-12-22: Unified app, learning paths and the levers lab
- Owner lifted the "no new features" limit and asked for a full visual and structural upgrade.
- Fixed blank page on `/feature/<id>`: Vite `base` is now `/`; `scripts/check-dist.mjs` guards it in every build.
- Removed 45 legacy JS/CSS/data files that no page loads (including `js/app.js`) and `src/data/framingDemo.ts`. Evidence: static reference scan plus browser network trace of all 12 legacy pages. Recoverable from Git history before this date.
- `scripts/prepare-dist.mjs` no longer deploys large unreferenced images and audio; the files stay in the repository.
- Screens load on demand (`src/lib/lazyScreen.ts`). Navigation is grouped in `src/spaces.ts`; four learning paths in `src/data/paths.ts`.
- New `levers-lab`: authored teaching model, [AI ASSISTED DRAFT] texts and rules, pending the owner's professional review. `sourceValidation: placeholder`.
- Fixes: streak uses the local day instead of UTC; a rupture scenario pays XP once across both entrances; the Michael Hall card now awards XP.
- Verification and push status: see the commit and CI run.

## 2026-12-22: World picture inside both dialogue simulators
- `src/features/levers/dialogueWorld.ts` maps existing simulator state to the shared world picture; no new score. `WorldPanel` is used by `conversation` (replaces the vertical meter) and `sleight-workshop`; both end with a before/after pair.
- Sleight keeps its calibration rule: body and distance react at once, conviction and choices only after the trainee asks.
- Inner sentences in `CONVERSATION_INNER_VOICE` are [AI ASSISTED DRAFT], pending the owner's review.

## 2026-12-22: One frame for the 12 standalone tools
- `js/app-frame.js` + `css/app-frame.css` replace trainer-shell-nav, tool-guide, surface-hidden strip, product-guidance panels, the alchemy particle layer and gamification.js. Those files were removed; Git history before this date has them.
- Tool XP (Living Triples) now goes to `userProgress`, the same record as the app. The old separate `meta_gamification_v1` total is not migrated.
- Tools no longer load `js/freemium/*`. It was inert (empty Supabase settings, test bypass on). Files kept for a future sign-in or payment decision by the owner.
- Colours remapped to the app palette with luminance preserved; fonts are self-hosted in `assets/fonts`.

## 2026-12-22: Feedback and sharing
- New `feedback` screen (tab of the about space) with a share panel. Answers go through `api/feedback.mjs` to the owner's Google Form. The page reports success only after Google accepted the answer; otherwise the text stays and the public form is linked.
- Field ids are read from the public form at run time: matched by question title, then by position. Keep five questions in the form.
- Link preview: Open Graph tags in `index.html` and `assets/images/share.jpg`, checked for presence and size in every build.
- Fixed: the about video and the 12 tool links broke when opened from `/feature/about` and `/feature/legacy-tools`.

## 2026-12-22: Full pass over every screen
- Method: screenshots of all 23 screens and 12 tools on desktop and phone, random-click runs on each, and axe accessibility checks.
- Broken things fixed: clinic gauges drawer had no styling (class name mismatch) and the gauge rail covered the answers on phones; the help dialog in Living Triples opened off screen; the settings close button in the pattern-question tool sat under the top bar; white-on-white button in Verb Unzip; wrong word highlighted in the 15-question game (now located by text); stale result line in the wording lab.
- Interface text addresses the user in the plural throughout the app, matching the home page. Dialogue lines spoken by characters stay singular. In the standalone tools only "X/י" forms were changed.
- Internal notes removed from user-facing text. Hidden-belief demo case is now in Hebrew.
- Text is at least 13px in the app; text contrast raised to the 4.5:1 level. About page rewritten into sections, same limits and sources.
- Not changed: clinical and theoretical content.

## 2026-12-23: Everyday ideas
- New `ideas` screen (tab of the conversation space): 15 ideas (Chomsky, Grice, Austin, Korzybski, VAK, listening research, CBT, if-then plans, Claude's published principles). Each opens from an everyday moment and ends in one if-then experiment stored only in the browser.
- Data in `src/data/everydayIdeas.ts`. Every idea states its limits, evidence strength and a source link; keep that when adding one.
- Deliberate wording: Chomsky dropped "deep structure", so nothing here claims a hidden meaning can be extracted from a sentence. VAK is presented as questions, never as types of people.
- The AI ideas are written in Claude's voice and labelled so. They are published aims, not measured performance.
- Moments, replies and hidden sentences are [AI ASSISTED DRAFT], pending the owner's review.

## 2026-12-23: More practice content
- Conversation gym: 6 to 12 scenarios. The new ones (`src/data/conversationEveryday.ts`) put the learner inside the situation: child in the morning, partner and phone, running late, blame at work, angry client, father at the computer. The list is grouped by place (home, work and study, friends).
- Repair and reasoning choices are now shuffled; the best one used to be first almost every time.
- Sleight of Mouth: 3 to 5 cases (mother and teenager, "she should have known"), each with a line for all 21 moves. Feminine forms fixed for Noa; the sharp-tone line is now grammatical; switching case no longer reports a change in the picture.
- Levers: 3 to 6 people (parent, friends, asking for help).
- Interface wording in the conversation gym is plural and no longer assumes the learner is a therapist.
- All new dialogue is [AI ASSISTED DRAFT], pending the owner's review.

## 2026-12-23: Hidden layer of the 62 practice statements
- The hidden layer in `packs/meta-model-core.json` was 14 templates repeated over 69 readings, and only one statement had a real completion, so step 2 of the free practice could only be guessed. Every statement now has its own completion, reading, question, explanation and alternative reading, and the evidence quotes the exact words.
- Pattern classifications (surface and hidden) were not changed. Tests keep all these texts unique.
- The hint in step 2 no longer names the answer. The feedback now shows the explanations.
- The new texts are [AI ASSISTED DRAFT], pending the owner's review; `sourceValidation` of the pack refers to the patterns, not to these texts.

## 2026-12-23: Own conversation, and paths that lead onward
- New `my-talk` screen: the learner brings a real sentence, sees which words are open, picks a purpose, writes a reply and later reports what happened. Rules are in `src/lib/ownTalk.ts`: word matching only, no score, no AI, nothing is sent. Reason: in the 2005 meta-analysis of behaviour modelling training (117 studies) transfer was greater when trainees generated their own scenarios.
- The screen stops on wording that suggests danger to life or violence and shows Israeli numbers (ERAN 1201, 118, 101, 100). The other safety notices now name the numbers too. Recheck these numbers from time to time.
- Paths: finishing an exercise marks its step and offers the next one below the exercise (`PathNext`). The button at the top is secondary until the step was practised. `my-talk` replaces `blueprint` in "communicate" and `sleight-workshop` in "practise"; both screens stay in the menu.
- Fixed: the double bind introduction stayed open over the whole app, with scrolling locked, after leaving with the back button; that screen also jumped past the path strip; new screens now open at the top at once; the six people in the levers lab take one row on phones.

## 2026-12-23: Practice that does not run out after one round
- Framing tool: the "goal" and "resource" tabs changed only the statement and kept the questions of "problem". Each topic now has its own questions, replies, challenge and summary (`PRACTICE` in `src/data/framingCrossGame.ts`).
- Guided lab: one conversation became three (`src/data/guidedCases.ts`): pupil, a friend who wants a raise, a grandfather.
- Rupture workshop: two scenarios added (blame at home, dodging with a joke); replies are shuffled, because the unsuitable one was always last.
- New texts are [AI ASSISTED DRAFT], pending the owner's review.

## 2026-12-23: Review sheet
- The owner received a spreadsheet of all draft texts, one tab per screen. Column G holds the path of each text, so corrections can be brought back to the right place.
- The watermarked introduction video was removed from the About page and from the assets; it stays in Git history.

## 2026-12-23: Owner approval
- The owner approved, as a whole, the draft texts listed in the review sheet (1,600 texts on eight screens). This replaces the "pending the owner's review" notes in the 2026-12-23 entries above. No line-by-line corrections were given.

## 2026-12-30: clearer, case-specific visual progression for the levers
- Owner requested distinct images that move from a frightening generalized interpretation (including feared consequences) to a specific event and a possible concrete response. [AI ASSISTED DRAFT] fictional captions and original generated illustrations; no therapy or outcome claim.
- Added `src/features/levers/CaseScene.tsx`, `caseScenes.ts`, `case-scene.css`, and 18 compressed WebP illustrations under `assets/images/levers-v2/` (work, couple, study, parent, friends, help).
- Integrated the same scene progression in all three levers modes and the home demonstration; preserved existing levers, XP, sound and simulation rules. Detachment is distinguished from a possible next step. Other dialogue simulators retain their generic WorldPanel.
- Extended `LeversLab.test.tsx` to check all six stories, active image paths, and the detached state.
- Checked all 18 files, all 27 word combinations, and representative action/inner zones with Node; passed. The Windows workstation remote quota prevented a full local React test/build, so CI and Vercel build verification remain pending at commit time.

## 2026-12-30: dynamic possibility space and application-wide animated openings
- Owner approved direct MAIN/Vercel publication of the visual levers work; commit `6fb8c80` reached production READY and CI succeeded.
- Added `src/features/possibilities/`: a fictional, case-specific set of six options for each of the three guided conversation cases and six levers cases (54 total). Access depends on discovered specifics, flexibility, connection, initiative and external conditions, not a fixed percentage. Each route has a benefit, cost, condition and reason for access. Waiting, blaming, clarifying, taking initiative and asking for support remain distinct. [AI ASSISTED DRAFT] pedagogical simulation, not a measure of real people.
- Integrated expandable, keyboard-accessible map in `GuidedMetaGym.tsx` (updates on confirmed answers, not wrong attempts) and `LeversLab.tsx` (updates with the live lever model).
- Added `src/data/introFilms.ts`, `FeatureIntro.tsx`, and `feature-intro.css`: 12-second in-app animated, captioned three-beat explainers for all 26 registered screens. Existing images illustrate the relevant levers, guided and conversation stories. Play, pause, seek, skip, and replay; honors reduced motion. No autoplay sound.
- Added central three-beat openings for all 12 legacy trainers through `js/app-frame.js` and `css/app-frame.css`; no duplicate trainer apps.
- Local Node checks passed for coverage of nine cases/54 routes, all 162 word-lever combinations, all 26 registry introductions and asset paths; legacy JS syntax passed. Added Vitest cases for the map, guided UI and intro player. Remote workstation quota prevents full local build; CI and Vercel pending at commit time.


## 2026-12-30: independent external, internal and identity costs in the opportunity map
- Owner requested distinguishing a real-world price from an internal price, especially identity ("זה מי שאני").
- [AI ASSISTED DRAFT] Authored separate external and internal prices, identity-related beliefs and more flexible alternative identity formulations for all 54 paths in nine fictional cases in `src/features/possibilities/possibilities.ts`. Prices are pedagogical examples, not inferred psychological measurements. External cost is independent of interpretation; modeled identity-sensitive action costs may decrease when the interpretation becomes flexible; waiting and blame maintain their own trade-offs.
- `OpportunityMap.tsx` and `opportunity-map.css`: both prices shown separately on every node, expanded comparison, identity hypothesis and alternative. Existing accessibility grouping and conditions remain.
- Updated model and guided UI tests. Local Node checks: 54 paths, independent external/internal labels, grandpa identity shift, all 162 word-lever combinations passed. Full React build and CI run on GitHub/Vercel; pending at commit time.

## 2026-12-30 — Interactive appraisal and resource exploration
- [AI ASSISTED DRAFT] Updated shared OpportunityMap, styles, possibilities and tests on main. Nine fictional stories compare interpretations, emotions, tools, values and willingness to bear costs. Illustrative rules informed by COM-B (PMID 21513547) and Frijda & Mesquita on appraisal. No validated scoring implied.
- Node checks passed for 486 exploration configurations and 162 original lever combinations. CI and production pending at commit.

### 2026-12-31 — Selective depth restoration
- Preserve all existing basic navigation and screens. Add Breen space; append identity, sentence map, feeling-language bridge to depth tabs.
- Recover original case sets from 9a56552510c924ac7496d85da996bd153a7663c2: 15 radar cases, 22 row-2 cases, 8 sentence maps, 10 feeling-language cases. Modern React implementations; legacy standalone trainers kept.
- Haggai explicitly confirms identity predicates are his addition, not Michael Breen’s. Historical 5×3 working table retained, exact Breen table layout pending author's confirmation; original standalone variant not overwritten.
- Identity lab reuses existing OpportunityMap, only changes specificity/flexibility in comparison, and leaves other resources/conditions fixed. No clinical or source validation claimed.
- One historical fictional health-worry example was amended to avoid an arbitrary delay in seeking medical assessment; no health guidance is implied.

### 2026-12-31 — Identity comparison follow-up
- [AUTHOR DEVELOPMENT / AI ASSISTED DRAFT] Two-map identity comparison: same fictional reality, six aligned routes, access before/after, separate internal and external prices, identity trade-off and a learner-written next step. Reuses `mapFor`, avoids suggesting measured psychological outcomes. Existing map dialog still available.
- Fixed frame-only exploration so existing connection and initiative are not reset when choosing the narrow frame. Added targeted regression tests and screen-specific reasons. No changes to core Meta Model navigation or the provisional Breen table.
