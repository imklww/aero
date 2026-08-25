/**
 * space-explorer primary learning and classroom layer v0.87.
 * Pupil profiles, names, written evidence, and teacher controls stay on this
 * device. The AeroLearning bridge receives aggregate activity only.
 */
const PRIMARY_STORAGE_KEY = 'aero-primary-classroom-v1';
const PRIMARY_LEVEL_XP = 300;
const PRIMARY_MAX_LOG = 240;

const HK_CURRICULUM_STRANDS = {
  life: { en: 'Life and Environment', zh: '生命與環境' },
  matter: { en: 'Matter, Energy and Changes', zh: '物質、能量和變化' },
  earth: { en: 'Earth and Space', zh: '地球與太空' },
  stes: { en: 'Science, Technology, Engineering and Society', zh: '科學、科技、工程與社會' }
};

const HK_SKILL_LABELS = {
  observe: ['observe', '觀察'],
  'identify patterns': ['identify patterns', '找出規律'],
  'use models': ['use models', '運用模型'],
  predict: ['predict', '預測'],
  'conduct a fair test': ['conduct a fair test', '進行公平測試'],
  'explain with evidence': ['explain with evidence', '以證據解釋'],
  'design a solution': ['design a solution', '設計方案'],
  'record evidence': ['record evidence', '記錄證據'],
  measure: ['measure', '量度'],
  'interpret evidence': ['interpret evidence', '分析證據'],
  compare: ['compare', '比較'],
  'design a plan': ['design a plan', '設計計劃'],
  design: ['design', '設計'],
  test: ['test', '測試'],
  improve: ['improve', '改良']
};

const PRIMARY_TEXT = {
  en: {
    classroom_short: 'Class',
    open_passport: 'Open Explorer Passport',
    open_teacher: 'Open Teacher Mission Control',
    passport_title: 'Explorer Passport',
    passport_eyebrow: 'Explorer programme',
    teacher_title: 'Teacher Mission Control',
    teacher_eyebrow: 'Classroom tools',
    level: 'Level {value}',
    junior: 'Junior Explorer · P1–P3',
    senior: 'Mission Scientist · P4–P6',
    xp_to_level: '{value} XP to next level',
    missions: 'Missions',
    badges: 'Badges',
    science_words: 'Science words',
    notebook: 'Science notebook',
    notebook_entries: 'Notebook entries',
    notebook_help: 'Predictions, fair-test settings, observations and explanations saved from investigations.',
    no_notebook: 'Complete a guided investigation to add the first science note.',
    prediction: 'Prediction',
    fair_test: 'Fair test',
    observation: 'Observation',
    explanation: 'Explanation',
    pupil_note: 'Pupil note',
    completed_on: 'Completed {value}',
    weekly_goal: 'Weekly science goal',
    weekly_goal_help: 'Complete two evidence-based investigations in seven days.',
    weekly_goal_progress: '{complete}/{total} investigations',
    mission_map: 'Mission map',
    story_progression: 'Story progression',
    mission_map_help: 'Follow the story or open a mission assigned by your teacher.',
    collections: 'Discovery collection',
    assignments: 'My assignments',
    no_assignments: 'No active assignments. Choose the next mission on your map.',
    no_collection: 'Complete investigations to collect discoveries and science words.',
    launch: 'Launch',
    complete: 'Complete',
    locked: 'Locked',
    assigned: 'Assigned',
    due: 'Due {value}',
    profiles: 'Profiles',
    assignment_tab: 'Assignments',
    reports: 'Reports',
    curriculum: 'Curriculum',
    add_profile: 'Add pupil profile',
    pupil_name: 'Pupil display name',
    avatar: 'Explorer avatar',
    age_band: 'Learning band',
    team: 'Team',
    add: 'Add profile',
    switch: 'Use profile',
    active: 'Active',
    create_assignment: 'Create assignment',
    activity: 'Mission or activity',
    target: 'Assign to',
    due_date: 'Due date',
    assign: 'Assign mission',
    no_profiles: 'Add a pupil profile to begin.',
    explorer_count: '{value} explorers',
    no_class_assignments: 'No assignments have been created.',
    completion_summary: '{complete}/{total} pupils complete',
    report_help: 'Device-local progress highlights completion, quiz accuracy and recurring misconceptions.',
    export_csv: 'Export CSV',
    export_backup: 'Export local backup',
    restore_backup: 'Restore local backup',
    backup_help: 'The JSON backup contains pupil names and learning evidence. Keep it secure and share it only with authorised school staff.',
    restore_warning: 'Restoring replaces every local pupil profile, assignment and notebook on this device. Continue?',
    backup_ready: 'Local classroom backup prepared.',
    backup_restored: 'Local classroom backup restored.',
    backup_invalid: 'This is not a valid space-explorer classroom backup.',
    local_only_title: 'Stored only on this device',
    local_only_help: 'Pupil names, profiles, notebook evidence and classroom settings are not synced to an online classroom. Export a secure backup before clearing app data or changing devices.',
    curriculum_title: 'Hong Kong Primary Science alignment',
    curriculum_help: 'Mission links use the four strands in the Hong Kong Science (Primary 1–6) Curriculum Guide (2025), with inquiry, evidence and engineering practice across the programme.',
    linked_missions: '{value} linked missions',
    curriculum_strand: 'Curriculum strand',
    curriculum_theme: 'Theme',
    inquiry_skills: 'Inquiry skills',
    pupil: 'Pupil',
    accuracy: 'Quiz accuracy',
    top_misconception: 'Focus topic',
    none: 'None yet',
    profile_created: '{name} joined the explorer crew.',
    assignment_created: 'Mission assigned.',
    profile_switched: 'Now exploring as {name}.',
    mission_complete: '{title} complete · +{xp} XP',
    badge_earned: 'New badge: {badge}',
    close: 'Close',
    all_explorers: 'All explorers',
    team_orion: 'Team Orion',
    team_luna: 'Team Luna',
    team_aurora: 'Team Aurora'
  },
  'zh-Hant': {
    classroom_short: '課堂',
    open_passport: '開啟探索者護照',
    open_teacher: '開啟教師任務控制台',
    passport_title: '探索者護照',
    passport_eyebrow: '小小科學家計劃',
    teacher_title: '教師任務控制台',
    teacher_eyebrow: '課堂工具',
    level: '等級 {value}',
    junior: '初級探索者 · 小一至小三',
    senior: '任務科學家 · 小四至小六',
    xp_to_level: '尚欠 {value} XP 升級',
    missions: '任務',
    badges: '徽章',
    science_words: '科學詞彙',
    notebook: '科學筆記',
    notebook_entries: '筆記數目',
    notebook_help: '保存探究任務中的預測、公平測試設定、觀察及解釋。',
    no_notebook: '完成一項引導探究，建立第一篇科學筆記。',
    prediction: '預測',
    fair_test: '公平測試',
    observation: '觀察',
    explanation: '解釋',
    pupil_note: '學生筆記',
    completed_on: '完成於 {value}',
    weekly_goal: '每週科學目標',
    weekly_goal_help: '七天內完成兩項以證據為本的探究。',
    weekly_goal_progress: '已完成 {complete}/{total} 項探究',
    mission_map: '任務地圖',
    story_progression: '故事進程',
    mission_map_help: '沿故事路線探索，或開啟老師指派的任務。',
    collections: '發現收藏',
    assignments: '我的作業',
    no_assignments: '目前沒有作業。從任務地圖選擇下一項挑戰吧。',
    no_collection: '完成探究，收集新發現和科學詞彙。',
    launch: '開始',
    complete: '完成',
    locked: '尚未解鎖',
    assigned: '已指派',
    due: '限期 {value}',
    profiles: '學生檔案',
    assignment_tab: '任務指派',
    reports: '進度報告',
    curriculum: '課程對照',
    add_profile: '新增學生檔案',
    pupil_name: '學生顯示名稱',
    avatar: '探索者頭像',
    age_band: '學習階段',
    team: '小隊',
    add: '新增檔案',
    switch: '使用此檔案',
    active: '使用中',
    create_assignment: '建立任務',
    activity: '任務或活動',
    target: '指派對象',
    due_date: '限期',
    assign: '指派任務',
    no_profiles: '先新增學生檔案。',
    explorer_count: '{value} 位探索者',
    no_class_assignments: '目前尚未建立任務。',
    completion_summary: '{complete}/{total} 位學生已完成',
    report_help: '本機進度顯示完成情況、問答準確率及常見概念弱點。',
    export_csv: '匯出 CSV',
    export_backup: '匯出本機備份',
    restore_backup: '還原本機備份',
    backup_help: 'JSON 備份包含學生姓名及學習證據。請妥善保管，只與獲授權的學校職員分享。',
    restore_warning: '還原後會取代此裝置上的所有學生檔案、任務及科學筆記。是否繼續？',
    backup_ready: '本機課堂備份已準備好。',
    backup_restored: '已還原本機課堂備份。',
    backup_invalid: '這不是有效的 space-explorer 課堂備份。',
    local_only_title: '只儲存在此裝置',
    local_only_help: '學生姓名、檔案、筆記證據及課堂設定不會同步至網上課堂。清除應用程式資料或更換裝置前，請先匯出安全備份。',
    curriculum_title: '香港小學科學課程對照',
    curriculum_help: '任務按照《科學（小一至小六）課程指引（2025）》四個學習範疇編排，並貫穿科學探究、證據運用及工程實踐。',
    linked_missions: '連結 {value} 項任務',
    curriculum_strand: '課程範疇',
    curriculum_theme: '主題',
    inquiry_skills: '探究技能',
    pupil: '學生',
    accuracy: '問答準確率',
    top_misconception: '重點概念',
    none: '尚未有',
    profile_created: '{name}已加入探索隊。',
    assignment_created: '任務已指派。',
    profile_switched: '現在由{name}進行探索。',
    mission_complete: '完成「{title}」· +{xp} XP',
    badge_earned: '獲得新徽章：{badge}',
    close: '關閉',
    all_explorers: '所有探索者',
    team_orion: '獵戶小隊',
    team_luna: '月亮小隊',
    team_aurora: '極光小隊'
  }
};

const PRIMARY_MISSIONS = [
  {
    id: 'earth-observer',
    icon: '🌍',
    action: 'earth',
    en: ['Chapter 1 · Earth Observer', 'Find the oceans, clouds and thin atmosphere around our home world.'],
    zh: ['第一章 · 地球觀察員', '尋找海洋、雲層和包圍家園的薄薄大氣層。'],
    curriculum: { strand: 'earth', theme: ['Characteristics of the Earth', '地球的特徵'], skills: ['observe', 'identify patterns', 'use models'] }
  },
  {
    id: 'microgravity-lab',
    icon: '💧',
    action: 'science:microgravity',
    en: ['Chapter 2 · Floating Water', 'Predict and test how water behaves when gravity becomes very weak.'],
    zh: ['第二章 · 漂浮的水', '預測並測試重力很弱時水會怎樣移動。'],
    curriculum: { strand: 'matter', theme: ['Force and Motion', '力和運動'], skills: ['predict', 'conduct a fair test', 'explain with evidence'] }
  },
  {
    id: 'space-seed-lab',
    icon: '🌱',
    action: 'planting',
    en: ['Chapter 3 · Space Seed Lab', 'Help roots receive water, carbon dioxide and light in orbit.'],
    zh: ['第三章 · 太空種子實驗室', '協助根部在軌道上取得水、二氧化碳和光。'],
    curriculum: { strand: 'life', theme: ['Living things and their environment', '生物與環境'], skills: ['observe', 'design a solution', 'record evidence'] }
  },
  {
    id: 'solar-power-lab',
    icon: '☀️',
    action: 'science:solar',
    en: ['Chapter 4 · Power the Station', 'Change the solar-panel angle and collect evidence about light energy.'],
    zh: ['第四章 · 為太空站供電', '改變太陽能板角度，收集光能的證據。'],
    curriculum: { strand: 'matter', theme: ['Forms of Energy and Energy Transfer', '能量的形式和能量轉移'], skills: ['conduct a fair test', 'measure', 'interpret evidence'] }
  },
  {
    id: 'astronaut-health-lab',
    icon: '🏃',
    action: 'science:health',
    en: ['Chapter 5 · Keep the Crew Strong', 'Design an exercise plan for muscles, bones and the heart.'],
    zh: ['第五章 · 保持太空人強健', '為肌肉、骨骼和心臟設計運動計劃。'],
    curriculum: { strand: 'life', theme: ['Human Health', '人類健康'], skills: ['interpret evidence', 'compare', 'design a plan'] }
  },
  {
    id: 'rocket-forces-lab',
    icon: '🚀',
    action: 'science:rocket',
    en: ['Chapter 6 · Rocket Forces', 'Change thrust and collect evidence about unbalanced forces.'],
    zh: ['第六章 · 火箭力量', '改變推力，收集不平衡力的證據。'],
    curriculum: { strand: 'matter', theme: ['Force and Motion', '力和運動'], skills: ['predict', 'conduct a fair test', 'explain with evidence'] }
  },
  {
    id: 'crater-impact-lab',
    icon: '☄️',
    action: 'science:crater',
    en: ['Chapter 7 · Crater Detectives', 'Test how impact speed changes the size of a crater.'],
    zh: ['第七章 · 隕石坑偵探', '測試撞擊速度如何改變隕石坑大小。'],
    curriculum: { strand: 'earth', theme: ['Changes on the Earth', '地球的變化'], skills: ['use models', 'measure', 'identify patterns'] }
  },
  {
    id: 'shadow-lab',
    icon: '🌗',
    action: 'science:shadow',
    en: ['Chapter 8 · Sun and Shadows', 'Investigate how the Sun’s angle changes a shadow.'],
    zh: ['第八章 · 太陽與影子', '探究太陽角度如何改變影子。'],
    curriculum: { strand: 'matter', theme: ['Light and Energy', '光與能量'], skills: ['conduct a fair test', 'measure', 'identify patterns'] }
  },
  {
    id: 'station-engineer',
    icon: '🛰️',
    action: 'assembly',
    en: ['Finale · Station Engineer', 'Use everything you learned to assemble a working space station.'],
    zh: ['最終章 · 太空站工程師', '運用所學，組裝一座能夠運作的太空站。'],
    curriculum: { strand: 'stes', theme: ['Engineering Practice and Innovation', '工程實踐與創新'], skills: ['design', 'test', 'improve'] }
  }
];

const ACTIVITY_OPTIONS = [
  ['earth', 'Earth Observer / 地球觀察員'],
  ['science:microgravity', 'Floating Water / 漂浮的水'],
  ['science:solar', 'Power the Station / 為太空站供電'],
  ['science:health', 'Keep the Crew Strong / 保持太空人強健'],
  ['science:rocket', 'Rocket Forces / 火箭力量'],
  ['science:crater', 'Crater Detectives / 隕石坑偵探'],
  ['science:shadow', 'Sun and Shadows / 太陽與影子'],
  ['planting', 'Space Seed Lab / 太空種子實驗室'],
  ['assembly', 'Station Assembly / 太空站組裝'],
  ['quiz:tiangong:adaptive', 'Adaptive Tiangong Quiz / 天宮適應式問答'],
  ['quiz:iss:adaptive', 'Adaptive ISS Quiz / 國際太空站適應式問答']
];

const TOPIC_LABELS = {
  core_module: ['Tianhe core systems', '天和核心系統'],
  wentian_lab_module: ['Wentian laboratory', '問天實驗艙'],
  mengtian_lab_module: ['Mengtian laboratory', '夢天實驗艙'],
  tianzhou_cargo_spacecraft: ['Tianzhou cargo', '天舟貨運太空船'],
  shenzhou_crewed_spacecraft: ['Shenzhou crew vehicle', '神舟載人太空船'],
  central_core: ['ISS central modules', '國際太空站中央艙段'],
  international_labs: ['International laboratories', '國際實驗艙'],
  russian_segment: ['Russian segment', '俄羅斯艙段'],
  port_truss: ['Port truss and power', '左舷桁架與供電'],
  starboard_truss: ['Starboard truss and cooling', '右舷桁架與散熱']
};

const profileButton = document.getElementById('primary-profile-button');
const classroomButton = document.getElementById('primary-classroom-button');
const profileAvatar = document.getElementById('primary-profile-avatar');
const profileName = document.getElementById('primary-profile-name');
const profileLevel = document.getElementById('primary-profile-level');
const overlay = document.getElementById('primary-learning-overlay');
const overlayTitle = document.getElementById('primary-learning-title');
const overlayEyebrow = document.getElementById('primary-learning-eyebrow');
const overlayClose = document.getElementById('primary-learning-close');
const overlayContent = document.getElementById('primary-learning-content');
const toast = document.getElementById('primary-learning-toast');
const appRoot = document.querySelector('.app');

function administratorSession() {
  try {
    return window.AeroLearning?.isAdministrator?.() === true;
  } catch (_error) {
    return false;
  }
}

// Teacher capability comes only from the authenticated Android bridge. The
// page defaults to student access in a standalone browser or if the bridge is
// unavailable, so local storage and query parameters cannot unlock controls.
const teacherAccessAllowed = administratorSession();

let primaryState = loadPrimaryState();
let primaryOverlayMode = 'passport';
let teacherTab = 'profiles';
let toastTimer = null;

function locale() {
  return document.documentElement.lang === 'zh-Hant' ? 'zh-Hant' : 'en';
}

function text(key, values) {
  const language = locale();
  const template = PRIMARY_TEXT[language][key] || PRIMARY_TEXT.en[key] || key;
  return String(template).replace(/\{(\w+)\}/g, (_match, name) => (
    values && Object.prototype.hasOwnProperty.call(values, name)
      ? values[name]
      : `{${name}}`
  ));
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function strandText(strand) {
  const value = HK_CURRICULUM_STRANDS[strand];
  return value ? value[locale() === 'zh-Hant' ? 'zh' : 'en'] : strand;
}

function curriculumTheme(mission) {
  return mission?.curriculum?.theme?.[locale() === 'zh-Hant' ? 1 : 0] || text('none');
}

function skillText(skill) {
  return HK_SKILL_LABELS[skill]?.[locale() === 'zh-Hant' ? 1 : 0] || skill;
}

function defaultProfile() {
  return {
    id: 'explorer-nova',
    name: 'Nova',
    avatar: '🧑‍🚀',
    ageBand: 'junior',
    team: 'orion',
    xp: 0,
    badges: [],
    discoveries: [],
    vocabulary: [],
    missionProgress: {},
    notebookEntries: [],
    quizHistory: [],
    activityLog: []
  };
}

function defaultState() {
  const profile = defaultProfile();
  return {
    version: 1,
    activeProfileId: profile.id,
    profiles: [profile],
    assignments: []
  };
}

function normalizeProfile(profile) {
  const fallback = defaultProfile();
  return {
    ...fallback,
    ...profile,
    badges: Array.isArray(profile?.badges) ? profile.badges : [],
    discoveries: Array.isArray(profile?.discoveries) ? profile.discoveries : [],
    vocabulary: Array.isArray(profile?.vocabulary) ? profile.vocabulary : [],
    missionProgress: profile?.missionProgress && typeof profile.missionProgress === 'object'
      ? profile.missionProgress
      : {},
    notebookEntries: Array.isArray(profile?.notebookEntries) ? profile.notebookEntries : [],
    quizHistory: Array.isArray(profile?.quizHistory) ? profile.quizHistory : [],
    activityLog: Array.isArray(profile?.activityLog) ? profile.activityLog : []
  };
}

function loadPrimaryState() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(PRIMARY_STORAGE_KEY) || 'null');
    if (!parsed || !Array.isArray(parsed.profiles) || parsed.profiles.length === 0) {
      return defaultState();
    }
    const profiles = parsed.profiles.map(normalizeProfile);
    const activeId = profiles.some((profile) => profile.id === parsed.activeProfileId)
      ? parsed.activeProfileId
      : profiles[0].id;
    return {
      version: 1,
      activeProfileId: activeId,
      profiles,
      assignments: Array.isArray(parsed.assignments) ? parsed.assignments : []
    };
  } catch (_error) {
    return defaultState();
  }
}

function savePrimaryState() {
  try {
    window.localStorage.setItem(PRIMARY_STORAGE_KEY, JSON.stringify(primaryState));
  } catch (error) {
    console.warn('PRIMARY_STATE_SAVE_FAILED', error);
  }
  updateProfileChip();
  window.dispatchEvent(new CustomEvent('aero-primary-updated', {
    detail: { profile: activeProfile() }
  }));
}

function activeProfile() {
  return primaryState.profiles.find((profile) => profile.id === primaryState.activeProfileId)
    || primaryState.profiles[0];
}

function profileLevelValue(profile) {
  return Math.floor(Math.max(0, Number(profile.xp) || 0) / PRIMARY_LEVEL_XP) + 1;
}

function xpInLevel(profile) {
  return Math.max(0, Number(profile.xp) || 0) % PRIMARY_LEVEL_XP;
}

function uniquePush(target, value) {
  if (value && !target.includes(value)) target.push(value);
}

function cleanNotebookValue(value, maximum = 1200) {
  return String(value || '').trim().slice(0, maximum);
}

function formatPrimaryDate(timestamp) {
  const date = new Date(Number(timestamp) || Date.now());
  return new Intl.DateTimeFormat(locale() === 'zh-Hant' ? 'zh-HK' : 'en-GB', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(date);
}

function weeklyInvestigationCount(profile) {
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  return profile.notebookEntries.filter((entry) => Number(entry.completedAt) >= sevenDaysAgo).length;
}

function awardScienceMilestones(profile) {
  const notebookCount = profile.notebookEntries.length;
  const completedMissionCount = Object.values(profile.missionProgress)
    .filter((item) => item?.completedAt).length;
  const language = locale();
  if (notebookCount >= 1) uniquePush(profile.badges, language === 'zh-Hant' ? '第一篇科學筆記' : 'First Science Note');
  if (notebookCount >= 3) uniquePush(profile.badges, language === 'zh-Hant' ? '證據收集員' : 'Evidence Collector');
  if (notebookCount >= 6) uniquePush(profile.badges, language === 'zh-Hant' ? '探究專家' : 'Investigation Specialist');
  if (completedMissionCount >= 6) uniquePush(profile.badges, language === 'zh-Hant' ? '任務堅毅章' : 'Mission Perseverance');
}

function updateProfileChip() {
  const profile = activeProfile();
  if (!profile) return;
  profileAvatar.textContent = profile.avatar;
  profileName.textContent = profile.name;
  profileLevel.textContent = text('level', { value: profileLevelValue(profile) });
  profileButton.setAttribute('aria-label', text('open_passport'));
  if (classroomButton) {
    classroomButton.hidden = !teacherAccessAllowed;
    classroomButton.setAttribute('aria-label', text('open_teacher'));
  }
  document.querySelectorAll('[data-primary-label]').forEach((element) => {
    element.textContent = text(element.dataset.primaryLabel);
  });
}

function showToast(message) {
  if (!toast || !message) return;
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  toastTimer = window.setTimeout(() => {
    toast.hidden = true;
  }, 3600);
}

function logActivity(profile, event) {
  profile.activityLog.unshift({ ...event, at: Date.now() });
  profile.activityLog = profile.activityLog.slice(0, PRIMARY_MAX_LOG);
}

function missionTitle(mission) {
  return locale() === 'zh-Hant' ? mission.zh[0] : mission.en[0];
}

function missionDescription(mission) {
  return locale() === 'zh-Hant' ? mission.zh[1] : mission.en[1];
}

function teamText(team) {
  return text(`team_${team}`);
}

function topicLabel(topic) {
  const labels = TOPIC_LABELS[topic];
  if (!labels) return topic || text('none');
  return labels[locale() === 'zh-Hant' ? 1 : 0];
}

function matchingAssignments(profile, includeCompleted = false) {
  return primaryState.assignments.filter((assignment) => {
    const matches = assignment.targetType === 'all'
      || (assignment.targetType === 'profile' && assignment.targetId === profile.id)
      || (assignment.targetType === 'team' && assignment.targetId === profile.team);
    return matches && (includeCompleted || assignment.statusByProfile?.[profile.id] !== 'complete');
  });
}

function assignmentMatchesActivity(assignment, activityKey, metadata) {
  const assignmentActivity = assignment.activity || '';
  const missionId = metadata?.missionId || '';
  if (assignmentActivity === activityKey) return true;
  if (assignmentActivity === 'earth' && missionId === 'earth-observer') return true;
  if (assignmentActivity.startsWith('science:') && missionId) {
    return PRIMARY_MISSIONS.find((mission) => mission.id === missionId)?.action === assignmentActivity;
  }
  if (assignmentActivity === 'planting' && activityKey.includes('planting')) return true;
  if (assignmentActivity === 'assembly' && activityKey.includes('assembly')) return true;
  if (assignmentActivity.startsWith('quiz:') && activityKey.startsWith('quiz:')) {
    return activityKey.includes(assignmentActivity.split(':')[1]);
  }
  return false;
}

function markMatchingAssignments(profile, activityKey, metadata) {
  matchingAssignments(profile, true).forEach((assignment) => {
    if (!assignmentMatchesActivity(assignment, activityKey, metadata)) return;
    assignment.statusByProfile = assignment.statusByProfile || {};
    assignment.statusByProfile[profile.id] = 'complete';
  });
}

function completeMission(payload) {
  const profile = activeProfile();
  const mission = PRIMARY_MISSIONS.find((item) => item.id === payload.missionId);
  if (!profile || !mission) return;
  const alreadyComplete = Boolean(profile.missionProgress[mission.id]?.completedAt);
  const xp = alreadyComplete ? Math.max(10, Math.round((payload.xp || 80) * 0.2)) : (payload.xp || 80);
  profile.xp += xp;
  profile.missionProgress[mission.id] = {
    completedAt: Date.now(),
    score: payload.score ?? null,
    prediction: cleanNotebookValue(payload.prediction),
    control: cleanNotebookValue(payload.control),
    evidence: payload.evidence || '',
    explanation: payload.explanation || '',
    reflection: cleanNotebookValue(payload.reflection),
    attempts: (profile.missionProgress[mission.id]?.attempts || 0) + 1
  };
  profile.notebookEntries.unshift({
    id: `note-${Date.now().toString(36)}-${mission.id}`,
    missionId: mission.id,
    title: cleanNotebookValue(payload.title || missionTitle(mission), 160),
    prediction: cleanNotebookValue(payload.prediction),
    control: cleanNotebookValue(payload.control),
    observation: cleanNotebookValue(payload.evidence),
    explanation: cleanNotebookValue(payload.explanation),
    reflection: cleanNotebookValue(payload.reflection),
    curriculumStrand: mission.curriculum.strand,
    curriculumTheme: mission.curriculum.theme,
    inquirySkills: mission.curriculum.skills,
    completedAt: Date.now()
  });
  profile.notebookEntries = profile.notebookEntries.slice(0, 80);
  (payload.vocabulary || []).forEach((word) => uniquePush(profile.vocabulary, word));
  (payload.discoveries || []).forEach((item) => uniquePush(profile.discoveries, item));
  if (payload.badge) uniquePush(profile.badges, payload.badge);
  awardScienceMilestones(profile);
  logActivity(profile, {
    type: 'mission',
    activityKey: `science:${mission.id}`,
    missionId: mission.id,
    title: missionTitle(mission),
    score: payload.score ?? null,
    completed: true
  });
  markMatchingAssignments(profile, mission.action, {
    missionId: mission.id
  });
  savePrimaryState();
  showToast(text('mission_complete', { title: missionTitle(mission), xp }));
  if (payload.badge && !alreadyComplete) {
    window.setTimeout(() => showToast(text('badge_earned', { badge: payload.badge })), 900);
  }
  rerenderOpenOverlay();
}

function recordActivity(payload) {
  const profile = activeProfile();
  if (!profile || !payload) return;
  const key = String(payload.activityKey || 'activity');
  const missionId = key.includes('space-seed-lab')
    ? 'space-seed-lab'
    : key.startsWith('assembly:')
      ? 'station-engineer'
      : payload.metadata?.missionId || null;

  if (payload.completed) {
    const mission = PRIMARY_MISSIONS.find((item) => item.id === missionId);
    const alreadyComplete = mission && profile.missionProgress[mission.id]?.completedAt;
    const xp = alreadyComplete ? 12 : payload.activityType === 'assembly' ? 120 : 90;
    profile.xp += xp;
    if (mission) {
      profile.missionProgress[mission.id] = {
        completedAt: Date.now(),
        score: payload.score ?? null,
        attempts: (profile.missionProgress[mission.id]?.attempts || 0) + 1
      };
    }
    (payload.achievements || []).forEach((badge) => uniquePush(profile.badges, badge));
  }
  logActivity(profile, {
    type: payload.activityType || 'activity',
    activityKey: key,
    title: key,
    score: payload.score ?? null,
    completed: payload.completed === true
  });
  markMatchingAssignments(profile, key, payload.metadata || {});
  savePrimaryState();
  rerenderOpenOverlay();
}

function recordEarthObservation() {
  const profile = activeProfile();
  if (!profile || profile.missionProgress['earth-observer']?.completedAt) return;
  completeMission({
    missionId: 'earth-observer',
    xp: 60,
    badge: locale() === 'zh-Hant' ? '藍色星球觀察員' : 'Blue Planet Observer',
    vocabulary: locale() === 'zh-Hant'
      ? ['大氣層', '海洋', '自轉']
      : ['atmosphere', 'ocean', 'rotation'],
    discoveries: [locale() === 'zh-Hant'
      ? '從太空可看到海洋、雲層和薄薄的大氣層。'
      : 'Oceans, clouds and the thin atmosphere are visible from space.'],
    prediction: locale() === 'zh-Hant' ? '我預測從太空可看到地球表面的不同特徵。' : 'I predicted that different features of Earth would be visible from space.',
    control: locale() === 'zh-Hant' ? '觀察海洋、雲層和地球邊緣。' : 'Observe the oceans, clouds and edge of Earth.',
    evidence: locale() === 'zh-Hant' ? '我看到藍色海洋、白色雲層和薄薄的大氣層。' : 'I saw blue oceans, white clouds and a thin atmosphere.',
    explanation: locale() === 'zh-Hant' ? '顏色和形狀讓我們分辨地球表面及大氣層。' : 'Colours and shapes help us identify Earth’s surface and atmosphere.'
  });
}

function recordQuizAnswer(payload) {
  const profile = activeProfile();
  if (!profile || !payload?.questionId) return;
  profile.quizHistory.unshift({
    questionId: payload.questionId,
    spacecraftId: payload.spacecraftId || '',
    difficulty: payload.difficulty || '',
    correct: payload.correct === true,
    topicKey: payload.topicKey || '',
    selectedAnswer: payload.selectedAnswer || '',
    correctAnswer: payload.correctAnswer || '',
    explanation: payload.explanation || '',
    at: Date.now()
  });
  profile.quizHistory = profile.quizHistory.slice(0, PRIMARY_MAX_LOG);
  profile.xp += payload.correct ? 12 : 3;
  savePrimaryState();
}

function attachQuizExplanation(questionId, explanation) {
  const profile = activeProfile();
  const answer = profile?.quizHistory.find((item) => item.questionId === questionId);
  if (!answer) return;
  answer.explanation = String(explanation || '').trim().slice(0, 1000);
  savePrimaryState();
}

function recordQuizSummary(payload) {
  const profile = activeProfile();
  if (!profile) return;
  const accuracy = payload.total > 0 ? payload.correct / payload.total : 0;
  profile.xp += Math.round(30 + accuracy * 70);
  if (accuracy >= 0.8) {
    uniquePush(profile.badges, locale() === 'zh-Hant' ? '證據探索者' : 'Evidence Explorer');
  }
  logActivity(profile, {
    type: 'quiz',
    activityKey: `quiz:${payload.spacecraftId}:${payload.difficulty}`,
    title: `${payload.spacecraftId} ${payload.difficulty}`,
    score: payload.score,
    correct: payload.correct,
    total: payload.total,
    completed: true
  });
  markMatchingAssignments(profile, `quiz:${payload.spacecraftId}:${payload.difficulty}`, {});
  savePrimaryState();
  rerenderOpenOverlay();
}

function revisionQuestionIds(spacecraftId) {
  const latest = new Map();
  activeProfile()?.quizHistory.forEach((answer) => {
    if (answer.spacecraftId !== spacecraftId || latest.has(answer.questionId)) return;
    latest.set(answer.questionId, answer.correct);
  });
  return Array.from(latest.entries())
    .filter(([, correct]) => !correct)
    .map(([questionId]) => questionId);
}

function adaptiveProfile(spacecraftId) {
  const history = activeProfile()?.quizHistory.filter((item) => item.spacecraftId === spacecraftId) || [];
  const topicCounts = {};
  history.filter((item) => !item.correct && item.topicKey).forEach((item) => {
    topicCounts[item.topicKey] = (topicCounts[item.topicKey] || 0) + 1;
  });
  return {
    ageBand: activeProfile()?.ageBand || 'junior',
    revisionIds: revisionQuestionIds(spacecraftId),
    focusTopics: Object.entries(topicCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([topic]) => topic)
  };
}

function missionUnlocked(profile, index) {
  if (index === 0) return true;
  const mission = PRIMARY_MISSIONS[index];
  const assigned = matchingAssignments(profile).some((assignment) => (
    assignmentMatchesActivity(assignment, mission.action, { missionId: mission.id })
  ));
  return assigned || Boolean(profile.missionProgress[PRIMARY_MISSIONS[index - 1].id]?.completedAt);
}

function renderMissionCard(profile, mission, index) {
  const complete = Boolean(profile.missionProgress[mission.id]?.completedAt);
  const unlocked = missionUnlocked(profile, index);
  const assigned = matchingAssignments(profile).some((assignment) => (
    assignmentMatchesActivity(assignment, mission.action, { missionId: mission.id })
  ));
  const status = complete ? text('complete') : assigned ? text('assigned') : unlocked ? text('launch') : text('locked');
  return `
    <button class="primary-mission-card ${complete ? 'is-complete' : ''} ${unlocked ? '' : 'is-locked'}"
            type="button" data-primary-launch="${escapeHtml(mission.action)}"
            ${unlocked ? '' : 'disabled'}>
      <span class="primary-mission-card__icon" aria-hidden="true">${mission.icon}</span>
      <span class="primary-mission-card__copy">
        <strong>${escapeHtml(missionTitle(mission))}</strong>
        <span>${escapeHtml(missionDescription(mission))}</span>
        <span class="primary-curriculum-chip">${escapeHtml(strandText(mission.curriculum.strand))}</span>
      </span>
      <span class="primary-status-chip">${complete ? '✓ ' : ''}${escapeHtml(status)}</span>
    </button>`;
}

function collectionItems(profile) {
  const badges = profile.badges.map((value) => ({ icon: '🏅', title: value, type: text('badges') }));
  const words = profile.vocabulary.map((value) => ({ icon: '🔤', title: value, type: text('science_words') }));
  const discoveries = profile.discoveries.map((value) => ({ icon: '🔎', title: value, type: text('collections') }));
  return badges.concat(words, discoveries).slice(0, 12);
}

function renderNotebookEntry(entry, pupilName = '') {
  const title = entry.title || entry.missionId || text('notebook');
  const mission = PRIMARY_MISSIONS.find((item) => item.id === entry.missionId);
  const strand = entry.curriculumStrand || mission?.curriculum?.strand;
  const theme = Array.isArray(entry.curriculumTheme)
    ? entry.curriculumTheme[locale() === 'zh-Hant' ? 1 : 0]
    : curriculumTheme(mission);
  const skills = Array.isArray(entry.inquirySkills) ? entry.inquirySkills : mission?.curriculum?.skills || [];
  const reflection = entry.reflection
    ? `<div><strong>${text('pupil_note')}</strong><p>${escapeHtml(entry.reflection)}</p></div>`
    : '';
  return `
    <details class="primary-notebook-entry">
      <summary>
        <span aria-hidden="true">📓</span>
        <span><strong>${escapeHtml(title)}</strong>${pupilName ? `<small>${escapeHtml(pupilName)}</small>` : ''}<small>${escapeHtml(text('completed_on', { value: formatPrimaryDate(entry.completedAt) }))}</small></span>
      </summary>
      <div class="primary-notebook-entry__body">
        ${strand ? `<div class="primary-notebook-entry__curriculum"><strong>${text('curriculum_strand')}</strong><p>${escapeHtml(strandText(strand))} · ${escapeHtml(theme)}</p><small>${text('inquiry_skills')}: ${escapeHtml(skills.map(skillText).join(' · '))}</small></div>` : ''}
        <div><strong>${text('prediction')}</strong><p>${escapeHtml(entry.prediction || text('none'))}</p></div>
        <div><strong>${text('fair_test')}</strong><p>${escapeHtml(entry.control || text('none'))}</p></div>
        <div><strong>${text('observation')}</strong><p>${escapeHtml(entry.observation || text('none'))}</p></div>
        <div><strong>${text('explanation')}</strong><p>${escapeHtml(entry.explanation || text('none'))}</p></div>
        ${reflection}
      </div>
    </details>`;
}

function renderAssignmentTile(assignment, profile, allowLaunch) {
  const complete = assignment.statusByProfile?.[profile.id] === 'complete';
  const targetProfiles = primaryState.profiles.filter((candidate) => (
    assignment.targetType === 'all'
    || (assignment.targetType === 'profile' && assignment.targetId === candidate.id)
    || (assignment.targetType === 'team' && assignment.targetId === candidate.team)
  ));
  const completedProfiles = targetProfiles.filter((candidate) => (
    assignment.statusByProfile?.[candidate.id] === 'complete'
  )).length;
  const displayedComplete = allowLaunch
    ? complete
    : targetProfiles.length > 0 && completedProfiles === targetProfiles.length;
  const targetLabel = assignment.targetType === 'all'
    ? text('all_explorers')
    : assignment.targetType === 'team'
      ? teamText(assignment.targetId)
      : primaryState.profiles.find((candidate) => candidate.id === assignment.targetId)?.name || text('none');
  return `
    <article class="primary-assignment-tile">
      <div class="primary-assignment-tile__header">
        <strong>${escapeHtml(assignment.title)}</strong>
        <span class="primary-status-chip">${displayedComplete ? `✓ ${text('complete')}` : text('assigned')}</span>
      </div>
      ${allowLaunch ? '' : `<p>${escapeHtml(targetLabel)} · ${escapeHtml(text('completion_summary', { complete: completedProfiles, total: targetProfiles.length }))}</p>`}
      ${assignment.due ? `<p>${escapeHtml(text('due', { value: assignment.due }))}</p>` : ''}
      ${allowLaunch && !complete ? `<button class="primary-button primary-button--accent" type="button" data-primary-launch="${escapeHtml(assignment.activity)}">${text('launch')}</button>` : ''}
    </article>`;
}

function renderPassport() {
  const profile = activeProfile();
  const level = profileLevelValue(profile);
  const completedMissions = Object.values(profile.missionProgress).filter((item) => item?.completedAt).length;
  const collection = collectionItems(profile);
  const assignments = matchingAssignments(profile);
  const weeklyComplete = Math.min(2, weeklyInvestigationCount(profile));
  return `
    <div class="primary-passport-grid">
      <div class="primary-card primary-profile-hero">
        <div class="primary-profile-hero__avatar" aria-hidden="true">${profile.avatar}</div>
        <div>
          <p class="primary-kicker">${escapeHtml(teamText(profile.team))}</p>
          <h3>${escapeHtml(profile.name)}</h3>
        </div>
        <div class="primary-profile-hero__meta">
          <span class="primary-chip">${text('level', { value: level })}</span>
          <span class="primary-chip">${text(profile.ageBand)}</span>
        </div>
        <div class="primary-xp-track" style="--primary-xp:${Math.round(xpInLevel(profile) / PRIMARY_LEVEL_XP * 100)}%"><span></span></div>
        <small>${text('xp_to_level', { value: PRIMARY_LEVEL_XP - xpInLevel(profile) })}</small>
        <div class="primary-stat-grid">
          <article><strong>${completedMissions}</strong><span>${text('missions')}</span></article>
          <article><strong>${profile.badges.length}</strong><span>${text('badges')}</span></article>
          <article><strong>${profile.vocabulary.length}</strong><span>${text('science_words')}</span></article>
          <article><strong>${profile.notebookEntries.length}</strong><span>${text('notebook_entries')}</span></article>
        </div>
        <div class="primary-weekly-goal" role="button" tabindex="0" data-primary-narration="APP-006">
          <div><strong>${text('weekly_goal')}</strong><span>${text('weekly_goal_progress', { complete: weeklyComplete, total: 2 })}</span></div>
          <div class="primary-xp-track" style="--primary-xp:${weeklyComplete / 2 * 100}%"><span></span></div>
          <small>${text('weekly_goal_help')}</small>
        </div>
        <div class="primary-section-heading"><div><h3>${text('assignments')}</h3></div></div>
        <div class="primary-assignment-list">
          ${assignments.length
            ? assignments.map((assignment) => renderAssignmentTile(assignment, profile, true)).join('')
            : `<div class="primary-empty">${text('no_assignments')}</div>`}
        </div>
      </div>

      <div>
        <section class="primary-card">
          <div class="primary-section-heading">
            <div><p class="primary-kicker">${text('story_progression')}</p><h3>${text('mission_map')}</h3><p>${text('mission_map_help')}</p></div>
          </div>
          <div class="primary-mission-path">
            ${PRIMARY_MISSIONS.map((mission, index) => renderMissionCard(profile, mission, index)).join('')}
          </div>
        </section>
        <section class="primary-card" style="margin-top:18px">
          <div class="primary-section-heading"><div><h3>${text('notebook')}</h3><p>${text('notebook_help')}</p></div></div>
          <div class="primary-notebook-list">${profile.notebookEntries.length
            ? profile.notebookEntries.slice(0, 6).map((entry) => renderNotebookEntry(entry)).join('')
            : `<div class="primary-empty">${text('no_notebook')}</div>`}</div>
        </section>
        <section class="primary-card" style="margin-top:18px">
          <div class="primary-section-heading"><div><h3>${text('collections')}</h3></div></div>
          ${collection.length ? `<div class="primary-collection-grid">${collection.map((item) => `
            <article class="primary-collection-item"><span class="primary-collection-item__icon" aria-hidden="true">${item.icon}</span><div><strong>${escapeHtml(item.title)}</strong><span>${escapeHtml(item.type)}</span></div></article>
          `).join('')}</div>` : `<div class="primary-empty">${text('no_collection')}</div>`}
        </section>
      </div>
    </div>`;
}

function teacherTabs() {
  return `
    <nav class="primary-tabs" aria-label="${text('teacher_title')}">
      <button type="button" data-primary-tab="profiles" aria-selected="${teacherTab === 'profiles'}">${text('profiles')}</button>
      <button type="button" data-primary-tab="assignments" aria-selected="${teacherTab === 'assignments'}">${text('assignment_tab')}</button>
      <button type="button" data-primary-tab="notebooks" aria-selected="${teacherTab === 'notebooks'}">${text('notebook')}</button>
      <button type="button" data-primary-tab="reports" aria-selected="${teacherTab === 'reports'}">${text('reports')}</button>
      <button type="button" data-primary-tab="curriculum" aria-selected="${teacherTab === 'curriculum'}">${text('curriculum')}</button>
    </nav>`;
}

function renderProfilesTab() {
  return `
    <div class="primary-dashboard-grid">
      <section class="primary-card">
        <p class="primary-kicker">${text('add_profile')}</p>
        <h3>${text('add_profile')}</h3>
        <form class="primary-form-grid" data-primary-add-profile style="margin-top:14px">
          <label class="primary-form-grid__wide">${text('pupil_name')}<input name="name" maxlength="24" required placeholder="Nova"></label>
          <label>${text('avatar')}<select name="avatar"><option>🧑‍🚀</option><option>👩‍🚀</option><option>👨‍🚀</option><option>🛰️</option><option>🌟</option><option>🚀</option></select></label>
          <label>${text('age_band')}<select name="ageBand"><option value="junior">${text('junior')}</option><option value="senior">${text('senior')}</option></select></label>
          <label class="primary-form-grid__wide">${text('team')}<select name="team"><option value="orion">${text('team_orion')}</option><option value="luna">${text('team_luna')}</option><option value="aurora">${text('team_aurora')}</option></select></label>
          <button class="primary-button primary-button--accent primary-form-grid__wide" type="submit">${text('add')}</button>
        </form>
      </section>
      <section class="primary-card">
        <div class="primary-section-heading"><div><h3>${text('profiles')}</h3><p>${text('explorer_count', { value: primaryState.profiles.length })}</p></div></div>
        <div class="primary-profile-list">${primaryState.profiles.map((profile) => `
          <article class="primary-profile-tile">
            <div class="primary-profile-tile__header"><div class="primary-profile-tile__identity"><span aria-hidden="true">${profile.avatar}</span><div><strong>${escapeHtml(profile.name)}</strong><p>${text(profile.ageBand)} · ${escapeHtml(teamText(profile.team))}</p></div></div><span class="primary-chip">${text('level', { value: profileLevelValue(profile) })}</span></div>
            <button class="primary-button ${profile.id === primaryState.activeProfileId ? 'primary-button--accent' : 'primary-button--quiet'}" type="button" data-primary-switch="${escapeHtml(profile.id)}" ${profile.id === primaryState.activeProfileId ? 'disabled' : ''}>${profile.id === primaryState.activeProfileId ? text('active') : text('switch')}</button>
          </article>`).join('')}</div>
      </section>
      <section class="primary-card primary-dashboard-grid__wide primary-local-data-card">
        <div>
          <p class="primary-kicker">${text('local_only_title')}</p>
          <h3>${text('local_only_title')}</h3>
          <p>${text('local_only_help')}</p>
          <p><small>${text('backup_help')}</small></p>
        </div>
        <div class="primary-button-row">
          <button class="primary-button primary-button--accent" type="button" data-primary-backup>${text('export_backup')}</button>
          <label class="primary-button primary-button--quiet primary-file-button">${text('restore_backup')}<input type="file" accept="application/json,.json" data-primary-restore></label>
        </div>
      </section>
    </div>`;
}

function renderCurriculumTab() {
  return `
    <section class="primary-card">
      <div class="primary-section-heading"><div><p class="primary-kicker">Hong Kong Science (Primary 1–6) · 2025</p><h3>${text('curriculum_title')}</h3><p>${text('curriculum_help')}</p></div></div>
      <div class="primary-curriculum-grid">${Object.entries(HK_CURRICULUM_STRANDS).map(([key]) => {
        const missions = PRIMARY_MISSIONS.filter((mission) => mission.curriculum.strand === key);
        return `<article class="primary-curriculum-card"><span class="primary-curriculum-card__icon" aria-hidden="true">${key === 'life' ? '🌱' : key === 'matter' ? '⚡' : key === 'earth' ? '🌍' : '🛠️'}</span><h4>${escapeHtml(strandText(key))}</h4><p>${text('linked_missions', { value: missions.length })}</p><ul>${missions.map((mission) => `<li><strong>${escapeHtml(missionTitle(mission))}</strong><span>${escapeHtml(curriculumTheme(mission))}</span></li>`).join('')}</ul></article>`;
      }).join('')}</div>
    </section>`;
}

function assignmentTargetOptions() {
  return [
    `<option value="all:all">${text('all_explorers')}</option>`,
    `<option value="team:orion">${text('team_orion')}</option>`,
    `<option value="team:luna">${text('team_luna')}</option>`,
    `<option value="team:aurora">${text('team_aurora')}</option>`,
    ...primaryState.profiles.map((profile) => `<option value="profile:${escapeHtml(profile.id)}">${escapeHtml(profile.name)}</option>`)
  ].join('');
}

function renderAssignmentsTab() {
  return `
    <div class="primary-dashboard-grid">
      <section class="primary-card">
        <p class="primary-kicker">${text('create_assignment')}</p>
        <h3>${text('create_assignment')}</h3>
        <form class="primary-form-grid" data-primary-add-assignment style="margin-top:14px">
          <label class="primary-form-grid__wide">${text('activity')}<select name="activity">${ACTIVITY_OPTIONS.map(([value, label]) => `<option value="${value}">${label}</option>`).join('')}</select></label>
          <label class="primary-form-grid__wide">${text('target')}<select name="target">${assignmentTargetOptions()}</select></label>
          <label class="primary-form-grid__wide">${text('due_date')}<input type="date" name="due"></label>
          <button class="primary-button primary-button--accent primary-form-grid__wide" type="submit">${text('assign')}</button>
        </form>
      </section>
      <section class="primary-card">
        <div class="primary-section-heading"><div><h3>${text('assignment_tab')}</h3></div></div>
        <div class="primary-assignment-list">${primaryState.assignments.length
          ? primaryState.assignments.map((assignment) => renderAssignmentTile(assignment, activeProfile(), false)).join('')
          : `<div class="primary-empty">${text('no_class_assignments')}</div>`}</div>
      </section>
    </div>`;
}

function profileReport(profile) {
  const answers = profile.quizHistory;
  const correct = answers.filter((answer) => answer.correct).length;
  const topics = {};
  answers.filter((answer) => !answer.correct && answer.topicKey).forEach((answer) => {
    topics[answer.topicKey] = (topics[answer.topicKey] || 0) + 1;
  });
  const topTopicKey = Object.entries(topics).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
  const completedMissionIds = Object.entries(profile.missionProgress)
    .filter(([, progress]) => progress?.completedAt)
    .map(([missionId]) => missionId);
  const completedStrands = [...new Set(completedMissionIds.map((missionId) => (
    PRIMARY_MISSIONS.find((mission) => mission.id === missionId)?.curriculum?.strand
  )).filter(Boolean))];
  return {
    profile,
    level: profileLevelValue(profile),
    missions: Object.values(profile.missionProgress).filter((item) => item?.completedAt).length,
    notebookEntries: profile.notebookEntries.length,
    accuracy: answers.length ? Math.round(correct / answers.length * 100) : 0,
    topTopic: topicLabel(topTopicKey),
    completedStrands
  };
}

function renderNotebooksTab() {
  const entries = primaryState.profiles.flatMap((profile) => (
    profile.notebookEntries.map((entry) => ({ profile, entry }))
  )).sort((a, b) => Number(b.entry.completedAt) - Number(a.entry.completedAt));
  return `
    <section class="primary-card">
      <div class="primary-section-heading"><div><h3>${text('notebook')}</h3><p>${text('notebook_help')}</p></div></div>
      <div class="primary-notebook-list">${entries.length
        ? entries.map(({ profile, entry }) => renderNotebookEntry(entry, `${profile.avatar} ${profile.name}`)).join('')
        : `<div class="primary-empty">${text('no_notebook')}</div>`}</div>
    </section>`;
}

function renderReportsTab() {
  const reports = primaryState.profiles.map(profileReport);
  const strandCounts = Object.keys(HK_CURRICULUM_STRANDS).map((strand) => ({
    strand,
    count: reports.filter((report) => report.completedStrands.includes(strand)).length
  }));
  return `
    <section class="primary-card">
      <div class="primary-section-heading"><div><h3>${text('reports')}</h3><p>${text('report_help')}</p><p class="primary-local-status">🔒 ${text('local_only_title')}</p></div><button class="primary-button primary-button--accent" type="button" data-primary-export>${text('export_csv')}</button></div>
      <div class="primary-strand-summary">${strandCounts.map(({ strand, count }) => `<article><strong>${count}/${reports.length}</strong><span>${escapeHtml(strandText(strand))}</span></article>`).join('')}</div>
      <div class="primary-report-table-wrap"><table class="primary-report-table"><thead><tr><th>${text('pupil')}</th><th>${text('level', { value: '' })}</th><th>XP</th><th>${text('missions')}</th><th>${text('curriculum')}</th><th>${text('notebook_entries')}</th><th>${text('accuracy')}</th><th>${text('top_misconception')}</th></tr></thead><tbody>
        ${reports.map((report) => `<tr><td>${report.profile.avatar} ${escapeHtml(report.profile.name)}</td><td>${report.level}</td><td>${report.profile.xp}</td><td>${report.missions}</td><td>${escapeHtml(report.completedStrands.map(strandText).join(' · ') || text('none'))}</td><td>${report.notebookEntries}</td><td>${report.accuracy}%</td><td>${escapeHtml(report.topTopic)}</td></tr>`).join('')}
      </tbody></table></div>
    </section>`;
}

function renderTeacher() {
  const body = teacherTab === 'assignments'
    ? renderAssignmentsTab()
    : teacherTab === 'notebooks'
      ? renderNotebooksTab()
    : teacherTab === 'reports'
      ? renderReportsTab()
    : teacherTab === 'curriculum'
      ? renderCurriculumTab()
      : renderProfilesTab();
  return teacherTabs() + body;
}

function rerenderOpenOverlay() {
  if (!overlay || overlay.hidden) return;
  overlayContent.innerHTML = primaryOverlayMode === 'teacher'
    ? renderTeacher()
    : renderPassport();
}

function openOverlay(mode) {
  const teacherMode = mode === 'teacher';
  if (teacherMode && !teacherAccessAllowed) {
    console.warn('TEACHER_ACCESS_DENIED');
    return false;
  }
  primaryOverlayMode = teacherMode ? 'teacher' : 'passport';
  overlayTitle.textContent = text(teacherMode ? 'teacher_title' : 'passport_title');
  overlayEyebrow.textContent = text(teacherMode ? 'teacher_eyebrow' : 'passport_eyebrow');
  overlayClose.setAttribute('aria-label', text('close'));
  overlayContent.innerHTML = primaryOverlayMode === 'teacher'
    ? renderTeacher()
    : renderPassport();
  overlay.hidden = false;
  appRoot.dataset.primaryOverlay = 'open';
  profileButton.setAttribute('aria-expanded', String(primaryOverlayMode === 'passport'));
  classroomButton.setAttribute('aria-expanded', String(teacherMode));
  window.setTimeout(() => {
    overlayClose?.focus();
  }, 50);
  return true;
}

function closeOverlay() {
  if (!overlay || overlay.hidden) return;
  overlay.hidden = true;
  appRoot.dataset.primaryOverlay = 'closed';
  profileButton.setAttribute('aria-expanded', 'false');
  classroomButton.setAttribute('aria-expanded', 'false');
}

function createProfile(form) {
  const formData = new FormData(form);
  const name = String(formData.get('name') || '').trim().slice(0, 24);
  if (!name) return;
  const profile = normalizeProfile({
    id: `explorer-${Date.now().toString(36)}`,
    name,
    avatar: String(formData.get('avatar') || '🧑‍🚀'),
    ageBand: formData.get('ageBand') === 'senior' ? 'senior' : 'junior',
    team: String(formData.get('team') || 'orion'),
    xp: 0
  });
  primaryState.profiles.push(profile);
  primaryState.activeProfileId = profile.id;
  savePrimaryState();
  showToast(text('profile_created', { name: profile.name }));
  rerenderOpenOverlay();
}

function createAssignment(form) {
  const formData = new FormData(form);
  const activity = String(formData.get('activity') || ACTIVITY_OPTIONS[0][0]);
  const [targetType, targetId] = String(formData.get('target') || 'all:all').split(':');
  const activityLabel = ACTIVITY_OPTIONS.find(([value]) => value === activity)?.[1] || activity;
  primaryState.assignments.unshift({
    id: `assignment-${Date.now().toString(36)}`,
    title: activityLabel,
    activity,
    targetType,
    targetId,
    due: String(formData.get('due') || ''),
    createdAt: Date.now(),
    statusByProfile: {}
  });
  savePrimaryState();
  showToast(text('assignment_created'));
  rerenderOpenOverlay();
}

function exportReports() {
  const rows = [
    ['Pupil', 'Team', 'Age band', 'Level', 'XP', 'Missions', 'Curriculum strands', 'Notebook entries', 'Quiz accuracy', 'Focus topic', 'Latest investigation', 'Latest curriculum strand', 'Latest curriculum theme', 'Latest prediction', 'Latest fair test', 'Latest observation', 'Latest explanation', 'Latest pupil note'],
    ...primaryState.profiles.map((profile) => {
      const report = profileReport(profile);
      const latest = profile.notebookEntries[0] || {};
      return [
        profile.name,
        profile.team,
        profile.ageBand,
        report.level,
        profile.xp,
        report.missions,
        report.completedStrands.map(strandText).join(' | '),
        report.notebookEntries,
        `${report.accuracy}%`,
        report.topTopic,
        latest.title || '',
        latest.curriculumStrand ? strandText(latest.curriculumStrand) : '',
        Array.isArray(latest.curriculumTheme) ? latest.curriculumTheme[locale() === 'zh-Hant' ? 1 : 0] : '',
        latest.prediction || '',
        latest.control || '',
        latest.observation || '',
        latest.explanation || '',
        latest.reflection || ''
      ];
    })
  ];
  const csv = rows.map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(',')).join('\n');
  if (typeof window.AeroLearning?.exportReport === 'function') {
    window.AeroLearning.exportReport(`\uFEFF${csv}`);
    return;
  }
  const blob = new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `space-explorer-class-report-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function exportLocalBackup() {
  const payload = JSON.stringify({
    product: 'space-explorer',
    schemaVersion: 1,
    exportedAt: new Date().toISOString(),
    classroom: primaryState
  }, null, 2);
  if (typeof window.AeroLearning?.exportBackup === 'function') {
    window.AeroLearning.exportBackup(payload);
  } else {
    const blob = new Blob([payload], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `space-explorer-local-backup-${new Date().toISOString().slice(0, 10)}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  showToast(text('backup_ready'));
}

function restoreLocalBackup(file) {
  if (!file || file.size > 2_000_000) {
    showToast(text('backup_invalid'));
    return;
  }
  const reader = new FileReader();
  reader.addEventListener('load', () => {
    try {
      const parsed = JSON.parse(String(reader.result || ''));
      const classroom = parsed?.product === 'space-explorer' && parsed?.schemaVersion === 1
        ? parsed.classroom
        : null;
      if (!classroom || !Array.isArray(classroom.profiles) || classroom.profiles.length === 0) throw new Error('INVALID_BACKUP');
      if (!window.confirm(text('restore_warning'))) return;
      const profiles = classroom.profiles.map(normalizeProfile);
      primaryState = {
        version: 1,
        activeProfileId: profiles.some((profile) => profile.id === classroom.activeProfileId)
          ? classroom.activeProfileId
          : profiles[0].id,
        profiles,
        assignments: Array.isArray(classroom.assignments) ? classroom.assignments : []
      };
      savePrimaryState();
      showToast(text('backup_restored'));
      rerenderOpenOverlay();
    } catch (_error) {
      showToast(text('backup_invalid'));
    }
  });
  reader.addEventListener('error', () => showToast(text('backup_invalid')));
  reader.readAsText(file);
}

function launchActivity(action) {
  closeOverlay();
  if (typeof window.aeroLaunchPrimaryActivity === 'function') {
    window.aeroLaunchPrimaryActivity(action);
  } else {
    showToast('Activity launcher is still preparing.');
  }
}

profileButton?.addEventListener('click', () => {
  openOverlay('passport');
  window.dispatchEvent(new CustomEvent('aero-narration-request', {
    detail: { clipId: 'APP-005' }
  }));
});
classroomButton?.addEventListener('click', () => {
  if (teacherAccessAllowed) openOverlay('teacher');
});
overlayClose?.addEventListener('click', closeOverlay);
overlay?.addEventListener('click', (event) => {
  if (event.target.closest('[data-primary-close]')) closeOverlay();
  const narrationTarget = event.target.closest('[data-primary-narration]');
  if (narrationTarget) {
    window.dispatchEvent(new CustomEvent('aero-narration-request', {
      detail: { clipId: narrationTarget.dataset.primaryNarration }
    }));
    return;
  }
  const tabButton = event.target.closest('[data-primary-tab]');
  if (tabButton) {
    if (!teacherAccessAllowed) return;
    teacherTab = tabButton.dataset.primaryTab;
    rerenderOpenOverlay();
    return;
  }
  const profileSwitch = event.target.closest('[data-primary-switch]');
  if (profileSwitch) {
    if (!teacherAccessAllowed) return;
    const selected = primaryState.profiles.find((profile) => profile.id === profileSwitch.dataset.primarySwitch);
    if (!selected) return;
    primaryState.activeProfileId = selected.id;
    savePrimaryState();
    showToast(text('profile_switched', { name: selected.name }));
    rerenderOpenOverlay();
    return;
  }
  const launchButton = event.target.closest('[data-primary-launch]');
  if (launchButton && !launchButton.disabled) {
    launchActivity(launchButton.dataset.primaryLaunch);
    return;
  }
  if (event.target.closest('[data-primary-export]') && teacherAccessAllowed) exportReports();
  if (event.target.closest('[data-primary-backup]') && teacherAccessAllowed) exportLocalBackup();
});

overlay?.addEventListener('change', (event) => {
  if (event.target.matches('[data-primary-restore]')) {
    if (teacherAccessAllowed) restoreLocalBackup(event.target.files?.[0]);
    event.target.value = '';
  }
});

overlay?.addEventListener('submit', (event) => {
  const teacherForm = event.target.matches(
    '[data-primary-add-profile], [data-primary-add-assignment]'
  );
  if (teacherForm && !teacherAccessAllowed) {
    event.preventDefault();
    closeOverlay();
    console.warn('TEACHER_ACTION_DENIED');
    return;
  }
  if (event.target.matches('[data-primary-add-profile]')) {
    event.preventDefault();
    createProfile(event.target);
  } else if (event.target.matches('[data-primary-add-assignment]')) {
    event.preventDefault();
    createAssignment(event.target);
  }
});

window.addEventListener('keydown', (event) => {
  const narrationTarget = event.target.closest?.('[data-primary-narration]');
  if (narrationTarget && (event.key === 'Enter' || event.key === ' ')) {
    event.preventDefault();
    window.dispatchEvent(new CustomEvent('aero-narration-request', {
      detail: { clipId: narrationTarget.dataset.primaryNarration }
    }));
    return;
  }
  if (event.key === 'Escape' && overlay && !overlay.hidden) closeOverlay();
});

window.addEventListener('message', (event) => {
  if (event.data?.type !== 'aero-primary-event') return;
  if (event.data.kind === 'mission-complete') completeMission(event.data.payload || {});
});

window.addEventListener('aero-locale-change', () => {
  updateProfileChip();
  rerenderOpenOverlay();
});

window.AeroPrimary = {
  getActiveProfile: () => ({ ...activeProfile() }),
  getAgeBand: () => activeProfile()?.ageBand || 'junior',
  getAdaptiveProfile: adaptiveProfile,
  getRevisionQuestionIds: revisionQuestionIds,
  recordActivity,
  recordEarthObservation,
  recordQuizAnswer,
  attachQuizExplanation,
  recordQuizSummary,
  completeMission,
  openPassport: () => openOverlay('passport'),
  openTeacher: () => openOverlay('teacher'),
  closeOverlay,
  showToast
};

updateProfileChip();
console.log('AERO_PRIMARY_READY', primaryState.profiles.length);
