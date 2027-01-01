export const ANSWERS_TEXT = {
  viewAnswers: 'View answers',
  viewAnswersAria: (title) => `View answers for ${title}`,
  detail: {
    back: 'Back to question sets',
    edit: 'Edit set',
    loading: 'Loading question set...',
    loadFailed: 'Could not load this question set',
    retry: 'Try again',
    notFoundTitle: 'Question set not found',
    questionsHeading: 'Questions and answers',
    disclaimer:
      'AI answers can contain mistakes. Please verify important details before using them in an interview.',
  },
  usage: {
    title: 'Daily usage',
    ariaLabel: 'Answers used today',
    summary: (used, limit) => `${used} of ${limit} answers used today`,
    resets: (time) => `Resets at ${time}`,
    exhausted: 'You have used all answers for today. They reset at the time below.',
  },
  generate: {
    button: (count) =>
      `Generate ${count} ${count === 1 ? 'answer' : 'answers'}`,
    starting: 'Starting...',
    allUpToDate: 'All answers are up to date',
    notEnough: (needed, remaining) =>
      `Generating all of them needs ${needed} answers but only ${remaining} are left today. Generate questions one by one instead.`,
    limitReached: 'Daily limit reached. You can generate again after the reset.',
    started: (count) =>
      `Generating ${count} ${count === 1 ? 'answer' : 'answers'}...`,
    someBusy: (count) => `${count} already in progress, skipped`,
    failed: 'Could not start generation. Please try again.',
  },
  card: {
    questionLabel: (number) => `Question ${number}`,
    notGenerated: 'No answer yet.',
    generating: 'Generating answer...',
    regenerating: 'Writing a new answer. The previous one is shown below.',
    failed: 'Generation failed.',
    outdated: 'This question was edited after the answer was written.',
    generate: 'Generate answer',
    regenerate: 'Regenerate',
    retry: 'Try again',
  },
  codeBlock: {
    label: 'Code',
    copy: 'Copy',
    copied: 'Copied',
    copyFailed: 'Could not copy the code',
  },
};