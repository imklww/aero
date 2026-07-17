# Aero Web Viewer Change Log

This file records conversation-requested changes. Future changes should add a short entry here and a nearby version comment when the behavior is not self-explanatory.

## 2026-07-17

### v0.37 — Scrollable timeline information and 4K presets

- Made page two's information body independently scrollable, with a visible themed scrollbar when its complete text cannot fit at the current display height.
- Reset the information scroll position when a different timeline event is selected.
- Added HD, Full HD, QHD and 4K viewport presets so the timeline card, photo controls and history slider grow with standard large-format display resolutions instead of leaving excessive unused space.

### v0.36 — Eighty-percent trail opacity

- Raised the locally packaged Android home-screen trail's peak white opacity from 72% to 80% and increased the matching glow strength while retaining the 3.4-second fade length.

### v0.35 — Longer white orbital trails

- Changed both home-screen hotspot trails to white.
- Extended the trail fade from 1.85 seconds to 3.4 seconds, producing approximately twice the visible orbital path length without increasing the number of active canvas layers.

### v0.34 — True orbital trails behind home hotspots

- Removed the circles and arc animations that rotated around each hotspot itself.
- Added a lightweight canvas layer that samples the moving Tiangong and ISS hotspot positions and draws short blue/teal paths that fade behind them along their actual orbits.
- Trails follow hover speed changes automatically, clear when leaving the home page and stay disabled for reduced-motion users.

### v0.33 — Home hotspot targeting rings and arc tails

- Extended both orbiting home-screen hotspots with a crisp targeting circle and two rotating arc-tail segments while preserving the existing pulse, orbit, label and click behavior.
- Gave Tiangong blue arcs and the ISS teal counter-rotating arcs so the two moving targets remain easy to distinguish.
- Added static ring and tail states for reduced-motion users.

### v0.32 — Balanced title-row typography

- Set the timeline genre and year to the same reference size while keeping the spacecraft name 12% larger, staying below the requested 15% maximum difference.

### v0.31 — Event-specific photos and present-day effects

- Connected every page-two timeline milestone to exactly one locally packaged, licensed photograph and documented all creators, source records and reuse terms.
- Reset the zoom and drag position whenever a different milestone photo is selected.
- Folded each mission purpose into its main Description and removed the separate Purpose section.
- Added an Effect today section only for milestones with a clear ongoing scientific, operational or technological legacy.
- Increased the genre pill's internal padding and line height so two-line labels remain comfortably inside its edge.

### v0.30 — Conditional name meanings, two home spacecraft, visible photo host

- Show the Name meaning section only when timeline data provides a non-English translation, namesake, symbolic reference, abbreviation, or other specific origin; ordinary English labels such as Voyager and New Horizons omit the section.
- Removed JWST from the home selector, catalog, orbit layout, and packaged 3D/data assets while retaining its historical timeline milestone; the two remaining home markers now begin opposite each other.
- Reworked the page-two card as a WebView-compatible flex layout and replaced the unsupported absolute-position shorthand with explicit edges so the NASA photo appears in both browser and app hosts.

### v0.29 — Real spacecraft photo and exact timeline centering

- Replaced the synthetic page-two image with NASA photograph STS102-357-031, an in-flight view of the International Space Station above the Ganges River taken from Space Shuttle Discovery.
- Documented the NASA source and media-usage guidance alongside the local image asset.
- Centered every year marker on the range control's measured thumb travel path so selection snapping and timeline spots no longer drift apart.
- Kept the image to the right of the information card without changing the separate timeline bar.
- Added clipped pointer dragging, wheel and pinch zoom, keyboard panning, zoom buttons, and a reset control inside the image viewer.
- Removed the spacecraft names beneath the timeline years while retaining descriptive labels for assistive technology.
- Added responsive card layouts so the information and image remain usable on narrower displays.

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
