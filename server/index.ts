import { prepareDatabase } from './db/baseline.ts'
import db from './db/connection.ts'
import createServer from './server.ts'

const PORT = process.env.PORT || 3000

async function start() {
  await prepareDatabase(db)
  createServer(db).listen(PORT, () => {
    // eslint-disable-next-line no-console
    console.log('Server listening on port', PORT)
  })
}

start().catch((error) => {
  // eslint-disable-next-line no-console
  console.error('Clearance could not start.', error)
  process.exit(1)
})
