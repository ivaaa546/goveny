import './lib/env'
import { buildApp } from './app'
import { configWarnings } from './lib/config-warnings'

const PORT = Number(process.env.PORT ?? 3001)

for (const warning of configWarnings()) console.warn(`[AVISO] ${warning}`)

// '::' escucha en IPv6 e IPv4, igual que el servidor anterior.
buildApp()
  .listen({ port: PORT, host: '::' })
  .then(() => console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
