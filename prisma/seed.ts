import { PrismaClient, Difficulty } from '@prisma/client'
import { seedChallenges } from '../src/lib/challenges-seed'

const prisma = new PrismaClient()

async function main() {
  console.log('🌱 Seeding database...')

  for (const challenge of seedChallenges) {
    const existing = await prisma.challenge.findUnique({
      where: { slug: challenge.slug },
    })

    if (!existing) {
      await prisma.challenge.create({
        data: {
          title: challenge.title,
          slug: challenge.slug,
          description: challenge.description,
          difficulty: challenge.difficulty as Difficulty,
          starterCode: challenge.starterCode,
          testSuite: challenge.testSuite,
          timeLimit: challenge.timeLimit,
        },
      })
      console.log(`  ✅ Created challenge: ${challenge.title}`)
    } else {
      console.log(`  ⏭️  Challenge already exists: ${challenge.title}`)
    }
  }

  console.log('🌱 Seeding complete!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
