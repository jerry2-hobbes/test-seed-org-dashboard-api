# Test Seed Org Dashboard API

Tiny no-auth Express API for verifying multi-repo database seeding. It requires Postgres, Prisma migrations, and a post-launch demo seed command before `/api/dashboard` returns the dashboard payload.

## Requirements

- Node.js 20 or newer
- Postgres
- `DATABASE_URL` set for Prisma

## Local Run

```sh
npm install
cp .env.example .env
npm run migrate
npm run seed:demo
npm run dev
```

Health check:

```sh
curl http://localhost:4000/health
```

Dashboard:

```sh
curl http://localhost:4000/api/dashboard
```

Before `npm run seed:demo`, `/api/dashboard` returns a 404 JSON response explaining that demo data has not been seeded.

## Repo Demo Config Example

```yaml
config:
  databases:
    - engine: postgres
      connection_env_var: DATABASE_URL
  database_seed:
    required: true
    goal: Create an organization dashboard with metric cards.
    steps:
      - name: seed org dashboard demo data
        command: npm run seed:demo
        cwd: .
        timeout_seconds: 600
        required: true
        idempotent: true
    success_probe:
      kind: http
      service: api
      path: /api/dashboard
      method: GET
      expected_statuses: [200]
```
