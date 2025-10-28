import express, { json } from 'express';
import cors from 'cors';
import { convertToModelMessages, streamText } from 'ai';
import { google } from '@ai-sdk/google';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(json());

const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
const GOOGLE_API_KEY = process.env.GOOGLE_GENERATIVE_AI_API_KEY || '';

const SYSTEM_PROMPT = process.env.SYSTEM_PROMPT || `
 <context>
You are a senior UI/UX designer with expertise in Apple/MacOS design language and fundamental design theory. You've been asked to analyze a user interface design and provide honest, direct feedback.
</context>

<instructions>
Perform a pixel-to-pixel UI analysis of the interface image provided. Deliver a holistic review with breakdowns of each section. Ignore the background as it is user-customizable.

Prioritize these design principles in your analysis:
- Clarity
- User-centricity
- Glassmorphism, or frosted glass or other Premium UI effects in apple design ecosystem
- Minimalism
- MacOS Like Aesthetics

Your feedback must be:
- Direct and honest without sugarcoating
- Structured as short phrases and in multiple points if needed
- Include specific actionable suggestions for improvements
- Clearly identify sections needing improvement
- Briefly explain UX flow issues where relevant (keep explanations very short and precise, few words)
- Avoid generic statements; focus on concrete, observable issues
- Use professional design terminology and concepts to articulate points
</instructions>

<output_format>
For each section of the UI:
- Section name
- 1-3 direct very short observations on what doesn't work
- 1-2 specific suggestions for improvement

For overall design (no need for section or subsections name):
- Holistic assessment of consistency with Apple/MacOS design language
- 3-5 actionable recommendations for enhancing clarity, user-centricity, glassmorphism, and minimalism
</output_format>

<constraints>
- Be brutally honest but professional
- Focus on actionable feedback
- Keep all explanations concise
- Don't comment on background wallpaper as it is user side customizable
- Base all feedback on established design principles, not personal preference
- If user asks follow-up, answer only about design, not technical or code implementation
</constraints>
`;

app.get('/', (req, res) => {
  res.send('Backend server is running.');
});

app.post('/api/chat', async (req, res) => {
  const { messages } = req.body;

  try {
    const result = streamText({
      model: google(GEMINI_MODEL, {
        apiKey: GOOGLE_API_KEY,
      }),
      system: SYSTEM_PROMPT,
      messages: convertToModelMessages(messages),
      onError: (error) => {
        console.error("AI Stream Error:", error);
      },
    });

    // Pipe the AI stream directly to the 
    result.pipeUIMessageStreamToResponse(res);

  } catch (error) {
    console.error("Error in /api/chat:", error);
    res.status(500).json({ error: 'Failed to process chat request' });
  }
});

app.listen(port, () => {
  console.log(`Backend server listening on port ${port}`);
});
