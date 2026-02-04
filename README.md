# ⚡ PromptArena

**LeetCode for AI Prompting** — Compete to solve frontend coding challenges using the fewest tokens.

![Next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8?logo=tailwindcss)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma)

## 🎮 What is PromptArena?

PromptArena is a competitive platform where developers solve frontend coding challenges by writing prompts to AI — but with a twist: **the fewer tokens you use, the higher you score**.

### How it works:
1. **Pick a Challenge** — Choose from Easy, Medium, and Hard frontend challenges
2. **Prompt the AI** — Write concise prompts to generate React components
3. **Compete & Rank** — Your code is tested automatically. Score = quality × efficiency

### Scoring Formula:
```
score = (passRate × 1000) - (totalTokens × 0.1) + timeBonus
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- PostgreSQL database
- GitHub OAuth App (for authentication)

### Setup

1. **Clone and install:**
```bash
git clone https://github.com/YOUR_USERNAME/promptarena.git
cd promptarena
npm install
```

2. **Configure environment:**
```bash
cp .env.example .env
# Edit .env with your database URL and GitHub OAuth credentials
```

3. **Set up database:**
```bash
npx prisma generate
npx prisma db push
npm run db:seed
```

4. **Run dev server:**
```bash
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000)

## 🏗️ Architecture

- **Framework:** Next.js 14 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS (dark theme)
- **Database:** PostgreSQL + Prisma ORM
- **Auth:** NextAuth.js (GitHub OAuth)
- **AI:** Mock AI service (pluggable — swap in OpenAI/Anthropic)

### Key Pages
| Route | Description |
|-------|-------------|
| `/` | Landing page with hero, how it works, featured challenges |
| `/challenges` | Challenge list with difficulty filters |
| `/challenges/[slug]` | 3-panel workspace (prompt → code → preview) |
| `/leaderboard` | Global and per-challenge rankings |
| `/profile/[username]` | User stats and submission history |

### API Routes
| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/challenges` | GET | List all challenges |
| `/api/challenges/[id]` | GET | Get challenge details |
| `/api/challenges/[id]/submit` | POST | Submit prompt to AI |
| `/api/challenges/[id]/validate` | POST | Run tests against code |
| `/api/challenges/[id]/leaderboard` | GET | Get challenge leaderboard |

## 🎯 Starter Challenges

1. **Hello Component** (Easy) — Greeting card with styled border
2. **Responsive Nav** (Medium) — Responsive navbar with hamburger menu
3. **Todo App** (Hard) — Full CRUD todo with filtering

## 📋 V2 Roadmap

- [ ] Real AI integration (OpenAI / Anthropic API)
- [ ] WebSocket-based real-time token streaming
- [ ] Sandboxed code execution (Web Containers / iframes)
- [ ] Multiplayer head-to-head mode
- [ ] Challenge creation / community challenges
- [ ] ELO rating system with matchmaking
- [ ] Code diff viewer between submissions
- [ ] Achievement badges and streaks
- [ ] Team competitions
- [ ] More challenge categories (CSS art, animations, data viz)

## 📄 License

MIT
