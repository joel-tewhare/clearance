import { prepareDatabase } from './db/baseline.ts'
import db from './db/connection.ts'
import { listenLocally } from './server.ts'

const PORT = Number(process.env.PORT || 3000)

async function start() {
  await prepareDatabase(db)
  await listenLocally(db, PORT)
  // eslint-disable-next-line no-console
  console.log(`Server listening on http://localhost:${PORT}`)
}

start().catch((error) => {
  // eslint-disable-next-line no-console
  console.error('Clearance could not start.', error)
  process.exit(1)
})
