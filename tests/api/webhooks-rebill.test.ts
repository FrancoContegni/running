import { describe, it, expect } from 'vitest'

describe('Rebill webhook stub', () => {
  it('POST handler returns 200 with received: true', async () => {
    // Dynamic import of the route handler
    const { POST } = await import('@/app/api/webhooks/rebill/route')
    const request = new Request('http://localhost:3000/api/webhooks/rebill', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'test' }),
    })
    const response = await POST(request as any)
    expect(response.status).toBe(200)
    const body = await response.json()
    expect(body.received).toBe(true)
  })
})
