import { NextAuthOptions } from 'next-auth'
import GithubProvider from 'next-auth/providers/github'
import { PrismaAdapter } from '@auth/prisma-adapter'
import { prisma } from './prisma'
import type { Adapter } from 'next-auth/adapters'

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as Adapter,
  providers: [
    GithubProvider({
      clientId: process.env.GITHUB_ID!,
      clientSecret: process.env.GITHUB_SECRET!,
    }),
  ],
  callbacks: {
    session: async ({ session, user }) => {
      if (session.user) {
        (session.user as any).id = user.id
        const dbUser = await prisma.user.findUnique({
          where: { id: user.id },
          select: { username: true, rating: true },
        })
        if (dbUser) {
          (session.user as any).username = dbUser.username
          ;(session.user as any).rating = dbUser.rating
        }
      }
      return session
    },
  },
  events: {
    createUser: async ({ user }) => {
      // Auto-generate username from email or name
      const username =
        user.email?.split('@')[0] ||
        user.name?.toLowerCase().replace(/\s+/g, '') ||
        `user_${user.id.slice(0, 8)}`
      await prisma.user.update({
        where: { id: user.id },
        data: { username },
      })
    },
  },
  pages: {
    signIn: '/auth/signin',
  },
}
