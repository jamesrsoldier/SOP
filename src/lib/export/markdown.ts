import type { SOP, SOPContent, SOPStep } from '@/types/database'

function escapePipe(str: string): string {
  return str.replace(/\|/g, '\\|')
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '--'
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function generateMarkdown(sop: SOP): string {
  const content: SOPContent = sop.content
  const lines: string[] = []

  // Header
  lines.push(`# ${sop.title}`)
  lines.push('')
  const meta: string[] = []
  if (sop.document_id) meta.push(`**Document ID:** ${sop.document_id}`)
  meta.push(`**Version:** ${sop.version}`)
  if (sop.process_owner) meta.push(`**Owner:** ${sop.process_owner}`)
  meta.push(`**Published:** ${formatDate(sop.published_at || sop.updated_at)}`)
  if (sop.review_date) meta.push(`**Next Review:** ${formatDate(sop.review_date)}`)
  lines.push(meta.join(' | '))
  lines.push('')
  lines.push('---')
  lines.push('')

  // 1. Purpose
  if (content.purpose) {
    lines.push('## 1. Purpose')
    lines.push('')
    lines.push(content.purpose)
    lines.push('')
  }

  // 2. Scope
  if (content.scope) {
    lines.push('## 2. Scope')
    lines.push('')
    lines.push(content.scope)
    lines.push('')
  }

  // 3. Definitions
  const defs = content.definitions ?? []
  if (defs.length > 0) {
    lines.push('## 3. Definitions')
    lines.push('')
    lines.push('| Term | Definition |')
    lines.push('|------|-----------|')
    defs.forEach((d) => {
      lines.push(`| ${escapePipe(d.term)} | ${escapePipe(d.definition)} |`)
    })
    lines.push('')
  }

  // 4. Roles
  const roles = content.roles ?? []
  if (roles.length > 0) {
    lines.push('## 4. Roles & Responsibilities')
    lines.push('')
    lines.push('| Role | Description |')
    lines.push('|------|-----------|')
    roles.forEach((r) => {
      lines.push(`| ${escapePipe(r.name)} | ${escapePipe(r.description)} |`)
    })
    lines.push('')
  }

  // 5. RACI
  const raci = content.raci ?? []
  if (raci.length > 0) {
    lines.push('## 5. RACI Matrix')
    lines.push('')
    lines.push('| Activity | Responsible | Accountable | Consulted | Informed |')
    lines.push('|----------|------------|------------|----------|---------|')
    raci.forEach((r) => {
      lines.push(`| ${escapePipe(r.activity)} | ${escapePipe(r.responsible)} | ${escapePipe(r.accountable)} | ${escapePipe(r.consulted)} | ${escapePipe(r.informed)} |`)
    })
    lines.push('')
  }

  // 6. Prerequisites
  const prereqs = content.prerequisites ?? []
  if (prereqs.length > 0) {
    lines.push('## 6. Prerequisites')
    lines.push('')
    prereqs.forEach((p) => {
      lines.push(`- **[${p.type}]** ${p.description}`)
    })
    lines.push('')
  }

  // 7. Process Steps
  const steps = content.steps ?? []
  if (steps.length > 0) {
    lines.push('## 7. Process Steps')
    lines.push('')
    const sorted = [...steps].sort((a, b) => a.order - b.order)
    sorted.forEach((step: SOPStep, i: number) => {
      const isDecision = step.type === 'decision'
      const prefix = isDecision ? '**[DECISION]**' : `**Step ${i + 1}:**`
      lines.push(`### ${prefix} ${step.title}`)
      lines.push('')
      lines.push(step.instruction)
      lines.push('')

      const meta: string[] = []
      if (step.role) meta.push(`Role: ${step.role}`)
      if (step.tool) meta.push(`Tool: ${step.tool}`)
      if (step.timing) meta.push(`Timing: ${step.timing}`)
      if (meta.length > 0) {
        lines.push(`> ${meta.join(' | ')}`)
        lines.push('')
      }

      if (step.qualityCheck) {
        lines.push(`> :white_check_mark: **VERIFY:** ${step.qualityCheck}`)
        lines.push('')
      }

      if (step.notes) {
        lines.push(`> *Note: ${step.notes}*`)
        lines.push('')
      }

      const branches = step.branches ?? []
      if (isDecision && branches.length > 0) {
        branches.forEach((branch) => {
          lines.push(`  - :arrow_right: IF ${branch.condition}`)
        })
        lines.push('')
      }
    })
  }

  // 8. Exceptions
  const exceptions = content.exceptions ?? []
  if (exceptions.length > 0) {
    lines.push('## 8. Exceptions & Edge Cases')
    lines.push('')
    exceptions.forEach((e) => {
      lines.push(`### ${e.scenario}`)
      lines.push('')
      lines.push(`**Resolution:** ${e.resolution}`)
      if (e.escalation) {
        lines.push(`**Escalation:** ${e.escalation}`)
      }
      lines.push('')
    })
  }

  // 9. Quality Assurance
  if (content.qualityAssurance) {
    lines.push('## 9. Quality Assurance')
    lines.push('')
    const criteria = content.qualityAssurance.successCriteria ?? []
    if (criteria.length > 0) {
      lines.push('**Success Criteria:**')
      criteria.forEach((c) => lines.push(`- ${c}`))
      lines.push('')
    }
    if (content.qualityAssurance.reviewSchedule) {
      lines.push(`**Review Schedule:** ${content.qualityAssurance.reviewSchedule}`)
      lines.push('')
    }
    const audit = content.qualityAssurance.auditChecklist ?? []
    if (audit.length > 0) {
      lines.push('**Audit Checklist:**')
      audit.forEach((a) => lines.push(`- ${a}`))
      lines.push('')
    }
  }

  // 10. Closing
  if (content.closing) {
    lines.push('## 10. Closing')
    lines.push('')
    lines.push(content.closing)
    lines.push('')
  }

  lines.push('---')
  lines.push(`*Generated by SOPForge on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}*`)
  lines.push('')

  return lines.join('\n')
}
