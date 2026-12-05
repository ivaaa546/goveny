import type { Server } from 'node:http'

export interface TestServer {
  baseUrl: string
  close: () => Promise<void>
}

// The only framework-specific piece of the contract tests.
export async function startTestServer(): Promise<TestServer> {
  const { default: app } = await import('../app')

  const server = await new Promise<Server>((resolve) => {
    const listening: Server = app.listen(0, () => resolve(listening))
  })

  const address = server.address()
  if (!address || typeof address !== 'object') {
    throw new Error('Test server has no address')
  }

  return {
    baseUrl: `http://127.0.0.1:${address.port}`,
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  }
}
