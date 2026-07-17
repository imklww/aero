/**
 * Aero web viewer v0.37.
 * Conversation-driven changes are summarized in ../../WEB_CHANGELOG.md.
 */
console.log('AERO_JS_LOADED');
const CATALOG_URL = './data/catalog.json';
const TIMELINE_URL = './data/timeline.json';
const FOCUS_HOLD_DELAY = 8500;
const PANEL_SWIPE_THRESHOLD = 70;
const EARTH_LAYOUT_REFERENCE_WIDTH = 1280;
const EARTH_LAYOUT_REFERENCE_HEIGHT = 720;
const EARTH_LAYOUT_MIN_SCALE = 0.72;
const EARTH_LAYOUT_MAX_SCALE = 1.5;
const ORBIT_VIEWPORT_PADDING = 28;
const ORBIT_REFERENCE_RADII = {
  tiangong: 259,
  iss: 295
};

const viewer = document.getElementById('viewer');
const app = document.querySelector('.app');
const earthBackgroundVideo = document.getElementById('earth-background-video');
const homeSpacecraftHotspots = document.querySelectorAll('[data-spacecraft-id]');
const homePageDownButton = document.getElementById('home-page-down');
const homePageUpButton = document.getElementById('home-page-up');
const homeHotspotTrailCanvas = document.getElementById('home-hotspot-trails');
const timelineSlider = document.getElementById('timeline-slider');
const timelineTicks = document.getElementById('timeline-ticks');
const timelineEventYear = document.getElementById('timeline-event-year');
const timelineEventType = document.getElementById('timeline-event-type');
const timelineEventTitle = document.getElementById('timeline-event-title');
const timelineEventFlag = document.getElementById('timeline-event-flag');
const timelineEventFlagImage = document.getElementById('timeline-event-flag-image');
const timelineEventBody = document.querySelector('.timeline-event-card__body');
const timelineEventDescription = document.getElementById('timeline-event-description');
const timelineEventInsights = document.querySelector('.timeline-event-card__insights');
const timelineEventNameMeaningSection = document.getElementById(
  'timeline-event-name-meaning-section'
);
const timelineEventNameMeaning = document.getElementById('timeline-event-name-meaning');
const timelineEventEffectSection = document.getElementById('timeline-event-effect-section');
const timelineEventEffect = document.getElementById('timeline-event-effect');
const timelineEventMeaning = document.getElementById('timeline-event-meaning');
const timelineEventMeaningTitle = document.getElementById('timeline-event-meaning-title');
const timelineEventCard = document.querySelector('.timeline-event-card');
const timelineCountryTooltip = document.getElementById('timeline-country-tooltip');
const spacecraftPhotoViewport = document.getElementById('spacecraft-photo-viewport');
const spacecraftPhoto = document.getElementById('spacecraft-photo');
const spacecraftPhotoCaption = document.getElementById('spacecraft-photo-caption');
const spacecraftPhotoZoomOut = document.getElementById('spacecraft-photo-zoom-out');
const spacecraftPhotoReset = document.getElementById('spacecraft-photo-reset');
const spacecraftPhotoZoomIn = document.getElementById('spacecraft-photo-zoom-in');
const infoPanel = document.getElementById('info-panel');
const panelToggleButton = document.getElementById('panel-toggle-button');
const panelToggleIcon = document.getElementById('panel-toggle-icon');
const homeButton = document.getElementById('home-button');
const qaButton = document.getElementById('qa-button');
const resetCameraButton = document.getElementById('reset-camera-button');
const modelLoadingText = document.getElementById('model-loading-text');
const viewerSpacecraftTitle = document.getElementById('viewer-spacecraft-title');
const creditButton = document.getElementById('credit-button');
const creditCloseButton = document.getElementById('credit-close-button');
const creditPanel = document.getElementById('credit-panel');
const creditContent = document.getElementById('credit-content');
const creditPanelTitle = document.getElementById('credit-panel-title');
const creditPanelHeader = creditPanel?.querySelector('.credit-panel__header');
let resetSpacecraftPhotoView = () => {};

console.log('APP_ELEMENT_EXISTS', !!document.querySelector('.app'));
console.log('VIEWER_EXISTS', !!document.getElementById('viewer'));
console.log('HOME_HOTSPOT_COUNT', homeSpacecraftHotspots.length);
console.log('HOME_PAGE_ARROWS_EXIST', !!homePageDownButton, !!homePageUpButton);
console.log('INFO_PANEL_EXISTS', !!document.getElementById('info-panel'));

earthBackgroundVideo?.addEventListener('canplay', () => {
  console.log('BACKGROUND_VIDEO_CAN_PLAY');
}, { once: true });

earthBackgroundVideo?.addEventListener('play', () => {
  console.log('BACKGROUND_VIDEO_PLAYING');
});

earthBackgroundVideo?.addEventListener('error', () => {
  console.error('BACKGROUND_VIDEO_ERROR', earthBackgroundVideo.error);
});

let spacecraft = null;
let cameraConfig = null;
let questionBank = null;
let activeSpacecraftId = null;
let currentQuestion = null;
let lastSelectedPartId = null;
let rotateResumeTimer = null;
let lastProgressPercent = -1;
let panelPointerStart = null;
let earthLayoutResizeFrame = null;
const spacecraftRecords = new Map();
const questionCursor = { easy: 0, medium: 0, hard: 0 };

// v0.7: Pause the decorative Earth loop while interactive UI is hovered/focused.
function pauseBackgroundVideo() {
  earthBackgroundVideo?.pause();
}

function resumeBackgroundVideoOnHome() {
  if (app.dataset.screen !== 'home' || !earthBackgroundVideo) return;
  earthBackgroundVideo.play().catch(() => {
    // Autoplay can be blocked by browser policy; the page remains usable.
  });
}

function setupBackgroundVideoPauseControls() {
  document.addEventListener('pointerover', (event) => {
    if (event.target.closest?.('[data-pause-background-video]')) {
      pauseBackgroundVideo();
    }
  });

  document.addEventListener('pointerout', (event) => {
    const pauseTarget = event.target.closest?.('[data-pause-background-video]');
    if (!pauseTarget) return;

    if (event.relatedTarget instanceof Element && pauseTarget.contains(event.relatedTarget)) {
      return;
    }

    resumeBackgroundVideoOnHome();
  });

  document.addEventListener('focusin', (event) => {
    if (event.target.closest?.('[data-pause-background-video]')) {
      pauseBackgroundVideo();
    }
  });

  document.addEventListener('focusout', () => {
    window.setTimeout(() => {
      if (!document.activeElement?.closest?.('[data-pause-background-video]')) {
        resumeBackgroundVideoOnHome();
      }
    }, 0);
  });
}

// v0.37: Assign standard display presets so page two can scale cleanly through 4K.
function updateResolutionPreset(viewportWidth, viewportHeight) {
  let preset = 'hd';

  if (viewportWidth >= 3400 && viewportHeight >= 1800) {
    preset = '4k';
  } else if (viewportWidth >= 2300 && viewportHeight >= 1250) {
    preset = 'qhd';
  } else if (viewportWidth >= 1700 && viewportHeight >= 900) {
    preset = 'fhd';
  }

  app.dataset.resolutionPreset = preset;
}

// v0.19: Use the same bounded cover scale for the video and every orbit lane.
function updateEarthOrbitScale() {
  const viewportWidth = window.innerWidth || document.documentElement.clientWidth;
  const viewportHeight = window.innerHeight || document.documentElement.clientHeight;
  updateResolutionPreset(viewportWidth, viewportHeight);
  const coverScale = Math.max(
    viewportWidth / EARTH_LAYOUT_REFERENCE_WIDTH,
    viewportHeight / EARTH_LAYOUT_REFERENCE_HEIGHT
  );
  const preferredScale = Math.min(
    EARTH_LAYOUT_MAX_SCALE,
    Math.max(EARTH_LAYOUT_MIN_SCALE, coverScale)
  );
  const largestReferenceRadius = Math.max(...Object.values(ORBIT_REFERENCE_RADII));
  const availableViewportRadius = Math.max(
    1,
    Math.min(viewportWidth, viewportHeight) / 2 - ORBIT_VIEWPORT_PADDING
  );
  const containmentScale = availableViewportRadius / largestReferenceRadius;
  const boundedScale = Math.min(preferredScale, containmentScale);

  app.style.setProperty('--earth-layout-scale', boundedScale.toFixed(4));
  app.dataset.earthScaleLimit = containmentScale < preferredScale
    ? 'viewport'
    : 'preferred';

  homeSpacecraftHotspots.forEach((hotspot) => {
    const referenceRadius = ORBIT_REFERENCE_RADII[hotspot.dataset.spacecraftId];
    if (!referenceRadius) return;
    hotspot.style.setProperty(
      '--orbit-radius',
      `${(referenceRadius * boundedScale).toFixed(2)}px`
    );
  });
}

function setupEarthOrbitScale() {
  updateEarthOrbitScale();

  window.addEventListener('resize', () => {
    if (earthLayoutResizeFrame !== null) {
      window.cancelAnimationFrame(earthLayoutResizeFrame);
    }

    earthLayoutResizeFrame = window.requestAnimationFrame(() => {
      earthLayoutResizeFrame = null;
      updateEarthOrbitScale();
    });
  }, { passive: true });
}

function getHotspotOrbitAnimation(hotspot) {
  if (!hotspot || typeof hotspot.getAnimations !== 'function') return null;

  const animations = hotspot.getAnimations();
  for (const animation of animations) {
    if (animation.animationName === 'home-spacecraft-orbit') return animation;
  }
  return null;
}

function setHotspotOrbitPlaybackRate(hotspot, playbackRate) {
  const orbitAnimation = getHotspotOrbitAnimation(hotspot);
  if (!orbitAnimation) return;

  if (typeof orbitAnimation.updatePlaybackRate === 'function') {
    orbitAnimation.updatePlaybackRate(playbackRate);
  } else {
    orbitAnimation.playbackRate = playbackRate;
  }
}

function alignHotspotLabel(hotspot) {
  const bounds = hotspot.getBoundingClientRect();
  const hotspotCenter = bounds.left + bounds.width / 2;
  hotspot.classList.toggle('label-left', hotspotCenter > window.innerWidth / 2);
}

function setupOrbitHoverSpeedControls() {
  const firstHotspot = homeSpacecraftHotspots[0];
  const supportsAnimationPlaybackRate = Boolean(getHotspotOrbitAnimation(firstHotspot));
  app.dataset.orbitSpeedMode = supportsAnimationPlaybackRate
    ? 'playback-rate'
    : 'duration-fallback';

  homeSpacecraftHotspots.forEach((hotspot) => {
    hotspot.addEventListener('mouseenter', () => {
      alignHotspotLabel(hotspot);
    });
    hotspot.addEventListener('focus', () => {
      alignHotspotLabel(hotspot);
    });
  });

  if (!supportsAnimationPlaybackRate) {
    app.classList.add('orbit-speed-fallback');
    return;
  }

  homeSpacecraftHotspots.forEach((hotspot) => {
    hotspot.addEventListener('mouseenter', () => {
      setHotspotOrbitPlaybackRate(hotspot, 0.5);
    });
    hotspot.addEventListener('mouseleave', () => {
      setHotspotOrbitPlaybackRate(hotspot, 1);
    });
  });
}

// v0.34: Draw fading paths from each hotspot's measured screen position so the
// trail stays behind the moving spacecraft even when its orbit speed changes.
function setupHomeHotspotTrails() {
  if (!homeHotspotTrailCanvas || !homeSpacecraftHotspots.length) return;

  const context = homeHotspotTrailCanvas.getContext('2d');
  if (!context) return;

  const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const trailLifetime = 3400;
  const sampleInterval = 38;
  const frameInterval = 30;
  const histories = new Map();
  const colors = {
    tiangong: [255, 255, 255],
    iss: [255, 255, 255]
  };
  let lastSampleTime = 0;
  let lastFrameTime = 0;
  let wasActive = false;

  homeSpacecraftHotspots.forEach((hotspot) => {
    histories.set(hotspot, []);
  });

  function clearTrails() {
    histories.forEach((history) => {
      history.length = 0;
    });
    context.clearRect(0, 0, homeHotspotTrailCanvas.width, homeHotspotTrailCanvas.height);
  }

  function sizeCanvas(bounds) {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
    const width = Math.max(1, Math.round(bounds.width * pixelRatio));
    const height = Math.max(1, Math.round(bounds.height * pixelRatio));

    if (homeHotspotTrailCanvas.width === width && homeHotspotTrailCanvas.height === height) {
      return;
    }

    homeHotspotTrailCanvas.width = width;
    homeHotspotTrailCanvas.height = height;
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    histories.forEach((history) => {
      history.length = 0;
    });
  }

  function sampleHotspots(time, canvasBounds) {
    homeSpacecraftHotspots.forEach((hotspot) => {
      const hotspotBounds = hotspot.getBoundingClientRect();
      const point = {
        x: hotspotBounds.left + hotspotBounds.width / 2 - canvasBounds.left,
        y: hotspotBounds.top + hotspotBounds.height / 2 - canvasBounds.top,
        time
      };
      const history = histories.get(hotspot);
      const previous = history[history.length - 1];

      if (previous && Math.hypot(point.x - previous.x, point.y - previous.y) > 90) {
        history.length = 0;
      }
      history.push(point);
    });
  }

  function drawTrails(time, canvasBounds) {
    context.clearRect(0, 0, canvasBounds.width, canvasBounds.height);
    context.lineCap = 'round';
    context.lineJoin = 'round';

    histories.forEach((history, hotspot) => {
      while (history.length && time - history[0].time > trailLifetime) {
        history.shift();
      }

      const color = colors[hotspot.dataset.spacecraftId] || colors.tiangong;
      for (let index = 1; index < history.length; index += 1) {
        const previous = history[index - 1];
        const point = history[index];
        const life = Math.max(0, 1 - (time - point.time) / trailLifetime);
        if (life <= 0) continue;

        context.beginPath();
        context.moveTo(previous.x, previous.y);
        context.lineTo(point.x, point.y);
        context.lineWidth = 0.7 + life * 3.2;
        context.strokeStyle = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${life * 0.8})`;
        context.shadowBlur = 2 + life * 8;
        context.shadowColor = `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${life * 0.62})`;
        context.stroke();
      }
    });

    context.shadowBlur = 0;
  }

  function render(time) {
    window.requestAnimationFrame(render);
    if (time - lastFrameTime < frameInterval) return;
    lastFrameTime = time;

    const isActive =
      app.dataset.screen === 'home' &&
      app.dataset.homePage === '0' &&
      !document.hidden &&
      !reduceMotion?.matches;

    if (!isActive) {
      if (wasActive) clearTrails();
      wasActive = false;
      return;
    }

    const canvasBounds = homeHotspotTrailCanvas.getBoundingClientRect();
    if (canvasBounds.width <= 0 || canvasBounds.height <= 0) return;

    wasActive = true;
    sizeCanvas(canvasBounds);
    if (time - lastSampleTime >= sampleInterval) {
      sampleHotspots(time, canvasBounds);
      lastSampleTime = time;
    }
    drawTrails(time, canvasBounds);
  }

  window.requestAnimationFrame(render);
}

function getCreditText() {
  const documentText = activeSpacecraftId
    ? spacecraftRecords.get(activeSpacecraftId)?.credit?.trim()
    : '';

  return documentText
    ? documentText
    : 'No credit document is available for this spacecraft.';
}

function sizeCreditPanelToContent() {
  if (!creditPanel || !creditContent) return;

  // Chrome 83 can report zero height for this fixed parent after dynamic text is
  // inserted. Its children still report correctly, so combine their heights.
  creditPanel.style.height = 'auto';
  const maximumHeight = Math.max(120, window.innerHeight - 96);
  const headerHeight = Math.max(45, Math.ceil(creditPanelHeader?.scrollHeight || 0));
  const maximumContentHeight = Math.max(60, maximumHeight - headerHeight - 2);
  creditContent.style.maxHeight = `${maximumContentHeight}px`;
  const contentHeight = Math.max(
    48,
    Math.min(Math.ceil(creditContent.scrollHeight), maximumContentHeight)
  );
  const panelHeight = headerHeight + contentHeight + 2;
  creditPanel.style.height = `${panelHeight}px`;
}

function renderCreditPanel() {
  if (creditPanelTitle) {
    creditPanelTitle.textContent = spacecraft?.title
      ? `${spacecraft.title} Credit`
      : 'Credit';
  }
  if (creditContent) creditContent.textContent = getCreditText();
  sizeCreditPanelToContent();
  window.requestAnimationFrame(sizeCreditPanelToContent);
}

function setCreditPanelOpen(open) {
  app.dataset.creditPanel = open ? 'open' : 'closed';
  if (creditPanel) {
    // Explicit state is a fallback for WebView 83, which can fail to repaint
    // this fixed layer when only an ancestor data-attribute selector changes.
    creditPanel.style.opacity = open ? '1' : '0';
    creditPanel.style.visibility = open ? 'visible' : 'hidden';
    creditPanel.style.pointerEvents = open ? 'auto' : 'none';
  }
  creditButton?.setAttribute('aria-expanded', String(open));
  creditButton?.setAttribute(
    'aria-label',
    open ? 'Close credit information' : 'Open credit information'
  );
  creditPanel?.setAttribute('aria-hidden', String(!open));
  if (open) renderCreditPanel();
}

function setupCreditPanel() {
  creditButton?.addEventListener('click', () => {
    setCreditPanelOpen(app.dataset.creditPanel !== 'open');
  });
  creditCloseButton?.addEventListener('click', () => {
    setCreditPanelOpen(false);
    creditButton?.focus();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && app.dataset.creditPanel === 'open') {
      setCreditPanelOpen(false);
      creditButton?.focus();
    }
  });
  window.addEventListener('resize', () => {
    if (app.dataset.creditPanel === 'open') sizeCreditPanelToContent();
  }, { passive: true });
}

function clearRotateResumeTimer() {
  if (rotateResumeTimer !== null) {
    window.clearTimeout(rotateResumeTimer);
    rotateResumeTimer = null;
  }
}

function pauseAutoRotate() {
  viewer.removeAttribute('auto-rotate');
}

function resumeAutoRotate() {
  viewer.setAttribute('auto-rotate', '');
}

function getDistanceLimit(cameraOrbitValue, fallback) {
  const distanceToken = cameraOrbitValue?.trim().split(/\s+/).at(-1);
  const parsed = Number.parseFloat(distanceToken);
  return Number.isFinite(parsed) ? parsed : fallback;
}

// v0.8: One zoom function serves browser wheel events and Android generic motion.
// Positive delta zooms out; negative delta zooms in. Bounds/sensitivity live in
// tiangong-camera.json with the rest of the camera configuration.
function zoomCameraByWheel(deltaY) {
  if (
    app.dataset.screen !== 'detail' ||
    app.dataset.model !== 'loaded' ||
    !Number.isFinite(deltaY)
  ) {
    return false;
  }

  const wheelZoom = cameraConfig?.wheel_zoom || {};
  const minRadius = getDistanceLimit(
    cameraConfig?.limits?.min_camera_orbit,
    wheelZoom.min_radius || 0.5
  );
  const maxRadius = getDistanceLimit(
    cameraConfig?.limits?.max_camera_orbit,
    wheelZoom.max_radius || 10
  );
  const sensitivity = wheelZoom.sensitivity || 0.0018;
  const maxDelta = wheelZoom.max_delta || 120;
  const normalizedDelta = Math.max(-maxDelta, Math.min(maxDelta, deltaY));
  const orbit = viewer.getCameraOrbit?.();

  if (!orbit || !Number.isFinite(orbit.radius)) return false;

  const nextRadius = Math.max(
    minRadius,
    Math.min(maxRadius, orbit.radius * Math.exp(normalizedDelta * sensitivity))
  );

  clearRotateResumeTimer();
  pauseAutoRotate();
  viewer.setAttribute(
    'camera-orbit',
    `${orbit.theta}rad ${orbit.phi}rad ${nextRadius}m`
  );

  return true;
}

function setupWheelZoom() {
  viewer.addEventListener(
    'wheel',
    (event) => {
      if (!zoomCameraByWheel(event.deltaY)) return;
      event.preventDefault();
      event.stopPropagation();
    },
    { passive: false }
  );

  // Kotlin calls this for Android emulator mouse wheels/two-finger trackpad scroll.
  // Coordinates keep panel scrolling separate from viewer zooming.
  window.aeroHandleNativeWheel = (deltaY, physicalX, physicalY) => {
    const pixelRatio = window.devicePixelRatio || 1;
    const scaledTarget = document.elementFromPoint(
      physicalX / pixelRatio,
      physicalY / pixelRatio
    );
    const target = scaledTarget?.closest?.('model-viewer')
      ? scaledTarget
      : document.elementFromPoint(physicalX, physicalY);

    if (!target?.closest?.('model-viewer')) return false;
    return zoomCameraByWheel(deltaY);
  };
}

// v0.15: Camera values come from the selected spacecraft's camera data.
function setCamera(camera) {
  if (!camera) return;

  if (camera.camera_orbit) viewer.setAttribute('camera-orbit', camera.camera_orbit);
  if (camera.camera_target) viewer.setAttribute('camera-target', camera.camera_target);
  if (camera.field_of_view) viewer.setAttribute('field-of-view', camera.field_of_view);
}

function applyModelSettings() {
  const limits = cameraConfig?.limits || {};
  const attributes = {
    'min-camera-orbit': limits.min_camera_orbit,
    'max-camera-orbit': limits.max_camera_orbit,
    'min-field-of-view': limits.min_field_of_view,
    'max-field-of-view': limits.max_field_of_view
  };

  Object.keys(attributes).forEach((name) => viewer.removeAttribute(name));
  viewer.removeAttribute('camera-orbit');
  viewer.removeAttribute('camera-target');
  viewer.removeAttribute('field-of-view');

  setCamera(cameraConfig?.default_camera);

  Object.entries(attributes).forEach(([name, value]) => {
    if (value) viewer.setAttribute(name, value);
  });

  // Assigning src starts the expensive GLB load only after home selection.
  viewer.setAttribute('src', spacecraft.model.src);
  console.log('MODEL_SOURCE_ASSIGNED', activeSpacecraftId, spacecraft.model.src);
}

function clearHotspots() {
  viewer.querySelectorAll('.hotspot').forEach((hotspot) => hotspot.remove());
}

function createHotspots(parts) {
  Object.entries(parts).forEach(([partId, part]) => {
    const config = part.hotspot;
    if (!config?.position) return;

    const button = document.createElement('button');
    button.type = 'button';
    button.slot = `hotspot-${partId}`;
    button.className = [
      'hotspot',
      `hotspot--${config.type || 'dot'}`,
      `hotspot--${config.variant || 'primary'}`,
      `hotspot--${config.size || 'md'}`
    ].join(' ');

    button.dataset.partId = partId;
    button.dataset.pauseBackgroundVideo = '';
    button.dataset.position = config.position;
    button.dataset.normal = config.normal || '0m 1m 0m';

    if (config.hide_when_back_facing === true) {
      button.dataset.visibilityAttribute = 'visible';
      button.classList.add('use-visibility');
    }

    const label = config.label || part.title || partId;
    button.setAttribute('aria-label', label);
    button.innerHTML = `
      <span class="hotspot__dot" aria-hidden="true"></span>
      <span class="hotspot__label">${label}</span>
    `;
    button.addEventListener('click', () => showPartInfo(partId));
    viewer.appendChild(button);
  });
}

function setActiveHotspot(partId) {
  document.querySelectorAll('.hotspot').forEach((hotspot) => {
    hotspot.classList.toggle('active', hotspot.dataset.partId === partId);
  });
}

function clearActiveHotspots() {
  document.querySelectorAll('.hotspot').forEach((hotspot) => {
    hotspot.classList.remove('active');
  });
}

function renderMedia(part) {
  const media = part.media || {};
  const images = media.images || [];
  const videos = media.videos || [];

  const imageHtml = images.map((image) => {
    const fitClass = image.fit === 'contain' ? 'contain' : '';
    return `
      <div class="panel-media">
        ${image.title ? `<div class="panel-media-title">${image.title}</div>` : ''}
        <img class="panel-image ${fitClass}" src="${image.src}"
             alt="${image.title || part.title}" />
      </div>
    `;
  }).join('');

  const videoHtml = videos.map((video) => {
    const fitClass = video.fit === 'contain' ? 'contain' : '';
    return `
      <div class="panel-media">
        ${video.title ? `<div class="panel-media-title">${video.title}</div>` : ''}
        <video class="panel-video ${fitClass}" controls playsinline preload="metadata">
          <source src="${video.src}" type="video/mp4" />
        </video>
      </div>
    `;
  }).join('');

  return imageHtml + videoHtml;
}

function focusCameraOnPart(partId) {
  const camera = cameraConfig?.parts?.[partId];
  if (!camera) {
    console.warn(`No camera preset found for ${partId}`);
    return;
  }

  clearRotateResumeTimer();
  pauseAutoRotate();
  setCamera(camera);

  rotateResumeTimer = window.setTimeout(() => {
    resumeAutoRotate();
  }, FOCUS_HOLD_DELAY);
}

// v0.7: Panel availability and open state are separate so closed content can reopen.
function setPanelAvailable(available) {
  app.dataset.panelAvailable = String(available);
  panelToggleButton.hidden = !available;
}

function setPanelOpen(open) {
  if (open && app.dataset.panelAvailable !== 'true') return;

  app.dataset.panel = open ? 'open' : 'closed';
  panelToggleButton.setAttribute('aria-expanded', String(open));
  panelToggleButton.setAttribute(
    'aria-label',
    open ? 'Collapse information panel' : 'Expand information panel'
  );
  panelToggleIcon.textContent = open ? '›' : '‹';
}

function showPanel(html) {
  infoPanel.innerHTML = html;
  setPanelAvailable(true);
  setPanelOpen(true);
}

function clearPanel() {
  setPanelOpen(false);
  setPanelAvailable(false);
  infoPanel.innerHTML = '';
}

function showPartInfo(partId) {
  const part = spacecraft?.parts?.[partId];

  if (!part) {
    showPanel('<h2>Unknown Part</h2><p>No description is available.</p>');
    return;
  }

  currentQuestion = null;
  lastSelectedPartId = partId;
  setActiveHotspot(partId);
  focusCameraOnPart(partId);

  showPanel(`
    <article class="panel-content">
      <header class="panel-header">
        <p class="panel-kicker">Spacecraft Part</p>
        <h2>${part.title}</h2>
        ${part.title_cn ? `<p class="panel-cn">${part.title_cn}</p>` : ''}
      </header>
      <section class="panel-section">
        <h3>Function</h3>
        <p>${part.short}</p>
        <p>${part.description}</p>
      </section>
      <section class="panel-section">
        <h3>History</h3>
        <p>${part.history}</p>
      </section>
      ${renderMedia(part)}
    </article>
  `);
}

// v0.9: Q&A can return to the last real part panel. If Q&A was opened before
// a part was selected, provide a small spacecraft overview instead of a blank panel.
function returnFromQuizToSpacecraftDetails() {
  currentQuestion = null;

  if (lastSelectedPartId && spacecraft?.parts?.[lastSelectedPartId]) {
    showPartInfo(lastSelectedPartId);
    return;
  }

  clearActiveHotspots();
  setCamera(cameraConfig?.default_camera);
  showPanel(`
    <article class="panel-content">
      <header class="panel-header">
        <p class="panel-kicker">Spacecraft</p>
        <h2>${spacecraft.title}</h2>
      </header>
      <section class="panel-section">
        <p>Select a hotspot on the model to inspect a module or visiting spacecraft.</p>
      </section>
    </article>
  `);
}

// v0.7: Q&A begins with difficulty choice, then focuses the linked part camera.
function openQuizDifficulty() {
  currentQuestion = null;
  clearActiveHotspots();

  showPanel(`
    <section class="qa-screen">
      <button class="qa-back-button" type="button" data-qa-back="details">
        <span aria-hidden="true">←</span> Spacecraft details
      </button>
      <p class="panel-kicker">Tiangong Q&amp;A</p>
      <h2>Choose difficulty</h2>
      <p>Select a level. Each question will focus the related spacecraft part.</p>
      <div class="qa-difficulty-grid">
        <button class="qa-difficulty-button" type="button" data-difficulty="easy">
          <strong>Easy</strong><span>Identify major modules and spacecraft.</span>
        </button>
        <button class="qa-difficulty-button" type="button" data-difficulty="medium">
          <strong>Medium</strong><span>Connect systems with their functions.</span>
        </button>
        <button class="qa-difficulty-button" type="button" data-difficulty="hard">
          <strong>Hard</strong><span>Apply mission and research knowledge.</span>
        </button>
      </div>
    </section>
  `);
}

function startQuizQuestion(difficulty) {
  const questions = questionBank?.difficulties?.[difficulty] || [];
  if (questions.length === 0) {
    showPanel('<h2>No questions yet</h2><p>This difficulty has no questions.</p>');
    return;
  }

  const cursor = questionCursor[difficulty] % questions.length;
  currentQuestion = questions[cursor];
  questionCursor[difficulty] += 1;

  const part = spacecraft.parts[currentQuestion.part_id];
  setActiveHotspot(currentQuestion.part_id);
  focusCameraOnPart(currentQuestion.part_id);

  const options = currentQuestion.options.map((option, index) => `
    <button class="qa-option-button" type="button" data-answer-index="${index}">
      ${option}
    </button>
  `).join('');

  showPanel(`
    <section class="qa-screen">
      <button class="qa-back-button" type="button" data-qa-back="difficulty">
        <span aria-hidden="true">←</span> Difficulty selection
      </button>
      <p class="panel-kicker">${difficulty} question</p>
      <p class="qa-part-label">Camera focus: ${part.title}</p>
      <h2>${currentQuestion.question}</h2>
      <div class="qa-option-list">${options}</div>
    </section>
  `);
}

function answerQuizQuestion(answerIndex) {
  if (!currentQuestion) return;

  const correct = answerIndex === currentQuestion.correct_option;
  const message = correct
    ? currentQuestion.correct_message
    : currentQuestion.incorrect_message;

  // Requested first version: show only a result message, without scores or progression.
  showPanel(`
    <section class="qa-screen qa-result-screen">
      <button class="qa-back-button" type="button" data-qa-back="difficulty">
        <span aria-hidden="true">←</span> Difficulty selection
      </button>
      <p class="panel-kicker">Answer result</p>
      <div class="qa-result-message">${message}</div>
    </section>
  `);
}

function setupPanelInteractions() {
  panelToggleButton.addEventListener('click', () => {
    setPanelOpen(app.dataset.panel !== 'open');
  });

  infoPanel.addEventListener('click', (event) => {
    const backButton = event.target.closest('[data-qa-back]');
    if (backButton) {
      if (backButton.dataset.qaBack === 'details') {
        returnFromQuizToSpacecraftDetails();
      } else {
        openQuizDifficulty();
      }
      return;
    }

    const difficultyButton = event.target.closest('[data-difficulty]');
    if (difficultyButton) {
      startQuizQuestion(difficultyButton.dataset.difficulty);
      return;
    }

    const answerButton = event.target.closest('[data-answer-index]');
    if (answerButton) {
      answerQuizQuestion(Number(answerButton.dataset.answerIndex));
      return;
    }

  });

  infoPanel.addEventListener('pointerdown', (event) => {
    panelPointerStart = { x: event.clientX, y: event.clientY };
  });

  infoPanel.addEventListener('pointerup', (event) => {
    if (!panelPointerStart) return;

    const deltaX = event.clientX - panelPointerStart.x;
    const deltaY = event.clientY - panelPointerStart.y;
    panelPointerStart = null;

    const swipedRight = deltaX > PANEL_SWIPE_THRESHOLD && Math.abs(deltaX) > Math.abs(deltaY);
    const swipedDown = deltaY > PANEL_SWIPE_THRESHOLD && Math.abs(deltaY) > Math.abs(deltaX);
    if (swipedRight || (window.innerWidth < 900 && swipedDown)) {
      setPanelOpen(false);
    }
  });

  infoPanel.addEventListener('pointercancel', () => {
    panelPointerStart = null;
  });
}

function resetCamera() {
  if (!cameraConfig) return;

  clearRotateResumeTimer();
  clearActiveHotspots();
  // v0.9: Reset changes the camera and collapses any existing panel. Its
  // content and expand arrow remain available so visitors can reopen it.
  setPanelOpen(false);
  setCamera(cameraConfig.default_camera);
  resumeAutoRotate();
}

function unloadCurrentModel() {
  const unloadedId = activeSpacecraftId;

  clearRotateResumeTimer();
  pauseAutoRotate();
  clearActiveHotspots();
  clearHotspots();
  clearPanel();

  currentQuestion = null;
  lastSelectedPartId = null;
  lastProgressPercent = -1;

  viewer.removeAttribute('src');
  viewer.removeAttribute('camera-orbit');
  viewer.removeAttribute('camera-target');
  viewer.removeAttribute('field-of-view');
  viewer.removeAttribute('min-camera-orbit');
  viewer.removeAttribute('max-camera-orbit');
  viewer.removeAttribute('min-field-of-view');
  viewer.removeAttribute('max-field-of-view');

  if (unloadedId) console.log('MODEL_UNLOADED', unloadedId);
}

// v0.15: Home always tears down the active model before exposing another
// selector. model-viewer's internal model cache is disabled in index.html.
function returnToHome() {
  unloadCurrentModel();

  activeSpacecraftId = null;
  spacecraft = null;
  cameraConfig = null;
  questionBank = null;
  app.dataset.screen = 'home';
  app.dataset.homePage = '0';
  app.dataset.model = 'idle';
  app.dataset.spacecraft = '';
  qaButton.hidden = true;
  setCreditPanelOpen(false);
  if (creditButton) creditButton.hidden = true;
  viewerSpacecraftTitle.textContent = '';
  viewer.setAttribute('aria-label', '3D spacecraft model');

  if (modelLoadingText) modelLoadingText.textContent = 'Preparing spacecraft…';
  resumeBackgroundVideoOnHome();
}

function setHomePage(pageIndex) {
  const safePageIndex = Math.max(0, Math.min(1, pageIndex));
  app.dataset.homePage = String(safePageIndex);
  console.log('HOME_PAGE_CHANGED', safePageIndex);
}

function setupSpacecraftPhotoViewer() {
  if (!spacecraftPhotoViewport || !spacecraftPhoto) return;

  const minimumScale = 1;
  const maximumScale = 4;
  const pointers = new Map();
  let scale = minimumScale;
  let offsetX = 0;
  let offsetY = 0;
  let dragOrigin = null;
  let pinchOrigin = null;

  function clampOffsets() {
    const bounds = spacecraftPhotoViewport.getBoundingClientRect();
    const maximumX = Math.max(0, bounds.width * (scale - 1) / 2);
    const maximumY = Math.max(0, bounds.height * (scale - 1) / 2);
    offsetX = Math.max(-maximumX, Math.min(maximumX, offsetX));
    offsetY = Math.max(-maximumY, Math.min(maximumY, offsetY));
  }

  function renderPhotoView() {
    clampOffsets();
    spacecraftPhoto.style.transform =
      `translate3d(${offsetX}px, ${offsetY}px, 0) scale(${scale})`;
    if (spacecraftPhotoReset) spacecraftPhotoReset.textContent = `${scale.toFixed(1)}×`;
  }

  function markInteracted() {
    spacecraftPhotoViewport.classList.add('is-interacted');
  }

  function setScale(nextScale, focalX, focalY) {
    const previousScale = scale;
    scale = Math.max(minimumScale, Math.min(maximumScale, nextScale));

    if (previousScale !== scale && Number.isFinite(focalX) && Number.isFinite(focalY)) {
      const bounds = spacecraftPhotoViewport.getBoundingClientRect();
      const localX = focalX - bounds.left - bounds.width / 2;
      const localY = focalY - bounds.top - bounds.height / 2;
      const scaleRatio = scale / previousScale;
      offsetX = localX - (localX - offsetX) * scaleRatio;
      offsetY = localY - (localY - offsetY) * scaleRatio;
    }

    renderPhotoView();
  }

  function resetPhotoView() {
    scale = minimumScale;
    offsetX = 0;
    offsetY = 0;
    spacecraftPhotoViewport.classList.remove('is-interacted', 'is-dragging');
    renderPhotoView();
  }

  resetSpacecraftPhotoView = resetPhotoView;

  function pointerDistance() {
    const activePointers = Array.from(pointers.values());
    if (activePointers.length < 2) return 0;
    return Math.hypot(
      activePointers[1].x - activePointers[0].x,
      activePointers[1].y - activePointers[0].y
    );
  }

  function pointerMidpoint() {
    const activePointers = Array.from(pointers.values());
    return {
      x: (activePointers[0].x + activePointers[1].x) / 2,
      y: (activePointers[0].y + activePointers[1].y) / 2
    };
  }

  spacecraftPhotoViewport.addEventListener('wheel', (event) => {
    event.preventDefault();
    markInteracted();
    const multiplier = event.deltaY < 0 ? 1.18 : 1 / 1.18;
    setScale(scale * multiplier, event.clientX, event.clientY);
  }, { passive: false });

  spacecraftPhotoViewport.addEventListener('pointerdown', (event) => {
    if (event.target.closest?.('button')) return;
    markInteracted();
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    spacecraftPhotoViewport.setPointerCapture?.(event.pointerId);
    spacecraftPhotoViewport.classList.add('is-dragging');

    if (pointers.size === 1) {
      dragOrigin = { x: event.clientX, y: event.clientY, offsetX, offsetY };
    } else if (pointers.size === 2) {
      pinchOrigin = { distance: pointerDistance(), scale };
      dragOrigin = null;
    }
  });

  spacecraftPhotoViewport.addEventListener('pointermove', (event) => {
    if (!pointers.has(event.pointerId)) return;
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (pointers.size === 2 && pinchOrigin) {
      const midpoint = pointerMidpoint();
      const distance = pointerDistance();
      if (pinchOrigin.distance > 0) {
        setScale(pinchOrigin.scale * distance / pinchOrigin.distance, midpoint.x, midpoint.y);
      }
    } else if (pointers.size === 1 && dragOrigin && scale > minimumScale) {
      offsetX = dragOrigin.offsetX + event.clientX - dragOrigin.x;
      offsetY = dragOrigin.offsetY + event.clientY - dragOrigin.y;
      renderPhotoView();
    }
  });

  function releasePhotoPointer(event) {
    pointers.delete(event.pointerId);
    if (spacecraftPhotoViewport.hasPointerCapture?.(event.pointerId)) {
      spacecraftPhotoViewport.releasePointerCapture(event.pointerId);
    }

    pinchOrigin = null;
    if (pointers.size === 1) {
      const remaining = Array.from(pointers.values())[0];
      dragOrigin = { x: remaining.x, y: remaining.y, offsetX, offsetY };
    } else {
      dragOrigin = null;
      spacecraftPhotoViewport.classList.remove('is-dragging');
    }
  }

  spacecraftPhotoViewport.addEventListener('pointerup', releasePhotoPointer);
  spacecraftPhotoViewport.addEventListener('pointercancel', releasePhotoPointer);
  spacecraftPhotoViewport.addEventListener('keydown', (event) => {
    const movement = 24;
    if (event.key === '+' || event.key === '=') setScale(scale * 1.2);
    else if (event.key === '-') setScale(scale / 1.2);
    else if (event.key === '0' || event.key === 'Escape') resetPhotoView();
    else if (event.key === 'ArrowLeft') offsetX -= movement;
    else if (event.key === 'ArrowRight') offsetX += movement;
    else if (event.key === 'ArrowUp') offsetY -= movement;
    else if (event.key === 'ArrowDown') offsetY += movement;
    else return;

    event.preventDefault();
    markInteracted();
    renderPhotoView();
  });

  spacecraftPhotoZoomOut?.addEventListener('click', () => {
    markInteracted();
    setScale(scale / 1.25);
  });
  spacecraftPhotoZoomIn?.addEventListener('click', () => {
    markInteracted();
    setScale(scale * 1.25);
  });
  spacecraftPhotoReset?.addEventListener('click', () => {
    markInteracted();
    resetPhotoView();
  });
  window.addEventListener('resize', renderPhotoView);

  resetPhotoView();
  console.log('SPACECRAFT_PHOTO_VIEWER_READY');
}

function setupTimeline(timelineData) {
  const events = Array.isArray(timelineData?.events) ? timelineData.events : [];
  if (!events.length || !timelineSlider || !timelineTicks) return;

  const rangeMaximum = 1000;
  let timelineDragging = false;
  let activeEventIndex = -1;
  let snapAnimationFrame = null;
  let coverTimer = null;
  let revealTimer = null;

  function chapterValue(eventIndex) {
    return events.length === 1
      ? 0
      : (eventIndex / (events.length - 1)) * rangeMaximum;
  }

  function eventIndexFromValue(value) {
    if (events.length === 1) return 0;
    return Math.max(
      0,
      Math.min(
        events.length - 1,
        Math.round((value / rangeMaximum) * (events.length - 1))
      )
    );
  }

  function setTimelinePosition(value) {
    const safeValue = Math.max(0, Math.min(rangeMaximum, value));
    timelineSlider.value = String(Math.round(safeValue));
    timelineSlider.style.setProperty(
      '--timeline-progress',
      `${(safeValue / rangeMaximum) * 100}%`
    );
  }

  function applyEventContent(event) {
    const nameMeaning = event.name_meaning?.trim() || '';
    const effectToday = event.effect_today?.trim() || '';
    const hasNameMeaning = Boolean(nameMeaning);
    const hasEffectToday = Boolean(effectToday);

    timelineEventYear.textContent = event.year;
    timelineEventType.textContent = event.genre || event.type;
    timelineEventTitle.textContent = event.name || event.short_title || event.title;
    timelineEventDescription.textContent = event.description;
    timelineEventNameMeaning.textContent = nameMeaning;
    if (timelineEventNameMeaningSection) {
      timelineEventNameMeaningSection.hidden = !hasNameMeaning;
    }
    if (timelineEventEffectSection) {
      timelineEventEffectSection.hidden = !hasEffectToday;
    }
    if (timelineEventEffect) timelineEventEffect.textContent = effectToday;
    if (timelineEventInsights) {
      timelineEventInsights.dataset.visibleSections = String(
        1 + Number(hasNameMeaning) + Number(hasEffectToday)
      );
    }
    timelineEventMeaning.textContent = event.meaning || event.description;
    timelineEventMeaningTitle.textContent = `What it meant in ${event.year}`;
    if (timelineEventBody) timelineEventBody.scrollTop = 0;

    if (event.image?.src && spacecraftPhoto) {
      const photoAlt = event.image.alt || `${event.name || event.title} spacecraft photograph`;
      spacecraftPhoto.src = event.image.src;
      spacecraftPhoto.alt = photoAlt;
      if (spacecraftPhotoCaption) {
        spacecraftPhotoCaption.textContent = event.image.credit || 'Spacecraft photograph';
      }
      spacecraftPhotoViewport?.setAttribute(
        'aria-label',
        `${photoAlt}. Drag to inspect; scroll or pinch to zoom.`
      );
      resetSpacecraftPhotoView();
    }

    if (event.flag && timelineEventFlag && timelineEventFlagImage) {
      timelineEventFlag.hidden = false;
      timelineEventFlag.dataset.country = event.origin;
      timelineEventFlag.title = event.origin;
      timelineEventFlag.setAttribute('aria-label', event.origin);
      timelineEventFlagImage.src = event.flag;
    } else if (timelineEventFlag) {
      timelineEventFlag.hidden = true;
    }
  }

  function showCountryTooltip() {
    if (!timelineEventFlag || !timelineCountryTooltip || timelineEventFlag.hidden) return;

    const country = timelineEventFlag.dataset.country || timelineEventFlag.title;
    if (!country) return;

    timelineCountryTooltip.textContent = country;
    timelineCountryTooltip.hidden = false;

    const flagBounds = timelineEventFlag.getBoundingClientRect();
    const tooltipBounds = timelineCountryTooltip.getBoundingClientRect();
    const horizontalMargin = 12;
    const idealLeft = flagBounds.left + flagBounds.width / 2 - tooltipBounds.width / 2;
    const left = Math.max(
      horizontalMargin,
      Math.min(window.innerWidth - tooltipBounds.width - horizontalMargin, idealLeft)
    );
    const above = flagBounds.top - tooltipBounds.height - 10;
    const top = above >= horizontalMargin
      ? above
      : Math.min(window.innerHeight - tooltipBounds.height - horizontalMargin, flagBounds.bottom + 10);

    timelineCountryTooltip.style.left = `${Math.round(left)}px`;
    timelineCountryTooltip.style.top = `${Math.round(top)}px`;
  }

  function hideCountryTooltip() {
    if (timelineCountryTooltip) timelineCountryTooltip.hidden = true;
  }

  timelineEventFlag?.addEventListener('mouseenter', showCountryTooltip);
  timelineEventFlag?.addEventListener('mouseleave', hideCountryTooltip);
  timelineEventFlag?.addEventListener('focus', showCountryTooltip);
  timelineEventFlag?.addEventListener('blur', hideCountryTooltip);

  function clearEventTransition() {
    window.clearTimeout(coverTimer);
    window.clearTimeout(revealTimer);
    timelineEventCard?.classList.remove(
      'is-covering',
      'is-revealing',
      'is-forward',
      'is-reverse'
    );
  }

  function selectEvent(eventIndex, animate = true) {
    const safeIndex = Math.max(0, Math.min(events.length - 1, eventIndex));
    const event = events[safeIndex];
    const previousEventIndex = activeEventIndex;

    timelineSlider.setAttribute('aria-valuetext', `${event.year}: ${event.title}`);
    timelineTicks.querySelectorAll('.timeline-tick').forEach((tick) => {
      const active = Number(tick.dataset.timelineIndex) === safeIndex;
      tick.classList.toggle('is-active', active);
      tick.setAttribute('aria-current', active ? 'true' : 'false');
    });

    if (safeIndex === activeEventIndex) return;
    const direction = previousEventIndex >= 0 && safeIndex < previousEventIndex
      ? 'reverse'
      : 'forward';
    activeEventIndex = safeIndex;
    clearEventTransition();

    if (!animate || !timelineEventCard) {
      applyEventContent(event);
    } else {
      // The chapter cover follows the user's drag direction. Forward movement
      // sweeps left-to-right; reverse movement mirrors the wipe and text entry.
      void timelineEventCard.offsetWidth;
      timelineEventCard.classList.add('is-covering', `is-${direction}`);
      coverTimer = window.setTimeout(() => {
        applyEventContent(event);
        timelineEventCard.classList.add('is-revealing');
      }, 155);
      revealTimer = window.setTimeout(clearEventTransition, 460);
    }

    console.log(
      'TIMELINE_EVENT_CHANGED',
      safeIndex,
      event.year,
      event.title,
      direction
    );
  }

  function updateFromValue(value, animate = true) {
    setTimelinePosition(value);
    selectEvent(eventIndexFromValue(value), animate);
  }

  function stopSnapAnimation() {
    if (snapAnimationFrame !== null) {
      window.cancelAnimationFrame(snapAnimationFrame);
      snapAnimationFrame = null;
    }
  }

  function snapToChapter(eventIndex) {
    stopSnapAnimation();
    const startValue = Number(timelineSlider.value);
    const targetValue = chapterValue(eventIndex);
    const startTime = window.performance.now();
    const duration = 220;

    timelineSlider.classList.add('is-snapping');

    function animateSnap(now) {
      const elapsed = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      setTimelinePosition(startValue + (targetValue - startValue) * eased);

      if (elapsed < 1) {
        snapAnimationFrame = window.requestAnimationFrame(animateSnap);
      } else {
        snapAnimationFrame = null;
        timelineSlider.classList.remove('is-snapping');
        setTimelinePosition(targetValue);
        selectEvent(eventIndex, false);
        console.log('TIMELINE_CHAPTER_SNAPPED', eventIndex);
      }
    }

    snapAnimationFrame = window.requestAnimationFrame(animateSnap);
  }

  // v0.29: Use the range thumb's real travel path for pointer input and year
  // markers. A range thumb travels between its half-width insets, not between
  // the input's outer edges, so using the full box creates visible drift.
  function getTimelineTrackMetrics() {
    const sliderBounds = timelineSlider.getBoundingClientRect();
    const sliderStyle = window.getComputedStyle(timelineSlider);
    const thumbSize = Number.parseFloat(
      sliderStyle.getPropertyValue('--timeline-thumb-size')
    ) || 36;
    const borderLeft = Number.parseFloat(sliderStyle.borderLeftWidth) || 0;
    const borderRight = Number.parseFloat(sliderStyle.borderRightWidth) || 0;
    const trackWidth = Math.max(
      0,
      sliderBounds.width - borderLeft - borderRight - thumbSize
    );
    const trackStart = sliderBounds.left + borderLeft + thumbSize / 2;

    return { trackStart, trackWidth };
  }

  function selectFromClientX(clientX) {
    const { trackStart, trackWidth } = getTimelineTrackMetrics();
    if (!trackWidth) return;

    const ratio = Math.max(0, Math.min(1, (clientX - trackStart) / trackWidth));
    updateFromValue(ratio * rangeMaximum);
  }

  function positionTimelineTicks() {
    const ticksBounds = timelineTicks.getBoundingClientRect();
    const { trackStart, trackWidth } = getTimelineTrackMetrics();

    timelineTicks.querySelectorAll('.timeline-tick').forEach((tick) => {
      const eventIndex = Number(tick.dataset.timelineIndex);
      const ratio = events.length === 1 ? 0 : eventIndex / (events.length - 1);
      tick.style.left = `${trackStart - ticksBounds.left + trackWidth * ratio}px`;
    });
  }

  timelineSlider.max = String(rangeMaximum);
  timelineSlider.step = '1';
  timelineTicks.style.setProperty('--timeline-count', String(events.length));
  timelineTicks.innerHTML = '';

  events.forEach((event, index) => {
    const tick = document.createElement('button');
    tick.type = 'button';
    tick.className = 'timeline-tick';
    tick.dataset.timelineIndex = String(index);
    tick.setAttribute('aria-label', `${event.year}: ${event.title}`);
    tick.innerHTML = `<span>${event.year}</span>`;
    tick.addEventListener('click', () => {
      selectEvent(index);
      snapToChapter(index);
    });
    timelineTicks.appendChild(tick);
  });

  positionTimelineTicks();
  window.addEventListener('resize', positionTimelineTicks, { passive: true });

  timelineSlider.addEventListener('input', () => {
    updateFromValue(Number(timelineSlider.value));
  });

  timelineSlider.addEventListener('change', () => {
    snapToChapter(eventIndexFromValue(Number(timelineSlider.value)));
  });

  // v0.23: Use explicit pointer tracking in addition to the range input's
  // native behavior. This avoids transformed-layer drag quirks in old WebView.
  timelineSlider.addEventListener('pointerdown', (event) => {
    stopSnapAnimation();
    timelineDragging = true;
    selectFromClientX(event.clientX);
    timelineSlider.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  });

  timelineSlider.addEventListener('pointermove', (event) => {
    if (!timelineDragging) return;
    selectFromClientX(event.clientX);
    event.preventDefault();
  });

  function stopTimelineDrag(event) {
    if (!timelineDragging) return;
    timelineDragging = false;
    if (timelineSlider.hasPointerCapture?.(event.pointerId)) {
      timelineSlider.releasePointerCapture(event.pointerId);
    }
    snapToChapter(eventIndexFromValue(Number(timelineSlider.value)));
  }

  timelineSlider.addEventListener('pointerup', stopTimelineDrag);
  timelineSlider.addEventListener('pointercancel', stopTimelineDrag);

  setTimelinePosition(0);
  selectEvent(0, false);
  console.log('TIMELINE_READY', events.length);
}

function openSpacecraftFromHome(spacecraftId) {
  const record = spacecraftRecords.get(spacecraftId);
  if (!record) {
    console.error('SPACECRAFT_RECORD_NOT_FOUND', spacecraftId);
    return;
  }

  const modelViewerReady = Boolean(
    window.customElements && window.customElements.get('model-viewer')
  );

  if (window.AERO_DISABLE_3D || !modelViewerReady) {
    app.dataset.screen = 'detail';
    app.dataset.model = 'error';
    pauseBackgroundVideo();
    clearPanel();
    setPanelAvailable(true);
    if (modelLoadingText) {
      modelLoadingText.textContent = '3D viewer is unavailable';
    }
    showPanel(
      '<h2>3D viewer unavailable</h2>' +
      '<p>This Android WebView cannot start the local 3D viewer. ' +
      'The board can still return Home; update Android System WebView ' +
      'or use the lightweight remote-rendered edition.</p>'
    );
    console.error('MODEL_VIEWER_NOT_REGISTERED', {
      chromeMajor: window.AERO_ENV?.chromeMajor || 0,
      build: window.AERO_MODEL_VIEWER_BUILD || 'none'
    });
    return;
  }

  // Keep the invariant even if selection is triggered programmatically while
  // another model is assigned.
  unloadCurrentModel();
  activeSpacecraftId = spacecraftId;
  spacecraft = record.spacecraft;
  cameraConfig = record.cameraConfig;
  questionBank = record.questionBank;
  if (creditButton) creditButton.hidden = false;
  if (app.dataset.creditPanel === 'open') renderCreditPanel();

  app.dataset.screen = 'detail';
  app.dataset.model = 'loading';
  app.dataset.spacecraft = spacecraftId;
  pauseBackgroundVideo();
  qaButton.hidden = !questionBank;
  viewerSpacecraftTitle.textContent = spacecraft.title;
  viewer.setAttribute('aria-label', `${spacecraft.title} 3D model`);

  if (modelLoadingText) {
    lastProgressPercent = -1;
    modelLoadingText.textContent = `Loading ${spacecraft.title}… 0%`;
  }

  createHotspots(spacecraft.parts || {});
  console.log(
    'MODEL_HOTSPOTS_CREATED',
    spacecraftId,
    viewer.querySelectorAll('.hotspot').length
  );
  applyModelSettings();
  window.setTimeout(() => auditDetailControlHitTargets('model-selected'), 120);
}

function describeHitTarget(element) {
  if (!(element instanceof Element)) return 'none';
  const id = element.id ? `#${element.id}` : '';
  const className = typeof element.className === 'string'
    ? element.className.trim().split(/\s+/).filter(Boolean).slice(0, 3).join('.')
    : '';
  return `${element.tagName.toLowerCase()}${id}${className ? `.${className}` : ''}`;
}

function auditDetailControlHitTargets(phase) {
  if (app.dataset.screen !== 'detail') return;

  const controls = [homeButton, qaButton, resetCameraButton, panelToggleButton]
    .concat(Array.from(viewer.querySelectorAll('.hotspot')))
    .filter((control) => control && !control.hidden);

  const audit = controls.map((control) => {
    const bounds = control.getBoundingClientRect();
    if (!bounds.width || !bounds.height) {
      return { control: describeHitTarget(control), hit: 'not-rendered', pass: false };
    }

    const x = Math.max(0, Math.min(window.innerWidth - 1, bounds.left + bounds.width / 2));
    const y = Math.max(0, Math.min(window.innerHeight - 1, bounds.top + bounds.height / 2));
    const hitTarget = document.elementFromPoint(x, y);
    const pass = hitTarget === control || control.contains(hitTarget) ||
      Boolean(hitTarget?.closest?.(`[data-part-id="${control.dataset.partId || ''}"]`));

    return {
      control: describeHitTarget(control),
      hit: describeHitTarget(hitTarget),
      pass
    };
  });

  console.log('DETAIL_CONTROL_HIT_AUDIT', phase, audit);
}

function setupInteractionDiagnostics() {
  document.addEventListener('pointerdown', (event) => {
    if (app.dataset.screen !== 'detail') return;
    console.log(
      'DETAIL_POINTER_DOWN',
      Math.round(event.clientX),
      Math.round(event.clientY),
      describeHitTarget(event.target)
    );
  }, true);
}

function setupHotspotDevTools() {
  window.hotspotTools = {
    move(partId, dx = 0, dy = 0, dz = 0) {
      const hotspot = document.querySelector(`[data-part-id="${partId}"]`);
      if (!hotspot) return console.warn(`No hotspot found for ${partId}`);

      const current = hotspot.dataset.position
        .replaceAll('m', '')
        .trim()
        .split(/\s+/)
        .map(Number);
      const next = [current[0] + dx, current[1] + dy, current[2] + dz];
      hotspot.dataset.position = `${next[0]}m ${next[1]}m ${next[2]}m`;
      console.log(`${partId}: "${hotspot.dataset.position}"`);
    },
    print() {
      document.querySelectorAll('.hotspot').forEach((hotspot) => {
        console.log(hotspot.dataset.partId, hotspot.dataset.position);
      });
    },
    setStyle(partId, type, variant, size) {
      const hotspot = document.querySelector(`[data-part-id="${partId}"]`);
      if (!hotspot) return;

      const visibilityClass = hotspot.classList.contains('use-visibility')
        ? ['use-visibility']
        : [];
      hotspot.className = [
        'hotspot',
        `hotspot--${type}`,
        `hotspot--${variant}`,
        `hotspot--${size}`,
        ...visibilityClass
      ].join(' ');
    }
  };
}

viewer.addEventListener('load', () => {
  if (!activeSpacecraftId || !viewer.hasAttribute('src')) return;

  app.dataset.model = 'loaded';
  if (modelLoadingText) modelLoadingText.textContent = `${spacecraft.title} ready`;
  console.log('MODEL_VIEWER_LOAD_OK', activeSpacecraftId, spacecraft.model.src);

  window.setTimeout(() => {
    setCamera(cameraConfig?.default_camera);
    resumeAutoRotate();
    auditDetailControlHitTargets('model-loaded');
  }, 250);
});

viewer.addEventListener('progress', (event) => {
  if (app.dataset.model !== 'loading' || !modelLoadingText) return;

  const percent = Math.round((event.detail?.totalProgress || 0) * 100);
  if (percent === lastProgressPercent) return;

  lastProgressPercent = percent;
  modelLoadingText.textContent = `Loading ${spacecraft?.title || 'spacecraft'}… ${percent}%`;
});

viewer.addEventListener('error', (event) => {
  console.error('MODEL_VIEWER_ERROR', event);
  app.dataset.model = 'error';
  if (modelLoadingText) {
    modelLoadingText.textContent = `${spacecraft?.title || 'Spacecraft'} could not be loaded`;
  }
});

async function fetchJson(url) {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Failed to load ${url}`);
  return response.json();
}

async function fetchText(url) {
  const response = await fetch(url, { cache: 'no-store' });
  if (!response.ok) throw new Error(`Failed to load ${url}`);
  return response.text();
}

async function init() {
  setupEarthOrbitScale();
  setupOrbitHoverSpeedControls();
  setupHomeHotspotTrails();
  const [catalog, timelineData] = await Promise.all([
    fetchJson(CATALOG_URL),
    fetchJson(TIMELINE_URL)
  ]);

  await Promise.all(catalog.spacecraft.map(async (entry) => {
    const [spacecraftData, selectedCameraConfig, selectedQuestionBank, selectedCredit] = await Promise.all([
      fetchJson(entry.data),
      fetchJson(entry.camera),
      entry.questions ? fetchJson(entry.questions) : Promise.resolve(null),
      entry.credit ? fetchText(entry.credit) : Promise.resolve('')
    ]);

    spacecraftRecords.set(entry.id, {
      spacecraft: spacecraftData,
      cameraConfig: selectedCameraConfig,
      questionBank: selectedQuestionBank,
      credit: selectedCredit
    });
    console.log('SPACECRAFT_JSON_LOADED', entry.id, spacecraftData.title);
  }));

  homeSpacecraftHotspots.forEach((hotspot) => {
    hotspot.addEventListener('click', () => {
      openSpacecraftFromHome(hotspot.dataset.spacecraftId);
    });
  });

  homePageDownButton?.addEventListener('click', () => setHomePage(1));
  homePageUpButton?.addEventListener('click', () => setHomePage(0));
  setupTimeline(timelineData);
  setupSpacecraftPhotoViewer();

  homeButton.addEventListener('click', returnToHome);
  qaButton.addEventListener('click', openQuizDifficulty);
  qaButton.hidden = true;
  resetCameraButton.addEventListener('click', resetCamera);
  setupPanelInteractions();
  setupHotspotDevTools();
  setupInteractionDiagnostics();
  setupBackgroundVideoPauseControls();
  setupCreditPanel();
  if (creditButton) creditButton.hidden = true;
  setupWheelZoom();
  resumeBackgroundVideoOnHome();
}

init().catch((error) => {
  console.error(error);
  app.dataset.screen = 'detail';
  setPanelAvailable(true);
  showPanel(`<h2>Loading Error</h2><p>${error.message}</p>`);
});
