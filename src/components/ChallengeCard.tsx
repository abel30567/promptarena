import Link from 'next/link'
import { getDifficultyColor, getDifficultyBg } from '@/lib/scoring'

interface ChallengeCardProps {
  title: string
  slug: string
  difficulty: string
  timeLimit: number
  submissionCount: number
}

export default function ChallengeCard({
  title,
  slug,
  difficulty,
  timeLimit,
  submissionCount,
}: ChallengeCardProps) {
  return (
    <Link href={`/challenges/${slug}`}>
      <div className="group bg-gray-900 border border-gray-800 rounded-xl p-6 hover:border-indigo-500/50 hover:bg-gray-900/80 transition-all duration-200 cursor-pointer">
        <div className="flex items-start justify-between mb-4">
          <h3 className="text-lg font-semibold text-white group-hover:text-indigo-400 transition-colors">
            {title}
          </h3>
          <span
            className={`text-xs font-bold px-3 py-1 rounded-full border ${getDifficultyBg(difficulty)} ${getDifficultyColor(difficulty)}`}
          >
            {difficulty}
          </span>
        </div>
        <div className="flex items-center gap-4 text-sm text-gray-400">
          <div className="flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <span>{Math.floor(timeLimit / 60)}m</span>
          </div>
          <div className="flex items-center gap-1.5">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"
              />
            </svg>
            <span>{submissionCount} submissions</span>
          </div>
        </div>
      </div>
    </Link>
  )
}
