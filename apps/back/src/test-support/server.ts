import { buildApp } from '../app'

export interface TestServer {
  baseUrl: string
  close: () => Promise<void>
}

// Única pieza de las pruebas HTTP que depende del framework.
export async function startTestServer(): Promise<TestServer> {
  const unlimited = { max: 10_000, timeWindow: 60_000 }
  const app = buildApp({ rateLimits: { login: unlimited, orders: unlimited } })
  const baseUrl = await app.listen({ port: 0, host: '127.0.0.1' })

  return { baseUrl, close: () => app.close() }
}
