import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
const MODEL = 'claude-sonnet-4-6';

/**
 * Full analysis: match score, gap analysis, tailored resume, cover letter, interview prep.
 */
export async function analyzeApplication({ jobText, resumeText, jobTitle = '', company = '' }) {
  console.log('[Claude] Starting full application analysis...');

  const systemPrompt = `You are an expert career coach, ATS optimization specialist, and professional resume writer.
Your job is to help candidates tailor their applications to maximize their chances of getting interviews.
Be specific, actionable, and honest. Always respond with valid JSON.`;

  const userPrompt = `Analyze this job application and provide a complete, tailored application package.

JOB DESCRIPTION:
${jobText}

CANDIDATE'S RESUME:
${resumeText}

Respond with a JSON object in exactly this structure:
{
  "analysis": {
    "matchScore": <number 0-100>,
    "summary": "<2-3 sentence overview of fit>",
    "strengths": ["<strength 1>", "<strength 2>", ...],
    "gaps": ["<gap/missing skill 1>", "<gap 2>", ...],
    "keywords": {
      "found": ["<ATS keyword found in resume>", ...],
      "missing": ["<important ATS keyword NOT in resume>", ...]
    },
    "recommendation": "<hire/maybe/stretch - one word plus brief explanation>"
  },
  "tailoredResume": "<Full rewritten resume in plain text, ATS-optimized. Use the candidate's real experience but rephrase bullets to match job keywords. Keep truthful - don't invent experience.>",
  "coverLetter": "<Professional cover letter, 3-4 paragraphs, specifically addressing this role at this company. Reference specific job requirements and match them to candidate's experience.>",
  "interviewPrep": {
    "likelyQuestions": [
      {
        "question": "<likely interview question>",
        "suggestedAnswer": "<STAR-format talking points based on candidate's actual experience>"
      }
    ],
    "keyTalkingPoints": ["<key thing to emphasize in interview>", ...],
    "questionsToAsk": ["<smart question candidate should ask interviewer>", ...]
  }
}`;

  const message = await client.messages.create({
    model: MODEL,
    max_tokens: 8192,
    messages: [{ role: 'user', content: userPrompt }],
    system: systemPrompt,
  });

  console.log('[Claude] Analysis complete. Usage:', message.usage);

  const content = message.content[0].text;

  // Extract JSON from response (handle markdown code blocks if present)
  const jsonMatch = content.match(/```(?:json)?\s*([\s\S]*?)\s*```/) || [null, content];
  const jsonStr = jsonMatch[1].trim();

  try {
    const result = JSON.parse(jsonStr);
    return result;
  } catch (err) {
    console.error('[Claude] Failed to parse JSON response:', err.message);
    console.error('[Claude] Raw response snippet:', content.slice(0, 500));
    throw new Error('AI returned malformed response. Please try again.');
  }
}
