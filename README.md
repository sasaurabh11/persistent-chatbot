# Ollive Inference Logging Demo

A lightweight MERN-stack chatbot that uses Gemini for generation and ships inference telemetry to a dedicated ingestion pipeline in near real time.

## What this includes

- Multi-turn chatbot with short context memory
- Gemini-backed inference service with a lightweight logging wrapper
- Ingestion API that validates and stores inference logs
- MongoDB persistence for conversations, messages, and telemetry
- Conversation list, resume flow, and cancel conversation support
- Docker Compose local setup

## Tech stack

- Frontend: React + Vite
- Backend: Node.js + Express
- Database: MongoDB + Mongoose
- AI provider: Gemini via `@google/generative-ai`
- Validation: Zod

## Project structure

```text
Ollive/
  client/   React UI
  server/   Express API, Gemini wrapper, ingestion pipeline
  docs/     Architecture notes
```

## Setup

### 1. Add environment files

Copy the example files and set your Gemini key:

```bash
cp server/.env.example server/.env
cp client/.env.example client/.env
```

Required server values:

- `PORT=4000`
- `MONGODB_URI=mongodb://localhost:27017/ollive-inference`
- `GEMINI_API_KEY=your_key_here`
- `GEMINI_MODEL=gemini-1.5-flash`
- `LOG_INGESTION_ENDPOINT=http://localhost:4000/api/ingestion/inference`

Client value:

- `VITE_API_BASE_URL=http://localhost:4000/api`

### 2. Install dependencies

```bash
npm install
npm install --workspace server
npm install --workspace client
```

### 3. Run locally

MongoDB must be running locally on port `27017`.

```bash
npm run dev
```

App URLs:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:4000`

### 4. Run with Docker Compose

```bash
docker compose up --build
```

## Architecture overview

1. The React client creates or resumes a conversation.
2. The user sends a message to the Express API.
3. The API stores the user message, loads a short rolling context window, and calls Gemini through `GeminiInferenceClient`.
4. The inference wrapper measures latency, token usage, timestamps, previews, and status.
5. The wrapper posts a structured event to the ingestion endpoint.
6. The ingestion service validates the payload with Zod and stores the processed event in MongoDB.
7. The assistant reply is persisted and returned to the client.

## Schema design decisions

### `conversations`

- Stores session-level data such as title, status, last activity, and provider/model defaults.
- Status supports `active`, `cancelled`, and `error`.

### `messages`

- Stores each chat turn as a separate document for simple pagination and filtering.
- Indexed by `conversationId` and `createdAt`.

### `inference_logs`

- Stores request metadata separately from messages so observability workloads stay decoupled from chat reads.
- Includes provider/model, latency, token usage, previews, session data, and error metadata.

This split keeps chat retrieval straightforward while preserving room for future dashboards and analytics jobs.

## Tradeoffs made

- The logging SDK runs inside the backend instead of the browser so secrets stay server-side.
- Context is limited to the most recent messages to keep latency and token cost predictable.
- Logs are written synchronously to the ingestion API for simplicity; a queue would be better for higher scale.
- Streaming is not enabled in this baseline to keep the first version easy to run and review.

## What I would improve with more time

- Add streaming responses with partial token persistence
- Add dashboard pages for latency, throughput, and error rates
- Add retry queues and dead-letter handling for failed ingestion
- Add PII redaction before log persistence
- Add auth and per-user tenancy
- Add automated tests and CI
- Add Kubernetes deployment manifests

## Demo suggestions

For submission, you can provide any of:

- A Loom walkthrough of creating, resuming, and cancelling a conversation
- Screenshots of the chat UI and Mongo collections
- A deployed link if you host it

## Architecture notes

See [docs/architecture-notes.md](/Users/saurabh/Documents/Ollive/docs/architecture-notes.md).
