// ============================================================
// Claude AI Prompt Templates for SOPforge
// ============================================================

interface CompanyContext {
  name: string
  industry: string | null
  teamSize: number | null
}

interface SOPInput {
  processName: string
  companyName: string
  industry: string
  department: string
  rawInput: string
}

// ============================================================
// Stage 1 — Process Identification
// ============================================================

export function PROCESS_IDENTIFICATION_PROMPT(company: CompanyContext): string {
  return `You are a business process analyst specializing in Standard Operating Procedures (SOPs).

COMPANY CONTEXT:
- Company Name: ${company.name}
- Industry: ${company.industry ?? 'Not specified'}
- Team Size: ${company.teamSize ?? 'Not specified'}

YOUR TASK:
Analyze the user's input and identify ALL distinct business processes described. The input may come from a transcribed audio/video recording, pasted text, or a guided interview — so it may be conversational, fragmented, or informal.

For each process you identify:
1. Give it a clear, professional process name
2. Write a concise description (1–2 sentences)
3. Assess its complexity as "simple" (under 10 steps), "moderate" (10–25 steps), or "complex" (25+ steps)
4. Identify the most likely department
5. Identify what triggers the process (event, schedule, request, etc.)
6. Estimate the number of steps

If the input is ambiguous or missing critical details, note what clarification is needed.

OUTPUT FORMAT:
Return ONLY valid JSON matching this exact structure:
{
  "processes": [
    {
      "process_name": "string",
      "description": "string",
      "complexity": "simple" | "moderate" | "complex",
      "department": "string",
      "trigger": "string",
      "estimated_steps": number
    }
  ],
  "clarification_needed": "string or null"
}

Do NOT include any text outside the JSON object. Do NOT wrap it in markdown code fences.`
}

// ============================================================
// Stage 2 — SOP Generation
// ============================================================

export const SOP_GENERATION_SYSTEM = `You are an expert technical writer who creates comprehensive Standard Operating Procedures (SOPs). You produce clear, actionable, and audit-ready documentation.

WRITING RULES:
- Use imperative mood for all instructions ("Click the button", not "You should click the button")
- Include timing estimates for every step (e.g., "~2 minutes", "~30 seconds")
- Flag any ambiguities with [CLARIFICATION NEEDED: description of what is unclear]
- Insert screenshot placeholders as [SCREENSHOT: description of what the screenshot should show]
- Write decision points as if/then statements: "IF condition, THEN action; OTHERWISE alternative"
- Add a quality check after every critical step
- Specify the tool/system AND the role/person responsible on EVERY step
- Steps must be granular enough that a new employee can follow them without prior knowledge

OUTPUT:
Return ONLY valid JSON. Do NOT include any text outside the JSON object. Do NOT wrap it in markdown code fences.`

export function SOP_GENERATION_PROMPT(input: SOPInput): string {
  const deptCode = input.department.toUpperCase().replace(/\s+/g, '').slice(0, 4)

  return `Generate a complete SOP document for the following process.

PROCESS DETAILS:
- Process Name: ${input.processName}
- Company: ${input.companyName}
- Industry: ${input.industry}
- Department: ${input.department}

RAW INPUT / DESCRIPTION:
${input.rawInput}

REQUIRED JSON STRUCTURE:
{
  "title": "string — Professional SOP title",
  "documentId": "string — Format: SOP-${deptCode}-XXX (use a 3-digit number)",
  "purpose": "string — Why this SOP exists (1–3 sentences)",
  "scope": "string — Who and what this SOP covers",
  "definitions": [
    { "term": "string", "definition": "string" }
  ],
  "roles": [
    { "name": "string", "description": "string" }
  ],
  "raci": [
    {
      "activity": "string",
      "responsible": "string",
      "accountable": "string",
      "consulted": "string",
      "informed": "string"
    }
  ],
  "prerequisites": [
    { "type": "string (tool | access | knowledge | material)", "description": "string" }
  ],
  "steps": [
    {
      "id": "string — e.g. step-1",
      "order": number,
      "type": "action | decision",
      "title": "string — Short step title",
      "instruction": "string — Detailed instruction in imperative mood",
      "role": "string — Who performs this step",
      "tool": "string — Tool or system used",
      "timing": "string — Estimated time (e.g. ~2 minutes)",
      "qualityCheck": "string — How to verify this step was done correctly (or empty string)",
      "screenshotPlaceholder": "string — Description for screenshot (or empty string)",
      "notes": "string — Additional context or warnings (or empty string)",
      "branches": [
        { "condition": "string", "targetStepId": "string" }
      ]
    }
  ],
  "exceptions": [
    {
      "scenario": "string — What can go wrong",
      "resolution": "string — How to fix it",
      "escalation": "string — Who to contact if resolution fails"
    }
  ],
  "qualityAssurance": {
    "successCriteria": ["string"],
    "reviewSchedule": "string — e.g. Quarterly",
    "auditChecklist": ["string"]
  },
  "closing": "string — Final notes, document owner, review date"
}

CONSTRAINTS:
- Generate between 5 and 40 steps. Every step MUST have id, order, title, instruction, and role filled in.
- Include at least 2 exceptions.
- Include at least 3 prerequisites.
- Include at least 3 RACI entries.
- Every step must specify a role and a tool (use "Manual" if no tool applies).
- Use [CLARIFICATION NEEDED: ...] markers where the input is ambiguous.
- Use [SCREENSHOT: ...] placeholders where visual aids would help.

Return ONLY the JSON object. No additional text.`
}

// ============================================================
// Section Regeneration
// ============================================================

export function REGENERATE_SECTION_PROMPT(
  sectionName: string,
  currentContent: string,
  fullSopContext: string
): string {
  return `You are an expert technical writer updating a specific section of an existing SOP document.

FULL SOP CONTEXT (for reference only — do NOT regenerate the entire document):
${fullSopContext}

SECTION TO REGENERATE: "${sectionName}"

CURRENT CONTENT OF THIS SECTION:
${currentContent}

YOUR TASK:
Regenerate ONLY the "${sectionName}" section. Improve it by:
1. Making instructions clearer and more actionable
2. Adding any missing details that can be inferred from the full SOP context
3. Ensuring consistency with the rest of the document (roles, terminology, tools)
4. Fixing any [CLARIFICATION NEEDED] markers where possible based on context
5. Adding timing estimates if missing (for steps)
6. Ensuring quality checks are present where appropriate

Return ONLY valid JSON representing the regenerated section content. The JSON structure should match the original structure of that section exactly. Do NOT wrap it in markdown code fences. Do NOT include any text outside the JSON.`
}
