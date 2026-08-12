# space-explorer Web Viewer Change Log

This file records conversation-requested changes. Future changes should add a short entry here and a nearby version comment when the behavior is not self-explanatory.

## 2026-08-10

### v0.75 — Primary science missions, adaptive learning, and classroom tools

- Added an offline-first Explorer Passport with child profiles, two primary
  age bands, teams, XP levels, badges, science vocabulary, discoveries, a
  six-chapter mission story, and teacher-assigned shortcuts through locked
  chapters.
- Added three bilingual guided science investigations for microgravity water,
  solar-panel angle, and astronaut health. Each mission follows a
  wonder–predict–test–observe–explain–reward sequence and records evidence in
  the active pupil profile.
- Added adaptive five-question quizzes based on age band, recent mistakes and
  recurring weak topics, plus typed or spoken explanations and device-local
  personalized revision.
- Added Teacher Mission Control for creating and switching pupil profiles,
  assigning work to a pupil, team or whole class, tracking completion and
  misconceptions, and exporting CSV reports through Android's share sheet or
  a browser download.
- Connected the existing Earth observation, Space Seed Lab, station assembly,
  quizzes, accessibility settings, and authenticated account-learning bridge
  to the new primary learning layer without requiring a classroom network.

## 2026-08-07

### v0.74 — Interactive Earth information

- Made the Earth at the centre of the home screen selectable after the opening
  title completes.
- Added a bilingual, digital-board-friendly Earth panel covering diameter,
  surface water, rotation, orbit, atmosphere, the Moon, and a guided visual
  observation prompt.
- Paused the decorative Earth loop and station orbits while the panel is open,
  with keyboard, touch, reduced-motion, text-size, and high-contrast support.

### v0.73 — Shorter opening title

- Changed the full-screen opening wordmark from `space-explorer` to `explorer`
  so it remains fully visible on digital-board displays in both languages.

## 2026-08-03

### v0.72 — Build-ready current-timeline media

- Replaced the timeline placeholders for Chandrayaan-3, Chang'e 6, Artemis II,
  and Smile with the newly supplied local mission images.
- Normalized the app-facing filenames to the existing year-and-mission naming
  convention and optimized the two largest 2026 sources for APK size.
- Added accurate alt text and explicit user-provided-media credit records while
  leaving Blue Ghost on the placeholder until source-cleared media is supplied.

## 2026-07-30

### v0.71 — Account learning, current timeline, localization, and mobile ISS

- Completed the authenticated learning bridge and account-bound progress,
  score, duration, achievement, and revision-item flow. Incorrect quiz answers
  enter a revision queue and are marked mastered after a correct retry.
- Expanded both spacecraft banks from 15 to 24 questions, randomized each
  round, and randomized answer display order without changing answer keys.
- Extended the sourced aerospace timeline through June 2026 and completed
  Traditional Chinese coverage for the new events, questions, assembly labs,
  and accessibility controls.
- Added reusable image, video, caption, transcript, and narration data/render
  hooks plus placeholder asset directories, leaving narration audio for later.
- Added persistent reduced-motion, text-size, and high-contrast controls.
- Activated the approved 8,619,196-byte mobile ISS protected asset and replaced
  the process-only cache with account-scoped Android Keystore encryption,
  online entitlement/version revalidation, and safe offline cache reuse.
- Fixed Android Keystore AES-GCM encryption by using its generated IV, and
  repaired three ISS materials that referenced texture entries without image
  sources. Emulator verification now reaches `MODEL_VIEWER_LOAD_OK` for both
  ISS protected asset version 3 and Tiangong.

## 2026-07-29

### v0.70 — Unified title and compact activity navigation

- Standardized the Android app label, login title, browser document titles,
  localized home title, and embedded activity metadata as `space-explorer`.
- Kept internal package, theme, API-origin, and asset identifiers stable to
  avoid breaking application and index references.
- Moved the synchronized language control into the activity toolbar beside
  Back and removed the duplicate embedded control.
- Floated the activity controls over the game so the toolbar no longer creates
  an empty header band.
- Removed the planting mission progress bar.

### Learning progress groundwork checkpoint

- Added the database and authenticated route groundwork later completed in
  v0.71.

## 2026-07-28

### v0.68 — Bilingual orbital planting activity and viewer refinements

- Added Traditional Chinese throughout the explorer and a synchronized
  bilingual planting activity with an Earth/space introduction, crop
  selection, and a playable space-growing mission.
- Added progressive, confirmation-based growth across water, CO₂, and LED
  encounters, including reversible choices, floating-water feedback, astronaut
  chamber management, and a localized wet-soil state.
- Integrated games into a dedicated responsive host with normal-flow Back and
  language controls, reliable touch scrolling, and labels that wrap without
  colliding on narrow screens.
- Refined the hollow explorer title, shortened timeline genres, protected long
  spacecraft names, fixed zoom-bar dragging after part selection, and tuned
  ISS and Tiangong camera framing.
- Documented the measured protected-asset pipeline and licence-safe options
  for reducing first-time ISS loading.

## 2026-07-27

### v0.61 — Username-only credential policy

- Replaced account-or-email sign-in with a username-only request and form.
- Restricted usernames to 6-64 ASCII letters and numbers in Android, the API,
  bootstrap tooling, integration tests, and a PostgreSQL migration.
- Required 8-256 character passwords containing at least one letter, number,
  and symbol with no whitespace, and removed the weak development override.
- Renamed the local administrator username to `admin01`, rotated its ignored
  local bootstrap password, and verified protected model delivery after login.

### v0.60 — Environment-aware API connection

- Kept the Android emulator default at `http://10.0.2.2:8787` while allowing a
  physical-device or LAN debug endpoint through `AERO_DEBUG_API_BASE_URL`.
- Added release API injection through `AERO_API_BASE_URL` and made release
  builds reject missing, placeholder, or non-HTTPS origins.
- Documented local health checks, the meaning of `EADDRINUSE`, USB reverse
  forwarding, LAN access, and the full production HTTPS path.

### v0.59 — Tiangong mobile model optimization

- Rebuilt Tiangong from its untouched source at 40% of the original triangle
  count, consolidated 1,217 draw calls to 20, and limited WebP textures to
  512 px for the offline Chrome 83 viewer.
- Reduced the protected Tiangong asset from 87.5 MB at source and 23.9 MB in
  the previous optimized build to 6.7 MB while preserving its coordinate frame
  and all five inspection hotspots.
- Promoted the emulator-tested build to protected asset version 2 and retained
  the prior optimized file as a local rollback copy.
- Kept ISS optimization candidates local-only because its CC BY-ND 4.0 licence
  does not permit distributing derivatives without permission.

### v0.58 — ISS Android memory configuration

- Requested a larger Android application heap so the Chrome 83-era WebView can
  decode and render the 35 MB protected ISS GLB instead of remaining at 0%
  while repeatedly garbage collecting.
- Verified the complete protected-asset path against the local API and
  PostgreSQL asset store.
- Verified that all five ISS inspection hotspots render, pass hit-testing, and
  open their matching information panel on Android 11.

## 2026-07-24

### v0.57 — Database-backed protected models and account usernames

- Removed the protected Tiangong and ISS GLBs from Git and APK packaging, then
  added authenticated, entitlement-checked model delivery from PostgreSQL.
- Added Android sign-in, access/refresh token handling, checksum verification
  and an AES-GCM encrypted process-lifetime cache whose key remains in memory.
- Added database migrations for accounts, credentials, sessions, roles,
  packages, entitlements, protected assets and unique account usernames.
- Allowed approved users to sign in with either username or email while
  retaining password hashing, failed-attempt locking, token rotation and
  logout revocation.
- Added container deployment, model import, package grants, administrator
  bootstrap tooling and separate debug/release API endpoint configuration.
- Added integration coverage for authentication, refresh, identity, logout,
  entitlement denial, protected manifests and complete binary checksums.

## 2026-07-23

### v0.56 — ISS inspection hotspots and safe zoom

- Added five ISS inspection hotspots matching the assembly groups: Russian
  segment, central core, international laboratories, port truss, and starboard
  truss.
- Added focused camera presets and inspection copy for every ISS hotspot.
- Replaced the ISS automatic 0.5–100 m zoom span with safe overview bounds and
  part-aware minimum radii, keeping the solar arrays clear of the narrower
  viewport boundary while an inspection panel is open.
- Synchronized the zoom bar whenever a hotspot selects a camera preset.

### v0.55 — ISS Q&A and scored five-question rounds

- Added 15 ISS questions: five each for easy, medium, and hard.
- Expanded Tiangong to five questions at every difficulty.
- Replaced the single-question result with five-question rounds, live score and
  progress, weighted points (100/200/300), final results, and retry.
- Made question focus labels work for ISS topics even where the model has no
  separable hotspot.

### v0.54 — Click-to-enter home overlay

- Added a click-to-enter title layered over the live Earth home background,
  without a separate duplicate title-screen video.
- Added a dark full-screen layer with a stronger horizontal band behind the
  hollow `EXPLORER` lettering.
- Hide the orbit rings, navigation and spacecraft hotspots while the title is
  waiting. Clicking fades the title and dark layer, then fades the orbit and
  hotspots into view.
- The five-minute inactivity return now restores this waiting state and
  requires a click before the home controls are revealed again.

### v0.51 — ISS assembly activity and gameplay parity

- Added a five-section ISS assembly activity using local Blender-rendered
  component cards, exploded guidance, assembled layers and completion artwork.
- Routed the activity controller to the selected spacecraft so both Tiangong
  and the ISS expose their matching assembly activity.
- Locked the ISS activity to the same five-part gameplay contract as the
  Tiangong Assembly Lab: core-first unlocking, tap or drag placement, matching
  sockets, hints, mistake counting, timer, scoring, reset and completion flow.
- Advanced the ISS activity cache key so Android WebView loads the parity
  refresh instead of a cached prototype.
- Kept the ISS render set as a local prototype because the current model's
  CC BY-ND source licence requires permission before distributing adaptations.

### v0.49 — Model inspection zoom bar

- Added a minimal vertical zoom bar at the middle-right of the model inspection
  page for both Tiangong and ISS.
- Kept the bar synchronized with wheel, camera, reset, and direct slider zoom
  using each spacecraft's existing camera-radius limits.
- Documented that model-viewer two-finger pinch zoom remains web-only and does
  not work in the embedded Android WebView regardless of Android/API version.

## 2026-07-21

### v0.48 — Tiangong texture optimization

- Reduced all embedded `TG_opt.glb` textures to a maximum 1024 px dimension and encoded them as WebP at balanced quality for lower APK size and Android GPU memory use.
- Preserved the original scene, materials, meshes and geometry buffers; the optimized model retains identical object, vertex and polygon counts.

### v0.47 — Canonical Earth video and ISS asset cleanup

- Promoted `videos/backgrounds/earth.mp4` to the canonical packaged home video and excluded the superseded Earth loop.
- Re-encoded that same Earth footage as fast-start H.264 at 1080p/30 fps so Android WebView can begin playback without stalling on the former 4K asset.
- Retained the active `ISS 2.glb` model and its matching credit while removing the obsolete ISS model pair from the project.

### v0.46 — Movable assembly map and simplified image inspection

- Made the assembly map draggable and keyboard-movable within bounded workspace limits so every docking socket can be brought into view.
- Normalized the Tiangong core hotspot from large to the same medium size used by its other module hotspots.
- Replaced the inline image button row with one-tap expansion and a fullscreen-only vertical scale slider with its exit button above it.
- Retained focal-point wheel zoom, two-finger pinch zoom and single-finger image dragging in the expanded viewer.

### v0.45 — Visible home-theme palette for page two

- Replaced page two's nearly-flat navy fill with the home screen's layered deep-blue and cyan orbital glow.
- Increased blue separation between the timeline page, information card and timeline control surface.
- Advanced the stylesheet cache key so Android Studio builds cannot reuse the previous page-two palette.

### v0.44 — Packaged-model validation and media recovery

- Corrected Android asset packaging so the active `ISS 2.glb` model and its matching credit ship in the APK while the obsolete ISS model is excluded.
- Added a debug-build verification task that fails when runtime JSON points to a source or packaged asset that is missing.
- Reload the Earth video's decoder and compositor surface after Android reports a media decode error instead of retrying `play()` on an unrecoverable media element.

### v0.43 — Android touch, viewport and inspection fixes

- Prevented coarse-touch hover from changing a moving home hotspot's animation duration, and pause its orbit while a finger is down so one physical tap remains on the same hit target.
- Recreated the Earth video surface and explicitly restarted home orbits after returning from the timeline, avoiding stale tinted compositor layers and stopped animation.
- Aligned Android WebView viewport scaling with the page viewport and pulsed model-viewer's measured surface after native size changes so the WebGL camera aspect and DOM hotspots share one coordinate system.
- Kept the model and its slotted hotspots hidden during Android's final viewport/camera alignment pass, preventing a cached first frame from appearing at the right before settling in the center.
- Added legacy pixel sizing for the assembly board and explicit positioned edges for station layers so Chrome 83-era WebViews do not collapse the component sockets.
- Added double-click and double-tap full-screen timeline image inspection, with zoom, reset, drag and exit controls kept inside the expanded image.
- Recolored the timeline from its separate red palette to the home screen's navy and cyan theme.

## 2026-07-20

### v0.42 — Integrated assembly activity and refined home orbits

- Replaced the Q&amp;A toolbar label with a controller icon that opens a shared activity entrance containing Assemble and Q&amp;A choices.
- Kept the existing difficulty selection behind the Q&amp;A choice and added an Activities back path.
- Integrated the offline Tiangong 2.5D assembly lab as a full-screen layer that slides in from left to right over the inspection view.
- Added a top-right Back control that closes the assembly lab and restores the existing spacecraft inspection state.
- Replaced the fading canvas trails with subtle, always-visible circular orbit lanes centred on Earth and synchronized with each responsive spacecraft path.
- Kept the home markers at a deliberately relaxed pace with opposite starting positions and hover slowdown.
- Rebuilt the assembly pieces from fixed-camera Blender renders so the draggable modules and completed station share consistent scale, lighting and alignment.
- Switched the ISS viewer to the alternate tracked model and its matching CC BY-ND 4.0 attribution.

## 2026-07-17

### v0.37 — Timeline media, interaction and responsive presentation

- Connected every timeline milestone to one locally packaged, licensed photograph and documented its creator, source record and reuse terms.
- Added clipped dragging, wheel and pinch zoom, keyboard panning, zoom controls and per-event view reset to the photograph viewer.
- Centered every year marker on the range control's measured thumb path and retained descriptive labels for assistive technology after removing visible spacecraft names beneath the years.
- Folded each mission purpose into its Description, made Name meaning conditional on useful origin data and added Effect today only when a milestone has an ongoing legacy.
- Reworked the information/photo card for legacy Android WebView compatibility, narrow displays and independently scrollable text at constrained heights.
- Added HD, Full HD, QHD and 4K layout presets and balanced the title-row and genre-pill typography.
- Removed JWST from the current home selector, catalog and packaged model data while retaining its historical timeline milestone; Tiangong and the ISS became the two opposite home markers.
- Added reduced-motion-aware orbital trails that followed the two moving home markers and their hover speed.

## v0.21 — Android Credit panel compatibility

- Replaced the Credit panel's transformed `max-content` box with a fade-only, shrink-to-fit layout so Android System WebView 83 does not collapse it to a one-pixel border.
- Added an explicit content-height measurement fallback because WebView 83 can still report zero automatic height after credit text is inserted dynamically.
- Measure the header and text child separately because this WebView also reports a zero `scrollHeight` for the fixed parent.
- Apply the panel's visible/hidden state directly as a WebView 83 repaint fallback; modern browsers retain the matching data-attribute CSS state.
- Removed the CSS `100vh` max-height clamp because fullscreen WebView 83 resolves it to zero; the equivalent JavaScript `innerHeight` limit remains active.

## v0.20 — Viewport-contained orbits and model credits

- Added a hard viewport-containment scale that overrides the preferred video scale when an extreme window aspect ratio would clip a hotspot.
- Kept the Earth video and all orbit radii on the same final scale, including below the preferred 0.72× minimum when containment requires it.
- Flipped hover labels toward the inside of the display when their hotspot is on the right half.
- Added a bottom-right information button and compact Credit panel populated from the attribution document in each model folder.
- Raised the Android version to 1.1 (version code 2) so the packaged update can replace the earlier installed build.

## v0.19 — Synchronized bounded scaling and hover slowdown

- Sized the Earth video from a centred 1280 × 720 reference plane.
- Applied one shared cover scale to the video and orbit radii, bounded between 0.72× and 1.5×.
- Slowed only the hovered hotspot to 50% playback speed without restarting its orbit when the Web Animations API is available.
- Added a 120-second CSS duration fallback for older WebViews.

## v0.18 — Fixed home orbit lanes

- Replaced viewport-relative vmin orbit radii with fixed pixel distances.
- Kept the common origin attached to the centred Earth while preventing window resizing from changing each hotspot's distance from that origin.
- Preserved the latest 720 px reference layout as fixed 259 px, 295 px, and 310 px lanes.

## v0.17 — Earth-centred altitude lanes and hover labels

- Anchored every home orbit to the visual centre of the Earth background.
- Added screen-compressed altitude lanes using July 2026 TLE snapshots for Tiangong (~396 km) and ISS (~420 km), plus JWST's nominal Sun–Earth L2 distance (~1.5 million km).
- Removed labels from the default view and fade in only the hovered or keyboard-focused hotspot label.

## v0.16 — Restored space background and loading emphasis

- Restored a more visible deep-blue space gradient behind the Earth and all model views.
- Kept the treatment CSS-only to avoid an additional image, texture upload, or network request.
- Increased loading text from 14 px to a responsive 17–22 px range.
- Added a soft loading-text blink and disabled it when reduced motion is requested.

## v0.15 — Three-spacecraft catalog and strict model lifecycle

- Added orbiting home selectors and model-only detail views for the ISS and James Webb Space Telescope.
- Kept all three selectors synchronized 120 degrees apart so hover/focus cannot make their labels converge.
- Generalized the Tiangong-only loader to read all spacecraft from `catalog.json` while preserving Tiangong hotspots and Q&A.
- Left ISS and JWST model hotspots intentionally empty for a later content pass.
- Made the debug window hidden by default and toggled its complete visibility with the `B` key.
- Avoided hidden debug-window DOM rewrites and reduced repeated background-video logging.
- Added an explicit model teardown on Home and before every model assignment.
- Disabled model-viewer's internal model cache so an unloaded spacecraft is eligible for immediate disposal.
- Kept unused alternate/source model files out of APK packaging without deleting them from the project.

## v0.14 — Movable debug window

- Moved the debug window's default position from the top-left to the bottom-left so it no longer covers viewer navigation.
- Made the debug header draggable with mouse or touch input.
- Constrained dragging to the visible viewport and re-clamped the window after viewport resizing.
- Kept the Clear and Hide buttons clickable without starting a drag.

## v0.13 — Circular home hotspot orbit

- Changed the Tiangong home hotspot from an elliptical path to a true circular orbit around Earth.
- Slowed each complete orbit to 60 seconds.
- Counter-rotated the hotspot so its label remains upright throughout the orbit.
- Kept hover/focus pausing and reduced-motion behavior.

## v0.12 — Offline WebView 83 3D compatibility

- Moved Android WebView detection ahead of the model-viewer loader so the detected version is available when selecting a bundle.
- Replaced placeholder server URLs with local, offline viewer bundles.
- Added the legacy model-viewer 1.12.1 UMD build for Chrome/WebView 83–109 while preserving the current module build for WebView 110 and newer.
- Added a visible incompatibility panel when a viewer cannot register, instead of leaving Tiangong frozen at 0%.
- Verified the full 83 MB model on an Android 11, WebView 83, 2-vCPU, 1.5 GB RAM software-GPU VM: 33.7-second load, approximately 159 MB PSS after load, no application crash.

## v0.11 — Legacy board WebView layout fallback

- Replaced critical `inset` shorthand positioning with explicit top/right/bottom/left edges.
- Added explicit width/height to the app and home-screen layers.
- Added toolbar position fallbacks before safe-area `max()` values.
- Added a solid hotspot pulse fallback before `color-mix()`.
- Explicitly enabled remote WebView inspection for debug APKs on older boards.
- Targets boards where the video renders but an older WebView collapses the hotspot layer.

## v0.10 — Centered home selector

- Positioned the complete Tiangong dot-and-label selector at `50% / 50%`.
- Removed the separate mobile offset so desktop, tablet, mobile, and ultra-wide layouts use the same center point.

## v0.9 — Q&A back navigation and non-destructive Reset

- Added Back to spacecraft details from the Q&A difficulty screen.
- Added Back to difficulty selection from question and answer-result screens.
- Restored the last selected part panel and camera when leaving Q&A.
- Added a spacecraft overview fallback when Q&A was opened before selecting a part.
- Changed Reset View to collapse the available panel without deleting its content or expand control.
- Kept Home as the only action that fully clears panel/model state.

## v0.8 — Wheel/trackpad zoom and Home navigation

- Added bounded wheel zoom in the browser using model-viewer's real-time camera orbit.
- Added an Android `ACTION_SCROLL` bridge for emulator trackpads and mouse wheels.
- Kept wheel sensitivity and distance bounds in `tiangong-camera.json`.
- Added a Home button to the spacecraft toolbar.
- Home closes the panel, clears Q&A/part selection, removes hotspots, unloads the GLB, and resumes the Earth video.
- Preserved information-panel scrolling by only zooming when the pointer is over `<model-viewer>`.

## v0.7 — Central camera data, collapsible panel, and Q&A

- Disabled model-viewer's animated interaction prompt with `interaction-prompt="none"` to remove the initial shaking/tip animation.
- Moved the default camera, limits, and every part camera preset into `tiangong-camera.json`.
- Added a collapsible/expandable details panel with a persistent arrow control.
- Added swipe-right panel closing; small screens also accept swipe-down.
- Added the first Q&A button and Easy, Medium, and Hard difficulty selection.
- Added nine initial questions in `tiangong-questions.json`.
- Linked every question to a valid part ID and camera preset.
- Added camera focus when a question appears.
- Kept answer handling intentionally simple: it only shows a result message.

## v0.6 — Responsive loading and video pausing

- Added viewport-safe home-selector positioning.
- Added visible Tiangong GLB loading progress.
- Added CSS/JavaScript cache-version query strings.
- Paused the Earth background video while marked controls are hovered or keyboard-focused.
- Kept the Earth video paused after Tiangong is selected.
- Added no Kotlin changes.

## v0.5 — Home-to-detail interaction

- Used the looping Earth video as the home screen.
- Kept the Tiangong GLB unloaded until the home hotspot is selected.
- Kept the information panel closed until a spacecraft-part hotspot is selected.
- Added model fade/zoom transition and sliding detail panel.

## v0.4 — Data-driven museum viewer

- Moved spacecraft-part content and hotspot configuration into JSON.
- Added dot, label, and badge hotspot patterns with color and size variants.
- Added image/video media support in the details panel.
- Added camera focus and reset behavior.

## Known issues

- Pinch zoom in Android WebView is unreliable/not working.
- Wheel/trackpad zoom is implemented in v0.8 and requires device/emulator verification.
- The current Tiangong GLB is approximately 83 MB and should be optimized.
- Back-facing hotspot hiding remains disabled until accurate surface normals are configured.

## 2026-07-16

### v0.22 — Two-page home slide

- Wrapped the existing Earth/orbit spacecraft selectors in the first home page without changing their model-loading behavior.
- Added down/up arrow controls for a WebView-safe vertical slide transition.
- Added a temporary dark-red second page for content and layout testing.
- Reset the home page to the spacecraft selector whenever the user returns from a model.
- Moved the page navigation above the home-screen layer so it cannot be clipped by the slide container.
- Replaced font arrow glyphs with CSS-drawn chevrons and enlarged the control for legacy boards.

### v0.23 — Draggable aerospace timeline

- Replaced the page-two placeholder with a Chinese aerospace milestone exhibit.
- Added a bottom-mounted, volume-bar-style native range control for reliable mouse and touch dragging on legacy Android WebView.
- Added selectable milestone ticks and a live event card covering major satellite, human-spaceflight, lunar, Mars and space-station achievements.
- Stored timeline content in a separate JSON file so events can be revised without changing layout code.
- Added explicit pointer capture and position mapping so dragging remains reliable inside the transformed slide on older WebView builds.

### v0.24 — Global magnetic timeline and model-scoped credits

- Credit information now comes only from the actively inspected spacecraft.
- Hidden the credit control on home and timeline pages, and added the active spacecraft name to the credit panel title.
- Expanded the timeline from China-only milestones to a worldwide set spanning Soviet, American, Chinese, European and international programmes.
- Changed the slider to continuous movement with a short magnetic snap to the nearest milestone after release.
- Added a left-to-right cover wipe followed by a fade/slide reveal whenever the selected milestone changes.

### v0.25 — Directional timeline and compact edge arrows

- Mirrored the timeline cover wipe and incoming text movement when the user drags backward through history.
- Replaced the large filled page controls with smaller transparent circular controls that rest half-hidden at the screen edge.
- Added contrasting page-specific arrow colors, subtle jumping chevrons, and full-circle hover/focus expansion.

### v0.26 — Full-width historical context panel

- Aligned the milestone information panel to the same left and right edges as the timeline bar and introduced shared spacing variables.
- Split the panel into a darker page-theme title strip and a differentiated content area.
- Reworked the title line as spacecraft name, fixed-ratio flag, year and spacecraft genre while preserving the pill-tag styling.
- Added hover/focus country labels to flag icons.
- Added milestone-specific purpose and historical-meaning explanations to all global timeline entries.
- Corrected the compact page-arrow chevrons so they sit at the visual centre of both collapsed and expanded circles.

### v0.27 — Timeline typography, etymology and interaction hardening

- Removed the “Drag · release to snap” instruction while retaining magnetic chapter snapping.
- Kept milestone names beneath years and brought their sizes within 15% of the year label.
- Harmonized the title-row name, year and genre typography around the year size.
- Added a name-meaning explanation to every timeline milestone.
- Moved country tooltips into a fixed page-level overlay so they are not clipped by the animated card.
- Removed the invisible home screen from layout in detail mode to avoid legacy WebView hit-test blocking.
- Kept Home, Q&A and Reset interactive during model loading and added detail-control hit-test diagnostics to the debug log.
