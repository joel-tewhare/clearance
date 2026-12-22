# Clearance

Local fullstack application shell prepared for a new development project.

## What's included

This repository currently provides scaffolding only:

* React client with Vite, react-router, and TanStack Query
* Express server with a Vite `/api` proxy in development
* SQLite database connection and Knex configuration
* Auth0 client and server modules retained as unused scaffolding
* Tailwind CSS preprocessing
* TypeScript, ESLint, Prettier, and Vitest scripts

The retained libraries and modules are existing template scaffolding. They are not accepted product or architecture decisions.

The local shell boots without external authentication credentials. Auth0 remains unconfigured until a later decision.

## Installation

```
npm install
npm run dev
```

`package-lock.json` is committed so installs can be reproduced with `npm ci`.

The server runs on [http://localhost:3000](http://localhost:3000) and the client runs on [http://localhost:5173](http://localhost:5173).

## Useful commands

```
npm run build    # production client and server build
npm run lint     # ESLint
npx tsc --noEmit # TypeScript check
npm test         # Vitest; an empty suite is expected at this stage
```
