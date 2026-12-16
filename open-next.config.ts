import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Pages are rendered per request; no incremental cache storage is needed yet.
export default defineCloudflareConfig({});
