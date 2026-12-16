export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
    public fields?: Record<string, string>,
  ) {
    super(message);
  }
}

export const unauthorized = () => new ApiError(401, "unauthorized", "Sign in to continue.");
export const forbidden = () => new ApiError(403, "forbidden", "You can't do that.");
export const notFound = (what = "Page") => new ApiError(404, "not_found", `${what} not found.`);
export const tooMany = () => new ApiError(429, "rate_limited", "Slow down a little and try again.");
export const badRequest = (message: string, fields?: Record<string, string>) =>
  new ApiError(400, "invalid_request", message, fields);
