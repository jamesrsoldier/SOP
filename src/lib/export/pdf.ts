import type { SOP, SOPContent, SOPStep } from '@/types/database'

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '--'
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/\n/g, '<br>')
}

/**
 * Generates full SOP HTML suitable for PDF conversion.
 * The client can print this or it can be converted server-side.
 */
export function generatePDFHTML(sop: SOP): string {
  const content: SOPContent = sop.content
  const sections: string[] = []

  // Cover page
  sections.push(`
    <div style="page-break-after:always;display:flex;flex-direction:column;align-items:center;justify-content:center;min-height:90vh;text-align:center;">
      <p style="font-size:14px;color:#6B7280;letter-spacing:2px;text-transform:uppercase;margin-bottom:16px;">Standard Operating Procedure</p>
      <h1 style="font-size:32px;color:#10B981;margin:0 0 8px;font-weight:700;">${escapeHtml(sop.title)}</h1>
      ${sop.document_id ? `<p style="font-size:14px;color:#9CA3AF;margin:0 0 24px;">${escapeHtml(sop.document_id)}</p>` : ''}
      <div style="width:60px;height:2px;background:#10B981;margin:16px auto;"></div>
      <p style="font-size:13px;color:#6B7280;margin-top:24px;">
        Version ${sop.version} &middot; ${formatDate(sop.published_at || sop.updated_at)}
      </p>
      ${sop.process_owner ? `<p style="font-size:13px;color:#6B7280;">Owner: ${escapeHtml(sop.process_owner)}</p>` : ''}
      ${sop.review_date ? `<p style="font-size:13px;color:#6B7280;">Next Review: ${formatDate(sop.review_date)}</p>` : ''}
    </div>
  `)

  // Purpose
  if (content.purpose) {
    sections.push(`
      <h2 id="sec-1" style="color:#10B981;border-bottom:1px solid #E5E7EB;padding-bottom:6px;">1. Purpose</h2>
      <p>${escapeHtml(content.purpose)}</p>
    `)
  }

  // Scope
  if (content.scope) {
    sections.push(`
      <h2 id="sec-2" style="color:#10B981;border-bottom:1px solid #E5E7EB;padding-bottom:6px;">2. Scope</h2>
      <p>${escapeHtml(content.scope)}</p>
    `)
  }

  // Definitions
  const defs = content.definitions ?? []
  if (defs.length > 0) {
    sections.push(`
      <h2 id="sec-3" style="color:#10B981;border-bottom:1px solid #E5E7EB;padding-bottom:6px;">3. Definitions</h2>
      <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
        <thead>
          <tr style="background:#F3F4F6;">
            <th style="text-align:left;padding:8px;border:1px solid #E5E7EB;font-size:13px;">Term</th>
            <th style="text-align:left;padding:8px;border:1px solid #E5E7EB;font-size:13px;">Definition</th>
          </tr>
        </thead>
        <tbody>
          ${defs.map((d) => `
            <tr>
              <td style="padding:6px 8px;border:1px solid #E5E7EB;font-size:13px;font-weight:600;">${escapeHtml(d.term)}</td>
              <td style="padding:6px 8px;border:1px solid #E5E7EB;font-size:13px;">${escapeHtml(d.definition)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `)
  }

  // Roles
  const roles = content.roles ?? []
  if (roles.length > 0) {
    sections.push(`
      <h2 id="sec-4" style="color:#10B981;border-bottom:1px solid #E5E7EB;padding-bottom:6px;">4. Roles & Responsibilities</h2>
      <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
        <thead>
          <tr style="background:#F3F4F6;">
            <th style="text-align:left;padding:8px;border:1px solid #E5E7EB;font-size:13px;">Role</th>
            <th style="text-align:left;padding:8px;border:1px solid #E5E7EB;font-size:13px;">Description</th>
          </tr>
        </thead>
        <tbody>
          ${roles.map((r) => `
            <tr>
              <td style="padding:6px 8px;border:1px solid #E5E7EB;font-size:13px;font-weight:600;">${escapeHtml(r.name)}</td>
              <td style="padding:6px 8px;border:1px solid #E5E7EB;font-size:13px;">${escapeHtml(r.description)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `)
  }

  // RACI
  const raci = content.raci ?? []
  if (raci.length > 0) {
    sections.push(`
      <h2 id="sec-5" style="color:#10B981;border-bottom:1px solid #E5E7EB;padding-bottom:6px;">5. RACI Matrix</h2>
      <table style="width:100%;border-collapse:collapse;margin-bottom:16px;">
        <thead>
          <tr style="background:#F3F4F6;">
            <th style="text-align:left;padding:8px;border:1px solid #E5E7EB;font-size:13px;">Activity</th>
            <th style="text-align:left;padding:8px;border:1px solid #E5E7EB;font-size:13px;">R</th>
            <th style="text-align:left;padding:8px;border:1px solid #E5E7EB;font-size:13px;">A</th>
            <th style="text-align:left;padding:8px;border:1px solid #E5E7EB;font-size:13px;">C</th>
            <th style="text-align:left;padding:8px;border:1px solid #E5E7EB;font-size:13px;">I</th>
          </tr>
        </thead>
        <tbody>
          ${raci.map((r) => `
            <tr>
              <td style="padding:6px 8px;border:1px solid #E5E7EB;font-size:13px;font-weight:600;">${escapeHtml(r.activity)}</td>
              <td style="padding:6px 8px;border:1px solid #E5E7EB;font-size:13px;">${escapeHtml(r.responsible)}</td>
              <td style="padding:6px 8px;border:1px solid #E5E7EB;font-size:13px;">${escapeHtml(r.accountable)}</td>
              <td style="padding:6px 8px;border:1px solid #E5E7EB;font-size:13px;">${escapeHtml(r.consulted)}</td>
              <td style="padding:6px 8px;border:1px solid #E5E7EB;font-size:13px;">${escapeHtml(r.informed)}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `)
  }

  // Prerequisites
  const prereqs = content.prerequisites ?? []
  if (prereqs.length > 0) {
    sections.push(`
      <h2 id="sec-6" style="color:#10B981;border-bottom:1px solid #E5E7EB;padding-bottom:6px;">6. Prerequisites</h2>
      <ul style="margin:0 0 16px;padding-left:20px;">
        ${prereqs.map((p) => `
          <li style="font-size:13px;margin-bottom:4px;">
            <strong>[${escapeHtml(p.type)}]</strong> ${escapeHtml(p.description)}
          </li>
        `).join('')}
      </ul>
    `)
  }

  // Steps
  const steps = content.steps ?? []
  if (steps.length > 0) {
    const sorted = [...steps].sort((a: SOPStep, b: SOPStep) => a.order - b.order)
    const stepsHtml = sorted.map((step: SOPStep, i: number) => {
      const isDecision = step.type === 'decision'
      const label = isDecision ? '[DECISION]' : `Step ${i + 1}:`
      const labelColor = isDecision ? '#D97706' : '#111827'
      const meta: string[] = []
      if (step.role) meta.push(`Role: ${step.role}`)
      if (step.tool) meta.push(`Tool: ${step.tool}`)
      if (step.timing) meta.push(`Time: ${step.timing}`)

      const branches = step.branches ?? []
      const branchesHtml = isDecision && branches.length > 0
        ? branches.map((b) => `<div style="font-size:12px;color:#D97706;margin-left:16px;">&rarr; IF ${escapeHtml(b.condition)}</div>`).join('')
        : ''

      return `
        <div style="margin-bottom:16px;page-break-inside:avoid;">
          <h3 style="font-size:14px;color:${labelColor};margin:0 0 4px;">
            ${label} ${escapeHtml(step.title)}
          </h3>
          <p style="font-size:13px;margin:0 0 4px;">${escapeHtml(step.instruction)}</p>
          ${meta.length > 0 ? `<p style="font-size:11px;color:#6B7280;font-style:italic;margin:0 0 4px;">${meta.join(' | ')}</p>` : ''}
          ${step.qualityCheck ? `<p style="font-size:12px;color:#10B981;margin:0 0 4px;">&#10003; VERIFY: ${escapeHtml(step.qualityCheck)}</p>` : ''}
          ${step.notes ? `<p style="font-size:12px;font-style:italic;color:#6B7280;margin:0 0 4px;">Note: ${escapeHtml(step.notes)}</p>` : ''}
          ${branchesHtml}
        </div>
      `
    }).join('')

    sections.push(`
      <h2 id="sec-7" style="color:#10B981;border-bottom:1px solid #E5E7EB;padding-bottom:6px;">7. Process Steps</h2>
      ${stepsHtml}
    `)
  }

  // Exceptions
  const exceptions = content.exceptions ?? []
  if (exceptions.length > 0) {
    sections.push(`
      <h2 id="sec-8" style="color:#10B981;border-bottom:1px solid #E5E7EB;padding-bottom:6px;">8. Exceptions & Edge Cases</h2>
      ${exceptions.map((e) => `
        <div style="border:1px solid #E5E7EB;border-radius:6px;padding:10px;margin-bottom:10px;page-break-inside:avoid;">
          <p style="font-size:13px;font-weight:600;margin:0 0 4px;">${escapeHtml(e.scenario)}</p>
          <p style="font-size:13px;margin:0 0 2px;"><strong>Resolution:</strong> ${escapeHtml(e.resolution)}</p>
          ${e.escalation ? `<p style="font-size:12px;color:#6B7280;margin:0;">Escalation: ${escapeHtml(e.escalation)}</p>` : ''}
        </div>
      `).join('')}
    `)
  }

  // Quality Assurance
  if (content.qualityAssurance) {
    let qaHtml = ''
    const criteria = content.qualityAssurance.successCriteria ?? []
    if (criteria.length > 0) {
      qaHtml += `<p style="font-weight:600;font-size:13px;margin-bottom:4px;">Success Criteria:</p>
        <ul style="margin:0 0 12px;padding-left:20px;">
          ${criteria.map((c) => `<li style="font-size:13px;">${escapeHtml(c)}</li>`).join('')}
        </ul>`
    }
    if (content.qualityAssurance.reviewSchedule) {
      qaHtml += `<p style="font-size:13px;margin-bottom:8px;"><strong>Review Schedule:</strong> ${escapeHtml(content.qualityAssurance.reviewSchedule)}</p>`
    }
    const audit = content.qualityAssurance.auditChecklist ?? []
    if (audit.length > 0) {
      qaHtml += `<p style="font-weight:600;font-size:13px;margin-bottom:4px;">Audit Checklist:</p>
        <ul style="margin:0 0 12px;padding-left:20px;">
          ${audit.map((a) => `<li style="font-size:13px;">${escapeHtml(a)}</li>`).join('')}
        </ul>`
    }
    sections.push(`
      <h2 id="sec-9" style="color:#10B981;border-bottom:1px solid #E5E7EB;padding-bottom:6px;">9. Quality Assurance</h2>
      ${qaHtml}
    `)
  }

  // Closing
  if (content.closing) {
    sections.push(`
      <h2 id="sec-10" style="color:#10B981;border-bottom:1px solid #E5E7EB;padding-bottom:6px;">10. Closing</h2>
      <p>${escapeHtml(content.closing)}</p>
    `)
  }

  // Table of Contents (after cover page)
  const tocItems = [
    content.purpose ? { id: 'sec-1', label: '1. Purpose' } : null,
    content.scope ? { id: 'sec-2', label: '2. Scope' } : null,
    defs.length > 0 ? { id: 'sec-3', label: '3. Definitions' } : null,
    roles.length > 0 ? { id: 'sec-4', label: '4. Roles & Responsibilities' } : null,
    raci.length > 0 ? { id: 'sec-5', label: '5. RACI Matrix' } : null,
    prereqs.length > 0 ? { id: 'sec-6', label: '6. Prerequisites' } : null,
    steps.length > 0 ? { id: 'sec-7', label: '7. Process Steps' } : null,
    exceptions.length > 0 ? { id: 'sec-8', label: '8. Exceptions & Edge Cases' } : null,
    content.qualityAssurance ? { id: 'sec-9', label: '9. Quality Assurance' } : null,
    content.closing ? { id: 'sec-10', label: '10. Closing' } : null,
  ].filter(Boolean) as { id: string; label: string }[]

  const tocHtml = `
    <h2 style="color:#10B981;margin-bottom:12px;">Table of Contents</h2>
    <ul style="list-style:none;padding:0;margin:0 0 24px;">
      ${tocItems.map((item) => `
        <li style="margin-bottom:6px;">
          <a href="#${item.id}" style="color:#10B981;text-decoration:none;font-size:14px;">${item.label}</a>
        </li>
      `).join('')}
    </ul>
    <div style="page-break-after:always;"></div>
  `

  return `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>${escapeHtml(sop.title)}</title>
  <style>
    @page { size: A4; margin: 20mm; }
    body { font-family: Calibri, Arial, sans-serif; font-size: 14px; color: #111827; line-height: 1.6; margin: 0; padding: 0; }
    h2 { font-size: 18px; margin-top: 24px; margin-bottom: 10px; }
    h3 { font-size: 15px; margin-top: 12px; margin-bottom: 6px; }
    p { margin: 0 0 8px; }
    a { color: #10B981; }
  </style>
</head>
<body>
  ${sections[0]}
  ${tocHtml}
  ${sections.slice(1).join('\n')}
  <div style="margin-top:32px;padding-top:12px;border-top:1px solid #E5E7EB;font-size:11px;color:#9CA3AF;">
    Generated by SOPForge &middot; ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
  </div>
</body>
</html>`
}
