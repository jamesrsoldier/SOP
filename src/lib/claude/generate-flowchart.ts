import { getClaudeClient } from './client'
import { extractJSON } from './identify-processes'
import type { FlowchartOutput } from '@/types/sop'
import type { SOPContent } from '@/types/database'

const FLOWCHART_SYSTEM = `You are a process visualization specialist who creates Mermaid flowcharts from Standard Operating Procedures.`

function buildFlowchartPrompt(content: SOPContent): string {
  const stepsText = [...content.steps]
    .sort((a, b) => a.order - b.order)
    .map((step) => {
      const branches =
        (step.branches ?? []).length > 0
          ? ` Branches: ${(step.branches ?? []).map((b) => `IF ${b.condition} → ${b.targetStepId}`).join('; ')}`
          : ''
      return `${step.id} [${step.type}]: ${step.title} (Role: ${step.role ?? 'N/A'})${branches}`
    })
    .join('\n')

  const stepCount = content.steps.length

  return `Generate a Mermaid flowchart (graph TD) from the following SOP steps.

RULES:
- Actions = rectangles, decisions = diamonds (use {Decision Text} syntax)
- Include role annotations as subgraph labels or node suffixes
- Show ALL branches from decision points
- Max 40 characters per node label — abbreviate if needed
- ${stepCount > 30 ? 'This SOP has many steps. Simplify to show only phases and key decision points.' : 'Include all steps.'}
- Use descriptive edge labels for decision branches (Yes/No or condition text)

Return ONLY valid JSON matching this exact structure:
{
  "mermaidCode": "graph TD\\n  A[Start] --> B[Step 1]\\n  ...",
  "description": "Brief description of the flowchart"
}

Do NOT include any text outside the JSON object. Do NOT wrap it in markdown code fences.

SOP STEPS:
${stepsText}`
}

export async function generateFlowchart(content: SOPContent): Promise<FlowchartOutput> {
  const client = getClaudeClient()

  const response = await client.messages.create({
    model: 'claude-sonnet-4-5-20250929',
    max_tokens: 4096,
    system: FLOWCHART_SYSTEM,
    messages: [
      {
        role: 'user',
        content: buildFlowchartPrompt(content),
      },
    ],
  })

  const textBlock = response.content.find((block) => block.type === 'text')
  if (!textBlock || textBlock.type !== 'text') {
    throw new Error('Claude returned no text content for flowchart generation')
  }

  const rawJSON = extractJSON(textBlock.text)

  try {
    const parsed = JSON.parse(rawJSON) as FlowchartOutput
    validateFlowchartOutput(parsed)
    return parsed
  } catch (firstError) {
    const retryResponse = await client.messages.create({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 4096,
      system: FLOWCHART_SYSTEM,
      messages: [
        { role: 'user', content: buildFlowchartPrompt(content) },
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
      throw new Error('Claude returned no text content on retry for flowchart generation')
    }

    const retryJSON = extractJSON(retryTextBlock.text)

    try {
      const parsed = JSON.parse(retryJSON) as FlowchartOutput
      validateFlowchartOutput(parsed)
      return parsed
    } catch (retryError) {
      throw new Error(
        `Failed to parse flowchart response after retry. ` +
          `First error: ${firstError instanceof Error ? firstError.message : String(firstError)}. ` +
          `Retry error: ${retryError instanceof Error ? retryError.message : String(retryError)}`
      )
    }
  }
}

function validateFlowchartOutput(data: FlowchartOutput): void {
  if (!data.mermaidCode || typeof data.mermaidCode !== 'string') {
    throw new Error('Flowchart response must have a "mermaidCode" string')
  }
  if (!data.mermaidCode.includes('graph') && !data.mermaidCode.includes('flowchart')) {
    throw new Error('Flowchart mermaidCode must contain a valid graph or flowchart definition')
  }
  if (!data.description || typeof data.description !== 'string') {
    throw new Error('Flowchart response must have a "description" string')
  }
}
