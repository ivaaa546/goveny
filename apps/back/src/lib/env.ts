import { config } from 'dotenv'

// The first file that defines a variable wins; shell variables win over both.
// Prisma CLI commands do not use this loader and keep reading .env only.
config({ path: ['.env.local', '.env'], quiet: true })
