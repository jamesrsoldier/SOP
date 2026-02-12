/**
 * Generate a formatted SOP document ID from a department name and sequence number.
 *
 * @example
 * generateDocumentId('Sales', 1)              // 'SOP-SALES-001'
 * generateDocumentId('Human Resources', 42)   // 'SOP-HUMAN-RESOURCES-042'
 */
export function generateDocumentId(department: string, sequenceNumber: number): string {
  const sanitized = department
    .toUpperCase()
    .trim()
    .replace(/[^A-Z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

  const padded = String(sequenceNumber).padStart(3, '0')

  return `SOP-${sanitized}-${padded}`
}
