/**
 * Aero web viewer v0.9.
 * Conversation-driven changes are summarized in ../../WEB_CHANGELOG.md.
 */
console.log('AERO_JS_LOADED');
const DATA_URL = './data/spacecraft/tiangong.json';
const CAMERA_URL = './data/spacecraft/tiangong-camera.json';
const QUESTIONS_URL = './data/spacecraft/tiangong-questions.json';
const FOCUS_HOLD_DELAY = 8500;
const PANEL_SWIPE_THRESHOLD = 70;

const viewer = document.getElementById('viewer');
const app = document.querySelector('.app');
const earthBackgroundVideo = document.getElementById('earth-background-video');
const homeTiangongHotspot = document.getElementById('home-tiangong-hotspot');
const infoPanel = document.getElementById('info-panel');
const panelToggleButton = document.getElementById('panel-toggle-button');
const panelToggleIcon = document.getElementById('panel-toggle-icon');
const homeButton = document.getElementById('home-button');
const qaButton = document.getElementById('qa-button');
const resetCameraButton = document.getElementById('reset-camera-button');
const modelLoadingText = document.getElementById('model-loading-text');

console.log('APP_ELEMENT_EXISTS', !!document.querySelector('.app'));
console.log('VIEWER_EXISTS', !!document.getElementById('viewer'));
console.log('HOME_HOTSPOT_EXISTS', !!document.getElementById('home-tiangong-hotspot'));
console.log('INFO_PANEL_EXISTS', !!document.getElementById('info-panel'));

earthBackgroundVideo?.addEventListener('canplay', () => {
  console.log('BACKGROUND_VIDEO_CAN_PLAY');
});

earthBackgroundVideo?.addEventListener('play', () => {
  console.log('BACKGROUND_VIDEO_PLAYING');
});

earthBackgroundVideo?.addEventListener('error', () => {
  console.error('BACKGROUND_VIDEO_ERROR', earthBackgroundVideo.error);
});

let spacecraft = null;
let cameraConfig = null;
let questionBank = null;
let currentQuestion = null;
let lastSelectedPartId = null;
let spacecraftLoaded = false;
let rotateResumeTimer = null;
let lastProgressPercent = -1;
let panelPointerStart = null;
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

// v0.7: All camera values come from tiangong-camera.json.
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

  setCamera(cameraConfig?.default_camera);

  Object.entries(attributes).forEach(([name, value]) => {
    if (value) viewer.setAttribute(name, value);
  });

  // Assigning src starts the expensive GLB load only after home selection.
  viewer.setAttribute('src', spacecraft.model.src);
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

// v0.8: Home is a real teardown, not only a visual screen change. Removing src
// lets model-viewer release the large GLB; selecting Tiangong loads it again.
function returnToHome() {
  clearRotateResumeTimer();
  pauseAutoRotate();
  clearActiveHotspots();
  clearHotspots();
  clearPanel();

  currentQuestion = null;
  lastSelectedPartId = null;
  spacecraftLoaded = false;
  lastProgressPercent = -1;
  app.dataset.screen = 'home';
  app.dataset.model = 'idle';

  viewer.removeAttribute('src');
  if (modelLoadingText) modelLoadingText.textContent = 'Preparing Tiangong…';
  resumeBackgroundVideoOnHome();
}

function openTiangongFromHome() {
  if (!spacecraft || !cameraConfig) return;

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

  app.dataset.screen = 'detail';
  app.dataset.model = spacecraftLoaded ? 'loaded' : 'loading';
  clearPanel();
  pauseBackgroundVideo();

  if (!spacecraftLoaded && modelLoadingText) {
    lastProgressPercent = -1;
    modelLoadingText.textContent = 'Loading Tiangong… 0%';
  }

  if (!spacecraftLoaded) {
    clearHotspots();
    createHotspots(spacecraft.parts);
    console.log(
      'MODEL_HOTSPOTS_CREATED',
      viewer.querySelectorAll('.hotspot').length
    );
    applyModelSettings();
    spacecraftLoaded = true;
  } else {
    resetCamera();
  }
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
  app.dataset.model = 'loaded';
  if (modelLoadingText) modelLoadingText.textContent = 'Tiangong ready';
  console.log('MODEL_VIEWER_LOAD_OK');

  window.setTimeout(() => {
    setCamera(cameraConfig?.default_camera);
    resumeAutoRotate();
  }, 250);
});

viewer.addEventListener('progress', (event) => {
  if (app.dataset.model !== 'loading' || !modelLoadingText) return;

  const percent = Math.round((event.detail?.totalProgress || 0) * 100);
  if (percent === lastProgressPercent) return;

  lastProgressPercent = percent;
  modelLoadingText.textContent = `Loading Tiangong… ${percent}%`;
});

viewer.addEventListener('error', (event) => {
  console.error('MODEL_VIEWER_ERROR', event);
  app.dataset.model = 'error';
  if (modelLoadingText) modelLoadingText.textContent = 'Tiangong could not be loaded';
});

async function fetchJson(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to load ${url}`);
  return response.json();
}

async function init() {
  [spacecraft, cameraConfig, questionBank] = await Promise.all([
    fetchJson(DATA_URL),
    fetchJson(CAMERA_URL),
    fetchJson(QUESTIONS_URL)
  ]);

  console.log('SPACECRAFT_JSON_LOADED', spacecraft.title);

  homeTiangongHotspot.addEventListener('click', openTiangongFromHome);

  homeButton.addEventListener('click', returnToHome);
  qaButton.addEventListener('click', openQuizDifficulty);
  resetCameraButton.addEventListener('click', resetCamera);
  setupPanelInteractions();
  setupHotspotDevTools();
  setupBackgroundVideoPauseControls();
  setupWheelZoom();
  resumeBackgroundVideoOnHome();
}

init().catch((error) => {
  console.error(error);
  app.dataset.screen = 'detail';
  setPanelAvailable(true);
  showPanel(`<h2>Loading Error</h2><p>${error.message}</p>`);
});
