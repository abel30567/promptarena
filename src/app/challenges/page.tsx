'use client'

import { useState, useEffect } from 'react'
import ChallengeCard from '@/components/ChallengeCard'

interface Challenge {
  id: string
  title: string
  slug: string
  difficulty: 'EASY' | 'MEDIUM' | 'HARD'
  timeLimit: number
  _count: { submissions: number }
}

const filters = ['ALL', 'EASY', 'MEDIUM', 'HARD'] as const

export default function ChallengesPage() {
  const [challenges, setChallenges] = useState<Challenge[]>([])
  const [filter, setFilter] = useState<string>('ALL')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchChallenges() {
      setLoading(true)
      const params = filter !== 'ALL' ? `?difficulty=${filter}` : ''
      const res = await fetch(`/api/challenges${params}`)
      const data = await res.json()
      setChallenges(data)
      setLoading(false)
    }
    fetchChallenges()
  }, [filter])

  return (
    <div className="min-h-screen bg-gray-950 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">Challenges</h1>
          <p className="text-gray-400">
            Pick a challenge, craft your prompt, and compete for the top score.
          </p>
        </div>

        {/* Filters */}
        <div className="flex gap-2 mb-8">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                filter === f
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-900 text-gray-400 hover:text-white border border-gray-800 hover:border-gray-700'
              }`}
            >
              {f === 'ALL' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
            </button>
          ))}
        </div>

        {/* Challenge Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-gray-900 border border-gray-800 rounded-xl p-6 animate-pulse"
              >
                <div className="h-6 bg-gray-800 rounded w-3/4 mb-4" />
                <div className="h-4 bg-gray-800 rounded w-1/4 mb-6" />
                <div className="h-4 bg-gray-800 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : challenges.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {challenges.map((challenge) => (
              <ChallengeCard
                key={challenge.id}
                title={challenge.title}
                slug={challenge.slug}
                difficulty={challenge.difficulty}
                timeLimit={challenge.timeLimit}
                submissionCount={challenge._count.submissions}
              />
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-gray-500">
            <div className="text-5xl mb-4">🔍</div>
            <p className="text-lg">No challenges found</p>
            <p className="text-sm mt-1">Try a different filter</p>
          </div>
        )}
      </div>
    </div>
  )
}
