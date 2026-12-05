import './lib/env'
import { buildApp } from './app'

const PORT = Number(process.env.PORT ?? 3001)

// '::' escucha en IPv6 e IPv4, igual que el servidor anterior.
buildApp()
  .listen({ port: PORT, host: '::' })
  .then(() => console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`))
  .catch((err) => {
    console.error(err)
    process.exit(1)
  })
