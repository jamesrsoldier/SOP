/**
 * Format a duration in seconds into a human-readable string.
 *
 * @example
 * formatDuration(65)    // "1m 5s"
 * formatDuration(3661)  // "1h 1m 1s"
 * formatDuration(0)     // "0s"
 */
export function formatDuration(seconds: number): string {
  if (seconds < 0) {
    return '0s'
  }

  const totalSeconds = Math.floor(seconds)

  const hours = Math.floor(totalSeconds / 3600)
  const minutes = Math.floor((totalSeconds % 3600) / 60)
  const secs = totalSeconds % 60

  const parts: string[] = []

  if (hours > 0) {
    parts.push(`${hours}h`)
  }

  if (minutes > 0) {
    parts.push(`${minutes}m`)
  }

  if (secs > 0 || parts.length === 0) {
    parts.push(`${secs}s`)
  }

  return parts.join(' ')
}
