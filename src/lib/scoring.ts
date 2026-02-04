export function calculateScore(
  passRate: number,
  totalTokens: number,
  timeLimit: number,
  timeTaken: number
): number {
  const timeBonus = Math.max(0, (timeLimit - timeTaken) * 0.5)
  const score = passRate * 1000 - totalTokens * 0.1 + timeBonus
  return Math.round(score * 100) / 100
}

export function getDifficultyColor(difficulty: string): string {
  switch (difficulty) {
    case 'EASY':
      return 'text-emerald-400'
    case 'MEDIUM':
      return 'text-amber-400'
    case 'HARD':
      return 'text-red-400'
    default:
      return 'text-gray-400'
  }
}

export function getDifficultyBg(difficulty: string): string {
  switch (difficulty) {
    case 'EASY':
      return 'bg-emerald-400/10 border-emerald-400/20'
    case 'MEDIUM':
      return 'bg-amber-400/10 border-amber-400/20'
    case 'HARD':
      return 'bg-red-400/10 border-red-400/20'
    default:
      return 'bg-gray-400/10 border-gray-400/20'
  }
}

export function formatTokens(tokens: number): string {
  if (tokens >= 1000) {
    return `${(tokens / 1000).toFixed(1)}k`
  }
  return tokens.toString()
}
