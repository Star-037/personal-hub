const BOT_REGEX = /bot|spider|crawler|github-actions|headless|slurp|mediapartners/i

function normalizePath(raw) {
  if (!raw || typeof raw !== 'string') return '/'
  let p = raw.split('#')[0].split('?')[0].trim()
  if (!p.startsWith('/')) p = '/' + p
  p = p.replace(/\/index\.html$/i, '').replace(/\.html$/i, '')
  p = p.replace(/\/+$/, '')
  return p || '/'
}

function toBase64Utf8(str) {
  const bytes = new TextEncoder().encode(str)
  let bin = ''
  const chunkSize = 0x8000
  for (let i = 0; i < bytes.length; i += chunkSize) {
    bin += String.fromCharCode(...bytes.subarray(i, i + chunkSize))
  }
  return btoa(bin)
}

function fromBase64Utf8(b64) {
  const clean = b64.replace(/\s+/g, '')
  const bin = atob(clean)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) {
    bytes[i] = bin.charCodeAt(i)
  }
  return new TextDecoder().decode(bytes)
}

async function sha256Hex(text) {
  const data = new TextEncoder().encode(text)
  const digest = await crypto.subtle.digest('SHA-256', data)
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('')
}

function parseDevice(ua) {
  if (!ua) return 'Unknown'
  let os = 'Other'
  if (/iphone|ipad|ipod/i.test(ua)) os = 'iOS'
  else if (/android/i.test(ua)) os = 'Android'
  else if (/windows/i.test(ua)) os = 'Windows'
  else if (/macintosh|mac os x/i.test(ua)) os = 'macOS'
  else if (/linux/i.test(ua)) os = 'Linux'

  let browser = 'Browser'
  if (/edg\//i.test(ua)) browser = 'Edge'
  else if (/chrome|crios/i.test(ua) && !/edg\//i.test(ua)) browser = 'Chrome'
  else if (/firefox|fxios/i.test(ua)) browser = 'Firefox'
  else if (/safari/i.test(ua) && !/chrome|crios/i.test(ua)) browser = 'Safari'
  else if (/powershell/i.test(ua)) browser = 'PowerShell'

  return `${os} · ${browser}`
}

function emptyStats() {
  return {
    totalPv: 0,
    totalUv: 0,
    uvHashes: [],
    pages: {},
    recentVisitors: []
  }
}

function sanitizeStats(raw) {
  const base = emptyStats()
  if (!raw || typeof raw !== 'object') return base
  return {
    totalPv: Number(raw.totalPv) || 0,
    totalUv: Number(raw.totalUv) || 0,
    uvHashes: Array.isArray(raw.uvHashes) ? raw.uvHashes.slice(-5000) : [],
    pages: raw.pages && typeof raw.pages === 'object' ? { ...raw.pages } : {},
    recentVisitors: Array.isArray(raw.recentVisitors) ? raw.recentVisitors.slice(0, 12) : []
  }
}

async function readStatsFromGitHub(env) {
  const repo = env.STATS_GH_REPO || 'Star-037/personal-hub'
  const branch = env.STATS_GH_BRANCH || 'site-stats'
  const token = env.STATS_GH_TOKEN
  if (!token) {
    return { data: emptyStats(), sha: null, configured: false }
  }

  const url = `https://api.github.com/repos/${repo}/contents/stats.json?ref=${encodeURIComponent(branch)}`
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'Star037-Pages-Stats'
    }
  })

  if (res.status === 404) {
    return { data: emptyStats(), sha: null, configured: true }
  }
  if (!res.ok) {
    throw new Error(`GitHub read failed: ${res.status}`)
  }

  const payload = await res.json()
  const decoded = fromBase64Utf8(payload.content || '')
  return {
    data: sanitizeStats(JSON.parse(decoded)),
    sha: payload.sha || null,
    configured: true
  }
}

async function writeStatsToGitHub(env, statsData, sha) {
  const repo = env.STATS_GH_REPO || 'Star-037/personal-hub'
  const branch = env.STATS_GH_BRANCH || 'site-stats'
  const token = env.STATS_GH_TOKEN
  if (!token) return { ok: false, status: 500 }

  const url = `https://api.github.com/repos/${repo}/contents/stats.json`
  const body = {
    message: `stats: update ${new Date().toISOString()}`,
    content: toBase64Utf8(JSON.stringify(statsData)),
    branch,
    ...(sha ? { sha } : {})
  }

  const res = await fetch(url, {
    method: 'PUT',
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'Star037-Pages-Stats',
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(body)
  })

  return { ok: res.ok, status: res.status }
}

function applyIncrement(stats, { normPath, uvHash, visitorId, location, device, title, nowIso }) {
  const next = sanitizeStats(stats)
  next.totalPv += 1

  if (!next.uvHashes.includes(uvHash)) {
    next.uvHashes.push(uvHash)
    if (next.uvHashes.length > 5000) {
      next.uvHashes = next.uvHashes.slice(-5000)
    }
    next.totalUv += 1
  }

  next.pages[normPath] = (Number(next.pages[normPath]) || 0) + 1

  const cleanTitle = (title && typeof title === 'string' ? title.trim() : '') || normPath
  const top = next.recentVisitors[0]
  const nowMs = Date.parse(nowIso)
  const topMs = top?.time ? Date.parse(top.time) : 0

  if (top && top.id === visitorId && top.path === normPath && nowMs - topMs < 120000) {
    next.recentVisitors[0] = {
      ...top,
      time: nowIso,
      location,
      device,
      title: cleanTitle
    }
  } else {
    next.recentVisitors.unshift({
      id: visitorId,
      time: nowIso,
      location,
      device,
      path: normPath,
      title: cleanTitle
    })
    next.recentVisitors = next.recentVisitors.slice(0, 12)
  }

  return next
}

async function persistWithRetry(env, visitMeta) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const { data, sha, configured } = await readStatsFromGitHub(env)
      if (!configured) return
      const merged = applyIncrement(data, visitMeta)
      const res = await writeStatsToGitHub(env, merged, sha)
      if (res.ok) return
      if (res.status !== 409) return
    } catch {
      return
    }
  }
}

function jsonResponse(payload, status = 200) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store, no-cache, must-revalidate'
    }
  })
}

export async function onRequestGet(context) {
  const { request, env } = context
  const url = new URL(request.url)
  const normPath = normalizePath(url.searchParams.get('path') || '/')

  try {
    const { data } = await readStatsFromGitHub(env)
    return jsonResponse({
      ok: true,
      path: normPath,
      totalPv: data.totalPv,
      totalUv: data.totalUv,
      pagePv: Number(data.pages[normPath]) || 0,
      recentVisitors: data.recentVisitors
    })
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to load stats',
      path: normPath,
      totalPv: 0,
      totalUv: 0,
      pagePv: 0,
      recentVisitors: []
    }, 200)
  }
}

export async function onRequestPost(context) {
  const { request, env } = context
  const ua = request.headers.get('user-agent') || ''

  let body = {}
  try {
    body = await request.json()
  } catch {
    body = {}
  }

  const normPath = normalizePath(body.path || '/')
  const title = typeof body.title === 'string' ? body.title.slice(0, 120) : normPath

  try {
    const { data, sha, configured } = await readStatsFromGitHub(env)
    if (BOT_REGEX.test(ua) || !configured) {
      return jsonResponse({
        ok: true,
        path: normPath,
        totalPv: data.totalPv,
        totalUv: data.totalUv,
        pagePv: Number(data.pages[normPath]) || 0,
        recentVisitors: data.recentVisitors
      })
    }

    const ip = request.headers.get('CF-Connecting-IP') || '0.0.0.0'
    const hashFull = await sha256Hex(`${ip}::star037-salt`)
    const uvHash = hashFull.slice(0, 12)
    const visitorId = `#${uvHash.slice(0, 6)}`
    const cf = request.cf || {}
    const location = [cf.country, cf.city || cf.region].filter(Boolean).join(' · ') || 'Global'
    const device = parseDevice(ua)
    const nowIso = new Date().toISOString()

    const visitMeta = {
      normPath,
      uvHash,
      visitorId,
      location,
      device,
      title,
      nowIso
    }

    const next = applyIncrement(data, visitMeta)

    context.waitUntil(
      (async () => {
        const firstWrite = await writeStatsToGitHub(env, next, sha)
        if (!firstWrite.ok && firstWrite.status === 409) {
          await persistWithRetry(env, visitMeta)
        }
      })()
    )

    return jsonResponse({
      ok: true,
      path: normPath,
      totalPv: next.totalPv,
      totalUv: next.totalUv,
      pagePv: Number(next.pages[normPath]) || 0,
      recentVisitors: next.recentVisitors
    })
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err instanceof Error ? err.message : 'Failed to record stats',
      path: normPath,
      totalPv: 0,
      totalUv: 0,
      pagePv: 0,
      recentVisitors: []
    }, 200)
  }
}
