import crypto from "crypto";

export function createSessionId() {
  return crypto.randomUUID();
}
