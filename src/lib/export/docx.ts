import {
  Document,
  Paragraph,
  TextRun,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  BorderStyle,
  PageBreak,
  ShadingType,
} from 'docx'
import type { SOP, SOPContent, SOPStep } from '@/types/database'

const BRAND_COLOR = '10B981'

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '--'
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

function createCoverPage(sop: SOP): Paragraph[] {
  return [
    new Paragraph({ spacing: { before: 3000 } }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [
        new TextRun({
          text: 'STANDARD OPERATING PROCEDURE',
          bold: true,
          size: 28,
          color: '6B7280',
          font: 'Calibri',
        }),
      ],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 400 },
      children: [
        new TextRun({
          text: sop.title,
          bold: true,
          size: 48,
          color: BRAND_COLOR,
          font: 'Calibri',
        }),
      ],
    }),
    ...(sop.document_id
      ? [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 200 },
            children: [
              new TextRun({
                text: sop.document_id,
                size: 24,
                color: '9CA3AF',
                font: 'Calibri',
              }),
            ],
          }),
        ]
      : []),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 600 },
      border: {
        top: { style: BorderStyle.SINGLE, size: 2, color: BRAND_COLOR },
      },
      children: [],
    }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 400 },
      children: [
        new TextRun({ text: `Version ${sop.version}`, size: 22, color: '6B7280' }),
        new TextRun({ text: '   |   ', size: 22, color: 'D1D5DB' }),
        new TextRun({
          text: `Published: ${formatDate(sop.published_at || sop.updated_at)}`,
          size: 22,
          color: '6B7280',
        }),
      ],
    }),
    ...(sop.process_owner
      ? [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 100 },
            children: [
              new TextRun({
                text: `Process Owner: ${sop.process_owner}`,
                size: 22,
                color: '6B7280',
              }),
            ],
          }),
        ]
      : []),
    ...(sop.review_date
      ? [
          new Paragraph({
            alignment: AlignmentType.CENTER,
            spacing: { before: 100 },
            children: [
              new TextRun({
                text: `Next Review: ${formatDate(sop.review_date)}`,
                size: 22,
                color: '6B7280',
              }),
            ],
          }),
        ]
      : []),
    new Paragraph({ children: [new PageBreak()] }),
  ]
}

function createTableOfContents(content: SOPContent): Paragraph[] {
  const entries: string[] = []
  if (content.purpose) entries.push('1. Purpose')
  if (content.scope) entries.push('2. Scope')
  if ((content.definitions ?? []).length > 0) entries.push('3. Definitions')
  if ((content.roles ?? []).length > 0) entries.push('4. Roles & Responsibilities')
  if ((content.raci ?? []).length > 0) entries.push('5. RACI Matrix')
  if ((content.prerequisites ?? []).length > 0) entries.push('6. Prerequisites')
  if ((content.steps ?? []).length > 0) entries.push('7. Process Steps')
  if ((content.exceptions ?? []).length > 0) entries.push('8. Exceptions & Edge Cases')
  if (content.qualityAssurance) entries.push('9. Quality Assurance')
  if (content.closing) entries.push('10. Closing')

  return [
    new Paragraph({
      spacing: { after: 300 },
      children: [
        new TextRun({
          text: 'Table of Contents',
          bold: true,
          size: 28,
          color: BRAND_COLOR,
          font: 'Calibri',
        }),
      ],
    }),
    ...entries.map(
      (entry) =>
        new Paragraph({
          spacing: { after: 100 },
          children: [
            new TextRun({ text: entry, size: 22, font: 'Calibri', color: '374151' }),
          ],
        })
    ),
    new Paragraph({ children: [new PageBreak()] }),
  ]
}

function sectionHeading(text: string): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 400, after: 200 },
    children: [
      new TextRun({
        text,
        bold: true,
        size: 28,
        color: BRAND_COLOR,
        font: 'Calibri',
      }),
    ],
  })
}

function bodyText(text: string): Paragraph {
  return new Paragraph({
    spacing: { after: 120 },
    children: [
      new TextRun({ text, size: 22, font: 'Calibri' }),
    ],
  })
}

function createSimpleTable(headers: string[], rows: string[][]): Table {
  const headerCells = headers.map(
    (h) =>
      new TableCell({
        shading: { type: ShadingType.SOLID, color: BRAND_COLOR },
        children: [
          new Paragraph({
            children: [new TextRun({ text: h, bold: true, size: 20, color: 'FFFFFF', font: 'Calibri' })],
          }),
        ],
      })
  )

  const dataRows = rows.map(
    (row) =>
      new TableRow({
        children: row.map(
          (cell) =>
            new TableCell({
              children: [
                new Paragraph({
                  children: [new TextRun({ text: cell, size: 20, font: 'Calibri' })],
                }),
              ],
            })
        ),
      })
  )

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    rows: [new TableRow({ children: headerCells }), ...dataRows],
  })
}

function buildStepsParagraphs(steps: SOPStep[]): Paragraph[] {
  const sorted = [...steps].sort((a, b) => a.order - b.order)
  const paragraphs: Paragraph[] = []

  sorted.forEach((step, i) => {
    const isDecision = step.type === 'decision'
    const prefix = isDecision ? '[DECISION] ' : `Step ${i + 1}: `

    paragraphs.push(
      new Paragraph({
        heading: HeadingLevel.HEADING_2,
        spacing: { before: 300, after: 100 },
        children: [
          new TextRun({
            text: `${prefix}${step.title}`,
            bold: true,
            size: 24,
            font: 'Calibri',
            color: isDecision ? 'D97706' : '111827',
          }),
        ],
      })
    )

    paragraphs.push(bodyText(step.instruction))

    const meta: string[] = []
    if (step.role) meta.push(`Role: ${step.role}`)
    if (step.tool) meta.push(`Tool: ${step.tool}`)
    if (step.timing) meta.push(`Timing: ${step.timing}`)
    if (meta.length > 0) {
      paragraphs.push(
        new Paragraph({
          spacing: { after: 80 },
          children: [
            new TextRun({ text: meta.join('  |  '), size: 20, italics: true, color: '6B7280', font: 'Calibri' }),
          ],
        })
      )
    }

    if (step.qualityCheck) {
      paragraphs.push(
        new Paragraph({
          spacing: { after: 80 },
          children: [
            new TextRun({ text: '\u2713 VERIFY: ', bold: true, size: 20, color: BRAND_COLOR, font: 'Calibri' }),
            new TextRun({ text: step.qualityCheck, size: 20, color: BRAND_COLOR, font: 'Calibri' }),
          ],
        })
      )
    }

    if (step.notes) {
      paragraphs.push(
        new Paragraph({
          spacing: { after: 80 },
          children: [
            new TextRun({ text: 'Note: ', bold: true, size: 20, italics: true, font: 'Calibri' }),
            new TextRun({ text: step.notes, size: 20, italics: true, font: 'Calibri' }),
          ],
        })
      )
    }

    const branches = step.branches ?? []
    if (isDecision && branches.length > 0) {
      branches.forEach((branch) => {
        paragraphs.push(
          new Paragraph({
            spacing: { after: 60 },
            indent: { left: 360 },
            children: [
              new TextRun({ text: `\u2192 IF ${branch.condition}`, size: 20, color: 'D97706', font: 'Calibri' }),
            ],
          })
        )
      })
    }
  })

  return paragraphs
}

export async function generateDOCX(sop: SOP): Promise<Buffer> {
  const content: SOPContent = sop.content
  const sections: (Paragraph | Table)[] = []

  // 1. Purpose
  if (content.purpose) {
    sections.push(sectionHeading('1. Purpose'))
    sections.push(bodyText(content.purpose))
  }

  // 2. Scope
  if (content.scope) {
    sections.push(sectionHeading('2. Scope'))
    sections.push(bodyText(content.scope))
  }

  // 3. Definitions
  const defs = content.definitions ?? []
  if (defs.length > 0) {
    sections.push(sectionHeading('3. Definitions'))
    sections.push(
      createSimpleTable(
        ['Term', 'Definition'],
        defs.map((d) => [d.term, d.definition])
      )
    )
    sections.push(new Paragraph({ spacing: { after: 200 }, children: [] }))
  }

  // 4. Roles
  const roles = content.roles ?? []
  if (roles.length > 0) {
    sections.push(sectionHeading('4. Roles & Responsibilities'))
    sections.push(
      createSimpleTable(
        ['Role', 'Description'],
        roles.map((r) => [r.name, r.description])
      )
    )
    sections.push(new Paragraph({ spacing: { after: 200 }, children: [] }))
  }

  // 5. RACI
  const raci = content.raci ?? []
  if (raci.length > 0) {
    sections.push(sectionHeading('5. RACI Matrix'))
    sections.push(
      createSimpleTable(
        ['Activity', 'Responsible', 'Accountable', 'Consulted', 'Informed'],
        raci.map((r) => [r.activity, r.responsible, r.accountable, r.consulted, r.informed])
      )
    )
    sections.push(new Paragraph({ spacing: { after: 200 }, children: [] }))
  }

  // 6. Prerequisites
  const prereqs = content.prerequisites ?? []
  if (prereqs.length > 0) {
    sections.push(sectionHeading('6. Prerequisites'))
    prereqs.forEach((p) => {
      sections.push(
        new Paragraph({
          spacing: { after: 80 },
          bullet: { level: 0 },
          children: [
            new TextRun({ text: `[${p.type}] `, bold: true, size: 22, font: 'Calibri' }),
            new TextRun({ text: p.description, size: 22, font: 'Calibri' }),
          ],
        })
      )
    })
  }

  // 7. Process Steps
  const steps = content.steps ?? []
  if (steps.length > 0) {
    sections.push(sectionHeading('7. Process Steps'))
    sections.push(...buildStepsParagraphs(steps))
  }

  // 8. Exceptions
  const exceptions = content.exceptions ?? []
  if (exceptions.length > 0) {
    sections.push(sectionHeading('8. Exceptions & Edge Cases'))
    sections.push(
      createSimpleTable(
        ['Scenario', 'Resolution', 'Escalation'],
        exceptions.map((e) => [e.scenario, e.resolution, e.escalation || '--'])
      )
    )
    sections.push(new Paragraph({ spacing: { after: 200 }, children: [] }))
  }

  // 9. Quality Assurance
  if (content.qualityAssurance) {
    sections.push(sectionHeading('9. Quality Assurance'))
    const criteria = content.qualityAssurance.successCriteria ?? []
    if (criteria.length > 0) {
      sections.push(
        new Paragraph({
          spacing: { after: 100 },
          children: [new TextRun({ text: 'Success Criteria:', bold: true, size: 22, font: 'Calibri' })],
        })
      )
      criteria.forEach((c) => {
        sections.push(
          new Paragraph({
            bullet: { level: 0 },
            children: [new TextRun({ text: c, size: 22, font: 'Calibri' })],
          })
        )
      })
    }
    if (content.qualityAssurance.reviewSchedule) {
      sections.push(bodyText(`Review Schedule: ${content.qualityAssurance.reviewSchedule}`))
    }
    const audit = content.qualityAssurance.auditChecklist ?? []
    if (audit.length > 0) {
      sections.push(
        new Paragraph({
          spacing: { before: 200, after: 100 },
          children: [new TextRun({ text: 'Audit Checklist:', bold: true, size: 22, font: 'Calibri' })],
        })
      )
      audit.forEach((a) => {
        sections.push(
          new Paragraph({
            bullet: { level: 0 },
            children: [new TextRun({ text: a, size: 22, font: 'Calibri' })],
          })
        )
      })
    }
  }

  // 10. Closing
  if (content.closing) {
    sections.push(sectionHeading('10. Closing'))
    sections.push(bodyText(content.closing))
  }

  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { font: 'Calibri', size: 22 },
        },
      },
    },
    sections: [
      {
        children: [
          ...createCoverPage(sop),
          ...createTableOfContents(content),
          ...sections,
        ],
      },
    ],
  })

  const { Packer } = await import('docx')
  const buffer = await Packer.toBuffer(doc)
  return Buffer.from(buffer)
}
