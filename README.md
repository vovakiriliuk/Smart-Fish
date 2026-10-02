# Project Name

> Short one-line description of the project.

Student project. Full-stack monorepo: Vue 3 frontend + NestJS backend + MongoDB. Deployed on Railway.

## Tech Stack

### Frontend (`/frontend`)

| Library | Purpose |
| --- | --- |
| [Vue 3](https://vuejs.org/) | UI framework |
| [Vue Router](https://router.vuejs.org/) | Routing |
| [Pinia](https://pinia.vuejs.org/) | State management |
| [Naive UI](https://www.naiveui.com/) | Component library |
| [Tailwind CSS](https://tailwindcss.com/) | Utility-first styling |
| [VueUse](https://vueuse.org/) | Composable utilities |
| [Zod](https://zod.dev/) | Schema validation |

### Backend (`/backend`)

| Library | Purpose |
| --- | --- |
| [NestJS](https://nestjs.com/) | Server framework |
| [MongoDB](https://www.mongodb.com/) + [Mongoose](https://mongoosejs.com/) | Database and ODM (`@nestjs/mongoose`) |
| [class-validator](https://github.com/typestack/class-validator) | DTO validation |
| [Helmet](https://helmetjs.github.io/) | Secure HTTP headers |
| [@nestjs/throttler](https://github.com/nestjs/throttler) | Rate limiting |

## Project Structure

```
.
├── frontend/     # Vue 3 app
├── backend/      # NestJS API
└── README.md
```

## Getting Started

### Prerequisites

- Node.js 20+
- npm (or pnpm)
- A MongoDB instance (local or MongoDB Atlas)

### 1. Clone

```bash
git clone <repo-url>
cd <repo-folder>
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env     # then fill in the values
npm run start:dev
```

API runs on `http://localhost:3000` by default.

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env     # then fill in the values
npm run dev
```

App runs on `http://localhost:5173` by default.

## Environment Variables

Never commit real `.env` files. Use `.env.example` as the template.

**Backend (`backend/.env`)**

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/your-db
JWT_SECRET=change-me
```

**Frontend (`frontend/.env`)**

```env
VITE_API_URL=http://localhost:3000
```

## Scripts

| Where | Command | Description |
| --- | --- | --- |
| backend | `npm run start:dev` | Run API in watch mode |
| backend | `npm run build` | Build for production |
| backend | `npm run start:prod` | Run the built app |
| frontend | `npm run dev` | Start Vite dev server |
| frontend | `npm run build` | Production build |
| frontend | `npm run preview` | Preview the production build |

## Deployment

Both services are deployed on [Railway](https://railway.app/). Environment variables are set in the Railway **Variables** tab, not in the repo.

## Contributing

1. Create a branch from `main`: `git checkout -b feature/your-feature`
2. Commit with clear messages
3. Open a pull request and describe what changed

Do not commit `node_modules/`, `dist/`, or `.env` files.
