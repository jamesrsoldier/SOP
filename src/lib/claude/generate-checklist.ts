import { getClaudeClient } from './client'
import { extractJSON } from './identify-processes'
import type { ChecklistOutput } from '@/types/sop'
import type { SOPContent } from '@/types/database'

const CHECKLIST_SYSTEM = `You are a process documentation specialist who converts detailed SOPs into scannable quick-reference checklists.`

function buildChecklistPrompt(content: SOPContent): string {
  const stepsText = [...content.steps]
    .sort((a, b) => a.order - b.order)
    .map((step) => {
      const prefix = step.type === 'decision' ? '[DECISION]' : `Step ${step.order}`
      return `${prefix}: ${step.title} — ${step.instruction} (Role: ${step.role ?? 'N/A'}, Tool: ${step.tool ?? 'N/A'})`
    })
    .join('\n')

  return `Convert the following SOP steps into a scannable quick-reference checklist. One action per line.
Use "□ [Action]" format. Include step numbers. No explanations. Max 35 items.
For decision points, indent the branch outcomes as substeps.

Return ONLY valid JSON matching this exact structure:
{"items": [{"text": "string", "isSubstep": boolean, "stepRef": "step-X"}]}

Do NOT include any text outside the JSON object. Do NOT wrap it in markdown code fences.

SOP TITLE: ${content.purpose ? content.purpose.slice(0, 100) : 'Untitled SOP'}

SOP STEPS:
${stepsText}`
}

export async function generateChecklist(content: SOPContent): Promise<ChecklistOutput> {
  const client = getClaudeClient()

  const response = await client.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 4096,
    system: CHECKLIST_SYSTEM,
    messages: [
      {
        role: 'user',
        content: buildChecklistPrompt(content),
      },
    ],
  })

  const textBlock = response.content.find((block) => block.type === 'text')
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('Claude returned no text content for checklist generation')
  }

  const rawJSON = extractJSON(textBlock.text)

  try {
    const parsed = JSON.parse(rawJSON) as ChecklistOutput
    validateChecklistOutput(parsed)
    return parsed
  } catch (firstError) {
    // Retry once with stricter prompt
    const retryResponse = await client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      system: CHECKLIST_SYSTEM,
      messages: [
        { role: 'user', content: buildChecklistPrompt(content) },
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
      throw new Error('Claude returned no text content on retry for checklist generation')
    }

    const retryJSON = extractJSON(retryTextBlock.text)

    try {
      const parsed = JSON.parse(retryJSON) as ChecklistOutput
      validateChecklistOutput(parsed)
      return parsed
    } catch (retryError) {
      throw new Error(
        `Failed to parse checklist response after retry. ` +
          `First error: ${firstError instanceof Error ? firstError.message : String(firstError)}. ` +
          `Retry error: ${retryError instanceof Error ? retryError.message : String(retryError)}`
      )
    }
  }
}

function validateChecklistOutput(data: ChecklistOutput): void {
  if (!Array.isArray(data.items)) {
    throw new Error('Checklist "items" field is not an array')
  }
  if (data.items.length === 0) {
    throw new Error('Checklist must have at least one item')
  }
  if (data.items.length > 35) {
    throw new Error(`Checklist has ${data.items.length} items — max is 35`)
  }
  for (const item of data.items) {
    if (!item.text || typeof item.text !== 'string') {
      throw new Error('Each checklist item must have a "text" string')
    }
    if (typeof item.isSubstep !== 'boolean') {
      throw new Error('Each checklist item must have an "isSubstep" boolean')
    }
  }
}
