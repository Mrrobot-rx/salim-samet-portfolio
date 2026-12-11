# Test Results — P0 + P1 + P2.5

Updated during P0/P1 execution. Only actually-run checks are recorded here.

## P2.5 changes (Phase 2.5 / Visual Experience Upgrade, branch `feat/digital-world-p3`)

P3 work (live-AI adapter, Gemini function, Creative Lab, SEO assets) was
first preserved as checkpoint `33d7199`; P2.5 is frontend-only on top of it.
No new dependencies (Three/R3F/Lucide/CSS only), no deployment.

- **Design system** (`src/styles/globals.css`): `#05090D/#02050A/#062A2B`,
  `#00D9C5`, `#C7FF4A`, `#FF713F`, `#EAF4F2`, `#8A999A`; Space Grotesk/Sora +
  JetBrains Mono (Google Fonts import); `.holo-panel`, `.holo-chip`,
  `.destination-shell` accent variants (primary/accent/warning).
- **Cinematic intro**: skip button, holo terminal panel, welcome block
  (“WELCOME TO SALIM SAMET'S DIGITAL WORLD” / “YOUR EXPLORATION BEGINS HERE”),
  floating station/planet SVG scene; existing replay/deep-link/reduced-motion
  behaviour preserved.
- **Station**: procedural 1024×512 canvas planet texture (ocean, continents,
  polar caps, clouds, city lights) + terminator shell + moon; per-destination
  ornaments (waveform, timeline slabs, server racks, flask, frames, archive
  tower, wireframe globe, dish); enriched hub (consoles + orange comms
  terminal); deck dust + spoke guide beacons.
- **Robot**: animation triggers (greeting/celebrating/inspecting) via
  `robotAnimation` in `gameStore.ts`; sprint boost, return-to-hub queue,
  camera-yaw-relative heading; listens to `robotAnimation.listening` set by
  the Assistant voice toggle.
- **HUD**: discovery toast (RTL keyframes fixed), nearest-destination
  distance readout, mission journal with progress bar, return-to-hub button,
  mobile camera-yaw range slider (pointer/ARIA fixed), holo prompt/map.
- **DOM destinations**: `destination-shell` accents + holo panels on
  Mindset/Journey/Connections/Knowledge/Lab/Contact/Capabilities; hardcoded
  English replaced with localized `sections.*` keys in en/fr/ar/ar-DZ
  (quick facts, language stats/descriptions, completed/incomplete, present,
  honest status, get-in-touch, all-skills); Capabilities emoji icons replaced
  with Lucide components.
- **Mr Robot**: holographic panel gradient + corner accent, current-locale
  chip, contextual greeting on first open (hash → `assistant.contextual.*`),
  voice-recording syncs `robotAnimation.listening`, streaming triggers
  inspecting animation. Provider adapter/streaming/stop/retry/copy/speech and
  honest live/offline badge preserved.

### P2.5 checks (actually run, this session)

| Check | Command | Result |
|---|---|---|
| TypeScript compile | `npx tsc -b` | **PASS** — exit 0, zero errors |
| Production build | `npm run build` | **PASS** — 2283 modules; `index.js` 359.27 kB (gzip 108.68 kB); lazy `DigitalWorld.js` 941.20 kB (gzip 249.04 kB), `Assistant.js` 30.43 kB (gzip 10.34 kB). Expected >500 kB warning on the lazy Three chunk only |
| Lint | `npm run lint` (oxlint, 116 rules, 45 files) | **PASS with warnings** — 11 warnings, 0 errors (10 pre-existing baseline + 1 pre-existing `speakResponse` exhaustive-deps hint in Assistant; none introduced by P2.5 logic) |

**Not verified (needs a human on the Galaxy A24):** visual check at
360/390/430/768/1024/1366/1920, Arabic RTL HUD/toast appearance, joystick +
camera-slider feel, planet texture/ornament rendering, frame rate per quality
mode, intro skip/replay on device, voice listening animation in the 3D world
(needs the world open while Mr Robot records). No FPS figures claimed.

### Responsive / RTL code audit (2026-12-11)

Rendered-pixel verification still requires the device, but the layout code
was audited and these concrete fixes applied:

- Viewport meta is `width=device-width, initial-scale=1.0` with fluid type
  (`clamp`) and breakpoints at 480/640/768/1024, so 360–430 and 1366/1920 are
  handled by the mobile/base and fluid/container rules respectively.
- `[dir="rtl"]` global reset now forces `letter-spacing: normal` — Arabic
  script must never receive Latin tracking (headings previously had
  `-0.02em`, tags `0.2em`, buttons/badges up to `0.3em`).
- RTL mobile navigation now parks off-screen to the left (`translateX(-100%)`)
  instead of the LTR right side, matching typical RTL drawer behaviour.
- DigitalWorld HUD ≤640px: camera-yaw slider sits on its own bottom row,
  joystick/interact lift above it (104px/80px controls ≤430px) so the
  slider no longer overlaps them at 360px; action buttons wrap within the
  viewport.
- Assistant panel is now `position: relative` so its holo `::before` gradient
  clips to the panel instead of the overlay.
- Re-verified after the fixes: `npx tsc -b` PASS, `npm run build` PASS
  (2283 modules), `npm run lint` 11 warnings / 0 errors (pre-existing
  baseline), `vite preview` serves HTTP 200 on the device LAN.

**Manual A24 pass still required:** open the preview on the A24, check the
intro (skip + replay), DOM sections at the listed widths, enter the station,
drive with the joystick, move the camera slider, visit one destination in
Arabic (discovery toast + HUD), record a voice question with the world open
to see the robot listening pose, and try each quality mode. Report any
overlap, clipped text, or jank with the quality mode used.

## P2.6 — Real visual QA and game experience audit (2026-12-11)

No browser, headless renderer, or `screencap` exists on this Android/Termux
device (verified: no chromium/firefox/playwright/pyppeteer; `screencap`
command not found), so **no screenshots were taken and no rendered-pixel or
FPS claims are made**. The audit was code-level across the whole app; the
served preview build was rebuilt to match HEAD (a stale `dist` from before
the P2.5 audit-fix commit was caught and rebuilt).

### Defects found and fixed

- **Camera rig ignored `cameraYaw`**: the camera was hard-locked south of
  the robot (`z + 10.5`), so the mobile slider and desktop drag rotated only
  the robot's facing, never the view. The rig now orbits the robot with the
  shared yaw, and portrait viewports get a farther/higher camera. Reduced-
  motion users get an instant (non-lerped) camera.
- **Stale-closure distance readout**: the proximity loop read `nearestId`
  from the render closure (mount-time value), so the hub-vs-destination
  distance branch could use the wrong reference. It now reads
  `useWorldStore.getState()` fresh each tick.
- **RTL progress fills**: Capabilities and Connections bars used
  `transform-origin: left`, filling from the wrong edge in RTL. Both now
  anchor right under `[dir="rtl"]`.
- **3D Arabic signs**: label canvas font lacked Noto Sans Arabic and long
  fr/ar labels could overflow the 512px sign. Font stack now includes it and
  the text auto-shrinks to fit.
- **Joystick robustness**: added `onLostPointerCapture` reset so a dropped
  capture can't leave movement stuck on; the knob now shows a held state
  (accent border/glow).
- **Robot face readability**: blink could scale eyes to 0 for a frame
  (black face at phone size). Eye height is now floored at 0.35.

### Sections audited clean (no change needed)

Intro (skip/replay/deep-link/reduced-motion), WorldMap (2→4 col portals,
RTL arrow), Signal (stats reflow ≤768px, RTL CTA), Mindset (values 2→1 col
≤640px, facts 3→2→1), Journey + Knowledge (RTL-mirrored timelines,
auto-fit education grid), Lab + CreativeLab (cards/gallery reflow), Contact
(form rows ≥640px, RTL details/social), Assistant (bottom sheet mobile /
centered ≥768px, holo panel), DigitalWorld HUD (kernel verified), destinations
model (single source, ring radius 24, interaction radius 5.2).

### P2.6 checks (actually run)

| Check | Command | Result |
|---|---|---|
| TypeScript compile | `npx tsc -b` | **PASS** — 0 errors (one caught+fixed during the pass: R3F `Size.aspect` does not exist; now derived from width/height) |
| Production build | `npm run build` | **PASS** — 2283 modules; index 359.27 kB (gzip 108.68 kB); lazy DigitalWorld 941.33 kB (gzip 249.07 kB), Assistant 30.43 kB (gzip 10.34 kB) |
| Lint | `npm run lint` | **PASS with warnings** — 11 warnings / 0 errors (pre-existing baseline, unchanged) |
| Preview | `vite preview` + `curl` | HTTP 200 at `http://192.168.100.45:4173/` |

**Still requires the physical A24:** rendered look at 360/390/430/768/1024/
1366/1920, camera orbit + joystick feel, planet/ornament rendering, Arabic
3D sign legibility, frame rate and battery per quality mode, voice-listening
robot pose (needs HTTPS/secure context for the mic), HUD overlap in practice.
Report findings with the quality mode and language used.

## Complete frontend redesign + cinematic bootloader (2026-12-11)

The previous visual direction was replaced rather than adjusted. All
functionality — Gemini provider adapter, offline fallback, voice I/O,
profile data, contacts, localization (en/fr/ar/ar-DZ), intro/deep-links,
reduced-motion, quality modes — is preserved; composition and presentation
changed. No new dependencies, no deploy.

- **Bootloader** (`Intro.tsx/.css`): five scenes — absolute darkness with a
  single teal signal → staggered system diagnostics → Mr Robot holo frame
  whose eyes illuminate, “EXPLORER DETECTED.” → world-reveal title card over
  a living starfield → ENTER THE WORLD (opens the 3D station) / EXPLORE
  (DOM portfolio) / SKIP. First-visit + replay + deep-link bypass +
  reduced-motion static alternative retained. Diagnostics are explicitly a
  cinematic typewriter, never fake network operations; no audio autoplay.
- **3D arrival**: entering the station now triggers a ~2.4s cinematic
  camera flight from deep space behind the planet side into the normal
  behind-robot position (cancelled instantly by any movement/camera input;
  skipped under reduced motion). Robot greets on arrival.
- **Station architecture** (`OrbitalStation.tsx`): command mast with ring +
  beacon spire through the hub core, tiered hub deck with warm service ring,
  four diagonal docking arms, perimeter safety rail (posts + glowing
  handrail), three far satellites with solar wings, per-destination raised
  dais + accent light-pool ring + paired approach beacons. Planet rotation
  now respects reduced motion.
- **RobotExplorer**: contextual head behavior — near a destination the head
  turns toward its portal; idle “looking around” sweep when standing still.
  Existing idle/walk/sprint/greet/inspect/interact/celebrate/listening states
  unchanged.
- **Game HUD** (`DigitalWorld.tsx/.css`): spacecraft command deck — top bar
  (brand mark, live location + distance + discovery counter, in-world
  EN/FR/ع/DZ language switch, quality select, exit), bottom deck (map,
  mission journal, return-to-hub, MR ROBOT signal button with pulsing
  availability dot), `[E] EXPLORE <DESTINATION>` contextual prompt with a
  physical keycap, large touch interact button, joystick, camera slider.
  Language and quality controls are also in the rail on narrow screens
  (top-bar centre hides ≤640px, controls remain reachable).
- **Maps**: in-world map is now a spatial orbital SVG chart (orbit rings,
  accent spokes, hub core, live robot marker) above the destination list;
  the DOM WorldMap gained a coordinator-strip chart under its header while
  the accessible portal links remain the real navigation.
- **DOM hero**: Signal is now a command tower — planet/station-rings SVG
  artwork echoing the 3D scene, ENTER THE WORLD as the primary CTA opening
  the station; the full DOM portfolio remains one scroll away.
- **Mr Robot** (`Assistant.tsx/.css`): holographic command-console skin —
  scanline veil, corner brackets (orange while listening, lime while
  speaking), animated robot-eye avatar (squint = listening, dart = thinking,
  widen = speaking, dashed ring spins). Collapsed state is a floating
  robot-signal pill with a blinking eye; the station’s MR ROBOT button opens
  it via a `mr-robot:open` window event. Provider/streaming/voice/stop/
  retry/copy and the honest live/offline badge are untouched.

### Redesign checks (actually run)

| Check | Command | Result |
|---|---|---|
| TypeScript compile | `npx tsc -b` | **PASS** — 0 errors (fixed during pass: missing `setLocale` destructure, R3F `Camera.aspect` typing) |
| Production build | `npm run build` | **PASS** — index 362.77 kB (gzip 109.53 kB); lazy DigitalWorld 944.94 kB (gzip 249.80 kB), Assistant 31.80 kB (gzip 10.59 kB). Expected >500 kB warning on lazy Three chunk only |
| Lint | `npm run lint` | **PASS with warnings** — 11 warnings / 0 errors (pre-existing baseline) |
| Preview | `vite preview` + `curl` | HTTP 200 at `http://192.168.100.45:4173/` |

**Still requires the physical A24:** rendered look of every new surface,
bootloader pacing feel, 3D fly-in smoothness, camera orbit with the new top
bar/bottom deck on a 360px screen, Arabic 3D sign legibility, orbital chart
readability, frame rate/battery per quality mode, voice-listening robot pose
(HTTPS/secure context), and the floating signal pill overlap with the
joystick on small screens.

## Phase 3 — The Intelligent Universe (2026-12-11)

Audit first (clean tree at `069e9dd` = checkpoint), then implementation.
No new dependencies, no deploy, no billing. Gemini model IDs verified
against `https://aistudio.google.com/docs/models` (2026-12-11):
chat default `gemini-3.5-flash-lite`, image default
`gemini-3.1-flash-lite-image`, transcribe default `gemini-transcribe-1`.

- **Shared context** (`src/assistant/context.ts`): one resolver derives the
  current destination from the 3D store when the station is open, else the
  URL hash. Feeds the greeting, offline FAQ focus, and the `/api/chat`
  payload. Destination definitions still come from
  `src/world/destinations.ts` only — no duplication.
- **Provider adapter** (`src/assistant/provider.ts`): typed per-capability
  probes (`chat`/`image`/`transcribe`), destination-aware chat payload,
  `generateImage()` and `transcribeAudio()` clients with timeouts/abort.
  Every unavailable path fails honestly to offline/labelled states.
- **Server** (`functions/api/chat.ts` hardened; new `image.ts`,
  `transcribe.ts`): server-only `GEMINI_API_KEY`, prompt/history/audio
  validation with caps, per-IP rate limits (chat 10/min, image 3/min,
  transcribe 5/min), upstream timeouts, honest 429/502/503 errors. System
  prompt requires Mr Robot to identify as an AI assistant (never Salim)
  and answer only from verified facts. Images/audio are never stored.
- **Voice UX**: mute toggle (cancels speech immediately), interrupt
  speech on any new text/voice turn, localized tap-to-speak/stop-interrupt
  labels, mic-status honesty preserved (listening animation only while
  actually recording).
- **Transcription drawer** in Mr Robot: record (MediaRecorder, explicit)
  or upload audio (≤~2 MB, MIME-checked), transcript with copy button and
  RTL-aware text direction; labelled unavailable state when no server
  transcriber is configured.
- **Creative Lab functional** (`CreativeLab.tsx`): probe-driven live
  generation with style picker (cosmic/circuit/minimal/vibrant),
  regenerate, result with download + copy-prompt; clearly labelled
  unavailable state + procedural gallery when no provider is configured.
  No fake generation animation exists anywhere.
- **Docs**: `.env.example` rewritten to the real variable names;
  `docs/AI-PROVIDERS.md` records architecture, free-tier limits, security
  review, and the exact owner steps to connect credentials.

### Phase 3 checks (actually run)

| Check | Command | Result |
|---|---|---|
| TypeScript compile | `npx tsc -b` | **PASS** — 0 errors (fixed during pass: store field is `controlsVisible`, not `worldOpen`) |
| Production build | `npm run build` | **PASS** — index 392.82 kB (gzip 119.89 kB); lazy DigitalWorld 944.90 kB (gzip 249.78 kB), Assistant 20.53 kB (gzip 5.71 kB). Expected >500 kB warning on lazy Three chunk only |
| Lint | `npm run lint` (48 files) | **PASS with warnings** — 12 warnings / 0 errors (11 pre-existing baseline + the same `speakResponse` exhaustive-deps family now covering the mute-ref read) |
| Preview | `vite preview` + `curl` | HTTP 200 at `http://192.168.100.45:4173/` |

**Not tested (no credentials/device/browser here):** live Gemini replies
in any language, image generation quality, server transcription, mic
denial flows, browser STT/TTS on the A24 (needs HTTPS/secure context),
RTL conversation rendering on device, mobile drawer layout. Live mode is
**not** claimed working until the owner deploys with a key — see
`docs/AI-PROVIDERS.md` → "Connecting credentials".

## P1 changes (approved 2026-12-11)

- Owner-supplied contacts applied everywhere: `Salimsamet00@gmail.com`
  (profile + all 4 locales), GitHub `Mrrobot-rx`, LinkedIn `salim-samet-ai`,
  WhatsApp `+213669989786` (digits-only `wa.me` link). X/Twitter left absent —
  no handle was provided. The earlier spec email (`sametsalim954@gmail.com`)
  is superseded by the owner's direct statement.
- Brand: THE DIGITAL UNIVERSE → **THE DIGITAL WORLD** (logo, header, index.html
  meta/title, assistant copy); `profile.tagline` updated.
- New `WorldBackground`: single persistent canvas (spatial-grid links,
  DPR ≤ 1.5, hidden-tab pause, static frame for reduced-motion/Data Saver).
  Signal's local O(n²) canvas removed.
- New `Intro`: skippable boot overlay (once per browser, localized lines in
  en/fr/ar/ar-DZ, deep links and reduced-motion skip it; replayable from hero).
- New `WorldMap`: eight destination portals as real anchor links with
  Lucide icons and CSS orbit artwork.
- Signal stats corrected to verified counts (5 languages); Lucide icons in
  Signal/Contact; Contact gained the WhatsApp detail card; assistant contact
  answer no longer prints `undefined` for absent socials.
- Fonts: Noto Sans Arabic added to the Google Fonts import; `main` stacking
  above the canvas; `.bidi-isolate` for email/phone in RTL.
- `lucide-react` 1.90.0 installed (only dependency added in P1).

### P1 checks (actually run)

| Check | Command | Result |
|---|---|---|
| Production build | `npm run build` | **PASS** — Vite 8.4.2, 2258 modules; `index.js` 336.40 kB (gzip 102.39 kB), lazy `Assistant` chunk 11.23 kB (gzip 3.27 kB) |
| Lint | `npm run lint` (oxlint, 116 rules, 36 files) | **PASS with warnings** — `Found 9 warnings and 0 errors` (all pre-existing React Compiler hints; new P1 files warning-free) |
| Bundle smoke check | `grep` on `dist/assets/index-*.js` | `SALIM SAMET` ×2; contains `Salimsamet00@gmail.com`, `Mrrobot-rx`, `213669989786`; `DIGITAL UNIVERSE` count 0 |
| Brand sweep | `grep -rn "DIGITAL UNIVERSE" src index.html` | 0 hits |

Not verified (no browser tool in this environment): visual rendering at
360/390/768/1366/1920, on-device Arabic RTL appearance, canvas frame rate
on the Galaxy A24, intro focus behaviour. These need a human look on device.

## P2 changes (directive received 2026-12-11, branch `feat/digital-world-p2`)

- Audited `p1-complete` (`ad1d3c4`), created branch `feat/digital-world-p2`.
- Verified stack on npm registry before installing: three 0.187.0,
  @react-three/fiber 9.8.2 (React 19 peer), zustand 5.1.0, @types/three
  0.187.0 (TS ≥5.6). Drei/Rapier/GSAP/postprocessing deliberately skipped.
- `src/world/destinations.ts`: shared model — WorldMap refactored onto it
  (no behavior change), 3D station + HUD consume the same data.
- `RobotExplorer`: original procedural robot (walk/idle/blink/interact
  animation, station-radius bounds).
- `OrbitalStation`: hub, deck, spokes, 8 destination pavilions with canvas
  label signs, planet + atmosphere, instanced starfield (seeded PRNG),
  fog, follow camera.
- `DigitalWorld`: lazy shell — WebGL probe with honest fallback, WASD/
  arrows/E/M/Esc, touch joystick + interact button, proximity prompts,
  map overlay, quality modes (auto/high/balanced/battery, persisted),
  visited tracking (persisted). Entry: WorldMap "EXPLORE THE STATION".
- Localized world gameplay strings in en/fr/ar/ar-DZ.
- No content removed; DOM portfolio remains the accessible layer beneath.

### P2 checks (actually run)

| Check | Command | Result |
|---|---|---|
| Production build | `npm run build` | **PASS** — 2279 modules; initial `index.js` 341.99 kB (gzip 104.28 kB); lazy `DigitalWorld.js` 937.31 kB (gzip 247.95 kB), `OrbitalStation.js` 11.63 kB |
| Lint | `npm run lint` (oxlint, 41 files) | **PASS with warnings** — `Found 9 warnings and 0 errors` (back to pre-existing baseline; world files warning-free after fixing probe/PRNG/interaction patterns) |
| Chunk isolation | `grep WebGLRenderer dist/assets/index-*.js` | 0 hits — Three.js only in the lazy world chunk |
| Contact integrity | `grep Salimsamet00@gmail.com dist/assets/index-*.js` | Present in initial bundle |
| Audit | `npm audit` (at install) | 0 vulnerabilities |

**Requires manual verification on the Galaxy A24 (cannot be done here):**
entering the station, WASD + joystick movement feel, camera follow,
destination interaction prompts, frame rate in each quality mode, Arabic
RTL HUD layout, WebGL-failure path. Do not treat P2 as visually verified
until checked on device.

## Environment

- Device/Node: Android (Termux), Node.js v24
- TypeScript pinned to 5.6.3 (JS build) — TypeScript 7 native binary has no
  Android/arm64 package, which previously made `tsc -b` fail on this device.

## Checks (actually run in this session, Android/Termux)

| Check | Command | Result |
|---|---|---|
| TypeScript compile | bundled into `npm run build` (`tsc -b`) | **PASS** — zero errors after fixes (initial run surfaced 17 real errors; all fixed) |
| Production build | `npm run build` | **PASS** — Vite 8.4.2, 54 modules; `index.js` 318.31 kB (gzip 95.78 kB), lazy `Assistant` chunk 11.23 kB (gzip 3.27 kB) |
| Lint | `npm run lint` (oxlint, 116 rules, 30 files) | **PASS with warnings** — `Found 10 warnings and 0 errors` (React Compiler immutability hints in Assistant voice code; no errors) |
| Bundle smoke check | `grep` on `dist/assets/index-*.js` | Contains `SALIM SAMET` and `sametsalim954@gmail.com` — real portfolio ships, not the Vite template |
| Git | `git log` | Checkpoint `9d9b6c5` (pre-P0) + `2cd9247` (P0 complete), working tree clean |

## Bugs fixed in P0 (found by the first real compile)

- `src/App.tsx` rendered the stock Vite template; the custom portfolio was
  never mounted. Now composes Header + all 8 sections + lazy Assistant.
- i18n: `t` was a translations *object* called as a *function* (88 call
  sites), and language was per-component state. Replaced with a shared
  `LanguageProvider` context + dot-path `t(key)` with English fallback.
- `useAssistant.ts` contained JSX → renamed to `.tsx`; `ReactNode` type-only
  import; localStorage parse typing; unused params prefixed.
- Missing `Assistant.css` created; `styles/globals.css` now imported;
  template `App.css`/`index.css`/assets removed.
- `Signal.tsx` invalid `<rect height "36">` fixed.
- Missing-colon CSS typos fixed (`Contact.css` ×2, `Connections.css` ×1) —
  these blocked every build since the files were written.
- `Language.flag` added to type + data; Header nav uses explicit
  `nav.nextSignal` key; Lab status key mapping; dead `/projects/*`
  case-study links removed (routes are P3); skills sort no longer mutates
  source data; unused imports removed.
- `LogoProps` exported; invalid SVG `transformOrigin` prop → style.
- Web Speech types declared locally (TS 5.6 DOM lib lacks them);
  recognizer loop fixed (ref-tracked final transcript; effect keyed on
  `[locale, t]`, not transcript); recognition support is now state, not a
  ref read during render.
- XSS: regex `dangerouslySetInnerHTML` replaced with a safe React-element
  renderer (bold/italic/code/line-breaks only; text never becomes HTML).
- Contact: fake 1.5s "sent" simulation replaced with real validation
  (localized errors, `aria-invalid`/`aria-describedby`), clipboard copy of
  the composed message, an honest export note, and a real `mailto:` link.
  No message is claimed sent without a server (that is P1+).
- Identity: placeholder `example.com` email → `sametsalim954@gmail.com`
  (profile + all 4 locales); unverified guessed social URLs removed
  (`github` now optional in `ProfileData`).
- Assistant honestly labelled offline preview in all 4 locales; fake
  800–2000 ms "thinking" delay reduced to a fixed 350 ms.
- `index.html`: proper title, meta description, OG/Twitter, `theme-color`,
  `lang`/`dir` defaults.

## Known limitations verified during audit

- No backend: contact form copies the composed message and offers a real
  `mailto:` link; it does not deliver email server-side yet.
- Mr Robot is an offline keyword FAQ over `profile.ts`, honestly labelled.
  Voice uses the browser Web Speech APIs where available (Chrome-family);
  Hindi/regional variants are best-effort. No cloud AI is connected.
- Creative Lab image generation is not implemented in P0 (no provider, $0 budget).
