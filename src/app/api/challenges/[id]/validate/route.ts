import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { calculateScore } from '@/lib/scoring'

interface TestResult {
  id: string
  name: string
  passed: boolean
  description: string
}

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const body = await request.json()
  const { code, submissionId, timeTaken } = body

  if (!code) {
    return NextResponse.json({ error: 'Code is required' }, { status: 400 })
  }

  // Get the challenge
  const challenge = await prisma.challenge.findFirst({
    where: {
      OR: [
        { id: params.id },
        { slug: params.id },
      ],
    },
  })

  if (!challenge) {
    return NextResponse.json({ error: 'Challenge not found' }, { status: 404 })
  }

  const testSuite = challenge.testSuite as any
  const tests = testSuite.tests || []

  // Run tests against the code (simplified - checks for patterns in the generated code)
  const results: TestResult[] = tests.map((test: any) => {
    let passed = false

    switch (test.type) {
      case 'element':
        // Check if code contains the element
        passed = code.toLowerCase().includes(test.selector.split(',')[0].replace(/\[.*\]/g, '').trim())
        break
      case 'content':
        // Check if code contains the pattern
        passed = code.includes(test.pattern)
        break
      case 'style':
        // Check if code references the style property
        passed = code.toLowerCase().includes(test.property.toLowerCase())
        break
      default:
        passed = false
    }

    return {
      id: test.id,
      name: test.name,
      passed,
      description: test.description,
    }
  })

  const passedCount = results.filter((r) => r.passed).length
  const passRate = tests.length > 0 ? passedCount / tests.length : 0
  const status = passRate === 1 ? 'PASSED' : passRate > 0 ? 'FAILED' : 'FAILED'

  // Calculate score
  const session = await getServerSession(authOptions)
  let totalTokens = 0

  if (submissionId) {
    const submission = await prisma.submission.findUnique({
      where: { id: submissionId },
    })
    if (submission) {
      totalTokens = submission.totalTokens
    }
  }

  const score = calculateScore(
    passRate,
    totalTokens,
    challenge.timeLimit,
    timeTaken || 0
  )

  // Update submission if it exists
  if (submissionId) {
    await prisma.submission.update({
      where: { id: submissionId },
      data: {
        passRate,
        score,
        status: status as any,
        timeTaken: timeTaken || 0,
        generatedCode: code,
      },
    })

    // Update leaderboard if user is authenticated
    const userId = (session?.user as any)?.id
    if (userId && passRate > 0) {
      await prisma.leaderboardEntry.upsert({
        where: {
          challengeId_userId: {
            challengeId: challenge.id,
            userId,
          },
        },
        update: {
          score: Math.max(score, 0),
          totalTokens,
          passRate,
        },
        create: {
          challengeId: challenge.id,
          userId,
          rank: 0,
          score: Math.max(score, 0),
          totalTokens,
          passRate,
        },
      })

      // Recalculate ranks
      const entries = await prisma.leaderboardEntry.findMany({
        where: { challengeId: challenge.id },
        orderBy: { score: 'desc' },
      })

      for (let i = 0; i < entries.length; i++) {
        await prisma.leaderboardEntry.update({
          where: { id: entries[i].id },
          data: { rank: i + 1 },
        })
      }
    }
  }

  return NextResponse.json({
    results,
    passRate,
    score,
    status,
    passed: passedCount,
    total: tests.length,
  })
}
