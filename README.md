# SalesPad Backend Prototype

A small backend demonstrating event-driven outbound sales automation. Built as a Tech Lead screening exercise.

## What This Demonstrates

- **Clean separation of concerns**: API layer expresses intent, workers handle side effects
- **Async-first architecture**: Background queues process work, not HTTP requests
- **Event logging**: Every state change is recorded for traceability
- **Extensible design**: Adapters can be swapped without changing business logic

## How It Works

### The Core Flow

1. **Create a lead** → stored in database, event logged
2. **Send a message** → message queued, background worker sends it
3. **Receive a reply** → triggers AI to generate a response
4. **AI generates reply** → new message queued and sent automatically

### Architecture Overview

```
API (express intent) → Service (business logic) → Queue (async work) → Worker (execute)
```

- **Controllers** are thin — validate input, call services, return responses
- **Services** own business logic — create records, log events, enqueue jobs
- **Workers** are thin — fetch job, call services, mark complete/failed
- **Adapters** wrap external systems — email and AI are isolated behind interfaces

### Queue Behavior

Uses BullMQ (Redis) with a single `outreach` queue. Jobs retry up to 3 times with exponential backoff. Workers update job status through a dedicated service — they never write to the database directly.

## What's Real vs Mocked

| Component | Status |
|-----------|--------|
| Database (PostgreSQL) | Real |
| Queue (Redis/BullMQ) | Real |
| Email sending | Mocked (console.log) |
| AI reply generation | Mocked (template response) |

The adapters are designed to be replaced with real implementations without touching business logic.

## API Endpoints

| Endpoint | Purpose |
|----------|---------|
| `POST /leads` | Create a new lead |
| `GET /leads/:id` | Get lead with messages, jobs, and events |
| `POST /leads/:id/send` | Send an outbound message |
| `POST /leads/:id/reply` | Simulate an inbound reply (triggers AI response) |

## Running Locally

Requires Node.js, PostgreSQL, and Redis.

```bash
npm install
# Configure .env with database and Redis credentials
npm run start:dev
```

## What I'd Improve With More Time

- **Error handling**: More granular error types and recovery strategies
- **Observability**: Structured logging, metrics, distributed tracing
- **Testing**: Integration tests with real database, queue behavior tests
- **API documentation**: OpenAPI/Swagger spec
- **Rate limiting**: Protect against abuse on public endpoints
- **Idempotency**: Prevent duplicate message sends on retry

## Tech Stack

- NestJS (TypeScript)
- PostgreSQL with TypeORM
- BullMQ with Redis
- Jest for testing
