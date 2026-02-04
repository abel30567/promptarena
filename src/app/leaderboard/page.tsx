import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { getDifficultyColor } from '@/lib/scoring'

async function getGlobalLeaderboard() {
  try {
    // Get top users by total score across all challenges
    const users = await prisma.user.findMany({
      select: {
        id: true,
        username: true,
        name: true,
        image: true,
        rating: true,
        _count: {
          select: { submissions: true },
        },
        leaderboardEntries: {
          select: {
            score: true,
            totalTokens: true,
            passRate: true,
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
      },
      orderBy: { rating: 'desc' },
      take: 50,
    })

    return users.map((user, index) => ({
      ...user,
      rank: index + 1,
      totalScore: user.leaderboardEntries.reduce((sum, e) => sum + e.score, 0),
      avgTokens:
        user.leaderboardEntries.length > 0
          ? Math.round(
              user.leaderboardEntries.reduce((sum, e) => sum + e.totalTokens, 0) /
                user.leaderboardEntries.length
            )
          : 0,
    }))
  } catch {
    return []
  }
}

async function getChallengeLeaderboards() {
  try {
    const challenges = await prisma.challenge.findMany({
      select: {
        id: true,
        title: true,
        slug: true,
        difficulty: true,
        leaderboard: {
          select: {
            rank: true,
            score: true,
            totalTokens: true,
            passRate: true,
            user: {
              select: {
                username: true,
                name: true,
                image: true,
              },
            },
          },
          orderBy: { score: 'desc' },
          take: 5,
        },
      },
      orderBy: { createdAt: 'asc' },
    })
    return challenges
  } catch {
    return []
  }
}

export default async function LeaderboardPage() {
  const [globalLeaderboard, challengeLeaderboards] = await Promise.all([
    getGlobalLeaderboard(),
    getChallengeLeaderboards(),
  ])

  return (
    <div className="min-h-screen bg-gray-950 py-8">
      <div className="max-w-6xl mx-auto px-4">
        <div className="mb-10">
          <h1 className="text-3xl font-bold text-white mb-2">🏆 Leaderboard</h1>
          <p className="text-gray-400">Top prompt engineers ranked by efficiency and accuracy.</p>
        </div>

        {/* Global Rankings */}
        <div className="mb-12">
          <h2 className="text-xl font-semibold text-white mb-4">Global Rankings</h2>
          <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  <th className="text-left text-gray-400 text-xs uppercase tracking-wide px-6 py-4">
                    Rank
                  </th>
                  <th className="text-left text-gray-400 text-xs uppercase tracking-wide px-6 py-4">
                    User
                  </th>
                  <th className="text-left text-gray-400 text-xs uppercase tracking-wide px-6 py-4">
                    Rating
                  </th>
                  <th className="text-left text-gray-400 text-xs uppercase tracking-wide px-6 py-4">
                    Challenges
                  </th>
                  <th className="text-left text-gray-400 text-xs uppercase tracking-wide px-6 py-4">
                    Avg Tokens
                  </th>
                  <th className="text-left text-gray-400 text-xs uppercase tracking-wide px-6 py-4">
                    Total Score
                  </th>
                </tr>
              </thead>
              <tbody>
                {globalLeaderboard.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="text-center py-12 text-gray-500">
                      No rankings yet. Be the first to submit!
                    </td>
                  </tr>
                ) : (
                  globalLeaderboard.map((user) => (
                    <tr
                      key={user.id}
                      className="border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors"
                    >
                      <td className="px-6 py-4">
                        <span
                          className={`font-bold ${
                            user.rank === 1
                              ? 'text-amber-400 text-lg'
                              : user.rank === 2
                                ? 'text-gray-300 text-lg'
                                : user.rank === 3
                                  ? 'text-amber-600 text-lg'
                                  : 'text-gray-500'
                          }`}
                        >
                          {user.rank === 1 ? '🥇' : user.rank === 2 ? '🥈' : user.rank === 3 ? '🥉' : `#${user.rank}`}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <Link
                          href={`/profile/${user.username}`}
                          className="flex items-center gap-3 hover:text-indigo-400 transition-colors"
                        >
                          {user.image && (
                            <img
                              src={user.image}
                              alt=""
                              className="w-8 h-8 rounded-full border border-gray-700"
                            />
                          )}
                          <span className="text-white font-medium">
                            {user.name || user.username}
                          </span>
                        </Link>
                      </td>
                      <td className="px-6 py-4 text-indigo-400 font-mono font-semibold">
                        {user.rating}
                      </td>
                      <td className="px-6 py-4 text-gray-400">
                        {user.leaderboardEntries.length}
                      </td>
                      <td className="px-6 py-4 text-gray-400 font-mono">
                        {user.avgTokens}
                      </td>
                      <td className="px-6 py-4 text-emerald-400 font-mono font-semibold">
                        {user.totalScore.toFixed(0)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Per-Challenge Leaderboards */}
        <div>
          <h2 className="text-xl font-semibold text-white mb-4">By Challenge</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {challengeLeaderboards.map((challenge) => (
              <div
                key={challenge.id}
                className="bg-gray-900 border border-gray-800 rounded-xl p-5"
              >
                <div className="flex items-center justify-between mb-4">
                  <Link
                    href={`/challenges/${challenge.slug}`}
                    className="text-white font-semibold hover:text-indigo-400 transition-colors"
                  >
                    {challenge.title}
                  </Link>
                  <span
                    className={`text-xs font-bold ${getDifficultyColor(challenge.difficulty)}`}
                  >
                    {challenge.difficulty}
                  </span>
                </div>
                {challenge.leaderboard.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-4">No submissions yet</p>
                ) : (
                  <div className="space-y-2">
                    {challenge.leaderboard.map((entry, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between text-sm bg-gray-800/50 rounded-lg px-3 py-2"
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-gray-500 w-5">{i + 1}.</span>
                          {entry.user.image && (
                            <img
                              src={entry.user.image}
                              alt=""
                              className="w-5 h-5 rounded-full"
                            />
                          )}
                          <span className="text-gray-300">
                            {entry.user.name || entry.user.username}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-gray-500 font-mono text-xs">
                            {entry.totalTokens}t
                          </span>
                          <span className="text-emerald-400 font-mono font-semibold">
                            {entry.score.toFixed(0)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
