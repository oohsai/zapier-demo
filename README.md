# Hookline

A small automation app. A webhook starts a zap, and the zap runs actions in order.
It uses Next.js, Express, PostgreSQL, Kafka and Docker.

```
webhook -> hooks -> PostgreSQL outbox -> outbox-processor -> Kafka -> worker -> email / SOL
```

![Home page](docs/home.png)
![Dashboard](docs/dashboard.png)

| Directory | Function | Port |
| --- | --- | --- |
| `frontend` | Next.js web app | 3001 |
| `pm-backend` | REST API: users and zaps. Owns the database migrations. | 3000 |
| `hooks` | Receives webhooks and writes the run and the outbox row | 3002 |
| `outbox-processor` | Publishes outbox rows to Kafka | |
| `worker` | Runs the actions of each zap | |

## Start

1. Copy `.env.example` to `.env`.
2. Set `POSTGRES_PASSWORD` and `JWT_PASSWORD`.
3. Run `docker compose up --build`.
4. Open http://localhost:3001.

## Actions

Use `{field.path}` in an action field to insert a value from the webhook body.

- **Email:** set `SMTP_URL` and `MAIL_FROM`.
- **Send SOL:** set `SOL_PRIVATE_KEY`. The network is devnet only.

A failed action stops the run. The worker logs the error and does not retry.

## Development

In each service directory, run `npm ci`, then `npm run build` and `npm test`.
The four `prisma/schema.prisma` files must be identical. Add migrations in `pm-backend` only.

## Before public deployment

- Put a TLS proxy in front of ports 3000, 3001 and 3002.
- Set `TRUST_PROXY=1` behind one proxy, so that rate limits count each client.
- Signup is open and emails are not verified. Each user can send email through your SMTP account and use your devnet wallet.
- A webhook URL is its only credential. Keep it secret.
- Run one `outbox-processor` instance. Delivery is at-least-once, so an action can run twice after a crash.

## Upgrade from 0.1.0

The 1.0.0 migration fails if two users have the same email. Remove the duplicates first.
Old passwords are hashed at the next signin.
