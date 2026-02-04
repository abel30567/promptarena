'use client'

import { formatTokens } from '@/lib/scoring'

interface TokenCounterProps {
  inputTokens: number
  outputTokens: number
  totalTokens: number
  turns: number
}

export default function TokenCounter({
  inputTokens,
  outputTokens,
  totalTokens,
  turns,
}: TokenCounterProps) {
  const getTokenColor = (tokens: number) => {
    if (tokens < 500) return 'text-emerald-400'
    if (tokens < 1500) return 'text-amber-400'
    return 'text-red-400'
  }

  return (
    <div className="bg-gray-900 border border-gray-800 rounded-lg p-3 font-mono text-sm">
      <div className="flex items-center justify-between mb-2">
        <span className="text-gray-400 text-xs uppercase tracking-wide">Token Usage</span>
        <span className="text-gray-500 text-xs">{turns} turn{turns !== 1 ? 's' : ''}</span>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <div className="text-gray-500 text-xs mb-0.5">Input</div>
          <div className="text-indigo-400 font-semibold">{formatTokens(inputTokens)}</div>
        </div>
        <div>
          <div className="text-gray-500 text-xs mb-0.5">Output</div>
          <div className="text-purple-400 font-semibold">{formatTokens(outputTokens)}</div>
        </div>
        <div>
          <div className="text-gray-500 text-xs mb-0.5">Total</div>
          <div className={`font-bold ${getTokenColor(totalTokens)}`}>
            {formatTokens(totalTokens)}
          </div>
        </div>
      </div>
      {/* Progress bar */}
      <div className="mt-2 h-1.5 bg-gray-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-all duration-500"
          style={{ width: `${Math.min(100, (totalTokens / 3000) * 100)}%` }}
        />
      </div>
    </div>
  )
}
