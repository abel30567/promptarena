import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import ChallengeWorkspace from '@/components/ChallengeWorkspace'

interface Props {
  params: { slug: string }
}

async function getChallenge(slug: string) {
  try {
    const challenge = await prisma.challenge.findUnique({
      where: { slug },
    })
    return challenge
  } catch {
    return null
  }
}

export async function generateMetadata({ params }: Props) {
  const challenge = await getChallenge(params.slug)
  if (!challenge) return { title: 'Challenge Not Found' }
  return {
    title: `${challenge.title} - PromptArena`,
    description: challenge.description.slice(0, 160),
  }
}

export default async function ChallengePage({ params }: Props) {
  const challenge = await getChallenge(params.slug)

  if (!challenge) {
    notFound()
  }

  return (
    <ChallengeWorkspace
      challenge={{
        id: challenge.id,
        title: challenge.title,
        slug: challenge.slug,
        description: challenge.description,
        difficulty: challenge.difficulty,
        starterCode: challenge.starterCode,
        testSuite: challenge.testSuite,
        timeLimit: challenge.timeLimit,
      }}
    />
  )
}
