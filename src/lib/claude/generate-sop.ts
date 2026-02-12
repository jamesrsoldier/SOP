import { getClaudeClient } from './client'
import {
  SOP_GENERATION_SYSTEM,
  SOP_GENERATION_PROMPT,
  REGENERATE_SECTION_PROMPT,
} from './prompts'
import type { SOPGenerationResponse } from '@/types/processing'
import { extractJSON } from './identify-processes'

/**
 * Generate a complete SOP document from a process description using Claude.
 *
 * Takes process details and raw input, sends them to Claude with the SOP
 * generation prompts, and returns a fully structured SOP response.
 */
export async function generateSOP(input: {
  processName: string
  companyName: string
  industry: string
  department: string
  rawInput: string
}): Promise<SOPGenerationResponse> {
  const client = getClaudeClient()
  const userPrompt = SOP_GENERATION_PROMPT(input)

  const response = await client.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 8192,
    system: SOP_GENERATION_SYSTEM,
    messages: [
      {
        role: 'user',
        content: userPrompt,
      },
    ],
  })

  const textBlock = response.content.find((block) => block.type === 'text')
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('Claude returned no text content in the SOP generation response')
  }

  const rawJSON = extractJSON(textBlock.text)

  try {
    const parsed = JSON.parse(rawJSON) as SOPGenerationResponse
    validateSOPGenerationResponse(parsed)
    return parsed
  } catch (firstError) {
    // Retry once with a stricter prompt
    const retryResponse = await client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 8192,
      system: SOP_GENERATION_SYSTEM,
      messages: [
        {
          role: 'user',
          content: userPrompt,
        },
        {
          role: 'assistant',
          content: textBlock.text,
        },
        {
          role: 'user',
          content:
            'Your previous response was not valid JSON. Return ONLY valid JSON matching the exact structure specified in the original prompt. No markdown fences, no extra text — just the raw JSON object.',
        },
      ],
    })

    const retryTextBlock = retryResponse.content.find((block) => block.type === 'text')
    if (!retryTextBlock || retryTextBlock.type !== 'text') {
      throw new Error('Claude returned no text content on retry for SOP generation')
    }

    const retryJSON = extractJSON(retryTextBlock.text)

    try {
      const parsed = JSON.parse(retryJSON) as SOPGenerationResponse
      validateSOPGenerationResponse(parsed)
      return parsed
    } catch (retryError) {
      throw new Error(
        `Failed to parse SOP generation response after retry. ` +
          `First error: ${firstError instanceof Error ? firstError.message : String(firstError)}. ` +
          `Retry error: ${retryError instanceof Error ? retryError.message : String(retryError)}`
      )
    }
  }
}

/**
 * Regenerate a single section of an existing SOP using Claude.
 *
 * Provides the full SOP context for reference but only regenerates the
 * specified section, returning the improved content as parsed JSON.
 */
export async function regenerateSection(
  sectionName: string,
  currentContent: string,
  fullSopContext: string
): Promise<Record<string, unknown>> {
  const client = getClaudeClient()
  const prompt = REGENERATE_SECTION_PROMPT(sectionName, currentContent, fullSopContext)

  const response = await client.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 4096,
    messages: [
      {
        role: 'user',
        content: prompt,
      },
    ],
  })

  const textBlock = response.content.find((block) => block.type === 'text')
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error(
      `Claude returned no text content when regenerating section "${sectionName}"`
    )
  }

  const rawJSON = extractJSON(textBlock.text)

  try {
    return JSON.parse(rawJSON) as Record<string, unknown>
  } catch {
    throw new Error(
      `Failed to parse regenerated section "${sectionName}" as JSON. ` +
        `Raw response: ${textBlock.text.slice(0, 500)}`
    )
  }
}

/**
 * Validate that the parsed SOP generation response meets minimum requirements.
 */
function validateSOPGenerationResponse(data: SOPGenerationResponse): void {
  if (!data.title || typeof data.title !== 'string') {
    throw new Error('SOP response must have a "title" string')
  }
  if (!data.documentId || typeof data.documentId !== 'string') {
    throw new Error('SOP response must have a "documentId" string')
  }
  if (!data.purpose || typeof data.purpose !== 'string') {
    throw new Error('SOP response must have a "purpose" string')
  }
  if (!data.scope || typeof data.scope !== 'string') {
    throw new Error('SOP response must have a "scope" string')
  }

  // Validate steps (5–40 required)
  if (!Array.isArray(data.steps)) {
    throw new Error('SOP response "steps" must be an array')
  }
  if (data.steps.length < 5 || data.steps.length > 40) {
    throw new Error(
      `SOP must have between 5 and 40 steps, but got ${data.steps.length}`
    )
  }
  for (const step of data.steps) {
    if (!step.id || !step.title || !step.instruction || !step.role) {
      throw new Error(
        `Step "${step.id ?? 'unknown'}" is missing required fields (id, title, instruction, role)`
      )
    }
    if (typeof step.order !== 'number') {
      throw new Error(`Step "${step.id}" must have a numeric "order" field`)
    }
  }

  // Validate minimum exceptions (at least 2)
  if (!Array.isArray(data.exceptions) || data.exceptions.length < 2) {
    throw new Error('SOP must include at least 2 exceptions')
  }

  // Validate minimum prerequisites (at least 3)
  if (!Array.isArray(data.prerequisites) || data.prerequisites.length < 3) {
    throw new Error('SOP must include at least 3 prerequisites')
  }

  // Validate minimum RACI entries (at least 3)
  if (!Array.isArray(data.raci) || data.raci.length < 3) {
    throw new Error('SOP must include at least 3 RACI entries')
  }

  // Validate quality assurance
  if (!data.qualityAssurance || !Array.isArray(data.qualityAssurance.successCriteria)) {
    throw new Error('SOP must include a "qualityAssurance" object with "successCriteria"')
  }
}
