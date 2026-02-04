import Link from 'next/link'
import { prisma } from '@/lib/prisma'
import ChallengeCard from '@/components/ChallengeCard'

async function getFeaturedChallenges() {
  try {
    return await prisma.challenge.findMany({
      take: 3,
      select: {
        id: true,
        title: true,
        slug: true,
        difficulty: true,
        timeLimit: true,
        _count: { select: { submissions: true } },
      },
      orderBy: { createdAt: 'asc' },
    })
  } catch {
    return []
  }
}

export default async function HomePage() {
  const challenges = await getFeaturedChallenges()

  return (
    <div className="min-h-screen bg-gray-950">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-indigo-950/30 via-gray-950 to-gray-950" />
        <div className="absolute inset-0">
          <div className="absolute top-20 left-1/4 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl" />
          <div className="absolute top-40 right-1/4 w-96 h-96 bg-purple-500/10 rounded-full blur-3xl" />
        </div>
        <div className="relative max-w-5xl mx-auto px-4 py-24 sm:py-32 text-center">
          <div className="inline-flex items-center gap-2 bg-indigo-500/10 border border-indigo-500/20 rounded-full px-4 py-1.5 mb-6">
            <span className="text-indigo-400 text-sm font-medium">⚡ The AI Prompting Arena</span>
          </div>
          <h1 className="text-5xl sm:text-7xl font-bold text-white mb-6 tracking-tight">
            Compete with
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              AI Prompts
            </span>
          </h1>
          <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            Solve frontend coding challenges using AI — but with a twist.
            <br />
            <span className="text-gray-300 font-medium">
              The fewer tokens you use, the higher you score.
            </span>
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/challenges"
              className="bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-3.5 rounded-xl text-lg font-semibold transition-all hover:shadow-lg hover:shadow-indigo-500/20"
            >
              Start Competing →
            </Link>
            <Link
              href="/leaderboard"
              className="bg-gray-800 hover:bg-gray-700 text-white px-8 py-3.5 rounded-xl text-lg font-semibold transition-all border border-gray-700"
            >
              View Leaderboard
            </Link>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-4 py-20">
        <h2 className="text-3xl font-bold text-white text-center mb-12">How it works</h2>
        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              icon: '📝',
              title: 'Pick a Challenge',
              desc: 'Choose from frontend coding challenges ranging from Easy to Hard difficulty.',
            },
            {
              icon: '🤖',
              title: 'Prompt the AI',
              desc: 'Write prompts to generate React components. Every token counts — be concise and precise.',
            },
            {
              icon: '🏆',
              title: 'Compete & Rank',
              desc: 'Your code is tested automatically. Score = quality × efficiency. Top the leaderboard!',
            },
          ].map((step, i) => (
            <div
              key={i}
              className="bg-gray-900 border border-gray-800 rounded-xl p-8 text-center hover:border-gray-700 transition-colors"
            >
              <div className="text-5xl mb-5">{step.icon}</div>
              <h3 className="text-xl font-semibold text-white mb-3">{step.title}</h3>
              <p className="text-gray-400 leading-relaxed">{step.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Scoring */}
      <section className="max-w-4xl mx-auto px-4 py-16">
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-8 sm:p-10">
          <h2 className="text-2xl font-bold text-white mb-6 text-center">⚡ Scoring Formula</h2>
          <div className="bg-gray-950 rounded-xl p-6 font-mono text-center">
            <code className="text-lg sm:text-xl">
              <span className="text-emerald-400">score</span> ={' '}
              <span className="text-indigo-400">(passRate × 1000)</span> -{' '}
              <span className="text-red-400">(tokens × 0.1)</span> +{' '}
              <span className="text-amber-400">timeBonus</span>
            </code>
          </div>
          <div className="grid sm:grid-cols-3 gap-6 mt-8">
            <div className="text-center">
              <div className="text-indigo-400 font-semibold mb-1">Pass Rate</div>
              <div className="text-gray-400 text-sm">Tests your code must pass</div>
            </div>
            <div className="text-center">
              <div className="text-red-400 font-semibold mb-1">Token Penalty</div>
              <div className="text-gray-400 text-sm">Fewer tokens = better score</div>
            </div>
            <div className="text-center">
              <div className="text-amber-400 font-semibold mb-1">Time Bonus</div>
              <div className="text-gray-400 text-sm">Finish fast for bonus points</div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Challenges */}
      {challenges.length > 0 && (
        <section className="max-w-6xl mx-auto px-4 py-16 pb-24">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold text-white">Featured Challenges</h2>
            <Link
              href="/challenges"
              className="text-indigo-400 hover:text-indigo-300 text-sm font-medium transition-colors"
            >
              View all →
            </Link>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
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
        </section>
      )}

      {/* Footer */}
      <footer className="border-t border-gray-800 py-8">
        <div className="max-w-6xl mx-auto px-4 text-center text-gray-500 text-sm">
          <p>
            ⚡ PromptArena — LeetCode for AI Prompting
          </p>
          <p className="mt-1">Built with Next.js, Tailwind CSS, and Prisma</p>
        </div>
      </footer>
    </div>
  )
}
