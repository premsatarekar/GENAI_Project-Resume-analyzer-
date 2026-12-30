// Ek set me kitne questions (server jaisa hi)
export const MAX_QUESTIONS_PER_SET = 10;

// Ek user kitne sets bana sakta hai (server jaisa hi)
export const MAX_SETS_PER_USER = 50;

export const EXPERIENCE_LEVELS = ['fresher', 'junior', 'mid', 'senior'];

// Answer ke sections (server jaisa hi, isi order me)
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