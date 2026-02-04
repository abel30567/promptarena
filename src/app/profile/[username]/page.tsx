import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { getDifficultyColor, getDifficultyBg } from '@/lib/scoring'

interface Props {
  params: { username: string }
}

async function getUserProfile(username: string) {
  try {
    const user = await prisma.user.findUnique({
      where: { username },
      include: {
        submissions: {
          orderBy: { createdAt: 'desc' },
          take: 20,
          include: {
            challenge: {
              select: {
                title: true,
                slug: true,
                difficulty: true,
              },
            },
          },
        },
        leaderboardEntries: {
          include: {
            challenge: {
              select: {
                title: true,
                slug: true,
                difficulty: true,
              },
            },
          },
          orderBy: { score: 'desc' },
        },
        _count: {
          select: { submissions: true },
        },
      },
    })
    return user
  } catch {
    return null
  }
}

export default async function ProfilePage({ params }: Props) {
  const user = await getUserProfile(params.username)

  if (!user) {
    notFound()
  }

  const totalScore = user.leaderboardEntries.reduce((sum, e) => sum + e.score, 0)
  const avgTokens =
    user.leaderboardEntries.length > 0
      ? Math.round(
          user.leaderboardEntries.reduce((sum, e) => sum + e.totalTokens, 0) /
            user.leaderboardEntries.length
        )
      : 0
  const passedChallenges = user.submissions.filter((s) => s.status === 'PASSED').length

  return (
    <div className="min-h-screen bg-gray-950 py-8">
      <div className="max-w-4xl mx-auto px-4">
        {/* Profile Header */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 mb-8">
          <div className="flex items-center gap-6">
            {user.image && (
              <img
                src={user.image}
                alt=""
                className="w-20 h-20 rounded-full border-2 border-gray-700"
              />
            )}
            <div>
              <h1 className="text-2xl font-bold text-white">{user.name || user.username}</h1>
              <p className="text-gray-400">@{user.username}</p>
              <p className="text-gray-500 text-sm mt-1">
                Joined {new Date(user.createdAt).toLocaleDateString()}
              </p>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mt-8">
            <div className="bg-gray-800/50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-indigo-400">{user.rating}</div>
              <div className="text-gray-400 text-sm mt-1">Rating</div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-emerald-400">{totalScore.toFixed(0)}</div>
              <div className="text-gray-400 text-sm mt-1">Total Score</div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-purple-400">{passedChallenges}</div>
              <div className="text-gray-400 text-sm mt-1">Solved</div>
            </div>
            <div className="bg-gray-800/50 rounded-lg p-4 text-center">
              <div className="text-2xl font-bold text-amber-400">{avgTokens}</div>
              <div className="text-gray-400 text-sm mt-1">Avg Tokens</div>
            </div>
          </div>
        </div>

        {/* Challenge Rankings */}
        {user.leaderboardEntries.length > 0 && (
          <div className="mb-8">
            <h2 className="text-xl font-semibold text-white mb-4">Challenge Rankings</h2>
            <div className="space-y-3">
              {user.leaderboardEntries.map((entry) => (
                <Link
                  key={entry.id}
                  href={`/challenges/${entry.challenge.slug}`}
                  className="flex items-center justify-between bg-gray-900 border border-gray-800 rounded-lg p-4 hover:border-gray-700 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-gray-500 font-mono text-sm w-8">#{entry.rank}</span>
                    <div>
                      <div className="text-white font-medium">{entry.challenge.title}</div>
                      <span
                        className={`text-xs font-bold ${getDifficultyColor(entry.challenge.difficulty)}`}
                      >
                        {entry.challenge.difficulty}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-6 text-sm">
                    <div className="text-right">
                      <div className="text-gray-400 font-mono">{entry.totalTokens} tokens</div>
                      <div className="text-gray-500 text-xs">
                        {(entry.passRate * 100).toFixed(0)}% pass rate
                      </div>
                    </div>
                    <div className="text-emerald-400 font-mono font-bold text-lg">
                      {entry.score.toFixed(0)}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Recent Submissions */}
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">Recent Submissions</h2>
          {user.submissions.length === 0 ? (
            <div className="bg-gray-900 border border-gray-800 rounded-xl p-8 text-center">
              <p className="text-gray-500">No submissions yet</p>
            </div>
          ) : (
            <div className="space-y-2">
              {user.submissions.map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between bg-gray-900 border border-gray-800 rounded-lg p-4"
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        sub.status === 'PASSED'
                          ? 'bg-emerald-400'
                          : sub.status === 'FAILED'
                            ? 'bg-red-400'
                            : 'bg-amber-400'
                      }`}
                    />
                    <Link
                      href={`/challenges/${sub.challenge.slug}`}
                      className="text-white hover:text-indigo-400 transition-colors"
                    >
                      {sub.challenge.title}
                    </Link>
                    <span
                      className={`text-xs ${getDifficultyColor(sub.challenge.difficulty)}`}
                    >
                      {sub.challenge.difficulty}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm">
                    <span className="text-gray-400 font-mono">{sub.totalTokens}t</span>
                    <span className="text-gray-400 font-mono">{sub.turns} turns</span>
                    <span
                      className={`font-semibold ${
                        sub.status === 'PASSED'
                          ? 'text-emerald-400'
                          : sub.status === 'FAILED'
                            ? 'text-red-400'
                            : 'text-amber-400'
                      }`}
                    >
                      {sub.score.toFixed(0)}
                    </span>
                    <span className="text-gray-500 text-xs">
                      {new Date(sub.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
