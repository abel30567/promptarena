import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { mockAIGenerate } from '@/lib/mock-ai'

export async function POST(
  request: Request,
  { params }: { params: { id: string } }
) {
  const session = await getServerSession(authOptions)

  // For demo purposes, allow anonymous submissions too
  const userId = (session?.user as any)?.id || null

  const body = await request.json()
  const { prompt, submissionId, challengeSlug } = body

  if (!prompt) {
    return NextResponse.json({ error: 'Prompt is required' }, { status: 400 })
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

  // Call AI (mock for now)
  const aiResponse = await mockAIGenerate(prompt, challengeSlug || challenge.slug)

  // If there's an existing submission, update it
  if (submissionId && userId) {
    const existingSubmission = await prisma.submission.findUnique({
      where: { id: submissionId },
    })

    if (existingSubmission) {
      const currentPrompts = existingSubmission.prompts as any[]
      const updatedPrompts = [
        ...currentPrompts,
        { role: 'user', content: prompt },
        { role: 'assistant', content: aiResponse.content },
      ]

      const updated = await prisma.submission.update({
        where: { id: submissionId },
        data: {
          prompts: updatedPrompts,
          generatedCode: aiResponse.content,
          totalTokens: existingSubmission.totalTokens + aiResponse.totalTokens,
          inputTokens: existingSubmission.inputTokens + aiResponse.inputTokens,
          outputTokens: existingSubmission.outputTokens + aiResponse.outputTokens,
          turns: existingSubmission.turns + 1,
        },
      })

      return NextResponse.json({
        submission: updated,
        aiResponse: aiResponse.content,
        tokens: {
          input: aiResponse.inputTokens,
          output: aiResponse.outputTokens,
          total: aiResponse.totalTokens,
          cumulative: existingSubmission.totalTokens + aiResponse.totalTokens,
        },
      })
    }
  }

  // Create new submission
  const newPrompts = [
    { role: 'user', content: prompt },
    { role: 'assistant', content: aiResponse.content },
  ]

  let submission = null
  if (userId) {
    submission = await prisma.submission.create({
      data: {
        userId,
        challengeId: challenge.id,
        prompts: newPrompts,
        generatedCode: aiResponse.content,
        totalTokens: aiResponse.totalTokens,
        inputTokens: aiResponse.inputTokens,
        outputTokens: aiResponse.outputTokens,
        turns: 1,
        status: 'PENDING',
      },
    })
  }

  return NextResponse.json({
    submission,
    aiResponse: aiResponse.content,
    tokens: {
      input: aiResponse.inputTokens,
      output: aiResponse.outputTokens,
      total: aiResponse.totalTokens,
      cumulative: aiResponse.totalTokens,
    },
  })
}
