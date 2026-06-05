# Trackr

A project management app for teams who want to stay organized without the bloat. Built with Rails 8 and React.

---

## Built With

| Layer | Technology |
|---|---|
| API | Ruby on Rails 8 (API mode) |
| Frontend | React 19 + React Router 7 (served via esbuild) |
| Database | PostgreSQL |
| Auth | Devise + DeviseTokenAuth |
| Authorization | Pundit |
| Background Jobs | GoodJob |
| Feature Flags | Flipper |
| Admin Panel | ActiveAdmin |

---

## Features

- **Projects** — create projects, invite members with `member` or `viewer` roles
- **Issues** — create and assign issues with status (`open`, `in_progress`, `closed`) and priority (`low`, `medium`, `high`, `critical`)
- **Comments** — threaded comments on issues
- **Time Logging** — log time spent on individual issues
- **Role-Based Access** — owner / member / viewer permissions enforced via Pundit policies
- **Admin Panel** — manage all records at `/admin`
- **Feature Flags** — toggle features at `/admin/feature-flags` via Flipper UI
- **Health Endpoints** — `/api/v1/status` and `/api/v1/healthz`

---

## Screenshots

<!-- add screenshot: dashboard -->
<!-- add screenshot: project detail / issue list -->
<!-- add screenshot: issue detail -->

---

## Getting Started

### Prerequisites

- Ruby 4.0.5 (`rbenv` recommended)
- Node.js 18+ and Yarn
- PostgreSQL

### Clone and install

```bash
git clone https://github.com/your-username/trackr.git
cd trackr

bundle install
yarn install
```

### Configure environment

```bash
cp .env.example .env
# edit .env with your local values
```

### Set up the database

```bash
bundle exec rails db:create db:migrate db:seed
```

### Run the app

In two terminals (or use a Procfile runner like `overmind` or `foreman`):

```bash
# Terminal 1 — Rails server
bundle exec rails server

# Terminal 2 — JS build watcher
yarn build:js --watch
```

Open [http://localhost:3000](http://localhost:3000).

---

## Environment Variables

See [`.env.example`](.env.example) for the full list. Key variables:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string (optional if using `config/database.yml`) |
| `SECRET_KEY_BASE` | Rails secret — run `rails secret` to generate |
| `SERVER_HOST` | Host used in generated URLs (default: `localhost`) |
| `PASSWORD_RESET_URL` | Frontend URL for password reset emails |
| `SENDGRID_API_KEY` | Transactional email (optional in development) |
| `SWAGGER_USERNAME` | HTTP basic auth username for `/api-docs` |
| `SWAGGER_PASSWORD` | HTTP basic auth password for `/api-docs` |

---

## API Overview

All endpoints are prefixed with `/api/v1`. Authentication uses token headers returned by Devise: `access-token`, `client`, `uid`.

### Auth

| Method | Path | Description |
|---|---|---|
| `POST` | `/api/v1/users/sign_in` | Sign in, returns auth headers |
| `POST` | `/api/v1/users` | Register a new account |
| `DELETE` | `/api/v1/users/sign_out` | Sign out |
| `PUT` | `/api/v1/users/password` | Request password reset |

### Core

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/projects` | List accessible projects |
| `POST` | `/api/v1/projects` | Create a project |
| `GET` | `/api/v1/projects/:id` | Get project details |
| `PATCH` | `/api/v1/projects/:id` | Update project |
| `DELETE` | `/api/v1/projects/:id` | Delete project |
| `GET` | `/api/v1/projects/:id/memberships` | List project members |
| `POST` | `/api/v1/projects/:id/memberships` | Add a member |
| `PATCH` | `/api/v1/projects/:id/memberships/:id` | Change member role |
| `DELETE` | `/api/v1/projects/:id/memberships/:id` | Remove a member |
| `GET` | `/api/v1/projects/:id/issues` | List issues |
| `POST` | `/api/v1/projects/:id/issues` | Create an issue |
| `GET` | `/api/v1/projects/:id/issues/:id` | Get issue |
| `PATCH` | `/api/v1/projects/:id/issues/:id` | Update issue |
| `DELETE` | `/api/v1/projects/:id/issues/:id` | Delete issue |
| `GET` | `/api/v1/projects/:id/issues/:id/comments` | List comments |
| `POST` | `/api/v1/projects/:id/issues/:id/comments` | Add a comment |
| `PATCH` | `/api/v1/projects/:id/issues/:id/comments/:id` | Edit comment |
| `DELETE` | `/api/v1/projects/:id/issues/:id/comments/:id` | Delete comment |
| `GET` | `/api/v1/projects/:id/issues/:id/time_logs` | List time logs |
| `POST` | `/api/v1/projects/:id/issues/:id/time_logs` | Log time |
| `PATCH` | `/api/v1/projects/:id/issues/:id/time_logs/:id` | Update time log |
| `DELETE` | `/api/v1/projects/:id/issues/:id/time_logs/:id` | Delete time log |

### Utility

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/v1/status` | Returns `{ "online": true }` |
| `GET` | `/api/v1/healthz` | Liveness check |
| `GET` | `/api/v1/users` | List all users (authenticated) |

---

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

---

## License

MIT. See [LICENSE](LICENSE).
