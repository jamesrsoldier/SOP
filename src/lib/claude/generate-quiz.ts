import { getClaudeClient } from './client'
import { extractJSON } from './identify-processes'
import type { QuizOutput } from '@/types/sop'
import type { SOPContent } from '@/types/database'

const QUIZ_SYSTEM = `You are a training and assessment specialist who creates quiz questions from Standard Operating Procedures.`

function buildQuizPrompt(content: SOPContent): string {
  const stepsText = [...content.steps]
    .sort((a, b) => a.order - b.order)
    .map((step) => {
      const prefix = step.type === 'decision' ? '[DECISION]' : `Step ${step.order}`
      const branches =
        (step.branches ?? []).length > 0
          ? ` Branches: ${(step.branches ?? []).map((b) => `IF ${b.condition}`).join('; ')}`
          : ''
      return `${prefix}: ${step.title} — ${step.instruction} (Role: ${step.role ?? 'N/A'}, Tool: ${step.tool ?? 'N/A'})${branches}`
    })
    .join('\n')

  const exceptionsText = (content.exceptions ?? [])
    .map((exc) => `- ${exc.scenario}: ${exc.resolution} (Escalation: ${exc.escalation ?? 'None'})`)
    .join('\n')

  const rolesText = (content.roles ?? []).map((r) => `- ${r.name}: ${r.description}`).join('\n')

  return `Generate 10-15 training quiz questions based on this SOP.

Mix of question types: 60% multiple_choice, 20% true_false, 20% scenario.
Test: step ordering, tool knowledge, decision logic, exception handling, role responsibility.
Every question must be answerable solely from the SOP content below.

Return ONLY valid JSON matching this exact structure:
{
  "questions": [
    {
      "id": "q1",
      "type": "multiple_choice" | "true_false" | "scenario",
      "question": "string",
      "options": ["string", ...],
      "correctAnswer": "string (must match one of the options exactly)",
      "explanation": "string"
    }
  ]
}

For true_false questions, options should be ["True", "False"].
For multiple_choice and scenario, provide 4 options.

Do NOT include any text outside the JSON object. Do NOT wrap it in markdown code fences.

SOP PURPOSE: ${content.purpose}
SOP SCOPE: ${content.scope}

ROLES:
${rolesText}

STEPS:
${stepsText}

EXCEPTIONS:
${exceptionsText}

QUALITY CRITERIA:
${(content.qualityAssurance?.successCriteria ?? []).join('; ') || 'None specified'}`
}

export async function generateQuiz(content: SOPContent): Promise<QuizOutput> {
  const client = getClaudeClient()

  const response = await client.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 8192,
    system: QUIZ_SYSTEM,
    messages: [
      {
        role: 'user',
        content: buildQuizPrompt(content),
      },
    ],
  })

  const textBlock = response.content.find((block) => block.type === 'text')
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('Claude returned no text content for quiz generation')
  }

  const rawJSON = extractJSON(textBlock.text)

  try {
    const parsed = JSON.parse(rawJSON) as QuizOutput
    validateQuizOutput(parsed)
    return parsed
  } catch (firstError) {
    const retryResponse = await client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 8192,
      system: QUIZ_SYSTEM,
      messages: [
        { role: 'user', content: buildQuizPrompt(content) },
        { role: 'assistant', content: textBlock.text },
        {
          role: 'user',
          content:
            'Your previous response was not valid JSON. Return ONLY valid JSON matching the exact structure specified. No markdown fences, no extra text — just the raw JSON object.',
        },
      ],
    })

    const retryTextBlock = retryResponse.content.find((block) => block.type === 'text')
    if (!retryTextBlock || retryTextBlock.type !== 'text') {
      throw new Error('Claude returned no text content on retry for quiz generation')
    }

    const retryJSON = extractJSON(retryTextBlock.text)

    try {
      const parsed = JSON.parse(retryJSON) as QuizOutput
      validateQuizOutput(parsed)
      return parsed
    } catch (retryError) {
      throw new Error(
        `Failed to parse quiz response after retry. ` +
          `First error: ${firstError instanceof Error ? firstError.message : String(firstError)}. ` +
          `Retry error: ${retryError instanceof Error ? retryError.message : String(retryError)}`
      )
    }
  }
}

function validateQuizOutput(data: QuizOutput): void {
  if (!Array.isArray(data.questions)) {
    throw new Error('Quiz "questions" field is not an array')
  }
  if (data.questions.length < 5) {
    throw new Error(`Quiz must have at least 5 questions, got ${data.questions.length}`)
  }
  if (data.questions.length > 20) {
    throw new Error(`Quiz has ${data.questions.length} questions — max is 20`)
  }
  for (const q of data.questions) {
    if (!q.id || typeof q.id !== 'string') {
      throw new Error('Each quiz question must have an "id" string')
    }
    if (!['multiple_choice', 'true_false', 'scenario'].includes(q.type)) {
      throw new Error(`Invalid question type "${q.type}"`)
    }
    if (!q.question || typeof q.question !== 'string') {
      throw new Error(`Question "${q.id}" must have a "question" string`)
    }
    if (!Array.isArray(q.options) || q.options.length < 2) {
      throw new Error(`Question "${q.id}" must have at least 2 options`)
    }
    if (!q.correctAnswer || typeof q.correctAnswer !== 'string') {
      throw new Error(`Question "${q.id}" must have a "correctAnswer" string`)
    }
  }
}
