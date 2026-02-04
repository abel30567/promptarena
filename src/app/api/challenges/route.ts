import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const difficulty = searchParams.get('difficulty')

  const where = difficulty
    ? { difficulty: difficulty as 'EASY' | 'MEDIUM' | 'HARD' }
    : {}

  const challenges = await prisma.challenge.findMany({
    where,
    select: {
      id: true,
      title: true,
      slug: true,
      difficulty: true,
      timeLimit: true,
      createdAt: true,
      _count: {
        select: { submissions: true },
      },
    },
    orderBy: [
      { difficulty: 'asc' },
      { createdAt: 'asc' },
    ],
  })

  return NextResponse.json(challenges)
}
