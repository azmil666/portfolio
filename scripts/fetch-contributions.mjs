import fs from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const USERNAME = 'azmil666'
const TOKEN = process.env.GITHUB_TOKEN

if (!TOKEN) {
  console.error('Missing GITHUB_TOKEN environment variable.')
  console.error('Usage: GITHUB_TOKEN=ghp_xxx node scripts/fetch-contributions.mjs')
  process.exit(1)
}

const query = `
  query($login: String!) {
    user(login: $login) {
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks {
            contributionDays {
              date
              contributionCount
            }
          }
        }
      }
    }
  }
`

const response = await fetch('https://api.github.com/graphql', {
  method: 'POST',
  headers: {
    Authorization: `Bearer ${TOKEN}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ query, variables: { login: USERNAME } }),
})

if (!response.ok) {
  console.error(`GitHub API error: ${response.status} ${response.statusText}`)
  process.exit(1)
}

const json = await response.json()
if (json.errors) {
  console.error('GraphQL errors:', JSON.stringify(json.errors, null, 2))
  process.exit(1)
}

const calendar = json.data?.user?.contributionsCollection?.contributionCalendar
if (!calendar) {
  console.error('Unexpected response shape:', JSON.stringify(json, null, 2))
  process.exit(1)
}

const weeks = calendar.weeks.map((week) =>
  week.contributionDays.map((day) => ({
    date: day.date,
    count: day.contributionCount,
  }))
)

const output = {
  total: calendar.totalContributions,
  year: new Date().getFullYear(),
  weeks,
}

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const outPath = path.resolve(__dirname, '../src/modern/data/contributions.json')
await fs.writeFile(outPath, JSON.stringify(output, null, 2) + '\n', 'utf8')
console.log(`Wrote ${output.total} contributions across ${weeks.length} weeks to ${outPath}`)
