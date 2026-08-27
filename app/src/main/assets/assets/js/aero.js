/**
 * Explorer web viewer v0.100.
 * Conversation-driven changes are summarized in ../../WEB_CHANGELOG.md.
 */
console.log('AERO_JS_LOADED');
const CATALOG_URL = './data/catalog.json';
const TIMELINE_URL = './data/timeline.json';
const SOLAR_SYSTEM_URL = './data/solar-system.json';
const NARRATION_URL = './data/narration.json';
const NARRATION_SESSION_KEY = 'aero-narration-played-v1';
const ZH_HANT_URL = './data/locales/zh-Hant.json';
const ASSEMBLY_URLS = {
  tiangong: './demos/tiangong-assembly/index.html?v=100',
  iss: './demos/iss-assembly/index.html?v=100'
};
const PLANTING_URL = './demos/planting/index.html?v=10';
const SCIENCE_MISSIONS_URL = './demos/science-missions/index.html?v=5';
const FOCUS_HOLD_DELAY = 8500;
const PANEL_SWIPE_THRESHOLD = 70;
const EARTH_LAYOUT_REFERENCE_WIDTH = 1280;
const EARTH_LAYOUT_REFERENCE_HEIGHT = 720;
const EARTH_LAYOUT_MIN_SCALE = 0.72;
const EARTH_LAYOUT_MAX_SCALE = 1.5;
const ORBIT_VIEWPORT_PADDING = 28;
const BACKGROUND_VIDEO_RELOAD_LIMIT = 2;
const HOME_INTRO_INACTIVITY_MS = 5 * 60 * 1000;
const HOME_INTRO_COMPLETE_DELAY_MS = 1050;
const ORBIT_REFERENCE_RADII = {
  tiangong: 259,
  iss: 295
};

const viewer = document.getElementById('viewer');
const viewerSection = document.querySelector('.viewer-section');
const app = document.querySelector('.app');
// Android System WebView 83 (the legacy board image) supports the app's
// interactions but has incomplete fixed-position, clipping, and compositing
// behavior. Mark it once so the final CSS cascade can use a conservative,
// opaque dialog layout without affecting modern Chrome/WebView builds.
const chromeMajor = Number(window.AERO_ENV?.chromeMajor || 0);
const isLegacyWebView = chromeMajor > 0 && chromeMajor < 90;
if (isLegacyWebView && app) app.dataset.legacyWebview = 'true';
const homeTitleOverlay = document.getElementById('home-title-overlay');
const earthBackgroundVideo = document.getElementById('earth-background-video');
const earthBackgroundSource = earthBackgroundVideo?.querySelector('source');
const homeSpacecraftHotspots = document.querySelectorAll('[data-spacecraft-id]');
const homeOrbitRings = document.querySelectorAll('[data-orbit-for]');
const earthInfoHotspot = document.getElementById('earth-info-hotspot');
const earthInfoPanel = document.getElementById('earth-info-panel');
const earthInfoCloseButton = document.getElementById('earth-info-close');
const earthSatelliteList = document.getElementById('earth-satellite-list');
const earthMoonHotspot = document.getElementById('earth-moon-hotspot');
const earthMoonDetail = document.getElementById('earth-moon-detail');
const earthMoonDetailCloseButton = document.getElementById('earth-moon-detail-close');
const earthMoonDetailType = document.getElementById('earth-moon-detail-type');
const earthMoonDetailTitle = document.getElementById('earth-moon-detail-title');
const earthMoonDetailSummary = document.getElementById('earth-moon-detail-summary');
const earthMoonDetailColor = document.getElementById('earth-moon-detail-color');
const earthMoonDetailSurface = document.getElementById('earth-moon-detail-surface');
const earthMoonDetailRings = document.getElementById('earth-moon-detail-rings');
const earthMoonDetailDiameter = document.getElementById('earth-moon-detail-diameter');
const earthMoonDetailRotation = document.getElementById('earth-moon-detail-rotation');
const earthMoonDetailOrbit = document.getElementById('earth-moon-detail-orbit');
const earthMoonDetailDistance = document.getElementById('earth-moon-detail-distance');
const earthMoonDetailFact = document.getElementById('earth-moon-detail-fact');
const earthMoonDetailSource = document.getElementById('earth-moon-detail-source');
const earthMoonDetailQuestion = document.getElementById('earth-moon-detail-question');
const homePageDownButton = document.getElementById('home-page-down');
const homePageUpButton = document.getElementById('home-page-up');
const homePageTargetButtons = document.querySelectorAll('[data-home-page-target]');
const solarMap = document.querySelector('.solar-map');
const solarDestinations = document.querySelectorAll('[data-solar-body]');
const solarDetail = document.getElementById('solar-detail');
const solarDetailScroll = solarDetail?.querySelector('.solar-detail__scroll');
const solarDetailPlanetImage = document.getElementById('solar-detail-planet-image');
const solarDetailCloseButton = document.getElementById('solar-detail-close');
const solarDetailTitle = document.getElementById('solar-detail-title');
const solarDetailType = document.getElementById('solar-detail-type');
const solarDetailSummary = document.getElementById('solar-detail-summary');
const solarDetailColor = document.getElementById('solar-detail-color');
const solarDetailSurface = document.getElementById('solar-detail-surface');
const solarDetailRings = document.getElementById('solar-detail-rings');
const solarDetailDiameter = document.getElementById('solar-detail-diameter');
const solarDetailRotation = document.getElementById('solar-detail-rotation');
const solarDetailOrbit = document.getElementById('solar-detail-orbit');
const solarDetailDistance = document.getElementById('solar-detail-distance');
const solarDetailDistanceLabel = document.getElementById('solar-detail-distance-label');
const solarDetailMoons = document.getElementById('solar-detail-moons');
const solarDetailFact = document.getElementById('solar-detail-fact');
const solarDetailSource = document.getElementById('solar-detail-source');
const solarDetailQuestion = document.getElementById('solar-detail-question');
const solarDetailSatellites = document.getElementById('solar-detail-satellites');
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
const spacecraftPhotoViewer = document.querySelector('.spacecraft-photo-viewer');
const spacecraftPhoto = document.getElementById('spacecraft-photo');
const spacecraftPhotoCaption = document.getElementById('spacecraft-photo-caption');
const spacecraftPhotoScale = document.getElementById('spacecraft-photo-scale');
const spacecraftPhotoExit = document.getElementById('spacecraft-photo-exit');
const infoPanel = document.getElementById('info-panel');
const panelToggleButton = document.getElementById('panel-toggle-button');
const panelToggleIcon = document.getElementById('panel-toggle-icon');
const homeButton = document.getElementById('home-button');
const gameButton = document.getElementById('game-button');
const resetCameraButton = document.getElementById('reset-camera-button');
const modelZoomBar = document.getElementById('model-zoom-bar');
const modelLoadingText = document.getElementById('model-loading-text');
const viewerSpacecraftTitle = document.getElementById('viewer-spacecraft-title');
const creditButton = document.getElementById('credit-button');
const creditCloseButton = document.getElementById('credit-close-button');
const creditPanel = document.getElementById('credit-panel');
const creditContent = document.getElementById('credit-content');
const creditPanelTitle = document.getElementById('credit-panel-title');
const creditPanelHeader = creditPanel?.querySelector('.credit-panel__header');
const assemblyOverlay = document.getElementById('assembly-overlay');
const assemblyFrame = document.getElementById('assembly-frame');
const assemblyBackButton = document.getElementById('assembly-back-button');
const assemblyLanguageButton = document.getElementById('assembly-language-button');
const assemblyLanguageButtonText = document.getElementById('assembly-language-button-text');
const languageButton = document.getElementById('language-button');
const languageButtonText = document.getElementById('language-button-text');
const accessibilityButton = document.getElementById('accessibility-button');
const edgeDrawers = Array.from(document.querySelectorAll('[data-edge-drawer]'));
const appUtilityRail = document.querySelector('.app-utility-rail');
const viewerToolbar = document.querySelector('.viewer-toolbar');
const accessibilityPanel = document.getElementById('accessibility-panel');
const accessibilityCloseButton = document.getElementById('accessibility-close');
const buttonLayoutChoices = Array.from(document.querySelectorAll('[data-button-layout-choice]'));
const reduceMotionButton = document.getElementById('reduce-motion-button');
const textSizeButton = document.getElementById('text-size-button');
const textSizeValue = document.getElementById('text-size-value');
const contrastButton = document.getElementById('contrast-button');
const readAloudButton = document.getElementById('read-aloud-button');
const scenarioAudioButton = document.getElementById('scenario-audio-button');
const infoPanelCloseButton = document.getElementById('info-panel-close');
let resetSpacecraftPhotoView = () => {};
let closeSpacecraftPhotoFullscreen = () => {};
let refreshTimelineLocalization = () => {};
let backgroundVideoNeedsReload = false;
let backgroundVideoReloadAttempts = 0;
let earthSceneActivated = false;
let homeIntroIdleTimer = null;
let homeIntroLastActivityAt = Date.now();
let homeIntroSequenceTimers = [];
let lastPointerActivityAt = 0;
let activeSolarLabelBodyId = '';
let solarLabelHideTimer = null;
const SOLAR_LABEL_IDLE_MS = 10 * 1000;

const ENGLISH_UI = {
  app_title: 'Explorer',
  home_screen: 'Explorer home screen',
  explorer: 'Explorer',
  enter_explorer: 'Enter Explorer',
  spacecraft_selection: 'Spacecraft selection',
  additional_content: 'Additional Explorer content',
  solar_system_map: 'Interactive Solar System destination map',
  destination_map: 'Destination map',
  explore_solar_system: 'Explore the Solar System',
  solar_system_intro: 'Choose a world, compare its scale and discover the science behind what you see.',
  explorer_sections: 'Explorer sections',
  solar_system: 'Solar System',
  timeline_short: 'Timeline',
  select_solar_destination: 'Select a Solar System destination',
  planet_groups: 'Planet groups',
  rocky_worlds: 'Rocky worlds',
  giant_planets: 'Giant planets',
  solar_not_to_scale: 'Learning map · Planet sizes and distances are not to scale',
  close_planet_info: 'Close planet information',
  planet_learning_prompts: 'Planet learning prompts',
  why_color: 'Why this colour?',
  what_is_there: 'What is there?',
  why_rings: 'What about rings?',
  diameter: 'Diameter',
  rotation_period: 'One rotation',
  orbital_period: 'One orbit',
  distance_from_sun: 'Distance from Sun',
  distance_from_earth: 'Distance from Earth',
  science_mission_prompt: 'Science mission',
  moon_family: 'Moon family',
  natural_satellites: 'Natural satellites',
  featured_satellites: 'Featured moons',
  no_natural_satellites: 'This world has no natural satellites.',
  satellite_diameter: 'Diameter',
  satellite_orbit: 'Orbit',
  satellite_source: 'NASA facts',
  amazing_fact: 'Amazing fact',
  source_nasa: 'Source: NASA',
  explore_body: 'Explore {name}',
  open_spinning_earth: 'Open the spinning Earth',
  open_moon_info: 'Explore the Moon',
  close_moon_info: 'Close Moon information',
  moon: 'Moon',
  moon_hotspot_hint: 'Earth\'s natural satellite',
  earth_moon_pair: 'Earth & Moon',
  body_coming_soon: '{name} mission coming soon',
  show_solar_system: 'Show Solar System map',
  show_timeline: 'Show aerospace timeline',
  return_earth: 'Return to Earth',
  return_solar_system: 'Return to Solar System map',
  exit_to_solar_system: 'Exit to Solar System',
  expanded_image_controls: 'Expanded image controls',
  timeline_label: 'World aerospace history timeline',
  home_navigation: 'Home page navigation',
  show_next_page: 'Show next page',
  return_spacecraft_page: 'Return to spacecraft page',
  earth: 'Earth',
  earth_hotspot_hint: 'Explore our home world',
  earth_eyebrow: 'Our home world',
  open_earth_info: 'Explore Earth information',
  close_earth_info: 'Close Earth information',
  earth_intro: 'Earth is the only world known to support life. Liquid water, a protective atmosphere, and a magnetic field help make our planet habitable.',
  earth_diameter: 'Diameter',
  earth_water: 'Surface covered by water',
  earth_water_value: 'About 71%',
  earth_day: 'One rotation',
  earth_day_value: 'About 24 hours',
  earth_year: 'One orbit of the Sun',
  earth_year_value: '365.25 days',
  earth_atmosphere: 'Atmosphere',
  earth_atmosphere_value: '78% nitrogen · 21% oxygen',
  earth_moon: 'Natural satellites',
  earth_moon_value: '1 Moon',
  earth_observe: 'Look closely: blue regions are oceans, white swirls are clouds, and the thin glowing edge is Earth\'s atmosphere.',
  spacecraft_viewer: '3D spacecraft viewer',
  viewer_controls: 'Viewer controls',
  home: 'Home',
  reset_view: 'Reset View',
  back: 'Back',
  credit: 'Credit',
  name_meaning: 'Name meaning',
  effect_today: 'Effect today',
  timeline_title: 'World Aerospace Timeline',
  photo_hint: 'Tap to expand · Pinch or scroll to zoom',
  preparing_spacecraft: 'Preparing spacecraft…',
  switch_language: '切換至繁體中文',
  model_zoom: 'Model zoom',
  open_activities: 'Open spacecraft activities',
  close_credit_panel: 'Close credit panel',
  return_to_inspection: 'Return to spacecraft inspection',
  load_spacecraft: 'Load {name}',
  altitude: '~{value} km altitude',
  model_zoom_value: '{value}% zoom',
  collapse_panel: 'Collapse information panel',
  expand_panel: 'Expand information panel',
  close_credit: 'Close credit information',
  open_credit: 'Open credit information',
  spacecraft_credit: '{name} Credit',
  no_credit: 'No credit document is available for this spacecraft.',
  spacecraft_part: 'Spacecraft Part',
  function: 'Function',
  history: 'History',
  unknown_part: 'Unknown Part',
  no_description: 'No description is available.',
  spacecraft: 'Spacecraft',
  inspect_prompt: 'Select a hotspot on the model to inspect a module or visiting spacecraft.',
  spacecraft_details: 'Spacecraft details',
  spacecraft_activities: 'Spacecraft activities',
  all_missions: 'All missions',
  choose_activity: 'Choose an activity',
  activity_summary_quiz: 'Investigate science, build {name}, grow a space crop, or test your knowledge.',
  activity_summary_assembly: 'Assemble the five major sections of {name}.',
  assemble: 'Assemble',
  assemble_description: 'Dock five components to complete the station.',
  planting: 'Planting',
  planting_description: 'Guide a seed through water, CO₂, and light challenges in orbit.',
  planting_lab: 'Space Seed Lab',
  planting_game: 'Space planting game',
  science_missions: 'Science missions',
  science_missions_description: 'Predict, test, observe and explain in six guided investigations.',
  science_mission_lab: 'Primary Science Mission Lab',
  science_mission_game: 'Guided primary science investigations',
  qa: 'Q&A',
  qa_description: 'Take a five-question scored spacecraft challenge.',
  assembly_lab: '{name} Assembly Lab',
  assembly_game: '{name} assembly game',
  activities: 'Activities',
  choose_difficulty: 'Choose difficulty',
  difficulty_intro: 'Answer five questions. Correct answers earn more points at higher difficulties.',
  easy: 'Easy',
  medium: 'Medium',
  hard: 'Hard',
  adaptive: 'Adaptive',
  adaptive_description: 'A personal mix based on age band, recent answers and topics to revisit.',
  age_band_current: 'Learning band: {value}',
  learning_band_junior: 'Junior Explorer · P1–P3',
  learning_band_senior: 'Mission Scientist · P4–P6',
  points_each: '{difficulty} · {points} points each',
  easy_description: 'Identify major modules and spacecraft.',
  medium_description: 'Connect systems with their functions.',
  hard_description: 'Apply mission and research knowledge.',
  quiz_progress: 'Quiz progress',
  question: 'Question',
  score: 'Score',
  value: 'Value',
  points_short: '{value} pts',
  spacecraft_overview: 'Spacecraft overview',
  end_round: 'End round',
  challenge: '{difficulty} challenge',
  focus: 'Focus: {name}',
  no_questions: 'No questions yet',
  no_questions_description: 'This difficulty has no questions.',
  correct_points: 'Correct · +{value} points',
  answer_checked: 'Answer checked',
  view_results: 'View results',
  next_question: 'Next question',
  difficulty_selection: 'Difficulty selection',
  challenge_complete: '{difficulty} challenge complete',
  round_complete: 'Round complete',
  of_points: 'of {value} points',
  correct_summary: '{correct} of {total} correct · {percentage}%',
  try_again: 'Try this difficulty again',
  revision_title: 'Revision',
  revision_description: 'Retry questions previously answered incorrectly.',
  revision_count: '{value} to review',
  revision_empty: 'No questions need revision for this spacecraft.',
  revision_challenge: 'Revision challenge',
  evidence_prompt: 'What evidence helped you decide?',
  explain_thinking: 'Explain your thinking',
  explanation_placeholder: 'I think this because…',
  voice_response: 'Speak my explanation',
  voice_listening: 'Listening…',
  voice_unavailable: 'Voice input is unavailable here. You can type your explanation.',
  transcript: 'Transcript',
  settings: 'Settings',
  app_tools: 'App tools',
  expand_drawer: 'Expand tools',
  collapse_drawer: 'Collapse tools',
  move_drawer: 'Drag to move tools',
  language: 'Language',
  language_english: 'English',
  language_cantonese: '繁體中文',
  accessibility: 'Accessibility',
  open_accessibility: 'Open settings',
  close_accessibility: 'Close settings',
  reduce_motion: 'Reduce motion',
  reduce_motion_description: 'Pause decorative movement and automatic rotation.',
  text_size: 'Text size',
  text_normal: 'Normal',
  text_large: 'Large',
  text_larger: 'Larger',
  high_contrast: 'High contrast',
  high_contrast_description: 'Strengthen text, borders, and control contrast.',
  buttons_layout: 'Buttons layout',
  buttons_layout_description: 'Choose movable drawers or fixed controls with larger panels.',
  layout_drawers: 'Movable drawers',
  layout_drawers_description: 'Compact panels and draggable side controls.',
  layout_fixed: 'Fixed controls',
  layout_fixed_description: 'Top controls and larger dialog panels.',
  close_information_panel: 'Close information panel',
  read_aloud: 'Read visible text aloud',
  read_aloud_description: 'Use the device voice for the current Earth, timeline, spacecraft or activity text.',
  replay_audio: 'Replay audio',
  replay_scene_audio: "Replay this scene's audio",
  stop_reading: 'Stop reading',
  read_aloud_unavailable: 'Read aloud is unavailable on this device.',
  narration_played_once: 'The welcome narration plays only once per app session.',
  narration_pending: 'Narration controls are ready for audio files to be added later.',
  what_it_meant: 'What it meant in {year}',
  spacecraft_photo: 'Spacecraft photograph',
  photo_inspect: '{description}. Tap to expand; drag, scroll or pinch to inspect.',
  loading_model: 'Loading {name}… {percent}%',
  centering_model: 'Centering {name}…',
  model_ready: '{name} ready',
  model_failed: '{name} could not be loaded',
  viewer_label: '{name} 3D model',
  viewer_default_label: '3D spacecraft model',
  unavailable_title: '3D viewer unavailable',
  unavailable_description: 'This Android WebView cannot start the local 3D viewer. The board can still return Home; update Android System WebView or use the lightweight remote-rendered edition.',
  loading_error: 'Loading Error'
};

console.log('APP_ELEMENT_EXISTS', !!document.querySelector('.app'));
console.log('VIEWER_EXISTS', !!document.getElementById('viewer'));
console.log('HOME_HOTSPOT_COUNT', homeSpacecraftHotspots.length);
console.log('HOME_PAGE_ARROWS_EXIST', !!homePageDownButton, !!homePageUpButton);
console.log('INFO_PANEL_EXISTS', !!document.getElementById('info-panel'));

function getHomeIntroInactivityMs() {
  const isLocalTest = location.hostname === '127.0.0.1' || location.hostname === 'localhost';
  if (!isLocalTest) return HOME_INTRO_INACTIVITY_MS;

  const searchParams = new URLSearchParams(location.search);
  const requestedDelay = Number(
    searchParams.get('homeIdleMs') || searchParams.get('titleIdleMs')
  );
  return Number.isFinite(requestedDelay) && requestedDelay >= 250
    ? requestedDelay
    : HOME_INTRO_INACTIVITY_MS;
}

const homeIntroInactivityMs = getHomeIntroInactivityMs();

function clearHomeIntroIdleTimer() {
  if (homeIntroIdleTimer === null) return;
  window.clearTimeout(homeIntroIdleTimer);
  homeIntroIdleTimer = null;
}

function clearHomeIntroSequenceTimers() {
  homeIntroSequenceTimers.forEach((timer) => window.clearTimeout(timer));
  homeIntroSequenceTimers = [];
}

function scheduleHomeIntroReturn(delay = homeIntroInactivityMs) {
  clearHomeIntroIdleTimer();
  if (
    app.dataset.homeIntro !== 'complete' ||
    document.hidden
  ) {
    return;
  }

  homeIntroIdleTimer = window.setTimeout(() => {
    const remaining = homeIntroInactivityMs - (Date.now() - homeIntroLastActivityAt);
    if (remaining > 0) {
      scheduleHomeIntroReturn(remaining);
      return;
    }
    playHomeIntro('idle');
  }, Math.max(0, delay));
}

function registerHomeActivity() {
  if (app.dataset.homeIntro !== 'complete') return;
  homeIntroLastActivityAt = Date.now();
  scheduleHomeIntroReturn();
}

function playHomeIntro(reason = 'idle') {
  if (!homeTitleOverlay) return;

  clearHomeIntroIdleTimer();
  clearHomeIntroSequenceTimers();
  clearEdgeDrawerIdleTimer();
  app.dataset.homeIntro = 'waiting';
  app.dataset.homeOrbit = 'hidden';
  app.dataset.homeHotspots = 'hidden';
  homeTitleOverlay.hidden = false;
  homeTitleOverlay.disabled = false;

  if (reason !== 'initial') {
    if (app.dataset.assembly === 'open') closeAssemblyGame(false);
    if (app.dataset.primaryOverlay === 'open') {
      document.getElementById('primary-learning-close')?.click();
    }
    setAccessibilityPanelOpen(false);
    returnToHome();
  }

  // The title belongs before the Solar System navigator. Keep the navigator
  // underneath the title tint so entering and backing out use the same route.
  setHomePage(1);

  setHomeOrbitRunning(false);
  console.log('HOME_INTRO_WAITING', reason);
}

function enterHomeIntro() {
  if (!homeTitleOverlay || app.dataset.homeIntro !== 'waiting') return;

  clearHomeIntroSequenceTimers();
  app.dataset.homeIntro = 'fading';
  homeTitleOverlay.disabled = true;
  playNarrationOnce(narrationContext('home', 'intro'));
  // Reveal the navigator under the fixed title layer immediately; the text
  // and matching galaxy tint then dissolve without sliding with page zero.
  setHomePage(1);

  homeIntroSequenceTimers.push(window.setTimeout(() => {
    // v0.81: The destination navigator is now the first screen revealed after
    // the title. Earth leads back to the live rotating-Earth scene.
    app.dataset.homeIntro = 'complete';
    homeTitleOverlay.hidden = true;
    homeIntroLastActivityAt = Date.now();
    openEdgeDrawersForScene();
    scheduleHomeIntroReturn();
    console.log('HOME_INTRO_COMPLETE');
  }, HOME_INTRO_COMPLETE_DELAY_MS));
}

function setupHomeIntro() {
  if (!homeTitleOverlay) return;
  homeTitleOverlay.addEventListener('click', enterHomeIntro);
  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((eventName) => {
    document.addEventListener(eventName, registerHomeActivity, {
      capture: true,
      passive: true
    });
  });

  document.addEventListener('pointermove', () => {
    const now = Date.now();
    if (now - lastPointerActivityAt < 1000) return;
    lastPointerActivityAt = now;
    registerHomeActivity();
  }, { capture: true, passive: true });

  window.addEventListener('message', (event) => {
    if (event.source !== assemblyFrame?.contentWindow) return;

    if (event.data?.type === 'aero-user-activity') {
      registerHomeActivity();
    } else if (event.data?.type === 'aero-locale-change') {
      setLocale(event.data.locale);
    } else if (event.data?.type === 'aero-narration-request') {
      activeEmbeddedNarrationId = event.data.clipId || activeEmbeddedNarrationId;
      playNarrationOnce(event.data.clipId);
    } else if (event.data?.type === 'aero-learning-event') {
      const payload = event.data.payload || {};
      sendLearningEvent('recordActivity', payload);
      if (payload.activityType !== 'science-mission') {
        window.AeroPrimary?.recordActivity?.(payload);
      }
      if (payload.completed) playNarrationOnce(narrationContext('reward', 'complete'));
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearHomeIntroIdleTimer();
      return;
    }

    const remaining = homeIntroInactivityMs - (Date.now() - homeIntroLastActivityAt);
    if (app.dataset.homeIntro === 'complete' && remaining <= 0) playHomeIntro('idle');
    else if (app.dataset.homeIntro === 'complete') scheduleHomeIntroReturn(remaining);
  });

  window.homeIntroTools = {
    enter: enterHomeIntro,
    replay: () => playHomeIntro('manual'),
    inactivityMs: homeIntroInactivityMs
  };

  playHomeIntro('initial');
  console.log('HOME_INTRO_READY', homeIntroInactivityMs);
}

earthBackgroundVideo?.addEventListener('canplay', () => {
  console.log('BACKGROUND_VIDEO_CAN_PLAY');
  backgroundVideoNeedsReload = false;
  resumeBackgroundVideoOnHome();
});

earthBackgroundVideo?.addEventListener('play', () => {
  backgroundVideoReloadAttempts = 0;
  console.log('BACKGROUND_VIDEO_PLAYING');
});

earthBackgroundVideo?.addEventListener('error', () => {
  backgroundVideoNeedsReload = true;
  console.error('BACKGROUND_VIDEO_ERROR', earthBackgroundVideo.error);
});

let spacecraft = null;
let cameraConfig = null;
let questionBank = null;
let zhHantContent = null;
let solarSystemData = null;
let narrationData = null;
let activeLocale = 'en';
let activeSpacecraftId = null;
let activeSolarBodyId = '';
let currentQuestion = null;
let quizSession = null;
let quizAnswerState = null;
let learningSummary = { progress: [], revisions: [] };
let activePanelView = null;
let activeEmbeddedActivity = null;
let activeEmbeddedNarrationId = '';
let activeTimelineNarrationId = 'TIME-001';
let pendingNarrationId = '';
let pendingModelNarration = null;
let activeCameraPartId = null;
let lastSelectedPartId = null;
let rotateResumeTimer = null;
let lastProgressPercent = -1;
let panelPointerStart = null;
let earthLayoutResizeFrame = null;
let defaultCameraRadius = null;
const spacecraftRecords = new Map();
const narratedClipIds = loadNarratedClipIds();
const recordedNarrationAudio = new Audio();
recordedNarrationAudio.preload = 'none';
const QUIZ_POINTS = { easy: 100, medium: 200, hard: 300 };
const QUIZ_ROUND_SIZE = 5;

function interpolateText(template, values = {}) {
  return String(template || '').replace(/\{(\w+)\}/g, (_match, key) => (
    Object.prototype.hasOwnProperty.call(values, key) ? values[key] : `{${key}}`
  ));
}

function uiText(key, values) {
  const translated = activeLocale === 'zh-Hant'
    ? zhHantContent?.ui?.[key]
    : null;
  return interpolateText(translated || ENGLISH_UI[key] || key, values);
}

function localizedSpacecraftTitle(spacecraftRecord = spacecraft, spacecraftId = activeSpacecraftId) {
  if (!spacecraftRecord) return '';
  return activeLocale === 'zh-Hant'
    ? zhHantContent?.spacecraft?.[spacecraftId]?.title || spacecraftRecord.title
    : spacecraftRecord.title;
}

function localizedPartValue(partId, part, field) {
  if (!part) return '';
  return activeLocale === 'zh-Hant'
    ? zhHantContent?.spacecraft?.[activeSpacecraftId]?.parts?.[partId]?.[field] || part[field] || ''
    : part[field] || '';
}

function localizedMediaTitle(partId, mediaType, index, fallback) {
  if (activeLocale !== 'zh-Hant') return fallback || '';
  return zhHantContent?.spacecraft?.[activeSpacecraftId]?.parts?.[partId]
    ?.media?.[mediaType]?.[index]?.title || fallback || '';
}

function localizedQuestionValue(question, field) {
  if (!question) return field === 'options' ? [] : '';
  const translated = activeLocale === 'zh-Hant'
    ? zhHantContent?.questions?.[activeSpacecraftId]?.[question.id]?.[field]
    : null;
  return translated || question[field] || (field === 'options' ? [] : '');
}

function timelineTranslationKey(event) {
  return `${event?.year || ''}:${event?.name || event?.title || ''}`;
}

function localizedTimelineValue(event, field) {
  if (!event) return '';
  const translated = activeLocale === 'zh-Hant'
    ? zhHantContent?.timeline?.[timelineTranslationKey(event)]?.[field]
    : null;
  return translated || event[field] || '';
}

function localizedSolarValue(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return value || '';
  return value[activeLocale] || value.en || '';
}

// Planet cards are designed for a quick primary-school read. Source data stays
// complete, while the dialog presents one short idea per section.
function compactSolarValue(value, maxLength = 96) {
  const fullText = String(localizedSolarValue(value) || '').trim();
  if (!fullText) return '';
  const sentenceMatch = fullText.match(/^.*?[.!?。！？](?=\s|$|[^A-Za-z])/);
  const firstIdea = sentenceMatch?.[0]?.trim() || fullText;
  if (firstIdea.length <= maxLength) return firstIdea;
  const clipped = firstIdea.slice(0, maxLength + 1);
  const lastBreak = Math.max(clipped.lastIndexOf(' '), clipped.lastIndexOf('，'));
  return `${clipped.slice(0, lastBreak > maxLength * 0.62 ? lastBreak : maxLength).trim()}…`;
}

function solarBodyById(bodyId) {
  return solarSystemData?.bodies?.find((body) => body.id === bodyId) || null;
}

function renderSatelliteCards(satellites, container) {
  if (!container) return;
  // Android System WebView 83 (used by the older digital-board emulator)
  // does not implement Element.replaceChildren(). Keep this path ES2015-safe
  // because it runs during the authenticated page bootstrap; a missing
  // compatibility method otherwise aborts init() and leaves the user on the
  // generic "Loading Error" panel immediately after sign-in.
  while (container.firstChild) {
    container.removeChild(container.firstChild);
  }
  const featured = Array.isArray(satellites) ? satellites : [];
  if (!featured.length) {
    const empty = document.createElement('p');
    empty.className = 'satellite-learning__empty';
    empty.textContent = uiText('no_natural_satellites');
    container.appendChild(empty);
    return;
  }

  featured.forEach((satellite) => {
    const article = document.createElement('article');
    article.className = 'satellite-card';
    article.dataset.satelliteId = satellite.id || '';

    const visual = document.createElement('span');
    visual.className = 'satellite-card__visual';
    visual.setAttribute('aria-hidden', 'true');

    const content = document.createElement('div');
    content.className = 'satellite-card__content';
    const name = document.createElement('strong');
    name.textContent = localizedSolarValue(satellite.name);
    const fact = document.createElement('p');
    fact.textContent = compactSolarValue(satellite.fact, 82);
    const stats = document.createElement('dl');
    stats.innerHTML = `
      <div><dt>${uiText('satellite_diameter')}</dt><dd></dd></div>
      <div><dt>${uiText('satellite_orbit')}</dt><dd></dd></div>
    `;
    const values = stats.querySelectorAll('dd');
    if (values[0]) values[0].textContent = localizedSolarValue(satellite.diameter);
    if (values[1]) values[1].textContent = localizedSolarValue(satellite.orbit);
    content.append(name, fact, stats);

    if (satellite.source?.url) {
      const source = document.createElement('a');
      source.href = satellite.source.url;
      source.target = '_blank';
      source.rel = 'noopener';
      source.textContent = uiText('satellite_source');
      content.appendChild(source);
    }
    article.append(visual, content);
    container.appendChild(article);
  });
}

function positionSolarDetail(bodyId) {
  if (!solarDetail) return;
  const destination = document.querySelector(`[data-solar-body="${bodyId}"]`);
  if (!destination) return;
  const bounds = destination.getBoundingClientRect();
  const planetX = bounds.left + bounds.width / 2;
  const planetY = bounds.top + bounds.height / 2;
  const dialogTop = window.innerHeight * 0.05;
  const pointerY = Math.max(54, Math.min(window.innerHeight * 0.9 - 54, planetY - dialogTop));
  solarDetail.dataset.anchorSide = planetX < window.innerWidth / 2 ? 'left' : 'right';
  solarDetail.style.setProperty('--planet-pointer-y', `${Math.round(pointerY)}px`);
}

function positionEarthMoonDetail() {
  if (!earthMoonDetail || !earthMoonHotspot) return;
  const bounds = earthMoonHotspot.getBoundingClientRect();
  const moonX = bounds.left + bounds.width / 2;
  const moonY = bounds.top + bounds.height / 2;
  const dialogTop = window.innerHeight * 0.05;
  const pointerY = Math.max(54, Math.min(window.innerHeight * 0.9 - 54, moonY - dialogTop));
  earthMoonDetail.dataset.anchorSide = moonX < window.innerWidth / 2 ? 'left' : 'right';
  earthMoonDetail.style.setProperty('--planet-pointer-y', `${Math.round(pointerY)}px`);
}

function localizedDifficulty(difficulty) {
  if (difficulty === 'revision') return uiText('revision_title');
  return uiText(difficulty || 'easy');
}

function shuffle(values) {
  const shuffled = [...values];
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [shuffled[index], shuffled[swapIndex]] = [shuffled[swapIndex], shuffled[index]];
  }
  return shuffled;
}

function sendLearningEvent(method, payload) {
  const bridge = window.AeroLearning;
  if (!bridge || typeof bridge[method] !== 'function') return false;
  try {
    bridge[method](JSON.stringify(payload));
    return true;
  } catch (error) {
    console.warn('LEARNING_EVENT_FAILED', method, error);
    return false;
  }
}

function requestLearningSummary() {
  try {
    window.AeroLearning?.requestSummary?.();
  } catch (error) {
    console.warn('LEARNING_SUMMARY_REQUEST_FAILED', error);
  }
}

window.aeroReceiveLearningSummary = (payload) => {
  try {
    const parsed = typeof payload === 'string' ? JSON.parse(payload) : payload;
    learningSummary = {
      progress: Array.isArray(parsed?.progress) ? parsed.progress : [],
      revisions: Array.isArray(parsed?.revisions) ? parsed.revisions : []
    };
    if (activePanelView?.type === 'difficulty') renderQuizDifficulty();
  } catch (error) {
    console.warn('LEARNING_SUMMARY_INVALID', error);
  }
};

function revisionQuestionsForActiveSpacecraft() {
  const revisionIds = new Set(
    learningSummary.revisions
      .filter((item) => (
        item.spacecraft_id === activeSpacecraftId
        && item.status === 'needs_revision'
      ))
      .map((item) => item.question_id)
  );
  (window.AeroPrimary?.getRevisionQuestionIds?.(activeSpacecraftId) || [])
    .forEach((questionId) => revisionIds.add(questionId));
  return Object.entries(questionBank?.difficulties || {}).flatMap(
    ([difficulty, questions]) => questions
      .filter((question) => revisionIds.has(question.id))
      .map((question) => ({ ...question, difficulty }))
  );
}

function updateHomeLocalization() {
  homeSpacecraftHotspots.forEach((hotspot) => {
    const spacecraftId = hotspot.dataset.spacecraftId;
    const record = spacecraftRecords.get(spacecraftId)?.spacecraft;
    if (!record) return;

    const title = localizedSpacecraftTitle(record, spacecraftId);
    const altitude = hotspot.dataset.orbitAltitudeKm || '';
    const nameElement = hotspot.querySelector('.home-spacecraft-hotspot__name');
    const altitudeElement = hotspot.querySelector('.home-spacecraft-hotspot__altitude');
    if (nameElement) nameElement.textContent = title;
    if (altitudeElement) {
      altitudeElement.textContent = uiText('altitude', { value: altitude });
    }
    hotspot.setAttribute('aria-label', uiText('load_spacecraft', { name: title }));
  });
}

function updateHomePageControls() {
  const pageIndex = Number(app.dataset.homePage || 0);
  homePageTargetButtons.forEach((button) => {
    const targetPage = Number(button.dataset.homePageTarget);
    if (targetPage === pageIndex) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });

  if (homePageDownButton) {
    homePageDownButton.setAttribute('aria-label', uiText('show_timeline'));
  }
  if (homePageUpButton) {
    const previousLabelKey = pageIndex === 2 ? 'return_earth' : 'return_spacecraft_page';
    homePageUpButton.setAttribute('aria-label', uiText(previousLabelKey));
  }
}

function clearSolarLabelTimer() {
  if (solarLabelHideTimer) window.clearTimeout(solarLabelHideTimer);
  solarLabelHideTimer = null;
}

function hideSolarDestinationLabels() {
  clearSolarLabelTimer();
  activeSolarLabelBodyId = '';
  solarDestinations.forEach((button) => {
    button.classList.remove('is-label-visible');
  });
}

function scheduleSolarLabelHide() {
  clearSolarLabelTimer();
  if (!activeSolarLabelBodyId) return;
  solarLabelHideTimer = window.setTimeout(() => {
    hideSolarDestinationLabels();
    console.log('SOLAR_LABEL_IDLE_HIDE');
  }, SOLAR_LABEL_IDLE_MS);
}

function revealSolarDestinationLabel(bodyId) {
  activeSolarLabelBodyId = bodyId;
  solarDestinations.forEach((button) => {
    button.classList.toggle('is-label-visible', button.dataset.solarBody === bodyId);
  });
  scheduleSolarLabelHide();
}

function renderSolarBody(bodyId) {
  const body = solarBodyById(bodyId);
  if (!body || !solarDetail) return;

  activeSolarBodyId = bodyId;
  app.dataset.solarDetail = 'open';
  const name = localizedSolarValue(body.name);
  if (solarDetailTitle) solarDetailTitle.textContent = name;
  if (solarDetailType) solarDetailType.textContent = localizedSolarValue(body.type);
  if (solarDetailSummary) solarDetailSummary.textContent = compactSolarValue(body.summary, 108);
  if (solarDetailColor) solarDetailColor.textContent = compactSolarValue(body.color, 82);
  if (solarDetailSurface) solarDetailSurface.textContent = compactSolarValue(body.surface, 82);
  if (solarDetailRings) solarDetailRings.textContent = compactSolarValue(body.rings, 82);
  if (solarDetailDiameter) solarDetailDiameter.textContent = localizedSolarValue(body.diameter);
  if (solarDetailRotation) solarDetailRotation.textContent = localizedSolarValue(body.rotation);
  if (solarDetailOrbit) solarDetailOrbit.textContent = localizedSolarValue(body.orbit);
  if (solarDetailDistance) solarDetailDistance.textContent = localizedSolarValue(body.distance);
  if (solarDetailDistanceLabel) {
    solarDetailDistanceLabel.textContent = uiText(bodyId === 'moon' ? 'distance_from_earth' : 'distance_from_sun');
  }
  if (solarDetailMoons) solarDetailMoons.textContent = localizedSolarValue(body.moons);
  if (solarDetailFact) solarDetailFact.textContent = compactSolarValue(body.amazingFact, 90);
  if (solarDetailSource) {
    solarDetailSource.href = body.source?.url || 'https://science.nasa.gov/solar-system/planets/';
  }
  if (solarDetailQuestion) solarDetailQuestion.textContent = compactSolarValue(body.question, 78);
  if (solarDetailPlanetImage) {
    solarDetailPlanetImage.className = `solar-detail__planet-image solar-planet--${bodyId}`;
  }
  renderSatelliteCards(body.satellites, solarDetailSatellites);

  solarDestinations.forEach((button) => {
    const selected = button.dataset.solarBody === bodyId;
    button.classList.toggle('is-selected', selected);
    button.setAttribute('aria-expanded', String(selected));
  });
  solarDetail.hidden = false;
  if (solarDetailScroll) solarDetailScroll.scrollTop = 0;
  positionSolarDetail(bodyId);
  if (solarMap) solarMap.scrollTop = 0;
}

function renderEarthMoonDetail() {
  const body = solarBodyById('moon');
  if (!body || !earthMoonDetail) return;
  if (earthMoonDetailType) earthMoonDetailType.textContent = localizedSolarValue(body.type);
  if (earthMoonDetailTitle) earthMoonDetailTitle.textContent = localizedSolarValue(body.name);
  if (earthMoonDetailSummary) earthMoonDetailSummary.textContent = compactSolarValue(body.summary, 108);
  if (earthMoonDetailColor) earthMoonDetailColor.textContent = compactSolarValue(body.color, 82);
  if (earthMoonDetailSurface) earthMoonDetailSurface.textContent = compactSolarValue(body.surface, 82);
  if (earthMoonDetailRings) earthMoonDetailRings.textContent = compactSolarValue(body.rings, 82);
  if (earthMoonDetailDiameter) earthMoonDetailDiameter.textContent = localizedSolarValue(body.diameter);
  if (earthMoonDetailRotation) earthMoonDetailRotation.textContent = localizedSolarValue(body.rotation);
  if (earthMoonDetailOrbit) earthMoonDetailOrbit.textContent = localizedSolarValue(body.orbit);
  if (earthMoonDetailDistance) earthMoonDetailDistance.textContent = localizedSolarValue(body.distance);
  if (earthMoonDetailFact) earthMoonDetailFact.textContent = compactSolarValue(body.amazingFact, 90);
  if (earthMoonDetailSource) {
    earthMoonDetailSource.href = body.source?.url || 'https://science.nasa.gov/moon/facts/';
  }
  if (earthMoonDetailQuestion) earthMoonDetailQuestion.textContent = compactSolarValue(body.question, 78);
}

function setEarthMoonDetailOpen(open) {
  if (!earthMoonHotspot || !earthMoonDetail) return;
  const shouldOpen = Boolean(open)
    && app.dataset.screen === 'home'
    && app.dataset.homePage === '0'
    && app.dataset.homeIntro === 'complete';
  app.dataset.earthMoonDetail = shouldOpen ? 'open' : 'closed';
  earthMoonDetail.hidden = !shouldOpen;
  earthMoonHotspot.setAttribute('aria-expanded', String(shouldOpen));
  if (shouldOpen) {
    renderEarthMoonDetail();
    positionEarthMoonDetail();
    setHomeOrbitRunning(false);
    pauseBackgroundVideo();
  } else if (
    app.dataset.screen === 'home'
    && app.dataset.homePage === '0'
    && app.dataset.homeIntro === 'complete'
    && app.dataset.earthInfo !== 'open'
  ) {
    setHomeOrbitRunning(true);
    resumeBackgroundVideoOnHome();
  }
}

function closeSolarDetail(restoreFocus = true) {
  const previousBodyId = activeSolarBodyId;
  activeSolarBodyId = '';
  app.dataset.solarDetail = 'closed';
  if (solarDetail) solarDetail.hidden = true;
  solarDestinations.forEach((button) => {
    button.classList.remove('is-selected');
    button.setAttribute('aria-expanded', 'false');
  });
  if (restoreFocus && previousBodyId && app.dataset.homePage === '1') {
    const previousButton = document.querySelector(`[data-solar-body="${previousBodyId}"]`);
    try {
      previousButton?.focus({ preventScroll: true });
    } catch (_error) {
      previousButton?.focus();
    }
  }
  if (solarMap) solarMap.scrollTop = 0;
}

function updateSolarSystemLocalization() {
  solarDestinations.forEach((button) => {
    const body = solarBodyById(button.dataset.solarBody);
    if (!body) return;
    const name = button.dataset.solarBody === 'earth'
      ? uiText('earth_moon_pair')
      : localizedSolarValue(body.name);
    const label = button.querySelector('[data-solar-name]');
    if (label) label.textContent = name;
    button.setAttribute(
      'aria-label',
      uiText(button.dataset.solarBody === 'earth' ? 'open_spinning_earth' : 'explore_body', { name })
    );
  });
  renderSatelliteCards(solarBodyById('earth')?.satellites, earthSatelliteList);
  if (activeSolarBodyId) renderSolarBody(activeSolarBodyId);
  if (app.dataset.earthMoonDetail === 'open') renderEarthMoonDetail();
}

function openSpinningEarth() {
  closeSolarDetail(false);
  activateEarthSceneMedia();
  app.dataset.homeOrbit = 'visible';
  app.dataset.homeHotspots = 'visible';
  setHomePage(0, true);
  playNarrationOnce(narrationContext('home', 'earth'));
  console.log('SOLAR_DESTINATION_OPENED', 'earth');
}

function setupSolarSystem(data) {
  solarSystemData = data;
  app.dataset.solarDetail = 'closed';
  // Dialogs must be direct app children. Keeping them inside translated,
  // clipped page layers causes older WebView compositors to paint their text
  // while dropping the shell/background entirely.
  if (solarDetail && solarDetail.parentElement !== app) app.appendChild(solarDetail);
  if (earthMoonDetail && earthMoonDetail.parentElement !== app) app.appendChild(earthMoonDetail);
  renderEarthMoonDetail();
  solarDestinations.forEach((button) => {
    const isEarth = button.dataset.solarBody === 'earth';
    button.dataset.solarState = isEarth ? 'available' : 'information';
    button.removeAttribute('aria-disabled');
    button.setAttribute('aria-controls', isEarth ? 'home-screen' : 'solar-detail');
    button.setAttribute('aria-expanded', 'false');
    button.addEventListener('click', () => {
      const bodyId = button.dataset.solarBody;
      if (activeSolarLabelBodyId !== bodyId) {
        revealSolarDestinationLabel(bodyId);
        return;
      }
      scheduleSolarLabelHide();
      if (isEarth) openSpinningEarth();
      else renderSolarBody(bodyId);
    });
  });
  solarMap?.addEventListener('pointerdown', () => {
    if (activeSolarLabelBodyId) scheduleSolarLabelHide();
  }, { passive: true });
  solarMap?.addEventListener('keydown', () => {
    if (activeSolarLabelBodyId) scheduleSolarLabelHide();
  });
  solarDetailCloseButton?.addEventListener('click', () => closeSolarDetail(true));
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape' || solarDetail?.hidden) return;
    event.preventDefault();
    closeSolarDetail(true);
  });
  window.addEventListener('resize', () => {
    if (activeSolarBodyId) positionSolarDetail(activeSolarBodyId);
    if (app.dataset.earthMoonDetail === 'open') positionEarthMoonDetail();
  }, { passive: true });
  updateSolarSystemLocalization();
}

function setupExternalLinkNavigation() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest?.('a[href]');
    if (!link || link.target !== '_blank') return;
    const destination = new URL(link.href, window.location.href);
    if (!['http:', 'https:'].includes(destination.protocol)) return;
    event.preventDefault();
    // Keep third-party pages in the host WebView. Android places a persistent
    // “Back to Explorer” control above the page until the local app returns.
    window.location.assign(destination.href);
  });
}

function setEarthInfoOpen(open) {
  if (!earthInfoHotspot || !earthInfoPanel) return;

  const shouldOpen = Boolean(open)
    && app.dataset.screen === 'home'
    && app.dataset.homePage === '0'
    && app.dataset.homeIntro === 'complete';

  if (shouldOpen && app.dataset.earthMoonDetail === 'open') setEarthMoonDetailOpen(false);

  app.dataset.earthInfo = shouldOpen ? 'open' : 'closed';
  earthInfoPanel.hidden = !shouldOpen;
  earthInfoHotspot.setAttribute('aria-expanded', String(shouldOpen));

  if (shouldOpen) {
    window.AeroPrimary?.recordEarthObservation?.();
    setHomeOrbitRunning(false);
    pauseBackgroundVideo();
  } else if (
    app.dataset.screen === 'home'
    && app.dataset.homePage === '0'
    && app.dataset.homeIntro === 'complete'
  ) {
    setHomeOrbitRunning(true);
    resumeBackgroundVideoOnHome();
  }
}

function setupEarthInfo() {
  if (!earthInfoHotspot || !earthInfoPanel) return;

  earthInfoHotspot.addEventListener('click', () => {
    setEarthInfoOpen(app.dataset.earthInfo !== 'open');
  });

  earthInfoCloseButton?.addEventListener('click', () => {
    setEarthInfoOpen(false);
    earthInfoHotspot.focus();
  });

  earthMoonHotspot?.addEventListener('click', () => {
    setEarthInfoOpen(false);
    setEarthMoonDetailOpen(app.dataset.earthMoonDetail !== 'open');
  });

  earthMoonDetailCloseButton?.addEventListener('click', () => {
    setEarthMoonDetailOpen(false);
    earthMoonHotspot?.focus();
  });

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && app.dataset.earthMoonDetail === 'open') {
      event.preventDefault();
      setEarthMoonDetailOpen(false);
      earthMoonHotspot?.focus();
      return;
    }
    if (event.key !== 'Escape' || app.dataset.earthInfo !== 'open') return;
    event.preventDefault();
    setEarthInfoOpen(false);
    earthInfoHotspot.focus();
  });
}

function updateHotspotLocalization() {
  if (!spacecraft) return;

  viewer.querySelectorAll('.hotspot').forEach((hotspot) => {
    const partId = hotspot.dataset.partId;
    const part = spacecraft.parts?.[partId];
    if (!part) return;
    const label = activeLocale === 'zh-Hant'
      ? localizedPartValue(partId, part, 'hotspot_label')
        || localizedPartValue(partId, part, 'title')
        || partId
      : part.hotspot?.label || part.title || partId;
    hotspot.setAttribute('aria-label', label);
    const labelElement = hotspot.querySelector('.hotspot__label');
    if (labelElement) labelElement.textContent = label;
  });
}

function refreshActivePanelLocalization() {
  if (!activePanelView || !spacecraft) return;

  if (activePanelView.type === 'part') {
    renderPartInfoPanel(activePanelView.partId);
  } else if (activePanelView.type === 'overview') {
    renderSpacecraftOverview();
  } else if (activePanelView.type === 'activities') {
    renderActivityEntrance();
  } else if (activePanelView.type === 'difficulty') {
    renderQuizDifficulty();
  } else if (activePanelView.type === 'question') {
    renderQuizQuestion(false);
  } else if (activePanelView.type === 'answer') {
    renderQuizAnswerResult();
  } else if (activePanelView.type === 'summary') {
    renderQuizSummary();
  }
}

function applyLocalization() {
  document.documentElement.lang = activeLocale;
  app.dataset.locale = activeLocale;
  document.title = uiText('app_title');

  document.querySelectorAll('[data-i18n]').forEach((element) => {
    element.textContent = uiText(element.dataset.i18n);
  });
  document.querySelectorAll('[data-i18n-aria]').forEach((element) => {
    element.setAttribute('aria-label', uiText(element.dataset.i18nAria));
  });

  if (languageButton) {
    languageButton.setAttribute('aria-label', uiText('switch_language'));
    languageButton.setAttribute('aria-pressed', String(activeLocale === 'zh-Hant'));
    if (languageButtonText) {
      languageButtonText.textContent = uiText(
        activeLocale === 'zh-Hant' ? 'language_cantonese' : 'language_english'
      );
    }
  }
  if (assemblyLanguageButton) {
    assemblyLanguageButton.setAttribute('aria-label', uiText('switch_language'));
    assemblyLanguageButton.setAttribute('aria-pressed', String(activeLocale === 'zh-Hant'));
    if (assemblyLanguageButtonText) {
      assemblyLanguageButtonText.textContent = activeLocale === 'zh-Hant' ? '中' : 'EN';
    }
  }
  modelZoomBar?.setAttribute('aria-label', uiText('model_zoom'));
  gameButton?.setAttribute('aria-label', uiText('open_activities'));
  gameButton?.setAttribute('title', uiText('spacecraft_activities'));
  creditCloseButton?.setAttribute('aria-label', uiText('close_credit_panel'));
  assemblyBackButton?.setAttribute('aria-label', uiText('return_to_inspection'));
  accessibilityButton?.setAttribute('aria-label', uiText('open_accessibility'));
  accessibilityCloseButton?.setAttribute('aria-label', uiText('close_accessibility'));
  updateEdgeDrawerLabels();
  if (textSizeValue) {
    textSizeValue.textContent = uiText(`text_${app.dataset.textScale || 'normal'}`);
  }

  updateHomeLocalization();
  updateHomePageControls();
  updateSolarSystemLocalization();
  updateHotspotLocalization();
  refreshTimelineLocalization();
  refreshActivePanelLocalization();

  if (activeSpacecraftId && spacecraft) {
    const title = localizedSpacecraftTitle();
    viewerSpacecraftTitle.textContent = title;
    viewer.setAttribute('aria-label', uiText('viewer_label', { name: title }));
    if (app.dataset.model === 'loaded' && modelLoadingText) {
      modelLoadingText.textContent = uiText('model_ready', { name: title });
    }
    if (app.dataset.creditPanel === 'open') renderCreditPanel();
    if (activeEmbeddedActivity === 'planting') {
      if (assemblyFrame) assemblyFrame.title = uiText('planting_lab');
      assemblyOverlay?.setAttribute('aria-label', uiText('planting_game'));
    } else if (activeEmbeddedActivity === 'science') {
      if (assemblyFrame) assemblyFrame.title = uiText('science_mission_lab');
      assemblyOverlay?.setAttribute('aria-label', uiText('science_mission_game'));
    } else if (assemblyFrame) {
      assemblyFrame.title = uiText('assembly_lab', { name: title });
      assemblyOverlay?.setAttribute('aria-label', uiText('assembly_game', { name: title }));
    }
  } else {
    viewer.setAttribute('aria-label', uiText('viewer_default_label'));
  }
  if (activeEmbeddedActivity === 'science') {
    if (assemblyFrame) assemblyFrame.title = uiText('science_mission_lab');
    assemblyOverlay?.setAttribute('aria-label', uiText('science_mission_game'));
  }

  setCreditPanelOpen(app.dataset.creditPanel === 'open');
  window.dispatchEvent(new CustomEvent('aero-locale-change', {
    detail: { locale: activeLocale }
  }));
}

function setLocale(locale) {
  activeLocale = locale === 'zh-Hant' ? 'zh-Hant' : 'en';
  try {
    window.localStorage.setItem('aero-locale', activeLocale);
  } catch (_error) {
    // Local storage can be unavailable in restricted WebView profiles.
  }
  applyLocalization();
  if (activeEmbeddedActivity) {
    assemblyFrame?.contentWindow?.postMessage({
      type: 'aero-set-locale',
      locale: activeLocale
    }, '*');
  }
}

function setupLanguageToggle() {
  try {
    activeLocale = window.localStorage.getItem('aero-locale') === 'zh-Hant'
      ? 'zh-Hant'
      : 'en';
  } catch (_error) {
    activeLocale = 'en';
  }

  [languageButton, assemblyLanguageButton].forEach((button) => {
    button?.addEventListener('click', () => {
      setLocale(activeLocale === 'zh-Hant' ? 'en' : 'zh-Hant');
    });
  });
}

// v0.82: Do not create the legacy WebView video/compositor surface until the
// learner selects Earth from the destination navigator.
function activateEarthSceneMedia() {
  if (!earthBackgroundVideo || !earthBackgroundSource || earthSceneActivated) return;

  const sourceUrl = earthBackgroundSource.dataset.src;
  if (!sourceUrl) return;

  earthSceneActivated = true;
  earthBackgroundSource.setAttribute('src', sourceUrl);
  earthBackgroundVideo.load();
  console.log('EARTH_SCENE_MEDIA_ATTACHED');
}

// v0.7: Pause the decorative Earth loop while interactive UI is hovered/focused.
function pauseBackgroundVideo() {
  earthBackgroundVideo?.pause();
}

function reloadBackgroundVideo() {
  if (
    !earthSceneActivated
    || !earthBackgroundVideo
    || backgroundVideoReloadAttempts >= BACKGROUND_VIDEO_RELOAD_LIMIT
  ) {
    return false;
  }

  backgroundVideoReloadAttempts += 1;
  backgroundVideoNeedsReload = false;
  earthBackgroundVideo.pause();
  // load() clears MediaError and rebuilds the decoder/compositor surface. A
  // play() retry alone cannot recover Android's PIPELINE_ERROR_DECODE state.
  earthBackgroundVideo.load();
  console.log('BACKGROUND_VIDEO_RELOADED', backgroundVideoReloadAttempts);
  return true;
}

function resumeBackgroundVideoOnHome() {
  if (
    app.dataset.motion === 'reduced' ||
    app.dataset.screen !== 'home' ||
    app.dataset.homePage !== '0' ||
    !earthSceneActivated ||
    !earthBackgroundVideo
  ) {
    return;
  }

  if (backgroundVideoNeedsReload || earthBackgroundVideo.error) {
    reloadBackgroundVideo();
    return;
  }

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

  homeOrbitRings.forEach((ring) => {
    const referenceRadius = ORBIT_REFERENCE_RADII[ring.dataset.orbitFor];
    if (!referenceRadius) return;
    ring.style.setProperty(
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
  const supportsHover = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches;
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

  if (!supportsHover || !supportsAnimationPlaybackRate) {
    app.classList.add('orbit-speed-fallback');
  } else {
    homeSpacecraftHotspots.forEach((hotspot) => {
      hotspot.addEventListener('mouseenter', () => {
        setHotspotOrbitPlaybackRate(hotspot, 0.5);
      });
      hotspot.addEventListener('mouseleave', () => {
        setHotspotOrbitPlaybackRate(hotspot, 1);
      });
    });
  }

  // Touch-generated :hover can change a CSS animation's duration in older
  // WebView builds. That recalculates the animation position, moving the button
  // away before ACTION_UP and making a tap look like it needs several tries.
  homeSpacecraftHotspots.forEach((hotspot) => {
    const resumeTouchOrbit = (event) => {
      if (event.pointerType === 'mouse') return;
      window.requestAnimationFrame(() => {
        if (app.dataset.screen === 'home' && app.dataset.homePage === '0') {
          hotspot.style.animationPlayState = 'running';
        }
      });
    };

    hotspot.addEventListener('pointerdown', (event) => {
      if (event.pointerType === 'mouse') return;
      alignHotspotLabel(hotspot);
      hotspot.style.animationPlayState = 'paused';
    });
    hotspot.addEventListener('pointerup', resumeTouchOrbit);
    hotspot.addEventListener('pointercancel', resumeTouchOrbit);
  });
}

function getCreditText() {
  const documentText = activeSpacecraftId
    ? spacecraftRecords.get(activeSpacecraftId)?.credit?.trim()
    : '';

  return documentText
    ? documentText
    : uiText('no_credit');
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
    const title = localizedSpacecraftTitle();
    creditPanelTitle.textContent = title
      ? uiText('spacecraft_credit', { name: title })
      : uiText('credit');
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
    open ? uiText('close_credit') : uiText('open_credit')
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
  if (app.dataset.motion === 'reduced') return;
  viewer.setAttribute('auto-rotate', '');
}

function setAccessibilityPanelOpen(open) {
  if (!accessibilityPanel) return;
  accessibilityPanel.hidden = !open;
  accessibilityButton?.setAttribute('aria-expanded', String(open));
  accessibilityPanel.setAttribute('aria-hidden', String(!open));
}

function applyMotionPreference(reduced, persist = true) {
  app.dataset.motion = reduced ? 'reduced' : 'full';
  reduceMotionButton?.setAttribute('aria-pressed', String(reduced));
  if (reduced) {
    pauseAutoRotate();
    pauseBackgroundVideo();
    setHomeOrbitRunning(false);
  } else {
    if (app.dataset.screen === 'detail') resumeAutoRotate();
    if (app.dataset.screen === 'home') {
      setHomeOrbitRunning(app.dataset.homeIntro === 'complete');
      resumeBackgroundVideoOnHome();
    }
  }
  if (persist) {
    try {
      window.localStorage.setItem('aero-reduce-motion', reduced ? 'true' : 'false');
    } catch (_error) {
      // Local storage can be unavailable in restricted WebView profiles.
    }
  }
}

function applyTextSize(size, persist = true) {
  const supported = ['normal', 'large', 'larger'];
  const selected = supported.includes(size) ? size : 'normal';
  app.dataset.textScale = selected;
  textSizeButton?.setAttribute('data-text-size', selected);
  if (textSizeValue) textSizeValue.textContent = uiText(`text_${selected}`);
  if (persist) {
    try {
      window.localStorage.setItem('aero-text-size', selected);
    } catch (_error) {
      // Local storage can be unavailable in restricted WebView profiles.
    }
  }
}

function applyContrastPreference(enabled, persist = true) {
  app.dataset.contrast = enabled ? 'high' : 'standard';
  contrastButton?.setAttribute('aria-pressed', String(enabled));
  if (persist) {
    try {
      window.localStorage.setItem('aero-high-contrast', enabled ? 'true' : 'false');
    } catch (_error) {
      // Local storage can be unavailable in restricted WebView profiles.
    }
  }
}

let readAloudActive = false;
let activeRecordedNarrationId = '';

function narrationClip(clipId) {
  if (activeLocale !== 'en' || !clipId) return null;
  return narrationData?.clips?.en?.[clipId] || null;
}

function loadNarratedClipIds() {
  try {
    const values = JSON.parse(window.sessionStorage.getItem(NARRATION_SESSION_KEY) || '[]');
    return new Set(Array.isArray(values) ? values.filter((value) => typeof value === 'string') : []);
  } catch (_error) {
    return new Set();
  }
}

function rememberNarratedClip(clipId) {
  if (!clipId) return;
  narratedClipIds.add(clipId);
  try {
    window.sessionStorage.setItem(NARRATION_SESSION_KEY, JSON.stringify([...narratedClipIds]));
  } catch (_error) {
    // In-memory replay policy still applies if session storage is unavailable.
  }
}

function narrationReplayBlocked(clipId, clip = narrationClip(clipId)) {
  return Boolean(clip && clip.replayable === false && narratedClipIds.has(clipId));
}

function narrationContext(...path) {
  let value = narrationData?.contexts;
  for (const key of path) value = value?.[key];
  return typeof value === 'string' ? value : '';
}

function spacecraftNarrationClipId(partId = '') {
  if (!activeSpacecraftId) return '';
  return narrationContext('spacecraft', activeSpacecraftId, partId || 'overview');
}

function currentNarrationClipId() {
  if (app.dataset.assembly === 'open' && activeEmbeddedNarrationId) {
    return activeEmbeddedNarrationId;
  }

  if (app.dataset.screen === 'detail') {
    if (activePanelView?.type === 'part') {
      return spacecraftNarrationClipId(activePanelView.partId);
    }
    if (['difficulty', 'question'].includes(activePanelView?.type)) {
      return narrationContext('quiz', 'launch');
    }
    if (activePanelView?.type === 'answer') {
      return narrationContext('quiz', 'review');
    }
    if (activePanelView?.type === 'summary') {
      return narrationContext('quiz', 'explain');
    }
    return spacecraftNarrationClipId();
  }

  const homePage = Number(app.dataset.homePage || 0);
  if (homePage === 2) return activeTimelineNarrationId || narrationContext('timeline', 'launch');
  if (homePage === 1) return narrationContext('home', 'navigator');
  return narrationContext('home', 'earth');
}

function visibleReadableText() {
  const candidates = [
    earthInfoPanel,
    infoPanel,
    solarDetail,
    document.querySelector('.home-page--solar-system'),
    document.querySelector('.timeline-event-card'),
    document.querySelector('.home-page--orbit')
  ].filter(Boolean);
  for (const target of candidates) {
    if (target.getClientRects().length === 0 || target.hidden || target.getAttribute('aria-hidden') === 'true') continue;
    const readable = Array.from(target.querySelectorAll('h1, h2, h3, p, dt, dd, figcaption'))
      .filter((element) => element.getClientRects().length > 0)
      .map((element) => element.textContent.trim())
      .filter(Boolean);
    if (readable.length) return Array.from(new Set(readable)).join('. ');
  }
  return '';
}

function updateReadAloudControl(statusMessage = '') {
  const label = readAloudButton?.querySelector('strong');
  const description = readAloudButton?.querySelector('span');
  if (label) label.textContent = uiText(readAloudActive ? 'stop_reading' : 'read_aloud');
  const recordedTitle = narrationClip(activeRecordedNarrationId)?.title;
  if (description) {
    description.textContent = statusMessage
      || (readAloudActive && recordedTitle ? recordedTitle : uiText('read_aloud_description'));
  }
  readAloudButton?.setAttribute('aria-pressed', String(readAloudActive));
  const replayBlocked = narrationReplayBlocked(currentNarrationClipId());
  if (readAloudButton) {
    readAloudButton.disabled = !readAloudActive && replayBlocked;
    if (replayBlocked) {
      readAloudButton.setAttribute('title', uiText('narration_played_once'));
    } else {
      readAloudButton.removeAttribute('title');
    }
  }
  if (scenarioAudioButton) {
    const buttonLabel = uiText(readAloudActive ? 'stop_reading' : 'replay_audio');
    const visibleLabel = scenarioAudioButton.querySelector('span');
    if (visibleLabel) visibleLabel.textContent = buttonLabel;
    scenarioAudioButton.setAttribute('aria-label', uiText(
      readAloudActive ? 'stop_reading' : 'replay_scene_audio'
    ));
    scenarioAudioButton.setAttribute('aria-pressed', String(readAloudActive));
    scenarioAudioButton.disabled = !readAloudActive && replayBlocked;
    scenarioAudioButton.classList.toggle('is-playing', readAloudActive);
    scenarioAudioButton.title = replayBlocked
      ? uiText('narration_played_once')
      : uiText(readAloudActive ? 'stop_reading' : 'replay_scene_audio');
  }
}

function stopReadAloud() {
  window.speechSynthesis?.cancel();
  pendingModelNarration = null;
  recordedNarrationAudio.pause();
  recordedNarrationAudio.currentTime = 0;
  activeRecordedNarrationId = '';
  readAloudActive = false;
  updateReadAloudControl();
}

function finishRecordedNarration(statusMessage = '') {
  activeRecordedNarrationId = '';
  readAloudActive = false;
  updateReadAloudControl(statusMessage);
}

function narrationRequiresLoadedModel(clipId) {
  return /^(TG|ISS)-/.test(String(clipId || ''));
}

function playRecordedNarration(clipId, { once = false } = {}) {
  const clip = narrationClip(clipId);
  if (!clip) {
    if (!narrationData && clipId) pendingNarrationId = clipId;
    return false;
  }
  if (narrationReplayBlocked(clipId, clip)) {
    updateReadAloudControl(uiText('narration_played_once'));
    return false;
  }
  if (once && narratedClipIds.has(clipId)) return false;
  if (narrationRequiresLoadedModel(clipId) && app.dataset.model !== 'loaded') {
    pendingModelNarration = { clipId, once };
    activeRecordedNarrationId = clipId;
    readAloudActive = true;
    updateReadAloudControl(uiText('preparing_spacecraft'));
    console.log('RECORDED_NARRATION_WAITING_FOR_MODEL', clipId, app.dataset.model);
    return true;
  }

  pendingModelNarration = null;
  window.speechSynthesis?.cancel();
  recordedNarrationAudio.pause();
  recordedNarrationAudio.src = clip.src;
  recordedNarrationAudio.currentTime = 0;
  activeRecordedNarrationId = clipId;
  readAloudActive = true;
  updateReadAloudControl(clip.title);

  const playback = recordedNarrationAudio.play();
  if (playback?.then) {
    playback
      .then(() => {
        if (once || clip.replayable === false) rememberNarratedClip(clipId);
      })
      .catch(() => finishRecordedNarration(uiText('read_aloud_unavailable')));
  } else if (once || clip.replayable === false) {
    rememberNarratedClip(clipId);
  }
  console.log('RECORDED_NARRATION_PLAYING', clipId);
  return true;
}

function playNarrationOnce(clipId) {
  return playRecordedNarration(clipId, { once: true });
}

recordedNarrationAudio.addEventListener('ended', () => finishRecordedNarration());
recordedNarrationAudio.addEventListener('error', () => {
  console.error('RECORDED_NARRATION_ERROR', activeRecordedNarrationId);
  finishRecordedNarration(uiText('read_aloud_unavailable'));
});

function speakVisibleText() {
  if (!('speechSynthesis' in window) || !('SpeechSynthesisUtterance' in window)) {
    updateReadAloudControl(uiText('read_aloud_unavailable'));
    return;
  }
  const content = visibleReadableText();
  if (!content) {
    updateReadAloudControl(uiText('read_aloud_unavailable'));
    return;
  }
  const utterance = new SpeechSynthesisUtterance(content.slice(0, 7000));
  utterance.lang = activeLocale === 'zh-Hant' ? 'zh-HK' : 'en-GB';
  utterance.rate = 0.9;
  utterance.onend = () => {
    readAloudActive = false;
    updateReadAloudControl();
  };
  utterance.onerror = () => {
    readAloudActive = false;
    updateReadAloudControl(uiText('read_aloud_unavailable'));
  };
  readAloudActive = true;
  updateReadAloudControl();
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
}

function toggleReadAloud() {
  if (readAloudActive) {
    stopReadAloud();
    return;
  }
  const clipId = currentNarrationClipId();
  if (narrationReplayBlocked(clipId)) {
    updateReadAloudControl(uiText('narration_played_once'));
    return;
  }
  if (playRecordedNarration(clipId)) return;
  speakVisibleText();
}

const edgeDrawerState = new WeakMap();
const EDGE_DRAWER_MARGIN = 12;
const EDGE_DRAWER_IDLE_MS = 10 * 1000;
const EDGE_DRAWER_STORAGE_PREFIX = 'aero-edge-drawer-v1-';
const BUTTON_LAYOUT_STORAGE_KEY = 'aero-button-layout-v1';
let edgeDrawerIdleTimer = null;

function clearEdgeDrawerIdleTimer() {
  if (edgeDrawerIdleTimer !== null) window.clearTimeout(edgeDrawerIdleTimer);
  edgeDrawerIdleTimer = null;
}

function scheduleEdgeDrawerCollapse() {
  clearEdgeDrawerIdleTimer();
  if (
    app.dataset.buttonLayout !== 'drawers' ||
    app.dataset.homeIntro !== 'complete' ||
    !edgeDrawers.some((drawer) => drawer.dataset.drawerState !== 'collapsed')
  ) return;
  edgeDrawerIdleTimer = window.setTimeout(() => {
    edgeDrawers.forEach((drawer) => setEdgeDrawerExpanded(drawer, false));
    edgeDrawerIdleTimer = null;
    console.log('EDGE_DRAWERS_IDLE_COLLAPSE');
  }, EDGE_DRAWER_IDLE_MS);
}

function openEdgeDrawersForScene() {
  if (app.dataset.buttonLayout !== 'drawers' || app.dataset.homeIntro !== 'complete') return;
  edgeDrawers.forEach((drawer) => setEdgeDrawerExpanded(drawer, true));
  scheduleEdgeDrawerCollapse();
}

function registerEdgeDrawerActivity() {
  if (edgeDrawers.some((drawer) => drawer.dataset.drawerState !== 'collapsed')) {
    scheduleEdgeDrawerCollapse();
  }
}

function isBackRestrictedDrawer(drawer) {
  return drawer?.dataset.drawerId === 'viewer-tools';
}

function restrictedDrawerAvailableY(drawerHeight) {
  const backBounds = homeButton?.getBoundingClientRect();
  const reservedTop = backBounds && backBounds.height > 0
    ? backBounds.top
    : window.innerHeight - 82;
  return Math.max(0, reservedTop - drawerHeight - EDGE_DRAWER_MARGIN * 2);
}

function normalizedDrawerEdge(value, fallback = 'right') {
  return ['top', 'right', 'bottom', 'left'].includes(value) ? value : fallback;
}

function drawerStoredPosition(drawer) {
  const fallbackEdge = normalizedDrawerEdge(drawer.dataset.drawerEdge);
  const fallback = { edge: fallbackEdge, ratio: 0 };
  try {
    const saved = JSON.parse(window.localStorage.getItem(
      `${EDGE_DRAWER_STORAGE_PREFIX}${drawer.dataset.drawerId || 'tools'}`
    ));
    if (!saved) return fallback;
    const ratio = Number(saved.ratio);
    return {
      edge: normalizedDrawerEdge(saved.edge, fallbackEdge),
      ratio: Number.isFinite(ratio) ? Math.min(1, Math.max(0, ratio)) : 0
    };
  } catch (_error) {
    return fallback;
  }
}

function saveDrawerPosition(drawer, state) {
  try {
    window.localStorage.setItem(
      `${EDGE_DRAWER_STORAGE_PREFIX}${drawer.dataset.drawerId || 'tools'}`,
      JSON.stringify({ edge: state.edge, ratio: state.ratio })
    );
  } catch (_error) {
    // Keep the in-memory position when storage is unavailable.
  }
}

function updateEdgeDrawerLabels() {
  edgeDrawers.forEach((drawer) => {
    const handle = drawer.querySelector('.edge-drawer__handle');
    if (!handle) return;
    const isOpen = drawer.dataset.drawerState !== 'collapsed';
    handle.setAttribute('aria-expanded', String(isOpen));
    handle.setAttribute('aria-label', uiText(isOpen ? 'collapse_drawer' : 'expand_drawer'));
    handle.setAttribute('title', uiText('move_drawer'));
  });
}

function positionEdgeDrawer(drawer, edge, ratio) {
  const state = edgeDrawerState.get(drawer);
  const selectedEdge = isBackRestrictedDrawer(drawer)
    ? 'left'
    : normalizedDrawerEdge(edge, state?.edge || 'right');
  const selectedRatio = Math.min(1, Math.max(0, Number(ratio) || 0));
  drawer.dataset.drawerEdge = selectedEdge;
  drawer.style.right = 'auto';
  drawer.style.bottom = 'auto';
  drawer.style.left = '0px';
  drawer.style.top = '0px';

  const rect = drawer.getBoundingClientRect();
  const availableX = Math.max(0, window.innerWidth - rect.width - EDGE_DRAWER_MARGIN * 2);
  const availableY = isBackRestrictedDrawer(drawer)
    ? restrictedDrawerAvailableY(rect.height)
    : Math.max(0, window.innerHeight - rect.height - EDGE_DRAWER_MARGIN * 2);
  let left = EDGE_DRAWER_MARGIN;
  let top = EDGE_DRAWER_MARGIN;

  if (selectedEdge === 'right') {
    left = window.innerWidth - rect.width - EDGE_DRAWER_MARGIN;
    top += availableY * selectedRatio;
  } else if (selectedEdge === 'left') {
    top += availableY * selectedRatio;
  } else if (selectedEdge === 'bottom') {
    left += availableX * selectedRatio;
    top = window.innerHeight - rect.height - EDGE_DRAWER_MARGIN;
  } else {
    left += availableX * selectedRatio;
  }

  drawer.style.left = `${Math.round(Math.max(0, left))}px`;
  drawer.style.top = `${Math.round(Math.max(0, top))}px`;
  if (state) {
    state.edge = selectedEdge;
    state.ratio = selectedRatio;
  }
}

function setEdgeDrawerExpanded(drawer, expanded) {
  drawer.dataset.drawerState = expanded ? 'open' : 'collapsed';
  updateEdgeDrawerLabels();
  const state = edgeDrawerState.get(drawer);
  if (state) {
    window.requestAnimationFrame(() => positionEdgeDrawer(drawer, state.edge, state.ratio));
  }
  if (expanded) scheduleEdgeDrawerCollapse();
}

function applyButtonLayout(layout, persist = true) {
  const selected = layout === 'fixed' ? 'fixed' : 'drawers';
  app.dataset.buttonLayout = selected;
  buttonLayoutChoices.forEach((button) => {
    const checked = button.dataset.buttonLayoutChoice === selected;
    button.setAttribute('aria-checked', String(checked));
    button.classList.toggle('is-selected', checked);
  });

  if (selected === 'drawers') {
    edgeDrawers.forEach((drawer) => {
      setEdgeDrawerExpanded(drawer, true);
      const state = edgeDrawerState.get(drawer);
      if (state) {
        window.requestAnimationFrame(() => positionEdgeDrawer(drawer, state.edge, state.ratio));
      }
    });
    scheduleEdgeDrawerCollapse();
  } else {
    clearEdgeDrawerIdleTimer();
    edgeDrawers.forEach((drawer) => {
      drawer.dataset.drawerState = 'open';
    });
    updateEdgeDrawerLabels();
  }

  if (persist) {
    try {
      window.localStorage.setItem(BUTTON_LAYOUT_STORAGE_KEY, selected);
    } catch (_error) {
      // Use the in-memory layout when storage is unavailable.
    }
  }
  synchronizeModelViewerSurface('button-layout');
}

function setupEdgeDrawers() {
  // Keep ownership clear: inspection navigation/settings live on the left;
  // activities and learner/admin tools live on the right.
  const rightContent = appUtilityRail?.querySelector('.edge-drawer__content');
  const leftContent = viewerToolbar?.querySelector('.edge-drawer__content');
  const profileButton = document.getElementById('primary-profile-button');
  if (rightContent && gameButton) {
    rightContent.insertBefore(gameButton, profileButton || rightContent.firstChild);
  }
  if (leftContent && accessibilityButton) leftContent.appendChild(accessibilityButton);
  if (viewerToolbar && viewerToolbar.parentElement !== app) {
    app?.appendChild(viewerToolbar);
  }

  edgeDrawers.forEach((drawer) => {
    const handle = drawer.querySelector('.edge-drawer__handle');
    if (!handle) return;
    const saved = drawerStoredPosition(drawer);
    if (isBackRestrictedDrawer(drawer)) saved.edge = 'left';
    const state = {
      edge: saved.edge,
      ratio: saved.ratio,
      pointerId: null,
      startX: 0,
      startY: 0,
      offsetX: 0,
      offsetY: 0,
      moved: false,
      ignoreNextClick: false
    };
    edgeDrawerState.set(drawer, state);
    setEdgeDrawerExpanded(drawer, true);

    handle.addEventListener('pointerdown', (event) => {
      if (event.button !== undefined && event.button !== 0) return;
      const rect = drawer.getBoundingClientRect();
      state.pointerId = event.pointerId;
      state.startX = event.clientX;
      state.startY = event.clientY;
      state.offsetX = event.clientX - rect.left;
      state.offsetY = event.clientY - rect.top;
      state.moved = false;
      drawer.dataset.drawerDragging = 'true';
      try {
        handle.setPointerCapture(event.pointerId);
      } catch (_error) {
        // The drag still works when pointer capture is unavailable.
      }
      event.preventDefault();
    });

    handle.addEventListener('pointermove', (event) => {
      if (state.pointerId !== event.pointerId) return;
      if (Math.hypot(event.clientX - state.startX, event.clientY - state.startY) > 6) {
        state.moved = true;
      }
      if (!state.moved) return;
      const rect = drawer.getBoundingClientRect();
      const restrictedToLeft = isBackRestrictedDrawer(drawer);
      const left = restrictedToLeft
        ? EDGE_DRAWER_MARGIN
        : Math.min(
          Math.max(EDGE_DRAWER_MARGIN, event.clientX - state.offsetX),
          Math.max(EDGE_DRAWER_MARGIN, window.innerWidth - rect.width - EDGE_DRAWER_MARGIN)
        );
      const top = Math.min(
        Math.max(EDGE_DRAWER_MARGIN, event.clientY - state.offsetY),
        restrictedToLeft
          ? EDGE_DRAWER_MARGIN + restrictedDrawerAvailableY(rect.height)
          : Math.max(EDGE_DRAWER_MARGIN, window.innerHeight - rect.height - EDGE_DRAWER_MARGIN)
      );
      drawer.style.left = `${Math.round(left)}px`;
      drawer.style.top = `${Math.round(top)}px`;
      event.preventDefault();
    });

    const finishDrag = (event) => {
      if (state.pointerId !== event.pointerId) return;
      state.pointerId = null;
      drawer.dataset.drawerDragging = 'false';
      if (!state.moved) return;
      state.ignoreNextClick = true;
      const rect = drawer.getBoundingClientRect();
      if (isBackRestrictedDrawer(drawer)) {
        const verticalSpace = Math.max(1, restrictedDrawerAvailableY(rect.height));
        const ratio = (rect.top - EDGE_DRAWER_MARGIN) / verticalSpace;
        positionEdgeDrawer(drawer, 'left', ratio);
        saveDrawerPosition(drawer, state);
        return;
      }
      const distances = {
        left: rect.left,
        right: window.innerWidth - rect.right,
        top: rect.top,
        bottom: window.innerHeight - rect.bottom
      };
      const edge = Object.keys(distances).reduce((closest, candidate) => (
        distances[candidate] < distances[closest] ? candidate : closest
      ), 'left');
      const horizontalSpace = Math.max(1, window.innerWidth - rect.width - EDGE_DRAWER_MARGIN * 2);
      const verticalSpace = Math.max(1, window.innerHeight - rect.height - EDGE_DRAWER_MARGIN * 2);
      const ratio = edge === 'left' || edge === 'right'
        ? (rect.top - EDGE_DRAWER_MARGIN) / verticalSpace
        : (rect.left - EDGE_DRAWER_MARGIN) / horizontalSpace;
      positionEdgeDrawer(drawer, edge, ratio);
      saveDrawerPosition(drawer, state);
    };
    handle.addEventListener('pointerup', finishDrag);
    handle.addEventListener('pointercancel', finishDrag);

    handle.addEventListener('click', () => {
      if (state.ignoreNextClick) {
        state.ignoreNextClick = false;
        return;
      }
      setEdgeDrawerExpanded(drawer, drawer.dataset.drawerState === 'collapsed');
    });
  });

  ['pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((eventName) => {
    document.addEventListener(eventName, registerEdgeDrawerActivity, {
      capture: true,
      passive: true
    });
  });

  window.addEventListener('resize', () => {
    edgeDrawers.forEach((drawer) => {
      const state = edgeDrawerState.get(drawer);
      if (state) positionEdgeDrawer(drawer, state.edge, state.ratio);
    });
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    edgeDrawers.forEach((drawer) => setEdgeDrawerExpanded(drawer, false));
  });
}

function setupAccessibility() {
  let storedMotion = null;
  let storedTextSize = 'normal';
  let storedContrast = false;
  let storedButtonLayout = 'drawers';
  try {
    storedMotion = window.localStorage.getItem('aero-reduce-motion');
    storedTextSize = window.localStorage.getItem('aero-text-size') || 'normal';
    storedContrast = window.localStorage.getItem('aero-high-contrast') === 'true';
    storedButtonLayout = window.localStorage.getItem(BUTTON_LAYOUT_STORAGE_KEY) || 'drawers';
  } catch (_error) {
    // Use platform and document defaults when storage is unavailable.
  }

  const prefersReduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  applyMotionPreference(storedMotion === null ? Boolean(prefersReduced) : storedMotion === 'true', false);
  applyTextSize(storedTextSize, false);
  applyContrastPreference(storedContrast, false);
  applyButtonLayout(storedButtonLayout, false);
  updateReadAloudControl();
  setAccessibilityPanelOpen(false);

  accessibilityButton?.addEventListener('click', () => {
    setAccessibilityPanelOpen(accessibilityPanel?.hidden !== false);
  });
  accessibilityCloseButton?.addEventListener('click', () => {
    setAccessibilityPanelOpen(false);
    accessibilityButton?.focus();
  });
  reduceMotionButton?.addEventListener('click', () => {
    applyMotionPreference(app.dataset.motion !== 'reduced');
  });
  textSizeButton?.addEventListener('click', () => {
    const sizes = ['normal', 'large', 'larger'];
    const currentIndex = sizes.indexOf(app.dataset.textScale || 'normal');
    applyTextSize(sizes[(currentIndex + 1) % sizes.length]);
  });
  contrastButton?.addEventListener('click', () => {
    applyContrastPreference(app.dataset.contrast !== 'high');
  });
  buttonLayoutChoices.forEach((button) => {
    button.addEventListener('click', () => {
      applyButtonLayout(button.dataset.buttonLayoutChoice);
    });
  });
  readAloudButton?.addEventListener('click', toggleReadAloud);
  scenarioAudioButton?.addEventListener('click', toggleReadAloud);
  window.addEventListener('aero-locale-change', stopReadAloud);
  window.addEventListener('aero-narration-request', (event) => {
    const clipId = event.detail?.clipId;
    if (clipId) playNarrationOnce(clipId);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && accessibilityPanel?.hidden === false) {
      setAccessibilityPanelOpen(false);
      accessibilityButton?.focus();
    }
  });
}

function getDistanceLimit(cameraOrbitValue, fallback) {
  const distanceTokens = cameraOrbitValue?.trim().split(/\s+/) || [];
  const distanceToken = distanceTokens[distanceTokens.length - 1];
  const parsed = Number.parseFloat(distanceToken);
  return Number.isFinite(parsed) ? parsed : fallback;
}

// v0.56: Wide ISS truss views use a part-specific zoom floor when the side
// panel reduces the available model viewport.
function getZoomRadiusBounds() {
  const wheelZoom = cameraConfig?.wheel_zoom || {};
  const partCamera = activeCameraPartId
    ? cameraConfig?.parts?.[activeCameraPartId]
    : null;
  const partMinimum = Number(partCamera?.min_radius);
  const partMaximum = Number(partCamera?.max_radius);
  const minimum = Number.isFinite(partMinimum) && partMinimum > 0
    ? partMinimum
    : getDistanceLimit(
      cameraConfig?.limits?.min_camera_orbit,
      wheelZoom.min_radius || 0.5
    );
  const maximum = Number.isFinite(partMaximum) && partMaximum > 0
    ? partMaximum
    : getDistanceLimit(
      cameraConfig?.limits?.max_camera_orbit,
      wheelZoom.max_radius || 10
    );
  const minRadius = Math.max(0.001, minimum);
  const maxRadius = Math.max(minRadius + 0.001, maximum);
  return { minRadius, maxRadius };
}

function setCameraRadius(nextRadius) {
  const orbit = viewer.getCameraOrbit?.();
  if (!orbit || !Number.isFinite(orbit.radius) || !Number.isFinite(nextRadius)) {
    return false;
  }

  const { minRadius, maxRadius } = getZoomRadiusBounds();
  const radius = Math.max(minRadius, Math.min(maxRadius, nextRadius));

  clearRotateResumeTimer();
  pauseAutoRotate();
  viewer.setAttribute(
    'camera-orbit',
    `${orbit.theta}rad ${orbit.phi}rad ${radius}m`
  );
  updateModelZoomBar(radius);
  return true;
}

function updateModelZoomBar(radiusOverride) {
  if (!modelZoomBar || !cameraConfig) return;

  const orbit = viewer.getCameraOrbit?.();
  const cameraRadius = Number.isFinite(radiusOverride) ? radiusOverride : orbit?.radius;
  if (!Number.isFinite(cameraRadius)) return;

  const { minRadius, maxRadius } = getZoomRadiusBounds();
  const radius = Math.max(minRadius, Math.min(maxRadius, cameraRadius));
  const logarithmicSpan = Math.log(maxRadius / minRadius);
  const zoom = logarithmicSpan > 0
    ? (Math.log(maxRadius / radius) / logarithmicSpan) * 100
    : 0;
  const roundedZoom = Math.max(0, Math.min(100, Math.round(zoom)));

  modelZoomBar.value = String(roundedZoom);
  modelZoomBar.setAttribute(
    'aria-valuetext',
    uiText('model_zoom_value', { value: roundedZoom })
  );
}

// A part preset uses a temporary zoom floor so its focused framing is not
// clipped by the open information panel. As soon as the visitor operates the
// zoom bar, switch back to the spacecraft-wide range and rebase the thumb to
// the current camera radius. Reset View used to be the only path that cleared
// this part-focus constraint.
function beginManualZoom() {
  if (!activeCameraPartId) return;

  activeCameraPartId = null;
  updateModelZoomBar();
}

function setupModelZoomBar() {
  if (!modelZoomBar) return;

  modelZoomBar.addEventListener('pointerdown', beginManualZoom);
  modelZoomBar.addEventListener('focus', beginManualZoom);
  modelZoomBar.addEventListener('keydown', (event) => {
    const zoomKeys = [
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'End',
      'Home',
      'PageDown',
      'PageUp'
    ];
    if (zoomKeys.includes(event.key)) beginManualZoom();
  });

  modelZoomBar.addEventListener('input', () => {
    if (app.dataset.screen !== 'detail' || app.dataset.model !== 'loaded') return;

    // Fallback for older WebViews that can emit range input without first
    // delivering pointer or focus events.
    beginManualZoom();
    const { minRadius, maxRadius } = getZoomRadiusBounds();
    const zoom = Math.max(0, Math.min(100, Number(modelZoomBar.value))) / 100;
    const nextRadius = Math.exp(
      Math.log(maxRadius) + (Math.log(minRadius) - Math.log(maxRadius)) * zoom
    );

    setCameraRadius(nextRadius);
  });

  viewer.addEventListener('camera-change', (event) => {
    if (event.detail?.source === 'user-interaction') updateModelZoomBar();
  });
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
  const { minRadius, maxRadius } = getZoomRadiusBounds();
  const sensitivity = wheelZoom.sensitivity || 0.0018;
  const maxDelta = wheelZoom.max_delta || 120;
  const normalizedDelta = Math.max(-maxDelta, Math.min(maxDelta, deltaY));
  const orbit = viewer.getCameraOrbit?.();

  if (!orbit || !Number.isFinite(orbit.radius)) return false;

  const nextRadius = Math.max(
    minRadius,
    Math.min(maxRadius, orbit.radius * Math.exp(normalizedDelta * sensitivity))
  );

  return setCameraRadius(nextRadius);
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

let viewerSurfaceSyncFrame = null;

function synchronizeModelViewerSurface(reason = 'layout') {
  if (!viewer || !viewerSection) return;
  if (viewerSurfaceSyncFrame !== null) {
    window.cancelAnimationFrame(viewerSurfaceSyncFrame);
  }

  viewerSurfaceSyncFrame = window.requestAnimationFrame(() => {
    viewerSurfaceSyncFrame = null;
    const width = Math.max(1, Math.round(viewerSection.clientWidth));
    const height = Math.max(1, Math.round(viewerSection.clientHeight));
    if (width <= 1 || height <= 1) return;

    // Chrome 83-era WebView can keep model-viewer's WebGL drawing surface at
    // its pre-Compose measurement while the light-DOM hotspots use the final
    // viewport. A one-pixel layout pulse makes its ResizeObserver update the
    // renderer and camera aspect ratio without touching model coordinates.
    viewer.style.width = `${Math.max(1, width - 1)}px`;
    viewer.style.height = `${height}px`;
    void viewer.offsetWidth;

    window.requestAnimationFrame(() => {
      viewer.style.width = `${width}px`;
      viewer.style.height = `${height}px`;
      viewer.requestUpdate?.();

      const canvas = viewer.shadowRoot?.querySelector('canvas');
      console.log('MODEL_VIEWER_SURFACE_SYNC', reason, {
        viewport: `${width}x${height}`,
        canvas: canvas ? `${canvas.width}x${canvas.height}` : 'unavailable',
        pixelRatio: window.devicePixelRatio || 1
      });
    });
  });
}

function setupNativeViewportSynchronization() {
  const synchronizeLayout = () => {
    updateEarthOrbitScale();
    synchronizeModelViewerSurface('web-resize');
  };

  window.addEventListener('resize', synchronizeLayout, { passive: true });
  window.addEventListener('orientationchange', synchronizeLayout, { passive: true });
  window.aeroHandleNativeViewportResize = (physicalWidth, physicalHeight, density) => {
    console.log('NATIVE_VIEWPORT_RESIZE', physicalWidth, physicalHeight, density);
    synchronizeLayout();
    window.setTimeout(() => synchronizeModelViewerSurface('native-size'), 120);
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

    const label = activeLocale === 'zh-Hant'
      ? localizedPartValue(partId, part, 'hotspot_label')
        || localizedPartValue(partId, part, 'title')
        || partId
      : config.label || part.title || partId;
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

function renderMedia(partId, part) {
  const media = part.media || {};
  const images = media.images || [];
  const videos = media.videos || [];
  const narration = media.narration || [];

  const imageHtml = images.map((image, index) => {
    const fitClass = image.fit === 'contain' ? 'contain' : '';
    const title = localizedMediaTitle(partId, 'images', index, image.title);
    const caption = image.caption || image.credit || '';
    return `
      <div class="panel-media">
        ${title ? `<div class="panel-media-title">${title}</div>` : ''}
        <img class="panel-image ${fitClass}" src="${image.src}"
             alt="${image.alt || title || localizedPartValue(partId, part, 'title')}"
             loading="lazy" decoding="async" />
        ${caption ? `<p class="panel-media-caption">${caption}</p>` : ''}
      </div>
    `;
  }).join('');

  const videoHtml = videos.map((video, index) => {
    const fitClass = video.fit === 'contain' ? 'contain' : '';
    const title = localizedMediaTitle(partId, 'videos', index, video.title);
    const sources = Array.isArray(video.sources) && video.sources.length
      ? video.sources
      : [{ src: video.src, type: video.type || 'video/mp4' }];
    const sourceHtml = sources
      .filter((source) => source?.src)
      .map((source) => `<source src="${source.src}" type="${source.type || 'video/mp4'}" />`)
      .join('');
    const trackHtml = video.captions?.src
      ? `<track kind="captions" src="${video.captions.src}"
               srclang="${video.captions.language || 'en'}"
               label="${video.captions.label || 'Captions'}" default />`
      : '';
    return `
      <div class="panel-media">
        ${title ? `<div class="panel-media-title">${title}</div>` : ''}
        <video class="panel-video ${fitClass}" controls playsinline preload="metadata"
               ${video.poster ? `poster="${video.poster}"` : ''}>
          ${sourceHtml}
          ${trackHtml}
        </video>
        ${video.credit ? `<p class="panel-media-caption">${video.credit}</p>` : ''}
        ${video.transcript ? `<details class="panel-media-transcript">
          <summary>${uiText('transcript')}</summary>
          <p>${video.transcript}</p>
        </details>` : ''}
      </div>
    `;
  }).join('');

  const narrationHtml = narration.map((audio, index) => {
    const title = localizedMediaTitle(partId, 'narration', index, audio.title);
    return `
      <div class="panel-media panel-narration">
        ${title ? `<div class="panel-media-title">${title}</div>` : ''}
        <audio class="panel-audio" controls preload="none" src="${audio.src}"></audio>
        ${audio.transcript ? `<details class="panel-media-transcript">
          <summary>${uiText('transcript')}</summary>
          <p>${audio.transcript}</p>
        </details>` : ''}
      </div>
    `;
  }).join('');

  return imageHtml + videoHtml + narrationHtml;
}

function focusCameraOnPart(partId) {
  const camera = cameraConfig?.parts?.[partId];
  if (!camera) {
    console.warn(`No camera preset found for ${partId}`);
    return;
  }

  clearRotateResumeTimer();
  pauseAutoRotate();
  activeCameraPartId = partId;
  setCamera(camera);
  updateModelZoomBar(getDistanceLimit(camera.camera_orbit));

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
    open ? uiText('collapse_panel') : uiText('expand_panel')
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
  activePanelView = null;
}

function renderPartInfoPanel(partId) {
  const part = spacecraft?.parts?.[partId];

  if (!part) {
    showPanel(`<h2>${uiText('unknown_part')}</h2><p>${uiText('no_description')}</p>`);
    return;
  }

  activePanelView = { type: 'part', partId };
  const title = localizedPartValue(partId, part, 'title');
  const translatedTitle = activeLocale === 'zh-Hant'
    ? ''
    : localizedPartValue(partId, part, 'secondary_title') || part.title_cn || '';

  showPanel(`
    <article class="panel-content">
      <header class="panel-header">
        <p class="panel-kicker">${uiText('spacecraft_part')}</p>
        <h2>${title}</h2>
        ${translatedTitle ? `<p class="panel-cn">${translatedTitle}</p>` : ''}
      </header>
      <section class="panel-section">
        <h3>${uiText('function')}</h3>
        <p>${localizedPartValue(partId, part, 'short')}</p>
        <p>${localizedPartValue(partId, part, 'description')}</p>
      </section>
      <section class="panel-section">
        <h3>${uiText('history')}</h3>
        <p>${localizedPartValue(partId, part, 'history')}</p>
      </section>
      ${renderMedia(partId, part)}
    </article>
  `);
}

function showPartInfo(partId) {
  const part = spacecraft?.parts?.[partId];
  if (!part) {
    renderPartInfoPanel(partId);
    return;
  }

  currentQuestion = null;
  quizSession = null;
  quizAnswerState = null;
  lastSelectedPartId = partId;
  setActiveHotspot(partId);
  focusCameraOnPart(partId);
  renderPartInfoPanel(partId);
  playNarrationOnce(spacecraftNarrationClipId(partId));
}

function renderSpacecraftOverview() {
  activePanelView = { type: 'overview' };
  showPanel(`
    <article class="panel-content">
      <header class="panel-header">
        <p class="panel-kicker">${uiText('spacecraft')}</p>
        <h2>${localizedSpacecraftTitle()}</h2>
      </header>
      <section class="panel-section">
        <p>${uiText('inspect_prompt')}</p>
      </section>
    </article>
  `);
}

// v0.9: Q&A can return to the last real part panel. If Q&A was opened before
// a part was selected, provide a small spacecraft overview instead of a blank panel.
function returnFromQuizToSpacecraftDetails() {
  currentQuestion = null;
  quizSession = null;
  quizAnswerState = null;

  if (lastSelectedPartId && spacecraft?.parts?.[lastSelectedPartId]) {
    showPartInfo(lastSelectedPartId);
    return;
  }

  clearActiveHotspots();
  activeCameraPartId = null;
  setCamera(cameraConfig?.default_camera);
  renderSpacecraftOverview();
}

// v0.42: The controller opens a shared entrance before either learning activity.
function openActivityEntrance() {
  currentQuestion = null;
  quizSession = null;
  quizAnswerState = null;
  clearActiveHotspots();
  renderActivityEntrance();
  playNarrationOnce(narrationContext('home', 'missionScientist'));
}

function renderActivityEntrance() {
  const assemblyAvailable = Boolean(ASSEMBLY_URLS[activeSpacecraftId]);
  const quizAvailable = Boolean(questionBank);
  const title = localizedSpacecraftTitle();
  const activitySummary = quizAvailable
    ? uiText('activity_summary_quiz', { name: title })
    : uiText('activity_summary_assembly', { name: title });

  activePanelView = { type: 'activities' };
  showPanel(`
    <section class="activity-screen">
      <button class="qa-back-button" type="button" data-qa-back="details">
        <span aria-hidden="true">←</span> ${uiText('spacecraft_details')}
      </button>
      <p class="panel-kicker">${uiText('spacecraft_activities')}</p>
      <h2>${uiText('all_missions')}</h2>
      <p>${activitySummary}</p>
      <div class="activity-choice-grid">
        <button class="activity-choice-button" type="button" data-activity="science">
          <strong>${uiText('science_missions')}</strong><span>${uiText('science_missions_description')}</span>
        </button>
        ${assemblyAvailable ? `<button class="activity-choice-button" type="button" data-activity="assemble">
          <strong>${uiText('assemble')}</strong><span>${uiText('assemble_description')}</span>
        </button>` : ''}
        <button class="activity-choice-button" type="button" data-activity="planting">
          <strong>${uiText('planting')}</strong><span>${uiText('planting_description')}</span>
        </button>
        ${quizAvailable ? `<button class="activity-choice-button" type="button" data-activity="qa">
          <strong>${uiText('qa')}</strong><span>${uiText('qa_description')}</span>
        </button>` : ''}
      </div>
    </section>
  `);
}

function openEmbeddedActivity(url, title, label, activityId, narrationId = '') {
  if (!assemblyOverlay || !assemblyFrame || !url) return;

  activeEmbeddedActivity = activityId;
  activeEmbeddedNarrationId = narrationId;
  if (assemblyFrame.getAttribute('src') !== url) {
    assemblyFrame.setAttribute('src', url);
  }
  assemblyFrame.title = title;
  assemblyOverlay.setAttribute('aria-label', label);

  setPanelOpen(false);
  setCreditPanelOpen(false);
  clearRotateResumeTimer();
  pauseAutoRotate();
  app.dataset.assembly = 'open';
  assemblyOverlay.setAttribute('aria-hidden', 'false');
  playNarrationOnce(narrationId);
  assemblyFrame.addEventListener('load', () => {
    assemblyFrame.contentWindow?.postMessage({
      type: 'aero-set-locale',
      locale: activeLocale
    }, '*');
  }, { once: true });

  window.setTimeout(() => {
    assemblyBackButton?.focus();
  }, 520);
}

function openAssemblyGame() {
  const title = localizedSpacecraftTitle();
  openEmbeddedActivity(
    ASSEMBLY_URLS[activeSpacecraftId],
    uiText('assembly_lab', { name: title }),
    uiText('assembly_game', { name: title }),
    'assembly',
    narrationContext('assembly', 'launch')
  );
}

function openPlantingGame() {
  openEmbeddedActivity(
    PLANTING_URL,
    uiText('planting_lab'),
    uiText('planting_game'),
    'planting',
    narrationContext('planting', 'launch')
  );
}

function openScienceMissions(missionId = '') {
  const url = new URL(SCIENCE_MISSIONS_URL, window.location.href);
  if (missionId) url.searchParams.set('mission', missionId);
  openEmbeddedActivity(
    url.href,
    uiText('science_mission_lab'),
    uiText('science_mission_game'),
    'science',
    narrationContext('science', missionId || 'launch')
  );
}

function closeAssemblyGame(restoreFocus = true) {
  if (!assemblyOverlay) return;

  app.dataset.assembly = 'closed';
  assemblyOverlay.setAttribute('aria-hidden', 'true');
  activeEmbeddedActivity = null;
  activeEmbeddedNarrationId = '';
  stopReadAloud();
  if (app.dataset.screen === 'detail') resumeAutoRotate();
  if (restoreFocus && !gameButton?.hidden) gameButton.focus();
}

// v0.55: Q&A runs as a five-question scored round for every spacecraft bank.
function openQuizDifficulty() {
  currentQuestion = null;
  quizSession = null;
  quizAnswerState = null;
  clearActiveHotspots();
  renderQuizDifficulty();
  requestLearningSummary();
  playNarrationOnce(narrationContext('quiz', 'launch'));
}

function renderQuizDifficulty() {
  const title = localizedSpacecraftTitle();
  const revisionCount = revisionQuestionsForActiveSpacecraft().length;
  activePanelView = { type: 'difficulty' };
  showPanel(`
    <section class="qa-screen">
      <button class="qa-back-button" type="button" data-qa-back="activities">
        <span aria-hidden="true">←</span> ${uiText('activities')}
      </button>
      <p class="panel-kicker">${title} ${uiText('qa')}</p>
      <h2>${uiText('choose_difficulty')}</h2>
      <p>${uiText('difficulty_intro')}</p>
      <div class="qa-difficulty-grid">
        <button class="qa-difficulty-button qa-difficulty-button--adaptive" type="button" data-adaptive-quiz>
          <strong>${uiText('points_each', { difficulty: uiText('adaptive'), points: 150 })}</strong>
          <span>${uiText('adaptive_description')}</span>
          <small>${uiText('age_band_current', {
    value: window.AeroPrimary?.getAgeBand?.() === 'senior'
      ? uiText('learning_band_senior')
      : uiText('learning_band_junior')
  })}</small>
        </button>
        <button class="qa-difficulty-button" type="button" data-difficulty="easy">
          <strong>${uiText('points_each', { difficulty: localizedDifficulty('easy'), points: 100 })}</strong><span>${uiText('easy_description')}</span>
        </button>
        <button class="qa-difficulty-button" type="button" data-difficulty="medium">
          <strong>${uiText('points_each', { difficulty: localizedDifficulty('medium'), points: 200 })}</strong><span>${uiText('medium_description')}</span>
        </button>
        <button class="qa-difficulty-button" type="button" data-difficulty="hard">
          <strong>${uiText('points_each', { difficulty: localizedDifficulty('hard'), points: 300 })}</strong><span>${uiText('hard_description')}</span>
        </button>
        <button class="qa-difficulty-button qa-difficulty-button--revision" type="button"
                data-revision-quiz ${revisionCount === 0 ? 'disabled' : ''}>
          <strong>${uiText('revision_title')} · ${uiText('revision_count', { value: revisionCount })}</strong>
          <span>${revisionCount === 0
    ? uiText('revision_empty')
    : uiText('revision_description')}</span>
        </button>
      </div>
    </section>
  `);
}

function renderQuizScoreboard() {
  if (!quizSession) return '';

  return `
    <div class="qa-scoreboard" aria-label="${uiText('quiz_progress')}">
      <div><span>${uiText('question')}</span><strong>${quizSession.index + 1} / ${quizSession.questions.length}</strong></div>
      <div><span>${uiText('score')}</span><strong>${quizSession.score}</strong></div>
      <div><span>${uiText('value')}</span><strong>${uiText('points_short', { value: quizSession.pointsPerQuestion })}</strong></div>
    </div>
  `;
}

function focusQuestionPart(question) {
  const partId = question?.part_id;
  const part = spacecraft?.parts?.[partId];
  const cameraPreset = cameraConfig?.parts?.[partId];

  if (part && cameraPreset) {
    setActiveHotspot(partId);
    focusCameraOnPart(partId);
  } else {
    clearActiveHotspots();
    activeCameraPartId = null;
    setCamera(cameraConfig?.default_camera);
  }

  return localizedQuestionValue(question, 'focus_label')
    || localizedPartValue(partId, part, 'title')
    || localizedSpacecraftTitle()
    || uiText('spacecraft_overview');
}

function renderQuizQuestion(refocus = true) {
  if (!quizSession) return;

  currentQuestion = quizSession.questions[quizSession.index];
  if (refocus) {
    quizSession.answered = false;
    quizAnswerState = null;
  }
  const partId = currentQuestion?.part_id;
  const part = spacecraft?.parts?.[partId];
  const focusLabel = refocus
    ? focusQuestionPart(currentQuestion)
    : localizedQuestionValue(currentQuestion, 'focus_label')
      || localizedPartValue(partId, part, 'title')
      || localizedSpacecraftTitle();
  const localizedOptions = localizedQuestionValue(currentQuestion, 'options');
  if (refocus || !Array.isArray(quizSession.optionOrder)) {
    quizSession.optionOrder = shuffle(
      Array.from({ length: localizedOptions.length }, (_, index) => index)
    );
  }
  const options = quizSession.optionOrder.map((originalIndex) => `
    <button class="qa-option-button" type="button" data-answer-index="${originalIndex}">
      ${localizedOptions[originalIndex]}
    </button>
  `).join('');

  activePanelView = { type: 'question' };
  showPanel(`
    <section class="qa-screen">
      <button class="qa-back-button" type="button" data-qa-back="difficulty">
        <span aria-hidden="true">←</span> ${uiText('end_round')}
      </button>
      <p class="panel-kicker">${uiText('challenge', { difficulty: localizedDifficulty(quizSession.difficulty) })}</p>
      ${renderQuizScoreboard()}
      ${quizSession.difficulty === 'adaptive' ? `<div class="qa-adaptive-callout">${uiText('adaptive_description')}</div>` : ''}
      <p class="qa-part-label">${uiText('focus', { name: focusLabel })}</p>
      <h2>${localizedQuestionValue(currentQuestion, 'question')}</h2>
      ${quizSession.difficulty === 'adaptive' ? `<p class="qa-evidence-prompt">${uiText('evidence_prompt')}</p>` : ''}
      <div class="qa-option-list">${options}</div>
    </section>
  `);
}

function startQuiz(difficulty) {
  if (difficulty === 'adaptive') {
    startAdaptiveQuiz();
    return;
  }
  const availableQuestions = questionBank?.difficulties?.[difficulty] || [];
  if (availableQuestions.length === 0) {
    showPanel(`<h2>${uiText('no_questions')}</h2><p>${uiText('no_questions_description')}</p>`);
    return;
  }

  const roundSize = Math.min(QUIZ_ROUND_SIZE, availableQuestions.length);
  const roundQuestions = shuffle(availableQuestions).slice(0, roundSize);
  quizSession = {
    difficulty,
    questions: roundQuestions,
    index: 0,
    score: 0,
    correctCount: 0,
    pointsPerQuestion: QUIZ_POINTS[difficulty] || 100,
    answered: false,
    isRevision: false,
    startedAt: Date.now(),
    saved: false
  };
  renderQuizQuestion();
}

function startAdaptiveQuiz() {
  const adaptive = window.AeroPrimary?.getAdaptiveProfile?.(activeSpacecraftId) || {
    ageBand: 'junior',
    revisionIds: [],
    focusTopics: []
  };
  const revisionIds = new Set(adaptive.revisionIds || []);
  const focusTopics = new Set(adaptive.focusTopics || []);
  const preferred = adaptive.ageBand === 'senior'
    ? new Set(['medium', 'hard'])
    : new Set(['easy', 'medium']);
  const difficultyWeight = adaptive.ageBand === 'senior'
    ? { hard: 22, medium: 18, easy: 4 }
    : { easy: 22, medium: 14, hard: 2 };
  const questions = shuffle(Object.entries(questionBank?.difficulties || {}).flatMap(
    ([difficulty, values]) => values.map((question) => ({ ...question, difficulty }))
  )).sort((left, right) => {
    const score = (question) => (
      (revisionIds.has(question.id) ? 100 : 0)
      + (focusTopics.has(question.part_id) ? 40 : 0)
      + (preferred.has(question.difficulty) ? difficultyWeight[question.difficulty] || 0 : 0)
    );
    return score(right) - score(left);
  }).slice(0, QUIZ_ROUND_SIZE);

  if (questions.length === 0) {
    showPanel(`<h2>${uiText('no_questions')}</h2><p>${uiText('no_questions_description')}</p>`);
    return;
  }
  quizSession = {
    difficulty: 'adaptive',
    questions,
    index: 0,
    score: 0,
    correctCount: 0,
    pointsPerQuestion: 150,
    answered: false,
    isRevision: false,
    startedAt: Date.now(),
    saved: false
  };
  renderQuizQuestion();
}

function startRevisionQuiz() {
  const revisionQuestions = revisionQuestionsForActiveSpacecraft();
  if (revisionQuestions.length === 0) {
    showPanel(`<h2>${uiText('revision_title')}</h2><p>${uiText('revision_empty')}</p>`);
    return;
  }

  const questions = shuffle(revisionQuestions).slice(0, QUIZ_ROUND_SIZE);
  quizSession = {
    difficulty: 'revision',
    questions,
    index: 0,
    score: 0,
    correctCount: 0,
    pointsPerQuestion: 100,
    answered: false,
    isRevision: true,
    startedAt: Date.now(),
    saved: false
  };
  renderQuizQuestion();
  playNarrationOnce(narrationContext('quiz', 'revision'));
}

function answerQuizQuestion(answerIndex) {
  if (!currentQuestion || !quizSession || quizSession.answered) return;

  const correct = answerIndex === currentQuestion.correct_option;
  quizSession.answered = true;
  if (correct) {
    quizSession.correctCount += 1;
    quizSession.score += quizSession.pointsPerQuestion;
  }
  if (!correct || quizSession.isRevision) {
    sendLearningEvent('recordRevision', {
      spacecraftId: activeSpacecraftId,
      questionId: currentQuestion.id,
      difficulty: currentQuestion.difficulty || quizSession.difficulty,
      correct,
      selectedAnswer: currentQuestion.options?.[answerIndex] || null,
      correctAnswer: currentQuestion.options?.[currentQuestion.correct_option] || null,
      question: currentQuestion.question,
      topicKey: currentQuestion.part_id || null
    });
  }
  window.AeroPrimary?.recordQuizAnswer?.({
    spacecraftId: activeSpacecraftId,
    questionId: currentQuestion.id,
    difficulty: currentQuestion.difficulty || quizSession.difficulty,
    correct,
    selectedAnswer: currentQuestion.options?.[answerIndex] || '',
    correctAnswer: currentQuestion.options?.[currentQuestion.correct_option] || '',
    question: currentQuestion.question,
    topicKey: currentQuestion.part_id || ''
  });
  const finalQuestion = quizSession.index === quizSession.questions.length - 1;
  quizAnswerState = { correct, finalQuestion };
  renderQuizAnswerResult();
}

function renderQuizAnswerResult() {
  if (!currentQuestion || !quizSession || !quizAnswerState) return;

  const { correct, finalQuestion } = quizAnswerState;
  const message = correct
    ? localizedQuestionValue(currentQuestion, 'correct_message')
    : localizedQuestionValue(currentQuestion, 'incorrect_message');
  activePanelView = { type: 'answer' };
  showPanel(`
    <section class="qa-screen qa-result-screen">
      <button class="qa-back-button" type="button" data-qa-back="difficulty">
        <span aria-hidden="true">←</span> ${uiText('end_round')}
      </button>
      <p class="panel-kicker">${correct
    ? uiText('correct_points', { value: quizSession.pointsPerQuestion })
    : uiText('answer_checked')}</p>
      ${renderQuizScoreboard()}
      <div class="qa-result-message ${correct ? 'is-correct' : 'is-incorrect'}" role="status">${message}</div>
      <div class="qa-explanation-box">
        <label for="quiz-explanation"><strong>${uiText('explain_thinking')}</strong><span>${uiText('evidence_prompt')}</span></label>
        <textarea id="quiz-explanation" data-quiz-explanation rows="3" maxlength="500" placeholder="${uiText('explanation_placeholder')}"></textarea>
        <div class="qa-explanation-actions">
          <button type="button" data-voice-response>${uiText('voice_response')}</button>
          <span class="qa-voice-status" data-voice-status aria-live="polite"></span>
        </div>
      </div>
      <button class="qa-next-button" type="button" data-quiz-next>
        ${finalQuestion ? uiText('view_results') : uiText('next_question')}
      </button>
    </section>
  `);
  playNarrationOnce(narrationContext('quiz', correct ? 'explain' : 'review'));
}

function renderQuizSummary() {
  if (!quizSession) return;

  currentQuestion = null;
  clearActiveHotspots();
  const maximumScore = quizSession.questions.length * quizSession.pointsPerQuestion;
  const percentage = Math.round((quizSession.correctCount / quizSession.questions.length) * 100);
  if (!quizSession.saved) {
    quizSession.saved = true;
    sendLearningEvent('recordActivity', {
      activityKey: `quiz:${activeSpacecraftId}:${quizSession.difficulty}`,
      activityType: 'quiz',
      completed: true,
      score: quizSession.score,
      possibleScore: maximumScore,
      durationMs: Math.max(0, Date.now() - quizSession.startedAt),
      metadata: {
        spacecraftId: activeSpacecraftId,
        difficulty: quizSession.difficulty,
        correctCount: quizSession.correctCount,
        questionCount: quizSession.questions.length,
        revision: quizSession.isRevision
      }
    });
    window.AeroPrimary?.recordQuizSummary?.({
      spacecraftId: activeSpacecraftId,
      difficulty: quizSession.difficulty,
      score: quizSession.score,
      possibleScore: maximumScore,
      correct: quizSession.correctCount,
      total: quizSession.questions.length
    });
    requestLearningSummary();
  }

  activePanelView = { type: 'summary' };
  showPanel(`
    <section class="qa-screen qa-summary-screen">
      <button class="qa-back-button" type="button" data-qa-back="difficulty">
        <span aria-hidden="true">←</span> ${uiText('difficulty_selection')}
      </button>
      <p class="panel-kicker">${quizSession.isRevision
    ? uiText('revision_challenge')
    : uiText('challenge_complete', { difficulty: localizedDifficulty(quizSession.difficulty) })}</p>
      <h2>${uiText('round_complete')}</h2>
      <div class="qa-summary-score">
        <strong>${quizSession.score}</strong>
        <span>${uiText('of_points', { value: maximumScore })}</span>
      </div>
      <p class="qa-summary-detail">${uiText('correct_summary', {
    correct: quizSession.correctCount,
    total: quizSession.questions.length,
    percentage
  })}</p>
      <button class="qa-next-button" type="button" ${quizSession.isRevision
    ? 'data-revision-quiz'
    : `data-quiz-restart="${quizSession.difficulty}"`}>
        ${uiText('try_again')}
      </button>
    </section>
  `);
  playNarrationOnce(narrationContext('reward', 'evidence'));
}

function advanceQuiz() {
  if (!quizSession?.answered) return;

  const explanation = infoPanel.querySelector('[data-quiz-explanation]')?.value || '';
  window.AeroPrimary?.attachQuizExplanation?.(currentQuestion?.id, explanation);

  if (quizSession.index < quizSession.questions.length - 1) {
    quizSession.index += 1;
    renderQuizQuestion();
  } else {
    renderQuizSummary();
  }
}

function startVoiceResponse(button) {
  const status = infoPanel.querySelector('[data-voice-status]');
  const textarea = infoPanel.querySelector('[data-quiz-explanation]');
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition || !textarea) {
    if (status) status.textContent = uiText('voice_unavailable');
    return;
  }
  const recognition = new SpeechRecognition();
  recognition.lang = activeLocale === 'zh-Hant' ? 'zh-HK' : 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  button.disabled = true;
  if (status) status.textContent = uiText('voice_listening');
  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || '';
    textarea.value = [textarea.value.trim(), transcript.trim()].filter(Boolean).join(' ');
  };
  recognition.onerror = () => {
    if (status) status.textContent = uiText('voice_unavailable');
  };
  recognition.onend = () => {
    button.disabled = false;
    if (status?.textContent === uiText('voice_listening')) status.textContent = '';
  };
  try {
    recognition.start();
  } catch (_error) {
    button.disabled = false;
    if (status) status.textContent = uiText('voice_unavailable');
  }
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
      } else if (backButton.dataset.qaBack === 'activities') {
        openActivityEntrance();
      } else {
        openQuizDifficulty();
      }
      return;
    }

    const activityButton = event.target.closest('[data-activity]');
    if (activityButton) {
      if (activityButton.dataset.activity === 'assemble') {
        openAssemblyGame();
      } else if (activityButton.dataset.activity === 'planting') {
        openPlantingGame();
      } else if (activityButton.dataset.activity === 'science') {
        openScienceMissions();
      } else {
        openQuizDifficulty();
      }
      return;
    }

    const adaptiveButton = event.target.closest('[data-adaptive-quiz]');
    if (adaptiveButton) {
      startAdaptiveQuiz();
      return;
    }

    const difficultyButton = event.target.closest('[data-difficulty]');
    if (difficultyButton) {
      startQuiz(difficultyButton.dataset.difficulty);
      return;
    }

    const revisionButton = event.target.closest('[data-revision-quiz]');
    if (revisionButton) {
      startRevisionQuiz();
      return;
    }

    const answerButton = event.target.closest('[data-answer-index]');
    if (answerButton) {
      answerQuizQuestion(Number(answerButton.dataset.answerIndex));
      return;
    }

    const nextButton = event.target.closest('[data-quiz-next]');
    if (nextButton) {
      advanceQuiz();
      return;
    }

    const voiceButton = event.target.closest('[data-voice-response]');
    if (voiceButton) {
      startVoiceResponse(voiceButton);
      return;
    }

    const restartButton = event.target.closest('[data-quiz-restart]');
    if (restartButton) {
      startQuiz(restartButton.dataset.quizRestart);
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
  activeCameraPartId = null;
  // v0.9: Reset changes the camera and collapses any existing panel. Its
  // content and expand arrow remain available so visitors can reopen it.
  setPanelOpen(false);
  setCamera(cameraConfig.default_camera);
  const configuredRadius = getDistanceLimit(
    cameraConfig?.default_camera?.camera_orbit,
    defaultCameraRadius
  );
  updateModelZoomBar(configuredRadius);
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
  quizSession = null;
  quizAnswerState = null;
  activeCameraPartId = null;
  lastSelectedPartId = null;
  lastProgressPercent = -1;
  defaultCameraRadius = null;
  closeAssemblyGame(false);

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

function setHomeOrbitRunning(running, restart = false) {
  const shouldRun = running && app.dataset.motion !== 'reduced';
  homeSpacecraftHotspots.forEach((hotspot) => {
    if (restart) {
      hotspot.style.animation = 'none';
      void hotspot.offsetWidth;
      hotspot.style.removeProperty('animation');
    }
    hotspot.style.animationPlayState = shouldRun ? 'running' : 'paused';
  });
}

function refreshHomeVideoSurface() {
  if (!earthSceneActivated || !earthBackgroundVideo) return;

  // Recreate the promoted video layer after page two is removed. Some Android
  // WebView GPU compositors otherwise reuse the opaque page-two surface and
  // leave the Earth frame tinted until another full repaint.
  earthBackgroundVideo.pause();
  earthBackgroundVideo.style.visibility = 'hidden';
  void earthBackgroundVideo.offsetHeight;

  const reloadStarted = backgroundVideoNeedsReload || earthBackgroundVideo.error
    ? reloadBackgroundVideo()
    : false;

  window.requestAnimationFrame(() => {
    earthBackgroundVideo.style.visibility = 'visible';
    if (!reloadStarted) resumeBackgroundVideoOnHome();
  });
}

// v0.15: Home always tears down the active model before exposing another
// selector. model-viewer's internal model cache is disabled in index.html.
function returnToHome() {
  setEarthInfoOpen(false);
  unloadCurrentModel();

  activeSpacecraftId = null;
  spacecraft = null;
  cameraConfig = null;
  questionBank = null;
  app.dataset.screen = 'home';
  app.dataset.model = 'idle';
  app.dataset.spacecraft = '';
  gameButton.hidden = true;
  setCreditPanelOpen(false);
  if (creditButton) creditButton.hidden = true;
  viewerSpacecraftTitle.textContent = '';
  viewer.setAttribute('aria-label', uiText('viewer_default_label'));

  if (modelLoadingText) modelLoadingText.textContent = uiText('preparing_spacecraft');
  setHomePage(0, true);
}

function setHomePage(pageIndex, forceRefresh = false) {
  const safePageIndex = Math.max(0, Math.min(2, pageIndex));
  const previousPageIndex = Number(app.dataset.homePage || 0);
  if (safePageIndex !== 1 && activeSolarBodyId) closeSolarDetail(false);
  if (safePageIndex !== 1) hideSolarDestinationLabels();
  if (safePageIndex !== 0 && app.dataset.earthMoonDetail === 'open') {
    setEarthMoonDetailOpen(false);
  }
  if (safePageIndex !== 0) setEarthInfoOpen(false);
  if (safePageIndex !== previousPageIndex) closeSpacecraftPhotoFullscreen();
  app.dataset.homePage = String(safePageIndex);
  // Keep focus/automation scroll-to-view from shifting the fixed page stack.
  app.scrollTop = 0;
  updateHomePageControls();

  if (safePageIndex !== 0) {
    setHomeOrbitRunning(false);
    pauseBackgroundVideo();
  } else {
    updateEarthOrbitScale();
    setHomeOrbitRunning(true, forceRefresh || previousPageIndex !== 0);
    if (forceRefresh || previousPageIndex !== 0) refreshHomeVideoSurface();
    else resumeBackgroundVideoOnHome();
  }

  if (safePageIndex === 2 && previousPageIndex !== 2) {
    playNarrationOnce(narrationContext('timeline', 'launch'));
  }

  console.log('HOME_PAGE_CHANGED', safePageIndex);
}

function navigateHomePage(pageIndex) {
  const safePageIndex = Math.max(0, Math.min(2, Number(pageIndex) || 0));
  if (
    safePageIndex === 0
    && app.dataset.homeIntro === 'complete'
    && !earthSceneActivated
  ) {
    openSpinningEarth();
    return;
  }
  setHomePage(safePageIndex);
}

function setupHomePageNavigation() {
  homePageDownButton?.addEventListener('click', () => {
    // v0.90: This control is a direct timeline route. Avoid deriving its
    // destination from a stale WebView dataset during page transitions.
    navigateHomePage(2);
  });
  homePageUpButton?.addEventListener('click', () => {
    // The timeline is an Earth companion view; its single back route returns
    // to the rotating Earth scene instead of stepping through the map.
    if (Number(app.dataset.homePage || 0) === 2) {
      navigateHomePage(0);
      return;
    }
    navigateHomePage(Number(app.dataset.homePage || 0) - 1);
  });
  homePageTargetButtons.forEach((button) => {
    button.addEventListener('click', () => navigateHomePage(Number(button.dataset.homePageTarget)));
  });
}

function handleGlobalBack() {
  if (app.dataset.homeIntro !== 'complete') return false;

  if (app.dataset.primaryOverlay === 'open') {
    document.getElementById('primary-learning-close')?.click();
    return true;
  }
  if (accessibilityPanel?.hidden === false) {
    setAccessibilityPanelOpen(false);
    accessibilityButton?.focus();
    return true;
  }
  if (app.dataset.creditPanel === 'open') {
    setCreditPanelOpen(false);
    return true;
  }
  if (app.dataset.photoFullscreen === 'true') {
    closeSpacecraftPhotoFullscreen();
    return true;
  }
  if (app.dataset.solarDetail === 'open') {
    closeSolarDetail(true);
    return true;
  }
  if (app.dataset.earthMoonDetail === 'open') {
    setEarthMoonDetailOpen(false);
    return true;
  }
  if (app.dataset.earthInfo === 'open') {
    setEarthInfoOpen(false);
    return true;
  }
  if (app.dataset.assembly === 'open') {
    closeAssemblyGame(false);
    openActivityEntrance();
    return true;
  }
  if (app.dataset.screen === 'detail' && app.dataset.panel === 'open') {
    if (['difficulty', 'question', 'answer', 'summary'].includes(activePanelView?.type)) {
      renderActivityEntrance();
    } else {
      clearPanel();
      clearActiveHotspots();
      activeCameraPartId = null;
      setCamera(cameraConfig?.default_camera);
    }
    return true;
  }
  if (app.dataset.screen === 'detail') {
    returnToHome();
    return true;
  }

  const pageIndex = Number(app.dataset.homePage || 1);
  if (pageIndex === 2) {
    navigateHomePage(0);
  } else if (pageIndex === 0) {
    navigateHomePage(1);
  } else {
    playHomeIntro('manual');
  }
  return true;
}

window.aeroNavigateBack = handleGlobalBack;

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
  let fullscreen = false;
  let tapCandidate = null;
  const photoViewerParent = spacecraftPhotoViewer?.parentNode || null;
  const photoViewerNextSibling = spacecraftPhotoViewer?.nextSibling || null;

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
    if (spacecraftPhotoScale) spacecraftPhotoScale.value = String(scale);
  }

  function setPhotoFullscreen(nextFullscreen) {
    fullscreen = Boolean(nextFullscreen);
    app.dataset.photoFullscreen = String(fullscreen);
    if (fullscreen && spacecraftPhotoViewer) {
      document.body.appendChild(spacecraftPhotoViewer);
    } else if (photoViewerParent && spacecraftPhotoViewer) {
      photoViewerParent.insertBefore(spacecraftPhotoViewer, photoViewerNextSibling);
    }
    spacecraftPhotoViewer?.classList.toggle('is-fullscreen', fullscreen);
    scale = minimumScale;
    offsetX = 0;
    offsetY = 0;
    if (!fullscreen && timelineEventCard) {
      // Repaint the flex card after moving the image back. WebView 83 can retain
      // the text-only layout until another unrelated screen update occurs.
      timelineEventCard.style.display = 'none';
      void timelineEventCard.offsetHeight;
      timelineEventCard.style.removeProperty('display');
    }
    window.requestAnimationFrame(renderPhotoView);
    console.log('SPACECRAFT_PHOTO_FULLSCREEN', fullscreen);
  }

  closeSpacecraftPhotoFullscreen = () => {
    if (fullscreen) setPhotoFullscreen(false);
  };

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
    if (event.target.closest?.('button, input')) return;
    markInteracted();
    pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    spacecraftPhotoViewport.setPointerCapture?.(event.pointerId);
    spacecraftPhotoViewport.classList.add('is-dragging');
    tapCandidate = pointers.size === 1
      ? { pointerId: event.pointerId, x: event.clientX, y: event.clientY }
      : null;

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

    if (
      tapCandidate?.pointerId === event.pointerId &&
      Math.hypot(event.clientX - tapCandidate.x, event.clientY - tapCandidate.y) > 12
    ) {
      tapCandidate = null;
    }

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
    const shouldExpand = event.type === 'pointerup' &&
      !fullscreen &&
      tapCandidate?.pointerId === event.pointerId;
    tapCandidate = null;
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

    if (shouldExpand) setPhotoFullscreen(true);
  }

  spacecraftPhotoViewport.addEventListener('pointerup', releasePhotoPointer);
  spacecraftPhotoViewport.addEventListener('pointercancel', releasePhotoPointer);
  spacecraftPhotoViewport.addEventListener('keydown', (event) => {
    const movement = 24;
    if ((event.key === 'Enter' || event.key === ' ') && !fullscreen) {
      setPhotoFullscreen(true);
    } else if (event.key === '+' || event.key === '=') setScale(scale * 1.2);
    else if (event.key === '-') setScale(scale / 1.2);
    else if (event.key === 'Escape' && fullscreen) setPhotoFullscreen(false);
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

  spacecraftPhotoScale?.addEventListener('input', () => {
    markInteracted();
    setScale(Number(spacecraftPhotoScale.value));
  });
  spacecraftPhotoExit?.addEventListener('click', () => {
    setPhotoFullscreen(false);
  });
  window.addEventListener('resize', renderPhotoView);

  resetPhotoView();
  console.log('SPACECRAFT_PHOTO_VIEWER_READY');
}

function timelineNarrationClipId(event) {
  const year = Number.parseInt(event?.year, 10);
  if (year === 1957 || year === 1961) return narrationContext('timeline', '1957-1961');
  if (year === 1969) return narrationContext('timeline', '1969');
  if (year === 1970 || year === 2003) return narrationContext('timeline', '1970-2003');
  if (Number.isFinite(year) && year >= 2019) return narrationContext('timeline', '2019-present');
  return narrationContext('timeline', '1990-2015');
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
    const nameMeaning = localizedTimelineValue(event, 'name_meaning').trim();
    const effectToday = localizedTimelineValue(event, 'effect_today').trim();
    const hasNameMeaning = Boolean(nameMeaning);
    const hasEffectToday = Boolean(effectToday);

    timelineEventYear.textContent = event.year;
    timelineEventType.textContent = localizedTimelineValue(event, 'genre')
      || localizedTimelineValue(event, 'type');
    const eventTitle = localizedTimelineValue(event, 'name')
      || localizedTimelineValue(event, 'short_title')
      || localizedTimelineValue(event, 'title');
    timelineEventTitle.textContent = eventTitle;
    timelineEventTitle.dataset.titleLength = eventTitle.length >= 17 ? 'long' : 'standard';
    timelineEventDescription.textContent = localizedTimelineValue(event, 'description');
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
    timelineEventMeaning.textContent = localizedTimelineValue(event, 'meaning')
      || localizedTimelineValue(event, 'description');
    timelineEventMeaningTitle.textContent = uiText('what_it_meant', { year: event.year });
    if (timelineEventBody) timelineEventBody.scrollTop = 0;

    if (event.image?.src && spacecraftPhoto) {
      const translatedImage = activeLocale === 'zh-Hant'
        ? zhHantContent?.timeline?.[timelineTranslationKey(event)]?.image
        : null;
      const photoAlt = translatedImage?.alt || event.image.alt || uiText('spacecraft_photo');
      spacecraftPhoto.src = event.image.src;
      spacecraftPhoto.alt = photoAlt;
      if (spacecraftPhotoCaption) {
        spacecraftPhotoCaption.textContent = translatedImage?.credit
          || event.image.credit
          || uiText('spacecraft_photo');
      }
      spacecraftPhotoViewport?.setAttribute(
        'aria-label',
        uiText('photo_inspect', { description: photoAlt })
      );
      resetSpacecraftPhotoView();
    }

    if (event.flag && timelineEventFlag && timelineEventFlagImage) {
      timelineEventFlag.hidden = false;
      const origin = localizedTimelineValue(event, 'origin');
      timelineEventFlag.dataset.country = origin;
      timelineEventFlag.title = origin;
      timelineEventFlag.setAttribute('aria-label', origin);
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
    activeTimelineNarrationId = timelineNarrationClipId(event);
    const previousEventIndex = activeEventIndex;

    timelineSlider.setAttribute(
      'aria-valuetext',
      `${event.year}: ${localizedTimelineValue(event, 'title')}`
    );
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
        playNarrationOnce(activeTimelineNarrationId);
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
    tick.setAttribute(
      'aria-label',
      `${event.year}: ${localizedTimelineValue(event, 'title')}`
    );
    tick.innerHTML = `<span>${event.year}</span>`;
    tick.addEventListener('click', () => {
      selectEvent(index);
      snapToChapter(index);
    });
    timelineTicks.appendChild(tick);
  });

  refreshTimelineLocalization = () => {
    if (activeEventIndex < 0) return;
    const activeEvent = events[activeEventIndex];
    applyEventContent(activeEvent);
    timelineSlider.setAttribute(
      'aria-valuetext',
      `${activeEvent.year}: ${localizedTimelineValue(activeEvent, 'title')}`
    );
    timelineTicks.querySelectorAll('.timeline-tick').forEach((tick) => {
      const event = events[Number(tick.dataset.timelineIndex)];
      if (!event) return;
      tick.setAttribute(
        'aria-label',
        `${event.year}: ${localizedTimelineValue(event, 'title')}`
      );
    });
  };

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

  setEarthInfoOpen(false);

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
      modelLoadingText.textContent = uiText('unavailable_title');
    }
    showPanel(
      `<h2>${uiText('unavailable_title')}</h2>` +
      `<p>${uiText('unavailable_description')}</p>`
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
  playNarrationOnce(spacecraftNarrationClipId());
  pauseBackgroundVideo();
  gameButton.hidden = !questionBank && !ASSEMBLY_URLS[spacecraftId];
  const title = localizedSpacecraftTitle();
  viewerSpacecraftTitle.textContent = title;
  viewer.setAttribute('aria-label', uiText('viewer_label', { name: title }));

  if (modelLoadingText) {
    lastProgressPercent = -1;
    modelLoadingText.textContent = uiText('loading_model', { name: title, percent: 0 });
  }

  createHotspots(spacecraft.parts || {});
  console.log(
    'MODEL_HOTSPOTS_CREATED',
    spacecraftId,
    viewer.querySelectorAll('.hotspot').length
  );
  synchronizeModelViewerSurface('model-selected');
  applyModelSettings();
  window.setTimeout(() => {
    synchronizeModelViewerSurface('model-selected-settled');
    auditDetailControlHitTargets('model-selected');
  }, 120);
}

function launchPrimarySpacecraftActivity(spacecraftId, launch) {
  if (activeSpacecraftId === spacecraftId && spacecraft) {
    launch();
    return;
  }
  returnToHome();
  openSpacecraftFromHome(spacecraftId);
  window.setTimeout(() => {
    if (activeSpacecraftId === spacecraftId) launch();
  }, 650);
}

window.aeroLaunchPrimaryActivity = (action) => {
  const requested = String(action || '');
  if (requested.startsWith('science:')) {
    openScienceMissions(requested.slice('science:'.length));
    return;
  }
  if (requested === 'earth') {
    returnToHome();
    if (app.dataset.homeIntro === 'waiting') enterHomeIntro();
    window.setTimeout(() => setEarthInfoOpen(true),
      app.dataset.homeIntro === 'complete' ? 80 : HOME_INTRO_COMPLETE_DELAY_MS + 120);
    return;
  }
  if (requested === 'planting') {
    launchPrimarySpacecraftActivity(activeSpacecraftId || 'tiangong', openPlantingGame);
    return;
  }
  if (requested === 'assembly') {
    launchPrimarySpacecraftActivity(activeSpacecraftId || 'tiangong', openAssemblyGame);
    return;
  }
  if (requested.startsWith('quiz:')) {
    const [, spacecraftId = 'tiangong', difficulty = 'adaptive'] = requested.split(':');
    launchPrimarySpacecraftActivity(spacecraftId, () => {
      openQuizDifficulty();
      if (difficulty === 'adaptive') startAdaptiveQuiz();
      else startQuiz(difficulty);
    });
  }
};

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

  const controls = [homeButton, gameButton, resetCameraButton, panelToggleButton]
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
        .replace(/m/g, '')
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

  app.dataset.model = 'aligning';
  if (modelLoadingText) {
    modelLoadingText.textContent = uiText('centering_model', {
      name: localizedSpacecraftTitle()
    });
  }
  console.log('MODEL_VIEWER_LOAD_OK', activeSpacecraftId, spacecraft.model.src);

  // Keep the WebGL surface and slotted hotspots hidden until Android WebView
  // has applied its final Compose size and model-viewer has recalculated the
  // camera aspect. Revealing before this sequence causes a cached model to
  // appear briefly on the right while hotspots already use the final viewport.
  window.setTimeout(() => {
    synchronizeModelViewerSurface('model-aligning');
    setCamera(cameraConfig?.default_camera);

    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        if (!activeSpacecraftId || !viewer.hasAttribute('src')) return;
        setCamera(cameraConfig?.default_camera);
        const defaultOrbit = viewer.getCameraOrbit?.();
        defaultCameraRadius = Number.isFinite(defaultOrbit?.radius)
          ? defaultOrbit.radius
          : null;
        app.dataset.model = 'loaded';
        updateModelZoomBar(defaultCameraRadius);
        if (modelLoadingText) {
          modelLoadingText.textContent = uiText('model_ready', {
            name: localizedSpacecraftTitle()
          });
        }
        resumeAutoRotate();
        auditDetailControlHitTargets('model-loaded');
        if (pendingModelNarration) {
          const queuedNarration = pendingModelNarration;
          pendingModelNarration = null;
          playRecordedNarration(queuedNarration.clipId, { once: queuedNarration.once });
        }
        console.log('MODEL_VIEWER_CENTERED', activeSpacecraftId);
      });
    });
  }, 120);
});

viewer.addEventListener('progress', (event) => {
  if (app.dataset.model !== 'loading' || !modelLoadingText) return;

  const percent = Math.round((event.detail?.totalProgress || 0) * 100);
  if (percent === lastProgressPercent) return;

  lastProgressPercent = percent;
  modelLoadingText.textContent = uiText('loading_model', {
    name: localizedSpacecraftTitle() || uiText('spacecraft').toLowerCase(),
    percent
  });
});

viewer.addEventListener('error', (event) => {
  console.error('MODEL_VIEWER_ERROR', event);
  app.dataset.model = 'error';
  if (pendingModelNarration) {
    pendingModelNarration = null;
    finishRecordedNarration(uiText('read_aloud_unavailable'));
  }
  if (modelLoadingText) {
    modelLoadingText.textContent = uiText('model_failed', {
      name: localizedSpacecraftTitle() || uiText('spacecraft')
    });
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
  setupLanguageToggle();
  setupExternalLinkNavigation();
  setupAccessibility();
  setupEdgeDrawers();
  setupHomeIntro();
  setupHomePageNavigation();
  setupEarthInfo();
  setupEarthOrbitScale();
  setupNativeViewportSynchronization();
  setupOrbitHoverSpeedControls();
  const [catalog, timelineData, solarData, selectedZhHantContent, selectedNarrationData] = await Promise.all([
    fetchJson(CATALOG_URL),
    fetchJson(TIMELINE_URL),
    fetchJson(SOLAR_SYSTEM_URL),
    fetchJson(ZH_HANT_URL),
    fetchJson(NARRATION_URL)
  ]);
  zhHantContent = selectedZhHantContent;
  narrationData = selectedNarrationData;
  if (pendingNarrationId) {
    const clipId = pendingNarrationId;
    pendingNarrationId = '';
    playNarrationOnce(clipId);
  }
  setupSolarSystem(solarData);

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

  setupTimeline(timelineData);
  setupSpacecraftPhotoViewer();

  homeButton.addEventListener('click', handleGlobalBack);
  gameButton.addEventListener('click', openActivityEntrance);
  gameButton.hidden = true;
  infoPanelCloseButton?.addEventListener('click', () => setPanelOpen(false));
  assemblyBackButton?.addEventListener('click', handleGlobalBack);
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && app.dataset.assembly === 'open') {
      handleGlobalBack();
    }
  });
  resetCameraButton.addEventListener('click', resetCamera);
  setupPanelInteractions();
  setupHotspotDevTools();
  setupInteractionDiagnostics();
  setupBackgroundVideoPauseControls();
  setupCreditPanel();
  if (creditButton) creditButton.hidden = true;
  setupWheelZoom();
  setupModelZoomBar();
  applyLocalization();
  resumeBackgroundVideoOnHome();
}

init().catch((error) => {
  console.error(error);
  app.dataset.screen = 'detail';
  setPanelAvailable(true);
  showPanel(`<h2>${uiText('loading_error')}</h2><p>${error.message}</p>`);
});
