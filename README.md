# GraphQL‑Learning

A minimal, clean GraphQL API built with **Node.js**, **TypeScript**, and **Apollo Server** to practice core GraphQL concepts (schema design, resolvers, relationships, queries, mutations) and gradually level up to real‑world features (auth, validation, testing, tooling).

---

## ✨ What this project is

* A practice sandbox for GraphQL fundamentals.
* Small but idiomatic codebase: SDL schema + resolvers + in‑memory DB.
* TypeScript‑first with strict typing.
* Ready to extend: add pagination, auth, validation, and testing.

## ✅ Current features

* **Schema** with `Game`, `Review`, and `Author` types
* **Queries**: list/get for games, authors, reviews
* **Mutations**: add/delete for basic entities (inputs are typed)
* **Relationships**: nested fields (e.g., `Review.game`, `Review.author`)
* **Local in‑memory DB** for easy experiments (`_db.ts`)

> *Tip: Keep change sets small and commit often so you can compare behavior as you experiment.*

---

## 📁 Project structure (suggested)

```
├─ src/
│  ├─ index.ts           # Server bootstrap (Apollo Server)
│  ├─ schema.ts          # SDL schema (typeDefs)
│  ├─ resolvers.ts       # Query/Mutation + field resolvers
│  ├─ _db.ts             # In‑memory data arrays
│  └─ types.ts           # Shared TS types (optional)
├─ .editorconfig
├─ .gitignore
├─ package.json
├─ tsconfig.json
└─ README.md
```

---

## 🧪 Example schema (SDL)

```graphql
# src/schema.ts
#graphql

type Game {
  id: ID!
  title: String
  platform: [String!]!
  reviews: [Review!]
}

type Review {
  id: ID!
  content: String!
  rating: Int!
  game: Game!
  author: Author!
}

type Author {
  id: ID!
  name: String!
  verified: Boolean!
  reviews: [Review!]
}

type Query {
  reviews: [Review]
  review(id: ID!): Review
  games: [Game]
  game(id: ID!): Game
  authors: [Author]
  author(id: ID!): Author
}

input AddGameInput { title: String!, platform: [String!]! }
input AddAuthorInput { name: String!, verified: Boolean = false }
input AddReviewInput { content: String!, rating: Int!, gameId: ID!, authorId: ID! }

type Mutation {
  addGame(game: AddGameInput!): Game
  addAuthor(author: AddAuthorInput!): Author
  addReview(review: AddReviewInput!): Review

  deleteGame(id: ID!): Game
  deleteAuthor(id: ID!): Author
  deleteReview(id: ID!): Review
}
```

---

## ▶️ Quick start

### Prerequisites

* Node.js 20+

### Install

```bash
# with npm\pnpm install
# or
npm install
# or
yarn install
```

### Dev run (TS compile → run built JS)

```bash
npm run compile && npm start
```

Suggested scripts in `package.json`:

```json
{
  "type": "module",
  "scripts": {
    "compile": "tsc",
    "start": "node dist/index.js",
    "dev": "tsc -w"
  },
  "dependencies": {
    "@apollo/server": "^4",
    "graphql": "^16"
  },
  "devDependencies": {
    "typescript": "^5",
    "@types/node": "^20"
  }
}
```

### Minimal `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "NodeNext",
    "moduleResolution": "NodeNext",
    "outDir": "dist",
    "rootDir": "src",
    "types": ["node"],
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

### Server bootstrap (example)

```ts
// src/index.ts
import { ApolloServer } from "@apollo/server";
import { startStandaloneServer } from "@apollo/server/standalone";
import { typeDefs } from "./schema.js";
import { resolvers } from "./resolvers.js";

const server = new ApolloServer({ typeDefs, resolvers });
const PORT = Number(process.env.PORT || 4000);

const { url } = await startStandaloneServer(server, {
  listen: { port: PORT },
  context: async () => ({})
});

console.log(`🚀 GraphQL ready at ${url}`);
```

---

## 🧑‍🎓 Learning checklist (what you’ll practice here)

* [x] **SDL schema**: types, fields, non‑nulls, lists, input types
* [x] **Resolvers**: Query/Mutation + nested field resolvers
* [x] **Relationships**: reference by id (e.g., `review.game`)
* [x] **Type safety**: TS types for resolver args/context
* [ ] **Validation**: guard arguments with Zod or custom checks
* [ ] **Errors**: throw typed GraphQL errors with clear messages
* [ ] **Pagination & filtering**: cursor/offset & query args
* [ ] **Auth**: JWT in `Authorization` header → `context`
* [ ] **Authorization**: role checks per resolver
* [ ] **N+1**: introduce `dataloader` for batching
* [ ] **Directives**: `@deprecated`, `@auth` (custom)
* [ ] **Subscriptions**: real‑time with WebSockets
* [ ] **Testing**: resolver unit tests + integration

---

## 🔍 Try these sample operations

### Query: list games with ratings

```graphql
query Games {
  games {
    id
    title
    platform
    reviews { id rating }
  }
}
```

### Query: single review with nested objects

```graphql
query Review($id: ID!) {
  review(id: $id) {
    id
    content
    rating
    game { id title }
    author { id name verified }
  }
}
```

### Mutation: add a game

```graphql
mutation AddGame($input: AddGameInput!) {
  addGame(game: $input) { id title platform }
}
# variables
# { "input": { "title": "Hades", "platform": ["PC", "Switch"] } }
```

### Mutation: add a review

```graphql
mutation AddReview($input: AddReviewInput!) {
  addReview(review: $input) {
    id
    rating
    game { id title }
    author { id name }
  }
}
# variables
# { "input": { "content": "Great!", "rating": 5, "gameId": "1", "authorId": "2" } }
```

---

## 🛠️ Troubleshooting (quick fixes you may need)

### Port already in use: `EADDRINUSE: :::4000`

* Either change the port: `PORT=4001 npm start`
* Or kill the existing process:

  * macOS/Linux: `lsof -i :4000 | awk 'NR>1 {print $2}' | xargs kill -9`
  * Windows (PowerShell): `Get-Process -Id (Get-NetTCPConnection -LocalPort 4000).OwningProcess | Stop-Process`

### TypeScript: `Invalid value for '--ignoreDeprecations'`

* Remove `"ignoreDeprecations"` from `tsconfig.json` (not a TS compiler option).

### TypeScript: `Cannot find type definition file for 'node'`

* Install types: `npm i -D @types/node`
* Ensure `tsconfig.json` has `"types": ["node"]`.
* If using Yarn 4 with SDKs, either keep `"types": ["node"]` or enable SDKs via `yarn dlx @yarnpkg/sdks vscode`.

### Yarn 4: `error Command "pkg" not found.`

* `pkg` is not a built‑in script. Add a script in `package.json` or run the package directly.
* Use `npm run <script>` / `yarn <script>` after defining it under `"scripts"`.

---

## 🗺️ Suggested roadmap (practical, incremental)

1. **Input validation** with Zod in mutations → fail fast with clear errors.
2. **Custom error helper** to standardize GraphQL errors.
3. **Pagination & filtering** for `games`/`reviews` (args: `limit`, `cursor`, `search`).
4. **Auth**: parse JWT from headers → add `context.user`.
5. **Authorization**: simple role guard per resolver.
6. **Dataloader**: batch `author`/`game` lookups in nested resolvers.
7. **Subscriptions**: notify on `addReview` using WebSocket server.
8. **Testing**: Jest or Vitest for resolver units + an integration test hitting the server.
9. **Tooling**: Prettier + ESLint, commit hooks with `lint-staged`.
10. **Client demo**: small React page (Apollo Client) querying this API.

---

## 🧩 Ideas to extend the domain

* Add `Publisher`, `Tag`, and `User` types
* Implement `searchGames(text: String!)` with fuzzy search
* Add `averageRating` computed field on `Game`
* Support `@deprecated` on fields to learn deprecation flow

---

## 💡 Commit style & branches

* Use conventional commits: `feat:`, `fix:`, `chore:`, `refactor:`, `docs:`
* Work in short‑lived feature branches → PR → merge to `main`

---

## 📜 License

MIT (or your choice)

---

## 🧭 What you’ll learn next (cheat‑sheet)

* **Interfaces/Unions** for polymorphism
* **Directives** (built‑in & custom)
* **Schema modularization** and code‑gen
* **Persisted queries** & query whitelisting
* **Complexity limiting** to protect the API

> Clone, run, iterate. Keep each step focused so you can clearly observe how schema and resolver changes affect your API behavior.
