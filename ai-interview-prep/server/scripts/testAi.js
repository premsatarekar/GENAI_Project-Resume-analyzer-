import { generateText } from '../src/services/aiService.js';

const run = async () => {
  console.log('Calling AI...');

  try {
    const result = await generateText({
      systemPrompt:
        'You are an experienced technical interviewer. Answer in simple English, in at most 3 sentences.',
      userPrompt: 'What is middleware in Express.js?',
    });

    console.log('\n--- Answer ---');
    console.log(result.text);
    console.log('\n--- Details ---');
    console.log('Model:', result.model);
    console.log('Tokens:', result.usage);
  } catch (error) {
    console.error('\nAI call failed');
    console.error('Status:', error.statusCode);
    console.error('Message:', error.message);
    process.exitCode = 1;
  }
};

run();
