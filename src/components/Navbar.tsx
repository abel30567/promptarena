'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useSession, signIn, signOut } from 'next-auth/react'

export default function Navbar() {
  const { data: session } = useSession()
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <nav className="bg-gray-950 border-b border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 text-white font-bold text-xl hover:text-indigo-400 transition-colors"
          >
            <span className="text-2xl">⚡</span>
            <span>PromptArena</span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              href="/challenges"
              className="text-gray-300 hover:text-white transition-colors text-sm font-medium"
            >
              Challenges
            </Link>
            <Link
              href="/leaderboard"
              className="text-gray-300 hover:text-white transition-colors text-sm font-medium"
            >
              Leaderboard
            </Link>
            {session ? (
              <div className="flex items-center gap-4">
                <Link
                  href={`/profile/${(session.user as any)?.username || 'me'}`}
                  className="flex items-center gap-2 text-gray-300 hover:text-white transition-colors"
                >
                  {session.user?.image && (
                    <img
                      src={session.user.image}
                      alt=""
                      className="w-7 h-7 rounded-full border border-gray-700"
                    />
                  )}
                  <span className="text-sm font-medium">{session.user?.name}</span>
                </Link>
                <button
                  onClick={() => signOut()}
                  className="text-gray-400 hover:text-white text-sm transition-colors"
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button
                onClick={() => signIn('github')}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
              >
                Sign in with GitHub
              </button>
            )}
          </div>

          {/* Mobile hamburger */}
          <button
            className="md:hidden text-gray-300 hover:text-white text-2xl"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? '✕' : '☰'}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden pb-4 space-y-2 border-t border-gray-800 pt-4">
            <Link
              href="/challenges"
              className="block text-gray-300 hover:text-white px-2 py-2 text-sm"
              onClick={() => setMobileOpen(false)}
            >
              Challenges
            </Link>
            <Link
              href="/leaderboard"
              className="block text-gray-300 hover:text-white px-2 py-2 text-sm"
              onClick={() => setMobileOpen(false)}
            >
              Leaderboard
            </Link>
            {session ? (
              <>
                <Link
                  href={`/profile/${(session.user as any)?.username || 'me'}`}
                  className="block text-gray-300 hover:text-white px-2 py-2 text-sm"
                  onClick={() => setMobileOpen(false)}
                >
                  Profile
                </Link>
                <button
                  onClick={() => signOut()}
                  className="block text-gray-400 hover:text-white px-2 py-2 text-sm w-full text-left"
                >
                  Sign out
                </button>
              </>
            ) : (
              <button
                onClick={() => signIn('github')}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium w-full"
              >
                Sign in with GitHub
              </button>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
