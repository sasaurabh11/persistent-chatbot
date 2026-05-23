# Architecture Notes

## Ingestion flow

1. `POST /api/chat/:conversationId/messages` receives a user message.
2. The chat controller persists the message and fetches recent history.
3. `GeminiInferenceClient` sends the prompt to Gemini and captures telemetry.
4. `InferenceLogger` posts the telemetry event to `POST /api/ingestion/inference`.
5. The ingestion controller validates and normalizes the event.
6. The processed record is written to `inference_logs`.
7. The assistant response is stored in `messages` and returned to the UI.

## Logging strategy

- Log one event per inference request.
- Capture request metadata only, not full raw prompts, to reduce accidental sensitive retention.
- Store short previews of input/output for debugging.
- Tie every event to `conversationId`, `sessionId`, and `messageId` when available.
- Record request lifecycle fields: `startedAt`, `finishedAt`, `latencyMs`, `status`, and `error`.

## Scaling considerations

- Move ingestion onto a queue or event bus so chat latency is not coupled to telemetry writes.
- Add TTL or archival rules for old logs if volume grows.
- Pre-aggregate metrics into hourly buckets for dashboards.
- Introduce read models or OLAP storage if analytical queries become frequent.

## Failure handling assumptions

- If Gemini fails, the API marks the conversation as `error` only for that request path and returns a safe message.
- If ingestion fails, the user still gets the model response; telemetry failure is logged server-side as non-blocking.
- If MongoDB is unavailable, request handling fails fast because persistence is required for this demo.
