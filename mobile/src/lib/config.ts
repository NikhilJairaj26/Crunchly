/** Base URL of the CrunchLy web app, which also serves the API. */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? "https://crunchly.app-crunchly.workers.dev").replace(/\/$/, "");
