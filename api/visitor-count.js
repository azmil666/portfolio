/* global process */
import { BetaAnalyticsDataClient } from '@google-analytics/data'

let cachedClient = null
let cachedCredKey = ''

function getAnalyticsClient(clientEmail, privateKey) {
  const credKey = `${clientEmail}:${privateKey.length}`
  if (cachedClient && cachedCredKey === credKey) {
    return cachedClient
  }
  cachedClient = new BetaAnalyticsDataClient({
    credentials: {
      client_email: clientEmail,
      private_key: privateKey,
    },
  })
  cachedCredKey = credKey
  return cachedClient
}

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method not allowed' })
  }

  const propertyId = process.env.GA4_PROPERTY_ID?.trim()
  const clientEmail = process.env.GA4_CLIENT_EMAIL?.trim()
  const rawPrivateKey = process.env.GA4_PRIVATE_KEY
  const privateKey = (rawPrivateKey || '').replace(/\\n/g, '\n')

  if (process.env.NODE_ENV !== 'production' || process.env.VERCEL_ENV === 'development') {
    console.info('[visitor-count] env check:', {
      GA4_PROPERTY_ID: { present: Boolean(propertyId), length: propertyId?.length ?? 0 },
      GA4_CLIENT_EMAIL: { present: Boolean(clientEmail), length: clientEmail?.length ?? 0 },
      GA4_PRIVATE_KEY: {
        present: Boolean(rawPrivateKey),
        length: rawPrivateKey?.length ?? 0,
        hasBeginMarker: privateKey.includes('-----BEGIN PRIVATE KEY-----'),
        hasEndMarker: privateKey.includes('-----END PRIVATE KEY-----'),
        hasNewlines: privateKey.includes('\n'),
      },
    })
  }

  if (!propertyId || !clientEmail || !rawPrivateKey) {
    return res.status(503).json({ error: 'Visitor count service unavailable' })
  }

  try {
    const client = getAnalyticsClient(clientEmail, privateKey)
    const [report] = await client.runReport({
      property: `properties/${propertyId}`,
      dateRanges: [{ startDate: '2015-08-14', endDate: 'today' }],
      metrics: [{ name: 'totalUsers' }],
    })

    const rawValue = report?.rows?.[0]?.metricValues?.[0]?.value ?? '0'
    const count = Number.parseInt(rawValue, 10)

    if (!Number.isFinite(count) || count < 0) {
      return res.status(502).json({ error: 'Invalid analytics response' })
    }

    res.setHeader(
      'Cache-Control',
      'public, s-maxage=3600, stale-while-revalidate=86400'
    )
    return res.status(200).json({ count })
  } catch (err) {
    if (process.env.NODE_ENV !== 'production' || process.env.VERCEL_ENV === 'development') {
      console.error('[visitor-count] GA4 error:', {
        message: err?.message || 'Unknown error',
        code: err?.code ?? null,
      })
    }
    return res.status(502).json({ error: 'Unable to retrieve visitor count' })
  }
}
