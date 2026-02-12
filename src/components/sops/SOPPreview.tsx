'use client'

import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import type { SOP, SOPStep } from '@/types/database'

interface SOPPreviewProps {
  sop: SOP
}

function formatDate(dateStr: string | null): string {
  if (!dateStr) return '--'
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function SOPPreview({ sop }: SOPPreviewProps) {
  const content = sop.content

  return (
    <div className="print:p-0">
      {/* Print button — hidden in print */}
      <div className="mb-6 flex justify-end print:hidden">
        <Button variant="secondary" size="sm" onClick={() => window.print()}>
          <Printer className="h-4 w-4" />
          Print / Save as PDF
        </Button>
      </div>

      {/* Document container */}
      <div className="mx-auto max-w-3xl space-y-8 rounded-xl border border-[var(--border-primary)] bg-white p-8 text-gray-900 shadow-sm print:border-0 print:shadow-none print:max-w-none dark:bg-white dark:text-gray-900">
        {/* Cover / Header */}
        <div className="border-b-2 border-brand-600 pb-6 text-center">
          <h1 className="text-2xl font-bold">{sop.title}</h1>
          {sop.document_id && (
            <p className="mt-1 text-sm text-gray-500">{sop.document_id}</p>
          )}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-4 text-xs text-gray-500">
            <span>Version {sop.version}</span>
            {sop.process_owner && <span>Owner: {sop.process_owner}</span>}
            <span>Published: {formatDate(sop.published_at || sop.updated_at)}</span>
            {sop.review_date && <span>Next Review: {formatDate(sop.review_date)}</span>}
          </div>
        </div>

        {/* Purpose & Scope */}
        {content.purpose && (
          <section>
            <h2 className="mb-2 text-lg font-bold text-gray-900">1. Purpose</h2>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
              {content.purpose}
            </p>
          </section>
        )}

        {content.scope && (
          <section>
            <h2 className="mb-2 text-lg font-bold text-gray-900">2. Scope</h2>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
              {content.scope}
            </p>
          </section>
        )}

        {/* Definitions */}
        {(content.definitions ?? []).length > 0 && (
          <section>
            <h2 className="mb-3 text-lg font-bold text-gray-900">3. Definitions</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-300">
                  <th className="pb-2 pr-4 text-left font-semibold text-gray-700">Term</th>
                  <th className="pb-2 text-left font-semibold text-gray-700">Definition</th>
                </tr>
              </thead>
              <tbody>
                {(content.definitions ?? []).map((def, i) => (
                  <tr key={i} className="border-b border-gray-200">
                    <td className="py-2 pr-4 font-medium text-gray-900">{def.term}</td>
                    <td className="py-2 text-gray-700">{def.definition}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {/* Roles */}
        {(content.roles ?? []).length > 0 && (
          <section>
            <h2 className="mb-3 text-lg font-bold text-gray-900">4. Roles & Responsibilities</h2>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-300">
                  <th className="pb-2 pr-4 text-left font-semibold text-gray-700">Role</th>
                  <th className="pb-2 text-left font-semibold text-gray-700">Description</th>
                </tr>
              </thead>
              <tbody>
                {(content.roles ?? []).map((role, i) => (
                  <tr key={i} className="border-b border-gray-200">
                    <td className="py-2 pr-4 font-medium text-gray-900">{role.name}</td>
                    <td className="py-2 text-gray-700">{role.description}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
        )}

        {/* RACI Matrix */}
        {(content.raci ?? []).length > 0 && (
          <section>
            <h2 className="mb-3 text-lg font-bold text-gray-900">5. RACI Matrix</h2>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-300">
                    <th className="pb-2 pr-3 text-left font-semibold text-gray-700">Activity</th>
                    <th className="pb-2 pr-3 text-left font-semibold text-gray-700">R</th>
                    <th className="pb-2 pr-3 text-left font-semibold text-gray-700">A</th>
                    <th className="pb-2 pr-3 text-left font-semibold text-gray-700">C</th>
                    <th className="pb-2 text-left font-semibold text-gray-700">I</th>
                  </tr>
                </thead>
                <tbody>
                  {(content.raci ?? []).map((entry, i) => (
                    <tr key={i} className="border-b border-gray-200">
                      <td className="py-2 pr-3 font-medium text-gray-900">{entry.activity}</td>
                      <td className="py-2 pr-3 text-gray-700">{entry.responsible}</td>
                      <td className="py-2 pr-3 text-gray-700">{entry.accountable}</td>
                      <td className="py-2 pr-3 text-gray-700">{entry.consulted}</td>
                      <td className="py-2 text-gray-700">{entry.informed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Prerequisites */}
        {(content.prerequisites ?? []).length > 0 && (
          <section>
            <h2 className="mb-3 text-lg font-bold text-gray-900">6. Prerequisites</h2>
            <ul className="space-y-1">
              {(content.prerequisites ?? []).map((prereq, i) => (
                <li key={i} className="flex items-start gap-2 text-sm">
                  <span className="mt-0.5 inline-block rounded bg-gray-200 px-1.5 py-0.5 text-xs font-medium text-gray-700">
                    {prereq.type}
                  </span>
                  <span className="text-gray-700">{prereq.description}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        {/* Process Steps */}
        {(content.steps ?? []).length > 0 && (
          <section>
            <h2 className="mb-4 text-lg font-bold text-gray-900">7. Process Steps</h2>
            <ol className="space-y-4">
              {[...(content.steps ?? [])]
                .sort((a: SOPStep, b: SOPStep) => a.order - b.order)
                .map((step: SOPStep, i: number) => {
                  const isDecision = step.type === 'decision'
                  return (
                    <li key={step.id} className="break-inside-avoid">
                      <div className="flex items-start gap-3">
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                            isDecision
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-brand-100 text-brand-800'
                          }`}
                        >
                          {isDecision ? '?' : i + 1}
                        </span>
                        <div className="flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-gray-900">{step.title}</h3>
                            {isDecision && (
                              <Badge variant="warning" size="sm">Decision</Badge>
                            )}
                          </div>
                          <p className="whitespace-pre-wrap text-sm text-gray-700">{step.instruction}</p>
                          <div className="flex flex-wrap gap-2 text-xs text-gray-500">
                            {step.role && <span>Role: {step.role}</span>}
                            {step.tool && <span>Tool: {step.tool}</span>}
                            {step.timing && <span>Time: {step.timing}</span>}
                          </div>
                          {step.qualityCheck && (
                            <p className="text-xs text-brand-700">
                              &#10003; Verify: {step.qualityCheck}
                            </p>
                          )}
                          {step.notes && (
                            <p className="text-xs italic text-gray-500">Note: {step.notes}</p>
                          )}
                        </div>
                      </div>
                    </li>
                  )
                })}
            </ol>
          </section>
        )}

        {/* Exceptions */}
        {(content.exceptions ?? []).length > 0 && (
          <section>
            <h2 className="mb-3 text-lg font-bold text-gray-900">8. Exceptions & Edge Cases</h2>
            <div className="space-y-3">
              {(content.exceptions ?? []).map((exc, i) => (
                <div key={i} className="rounded border border-gray-200 p-3 text-sm">
                  <p className="font-medium text-gray-900">{exc.scenario}</p>
                  <p className="text-gray-700">Resolution: {exc.resolution}</p>
                  {exc.escalation && (
                    <p className="text-xs text-gray-500">Escalation: {exc.escalation}</p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Quality Assurance */}
        {content.qualityAssurance && (
          <section>
            <h2 className="mb-3 text-lg font-bold text-gray-900">9. Quality Assurance</h2>
            {(content.qualityAssurance.successCriteria ?? []).length > 0 && (
              <div className="mb-3">
                <h3 className="mb-1 text-sm font-semibold text-gray-800">Success Criteria</h3>
                <ul className="list-disc space-y-0.5 pl-5 text-sm text-gray-700">
                  {(content.qualityAssurance.successCriteria ?? []).map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            )}
            {content.qualityAssurance.reviewSchedule && (
              <p className="mb-2 text-sm text-gray-700">
                <span className="font-medium">Review Schedule:</span>{' '}
                {content.qualityAssurance.reviewSchedule}
              </p>
            )}
            {(content.qualityAssurance.auditChecklist ?? []).length > 0 && (
              <div>
                <h3 className="mb-1 text-sm font-semibold text-gray-800">Audit Checklist</h3>
                <ul className="list-disc space-y-0.5 pl-5 text-sm text-gray-700">
                  {(content.qualityAssurance.auditChecklist ?? []).map((c, i) => (
                    <li key={i}>{c}</li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* Closing */}
        {content.closing && (
          <section className="border-t border-gray-300 pt-6">
            <h2 className="mb-2 text-lg font-bold text-gray-900">10. Closing</h2>
            <p className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
              {content.closing}
            </p>
          </section>
        )}
      </div>
    </div>
  )
}
