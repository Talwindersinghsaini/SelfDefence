# Personal Defense System (PDS)

A Palantir-inspired personal intelligence dashboard that aggregates and visualizes critical life domains in one unified command center.

## Quick Start

```bash
# Install all dependencies
npm run setup

# Copy environment config
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY for AI features

# Start both client and server
npm run dev
```

The dashboard will be available at `http://localhost:5173` with the API server on port `3001`.

## Stack

- **Frontend**: React + Vite + Tailwind CSS + Recharts + react-grid-layout
- **Backend**: Node.js / Express
- **Database**: SQLite (better-sqlite3)
- **AI**: Anthropic Claude API (claude-sonnet-4-20250514)
- **Auth**: bcrypt + JWT
- **State**: Zustand

## Dashboard Panels

1. **Financial Command** — Net worth, accounts, transactions, burn rate charts
2. **Career & Income** — Jobs, applications, skills, timeline
3. **Immigration / Legal** — Visa status, deadlines, document checklist
4. **Venture Tracker** — Side projects, MRR, milestones
5. **Health & Wellness** — Daily logs, mood heatmap, streaks
6. **Network & Relationships** — Contacts, CRM, interaction log
7. **Market & World Intel** — Watchlists, RSS feeds, intel notes
8. **Documents Vault** — Document records, categories, search

## AI Assistant

Built-in AI analyst powered by Claude with access to all dashboard data. Supports:
- Streaming chat responses
- Cross-domain analysis
- Daily briefings
- Smart suggestions

## MCP Support

Connect MCP servers via Settings to extend AI capabilities (Google Calendar, Gmail, Slack, etc.).

## Environment Variables

See `.env.example` for all configuration options.
