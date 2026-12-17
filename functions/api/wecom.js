import crypto from 'node:crypto'

const TEXT_HEADERS = {
  'Content-Type': 'text/plain; charset=utf-8',
  'Cache-Control': 'no-store'
}

function sha1Signature(token, timestamp, nonce, encrypt) {
  const raw = [token, timestamp, nonce, encrypt].sort().join('')
  return crypto.createHash('sha1').update(raw, 'utf8').digest('hex')
}

function timingSafeEqualHex(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string') return false
  const bufA = Buffer.from(a, 'utf8')
  const bufB = Buffer.from(b, 'utf8')
  if (bufA.length !== bufB.length) return false
  return crypto.timingSafeEqual(bufA, bufB)
}

function pkcs7Unpad(buf) {
  if (!Buffer.isBuffer(buf) || buf.length === 0) {
    throw new Error('Empty decrypted buffer')
  }
  const pad = buf[buf.length - 1]
  if (pad < 1 || pad > 32 || pad > buf.length) {
    throw new Error(`Invalid PKCS#7 padding byte: ${pad}`)
  }
  for (let i = buf.length - pad; i < buf.length; i++) {
    if (buf[i] !== pad) {
      throw new Error('Malformed PKCS#7 padding sequence')
    }
  }
  return buf.subarray(0, buf.length - pad)
}

function decryptWeCom(encodingAesKey, cipherBase64, expectedCorpId) {
  if (!encodingAesKey || typeof encodingAesKey !== 'string') {
    throw new Error('Missing WECOM_ENCODING_AES_KEY')
  }
  const normalizedKey = encodingAesKey.trim()
  const keyB64 = normalizedKey.length === 43 ? `${normalizedKey}=` : normalizedKey
  const aesKey = Buffer.from(keyB64, 'base64')
  if (aesKey.length !== 32) {
    throw new Error(`Invalid EncodingAESKey decoded length: ${aesKey.length}`)
  }

  const iv = aesKey.subarray(0, 16)
  const cipherBuf = Buffer.from(cipherBase64.trim(), 'base64')
  if (cipherBuf.length === 0 || cipherBuf.length % 16 !== 0) {
    throw new Error('Invalid ciphertext length')
  }

  const decipher = crypto.createDecipheriv('aes-256-cbc', aesKey, iv)
  decipher.setAutoPadding(false)
  const decrypted = Buffer.concat([decipher.update(cipherBuf), decipher.final()])
  const unpadded = pkcs7Unpad(decrypted)

  if (unpadded.length < 20) {
    throw new Error('Decrypted payload too short')
  }

  const msgLen = unpadded.readUInt32BE(16)
  const msgEnd = 20 + msgLen
  if (msgEnd > unpadded.length) {
    throw new Error(`Invalid msgLen ${msgLen} for payload length ${unpadded.length}`)
  }

  const msg = unpadded.subarray(20, msgEnd).toString('utf8')
  const corpId = unpadded.subarray(msgEnd).toString('utf8')

  if (expectedCorpId && corpId !== expectedCorpId) {
    const err = new Error('CorpID mismatch')
    err.code = 'CORP_ID_MISMATCH'
    throw err
  }

  return { msg, corpId }
}

function extractXmlTag(xml, tag) {
  const cdataRe = new RegExp(`<${tag}><!\\[CDATA\\[([\\s\\S]*?)\\]\\]><\\/${tag}>`, 'i')
  const cdataMatch = xml.match(cdataRe)
  if (cdataMatch) return cdataMatch[1]

  const plainRe = new RegExp(`<${tag}>([\\s\\S]*?)<\\/${tag}>`, 'i')
  const plainMatch = xml.match(plainRe)
  if (plainMatch) return plainMatch[1].trim()

  return ''
}

function parseWeComXml(xml) {
  const createTimeRaw = extractXmlTag(xml, 'CreateTime')
  const createTime = createTimeRaw ? Number(createTimeRaw) : null
  return {
    toUserName: extractXmlTag(xml, 'ToUserName'),
    fromUserName: extractXmlTag(xml, 'FromUserName'),
    createTime: Number.isFinite(createTime) ? createTime : null,
    msgType: extractXmlTag(xml, 'MsgType'),
    content: extractXmlTag(xml, 'Content'),
    msgId: extractXmlTag(xml, 'MsgId'),
    agentId: extractXmlTag(xml, 'AgentID'),
    event: extractXmlTag(xml, 'Event'),
    eventKey: extractXmlTag(xml, 'EventKey'),
    recognition: extractXmlTag(xml, 'Recognition'),
    picUrl: extractXmlTag(xml, 'PicUrl'),
    mediaId: extractXmlTag(xml, 'MediaId')
  }
}

function isUserAllowed(fromUser, allowedUsersEnv) {
  if (!allowedUsersEnv || typeof allowedUsersEnv !== 'string') return true
  const allowed = allowedUsersEnv
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean)
  if (allowed.length === 0) return true
  return allowed.includes(fromUser)
}

async function forwardToOrca(webhookUrl, payload) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 10000)
  try {
    const res = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'User-Agent': 'Star037-WeCom-Bridge/1.0'
      },
      body: JSON.stringify(payload),
      signal: controller.signal
    })
    if (!res.ok) {
      console.error(`Orca webhook returned HTTP ${res.status}`)
    }
  } catch (err) {
    console.error('Failed to forward WeCom event to Orca webhook:', err?.message || err)
  } finally {
    clearTimeout(timer)
  }
}

export async function onRequestGet(context) {
  const { request, env } = context
  const url = new URL(request.url)

  const msgSignature = url.searchParams.get('msg_signature') || ''
  const timestamp = url.searchParams.get('timestamp') || ''
  const nonce = url.searchParams.get('nonce') || ''
  const echostr = url.searchParams.get('echostr') || ''

  if (!msgSignature || !timestamp || !nonce || !echostr) {
    return new Response('Missing required query parameters', { status: 400, headers: TEXT_HEADERS })
  }

  if (!env.WECOM_TOKEN || !env.WECOM_ENCODING_AES_KEY || !env.WECOM_CORP_ID) {
    return new Response('WeCom bridge environment variables not configured', {
      status: 500,
      headers: TEXT_HEADERS
    })
  }

  const expectedSig = sha1Signature(env.WECOM_TOKEN, timestamp, nonce, echostr)
  if (!timingSafeEqualHex(expectedSig, msgSignature)) {
    return new Response('Invalid signature', { status: 401, headers: TEXT_HEADERS })
  }

  try {
    const { msg } = decryptWeCom(env.WECOM_ENCODING_AES_KEY, echostr, env.WECOM_CORP_ID)
    return new Response(msg, { status: 200, headers: TEXT_HEADERS })
  } catch (err) {
    if (err?.code === 'CORP_ID_MISMATCH') {
      return new Response('CorpID mismatch', { status: 403, headers: TEXT_HEADERS })
    }
    console.error('WeCom GET verification error:', err?.message || err)
    return new Response('Failed to decrypt echostr', { status: 400, headers: TEXT_HEADERS })
  }
}

export async function onRequestPost(context) {
  const { request, env } = context
  const url = new URL(request.url)

  const msgSignature = url.searchParams.get('msg_signature') || ''
  const timestamp = url.searchParams.get('timestamp') || ''
  const nonce = url.searchParams.get('nonce') || ''

  if (!msgSignature || !timestamp || !nonce) {
    return new Response('Missing required query parameters', { status: 400, headers: TEXT_HEADERS })
  }

  if (!env.WECOM_TOKEN || !env.WECOM_ENCODING_AES_KEY || !env.WECOM_CORP_ID) {
    return new Response('WeCom bridge environment variables not configured', {
      status: 500,
      headers: TEXT_HEADERS
    })
  }

  let bodyText = ''
  try {
    bodyText = await request.text()
  } catch {
    return new Response('Failed to read request body', { status: 400, headers: TEXT_HEADERS })
  }

  const encrypt = extractXmlTag(bodyText, 'Encrypt')
  if (!encrypt) {
    return new Response('Missing Encrypt field in XML', { status: 400, headers: TEXT_HEADERS })
  }

  const expectedSig = sha1Signature(env.WECOM_TOKEN, timestamp, nonce, encrypt)
  if (!timingSafeEqualHex(expectedSig, msgSignature)) {
    return new Response('Invalid signature', { status: 401, headers: TEXT_HEADERS })
  }

  let decrypted
  try {
    decrypted = decryptWeCom(env.WECOM_ENCODING_AES_KEY, encrypt, env.WECOM_CORP_ID)
  } catch (err) {
    if (err?.code === 'CORP_ID_MISMATCH') {
      return new Response('CorpID mismatch', { status: 403, headers: TEXT_HEADERS })
    }
    console.error('WeCom POST decrypt error:', err?.message || err)
    return new Response('Failed to decrypt payload', { status: 400, headers: TEXT_HEADERS })
  }

  const parsed = parseWeComXml(decrypted.msg)

  if (!isUserAllowed(parsed.fromUserName, env.WECOM_ALLOWED_USERS)) {
    return new Response('success', { status: 200, headers: TEXT_HEADERS })
  }

  const payload = {
    source: 'wecom',
    corpId: decrypted.corpId,
    agentId: parsed.agentId,
    fromUser: parsed.fromUserName,
    toUser: parsed.toUserName,
    msgType: parsed.msgType,
    content: parsed.content || parsed.recognition || '',
    msgId: parsed.msgId,
    createTime: parsed.createTime,
    event: parsed.event,
    eventKey: parsed.eventKey,
    picUrl: parsed.picUrl,
    mediaId: parsed.mediaId,
    receivedAt: new Date().toISOString()
  }

  if (env.ORCA_WEBHOOK_URL) {
    context.waitUntil(forwardToOrca(env.ORCA_WEBHOOK_URL, payload))
  } else {
    console.warn('ORCA_WEBHOOK_URL is not configured; skipped forwarding')
  }

  return new Response('success', { status: 200, headers: TEXT_HEADERS })
}