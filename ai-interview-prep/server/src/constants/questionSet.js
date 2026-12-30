// Ek set me kitne questions
export const MAX_QUESTIONS_PER_SET = 10;

// Ek user kitne sets bana sakta hai
export const MAX_SETS_PER_USER = 50;

// fresher: 0-1 saal, junior: 1-3, mid: 3-5, senior: 5+
export const EXPERIENCE_LEVELS = ['fresher', 'junior', 'mid', 'senior'];

// Answer ke sections. AI ko inhi ke hisaab se answer dena hoga
export const ANSWER_SECTION_KEYS = [
  'definition',
  'simpleExplanation',
  'howItWorks',
  'codeExample',
  'useCase',
  'interviewPoints',
];

// Kuch na chuno to ye sab sections milenge
export const DEFAULT_ANSWER_SECTIONS = [...ANSWER_SECTION_KEYS];