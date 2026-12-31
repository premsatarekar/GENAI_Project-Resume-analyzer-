import { GoogleGenAI } from '@google/genai';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';

const client = new GoogleGenAI({ apiKey: env.AI_API_KEY });

// Kam temperature = jawab zyada consistent, kam "creative"
const TEMPERATURE = 0.4;

// Promise ko ek time limit do. Time khatam hone par error code 'AI_TIMEOUT' aayega
const withTimeout = (promise, ms) => {
  let timer;

  const timeout = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const error = new Error('AI request timed out');
      error.code = 'AI_TIMEOUT';
      reject(error);
    }, ms);
  });

  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
};

// Provider ke error ko user ke liye saaf ApiError me badlo
const mapProviderError = (error) => {
  if (error instanceof ApiError) {
    return error;
  }

  // Asli error sirf server console me, user ko nahi dikhana
  console.error('AI provider error:', error?.status ?? '', error?.message ?? error);

  if (error?.code === 'AI_TIMEOUT') {
    return new ApiError(504, 'AI took too long to respond. Please try again.');
  }

  const status = error?.status;

  if (status === 429) {
    return new ApiError(
      503,
      'AI service is busy right now. Please try again in a minute.'
    );
  }

  if (status === 400 || status === 401 || status === 403 || status === 404) {
    return new ApiError(
      502,
      'AI service is not configured correctly. Please contact support.'
    );
  }

  return new ApiError(502, 'AI service failed. Please try again.');
};

export const generateText = async ({
  systemPrompt,
  userPrompt,
  expectJson = false,
}) => {
  try {
    const response = await withTimeout(
      client.models.generateContent({
        model: env.AI_MODEL,
        contents: userPrompt,
        config: {
          systemInstruction: systemPrompt,
          temperature: TEMPERATURE,
          maxOutputTokens: env.AI_MAX_OUTPUT_TOKENS,
          ...(expectJson && { responseMimeType: 'application/json' }),
        },
      }),
      env.AI_TIMEOUT_MS
    );

    const text = response.text;

    // Khaali jawab (safety filter ya limit ki wajah se ho sakta hai)
    if (!text || !text.trim()) {
      throw new ApiError(502, 'AI returned an empty answer. Please try again.');
    }

    return {
      text,
      model: env.AI_MODEL,
      usage: {
        inputTokens: response.usageMetadata?.promptTokenCount ?? 0,
        outputTokens: response.usageMetadata?.candidatesTokenCount ?? 0,
      },
    };
  } catch (error) {
    throw mapProviderError(error);
  }
};