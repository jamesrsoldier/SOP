import { getClaudeClient } from './client'
import { PROCESS_IDENTIFICATION_PROMPT } from './prompts'
import type { ProcessIdentificationResponse } from '@/types/processing'

/**
 * Extract JSON from a Claude response that may contain markdown fences
 * or surrounding text.
 */
export function extractJSON(text: string): string {
  // Strip markdown code fences if present
  const fenceMatch = text.match(/```(?:json)?\s*\n?([\s\S]*?)\n?\s*```/)
  if (fenceMatch) {
    return fenceMatch[1].trim()
  }

  // Find the first { ... } block in the text
  const firstBrace = text.indexOf('{')
  const lastBrace = text.lastIndexOf('}')
  if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
    return text.slice(firstBrace, lastBrace + 1).trim()
  }

  // Return as-is and let JSON.parse handle the error
  return text.trim()
}

/**
 * Identify distinct business processes from raw user input using Claude.
 *
 * Sends the raw input (which may be transcribed audio, pasted text, or
 * guided-interview answers) to Claude for analysis and returns structured
 * process identification results.
 */
export async function identifyProcesses(
  rawInput: string,
  company: { name: string; industry: string | null; teamSize: number | null }
): Promise<ProcessIdentificationResponse> {
  const client = getClaudeClient()
  const systemPrompt = PROCESS_IDENTIFICATION_PROMPT(company)

  const response = await client.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 4096,
    system: systemPrompt,
    messages: [
      {
        role: 'user',
        content: rawInput,
      },
    ],
  })

  const textBlock = response.content.find((block) => block.type === 'text')
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('Claude returned no text content in the process identification response')
  }

  const rawJSON = extractJSON(textBlock.text)

  try {
    const parsed = JSON.parse(rawJSON) as ProcessIdentificationResponse
    validateProcessIdentificationResponse(parsed)
    return parsed
  } catch (firstError) {
    // Retry once with a stricter prompt
    const retryResponse = await client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: rawInput,
        },
        {
          role: 'assistant',
          content: textBlock.text,
        },
        {
          role: 'user',
          content:
            'Your previous response was not valid JSON. Return ONLY valid JSON matching the exact structure specified. No markdown fences, no extra text — just the raw JSON object.',
        },
      ],
    })

    const retryTextBlock = retryResponse.content.find((block) => block.type === 'text')
    if (!retryTextBlock || retryTextBlock.type !== 'text') {
      throw new Error(
        'Claude returned no text content on retry for process identification'
      )
    }

    const retryJSON = extractJSON(retryTextBlock.text)

    try {
      const parsed = JSON.parse(retryJSON) as ProcessIdentificationResponse
      validateProcessIdentificationResponse(parsed)
      return parsed
    } catch (retryError) {
      throw new Error(
        `Failed to parse process identification response after retry. ` +
          `First error: ${firstError instanceof Error ? firstError.message : String(firstError)}. ` +
          `Retry error: ${retryError instanceof Error ? retryError.message : String(retryError)}`
      )
    }
  }
}

/**
 * Basic validation to ensure the parsed response has the expected shape.
 */
function validateProcessIdentificationResponse(
  data: ProcessIdentificationResponse
): void {
  if (!Array.isArray(data.processes)) {
    throw new Error('Response "processes" field is not an array')
  }

  for (const process of data.processes) {
    if (!process.process_name || typeof process.process_name !== 'string') {
      throw new Error('Each process must have a "process_name" string')
    }
    if (!process.description || typeof process.description !== 'string') {
      throw new Error('Each process must have a "description" string')
    }
    if (!['simple', 'moderate', 'complex'].includes(process.complexity)) {
      throw new Error(
        `Invalid complexity "${process.complexity}" — must be "simple", "moderate", or "complex"`
      )
    }
    if (!process.department || typeof process.department !== 'string') {
      throw new Error('Each process must have a "department" string')
    }
    if (!process.trigger || typeof process.trigger !== 'string') {
      throw new Error('Each process must have a "trigger" string')
    }
    if (typeof process.estimated_steps !== 'number' || process.estimated_steps < 1) {
      throw new Error('Each process must have a positive "estimated_steps" number')
    }
  }
}
