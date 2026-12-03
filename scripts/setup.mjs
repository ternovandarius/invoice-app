// One command local setup: env file, database, migrations, seed.
// Usage: npm run setup            (starts Postgres with Docker)
//        npm run setup -- --no-docker   (use DATABASE_URL from server/.env as-is)

import { execSync } from 'node:child_process'
import { copyFileSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const server = join(root, 'server')
const useDocker = !process.argv.includes('--no-docker')

function step(title, cmd, cwd = root) {
  console.log(`\n> ${title}`)
  try {
    execSync(cmd, { cwd, stdio: 'inherit' })
  } catch {
    console.error(`\nSetup failed at: ${title}`)
    process.exit(1)
  }
}

const envFile = join(server, '.env')
if (!existsSync(envFile)) {
  copyFileSync(join(server, '.env.example'), envFile)
  console.log('> Created server/.env from .env.example')
} else {
  console.log('> server/.env already exists, leaving it alone')
}

if (useDocker) {
  try {
    execSync('docker info', { stdio: 'ignore' })
  } catch {
    console.error(
      '\nDocker is not running. Start Docker Desktop and try again,\n' +
        'or point DATABASE_URL in server/.env at your own Postgres and run:\n' +
        '  npm run setup -- --no-docker',
    )
    process.exit(1)
  }
  step('Starting Postgres (docker compose)', 'docker compose up -d --wait')
}

step('Generating Prisma client', 'npx prisma generate', server)
step('Applying migrations', 'npx prisma migrate deploy', server)
step('Seeding demo data', 'npx prisma db seed', server)

console.log(`
Done, now run:

  npm run dev

Then open http://localhost:5173 and log in as demo@example.com / password123
`)