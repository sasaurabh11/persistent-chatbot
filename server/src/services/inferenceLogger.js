export class InferenceLogger {
  constructor({ ingestionEndpoint }) {
    this.ingestionEndpoint = ingestionEndpoint;
  }

  async log(event) {
    try {
      await fetch(this.ingestionEndpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(event),
      });
    } catch (error) {
      console.error("Failed to ingest inference log", error);
    }
  }
}
