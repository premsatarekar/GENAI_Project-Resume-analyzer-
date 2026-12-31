import { ApiError } from '../utils/ApiError.js';
import { generateText } from './aiService.js';
import {
  AnswerFormatError,
  PROMPT_VERSION,
  buildAnswerPrompt,
  parseAnswer,
} from './promptService.js';

const MAX_ATTEMPTS = 2;

const RETRY_HINT =
  '\n\nYour previous reply was not valid. Reply again with ONLY the JSON object described in the instructions.';

export const generateAnswer = async ({
  technology,
  experienceLevel,
  answerSections,
  questionText,
}) => {
  const { systemPrompt, userPrompt } = buildAnswerPrompt({
    technology,
    experienceLevel,
    answerSections,
    questionText,
  });

  const usage = { inputTokens: 0, outputTokens: 0 };
  let model = '';

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    const result = await generateText({
      systemPrompt,
      userPrompt: attempt === 1 ? userPrompt : `${userPrompt}${RETRY_HINT}`,
      expectJson: true,
    });

    model = result.model;
    usage.inputTokens += result.usage.inputTokens;
    usage.outputTokens += result.usage.outputTokens;

    try {
      const sections = parseAnswer(result.text, answerSections);
      return { sections, model, usage, promptVersion: PROMPT_VERSION };
    } catch (error) {
      // Sirf format ki galti pe dobara koshish, baaki error seedha upar
      if (!(error instanceof AnswerFormatError)) {
        throw error;
      }
      console.error(`AI answer format invalid (attempt ${attempt}):`, error.message);
    }
  }

  throw new ApiError(
    502,
    'AI returned an answer in the wrong format. Please try again.'
  );
};