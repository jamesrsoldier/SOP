import Anthropic from '@anthropic-ai/sdk'

const anthropic = process.env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null

export interface GapAnalysisResult {
  overallScore: number
  missingSections: string[]
  vagueSteps: string[]
  missingRoles: string[]
  missingTools: string[]
  missingDecisions: string[]
  missingExceptions: string[]
  missingTiming: string[]
  improvements: string[]
  strengths: string[]
}

const GAP_ANALYSIS_PROMPT = `You are an expert SOP auditor. Review this existing document against professional SOP standards. Identify:
- Missing sections (purpose, scope, definitions, roles, RACI, prerequisites, steps, exceptions, quality assurance, closing)
- Vague steps that lack specificity
- Missing role assignments
- Missing tool/system references
- Missing decision points that should be explicit
- Missing exception handling
- Missing timing estimates
- Score overall completeness 0-100

Return ONLY valid JSON matching this exact structure:
{
  "overallScore": number,
  "missingSections": ["string"],
  "vagueSteps": ["string"],
  "missingRoles": ["string"],
  "missingTools": ["string"],
  "missingDecisions": ["string"],
  "missingExceptions": ["string"],
  "missingTiming": ["string"],
  "improvements": ["string"],
  "strengths": ["string"]
}

Do NOT include any text outside the JSON object. Do NOT wrap it in markdown code fences.

DOCUMENT:
`

export async function analyzeDocumentGaps(documentText: string): Promise<GapAnalysisResult> {
  if (!anthropic) {
    throw new Error('ANTHROPIC_API_KEY is not configured')
  }

  const message = await anthropic.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 4096,
    messages: [
      {
        role: 'user',
        content: GAP_ANALYSIS_PROMPT + documentText.slice(0, 50000),
      },
    ],
  })

  const textBlock = message.content.find((block) => block.type === 'text')
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('No text response from Claude')
  }

  let jsonStr = textBlock.text.trim()
  if (jsonStr.startsWith('```')) {
    jsonStr = jsonStr.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '')
  }

  try {
    return JSON.parse(jsonStr) as GapAnalysisResult
  } catch {
    throw new Error('Failed to parse gap analysis response. The AI returned an invalid format. Please try again.')
  }
}
