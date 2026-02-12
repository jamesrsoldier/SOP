import Anthropic from '@anthropic-ai/sdk'

// Lazy initialization — avoids build failures when env vars aren't set
const anthropic = process.env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null

export function getClaudeClient(): Anthropic {
  if (!anthropic) {
    throw new Error('ANTHROPIC_API_KEY is not configured')
  }
  return anthropic
}
