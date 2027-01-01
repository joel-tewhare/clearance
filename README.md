# Clearance

A local demonstration of how a company might compose, test, release and use AI agents without changing application code. It is inspired by Microsoft Power Platform and set in a fictional company that handles requests to sample existing music.

"Can we sample this?" is really two questions, because the recording and the composition underneath it can have different rights holders. The agents here gather what the records say, keep the gaps visible, and prepare internal work for a person to confirm.

## Run it

```
npm ci
npm run dev
```

Open [http://localhost:5173](http://localhost:5173). No accounts or keys are needed. The API runs on port 3000 and accepts connections from this computer only.

There are two ways in, and either can come first:

- **Experience an agent.** Act as a rights researcher. Open *Midnight Avenue*, investigate it with the company's agent, check the sources and save a research task.
- **Build an agent.** Act as a solution developer. Choose evidence and a kind of work, evaluate the draft, publish it and deploy it. Then switch role and use it on the same case.

A specialist brief built from *Previous cases* is worth trying first. It can run, but it fails evaluation, and the results show why.

## What is simulated

- **AI responses** come from a deterministic stand-in that reads only the assembled task. The task assembly and the checks on each response are real. Passing evaluation says nothing about how a live model would perform.
- **The rights-holder directory** is a local, read-only stand-in with matches, no matches and an outage.
- **Sign-in** is a choice between two people. The server enforces what each may do, but does not verify who you are.
- **"Production"** is a separate set of records, permissions and connections in the same local database. Nothing is deployed anywhere.

Nothing in the application can contact anyone or grant permission to use music.

## Saved work

Work is kept in a local SQLite file, created on first start, and survives restarts. **Reset demonstration** removes it and restores the starting records.

| Command | Default file |
| --- | --- |
| `npm run dev` | `server/db/dev.sqlite3` |
| `NODE_ENV=production npm start` | `storage/clearance.sqlite3` |

Set `CLEARANCE_DB` to use a different file.

## Checks

```
npm test -- --run # platform tests, against in-memory databases
npm run lint
npx tsc --noEmit
npm run build
```

After a build, `NODE_ENV=production npm start` serves the whole application from port 3000.

## Where things are

- `server/platform/` holds the agent runtime, response checks, evaluation, release and confirmation.
- `server/db/baseline.ts` holds the fictional company: its records, instructions and evaluation examples.
- `docs/` holds the brief, system model, plan and closeout.

Auth0 modules remain from the original template. They are unused.
