// Checks the prerendered pages. Runs at the end of `npm run build`, because a page
// that throws while prerendering still builds, as a blank page, without an error.
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const root = new URL('../', import.meta.url)

const pages = ['index.html', 'cv/index.html', 'now/index.html', 'sites-example/index.html']

// Formats the numbers itself: older Node versions cannot import src/format.ts.
const km = (n) => `${n.toLocaleString('en-IE')} km`
const longDate = (isoDate) =>
  new Date(isoDate).toLocaleDateString('en-IE', { dateStyle: 'long', timeZone: 'UTC' })

// The values /now must show, without the wording around them.
export function activityValues(activity) {
  activityText(activity)
  const { ytdRideKm, ytdRunKm, asOf } = activity
  return ytdRideKm === null ? [] : [km(ytdRideKm), km(ytdRunKm), longDate(asOf)]
}

export function activityText({ ytdRideKm, ytdRunKm, asOf }) {
  if (ytdRideKm === null && ytdRunKm === null) {
    return 'Numbers arrive with the first Intervals.icu sync.'
  }
  if (!Number.isFinite(ytdRideKm) || !Number.isFinite(ytdRunKm) || !/^\d{4}-\d\d-\d\d$/.test(asOf)) {
    throw new Error('content/activity.json is incomplete')
  }
  return `${km(ytdRideKm)} ridden · ${km(ytdRunKm)} run, as of ${longDate(asOf)}, via Intervals.icu`
}

// React puts empty comments between text nodes, so they are dropped, not spaced.
function visibleText(html) {
  return html
    .replace(/<(script|style|template)\b.*?<\/\1>/gs, '')
    .replace(/<!--.*?-->/gs, '')
    .replace(/<br\s*\/?>|<\/?(?:p|div|h[1-6]|li|ul|section|article|header|footer|nav|main)\b[^>]*>/g, ' ')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;|&#160;/g, ' ')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&amp;/g, '&')
    .replace(/\s+/g, ' ')
    .trim()
}

const bodyText = (html) => visibleText(html.match(/<body\b.*<\/body>/s)?.[0] ?? '')

// Only what a broken page would fail. Wording is left to checkCopy.
export function checkPage(html, expected = []) {
  const problems = []
  const body = bodyText(html)
  // React leaves this marker where a component threw on the server.
  if (html.includes('<!--$!-->')) problems.push('has a render error')
  if (!visibleText(html.match(/<h1\b.*?<\/h1>/s)?.[0] ?? '')) problems.push('has no h1 text')
  for (const text of expected) {
    if (!body.includes(text)) problems.push(`is missing "${text}"`)
  }
  return problems
}

// The punctuation rule in AGENTS.md, and the exact activity line on /now. CI runs
// this with --copy after the build, so a wording change never blocks a deploy.
export function checkCopy(html, line = '') {
  const problems = []
  const body = bodyText(html)
  const head = html.match(/<head\b.*?<\/head>/s)?.[0] ?? ''
  const copy = [
    body,
    ...[...head.matchAll(/<title[^>]*>(.*?)<\/title>/gs)].map((match) => match[1]),
    ...[...head.matchAll(/<meta\b[^>]*\bcontent="([^"]*)"/g)].map((match) => match[1]),
  ]
  for (const value of copy) {
    const match = value.match(/.{0,20}(?:[\u2013\u2014]| - ).{0,20}/)
    if (match) problems.push(`has a dash or spaced hyphen: "${match[0]}"`)
  }
  if (!body.includes(line)) problems.push(`is missing the line "${line}"`)
  return problems
}

async function readIfPresent(url) {
  try {
    return await readFile(url, 'utf8')
  } catch (error) {
    if (error.code === 'ENOENT') return null
    throw error
  }
}

// Nitro writes to .vercel/output on Vercel and to .output elsewhere. Both can
// exist locally, so use the most recent build.
async function findPublicDir() {
  const builds = []
  for (const dir of ['.output/', '.vercel/output/']) {
    const info = await readIfPresent(new URL(`${dir}nitro.json`, root))
    if (info === null) continue
    const { date, publicDir } = JSON.parse(info)
    builds.push({ date, url: new URL(`${dir}${publicDir}/`, root) })
  }
  if (builds.length === 0) throw new Error('No build output found')
  return builds.sort((a, b) => b.date.localeCompare(a.date))[0].url
}

async function checkBuild(publicDir, activity, copy) {
  const problems = []
  for (const file of pages) {
    const html = await readIfPresent(new URL(file, publicDir))
    if (html === null) {
      problems.push(`${file} was not prerendered`)
      continue
    }
    const isNow = file === 'now/index.html'
    const found = copy
      ? checkCopy(html, isNow ? activityText(activity) : '')
      : checkPage(html, isNow ? activityValues(activity) : [])
    problems.push(...found.map((problem) => `${file} ${problem}`))
  }
  return problems
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  const publicDir = await findPublicDir()
  const activity = JSON.parse(await readFile(new URL('content/activity.json', root), 'utf8'))
  const problems = await checkBuild(publicDir, activity, process.argv.includes('--copy'))
  for (const problem of problems) console.error(`Build check failed: ${problem}`)
  if (problems.length > 0) process.exitCode = 1
  else console.log(`Build check passed: ${pages.length} pages`)
}
