import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(
  request: Request,
  { params }: { params: { id: string } }
) {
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

  const entries = await prisma.leaderboardEntry.findMany({
    where: { challengeId: challenge.id },
    include: {
      user: {
        select: {
          id: true,
          username: true,
          name: true,
          image: true,
          rating: true,
        },
      },
    },
    orderBy: { score: 'desc' },
    take: 100,
  })

  return NextResponse.json(entries)
}
