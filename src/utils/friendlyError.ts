const getRawMessage = (error: unknown): string => {
  if (typeof error === "string") return error;
  if (error && typeof error === "object" && "message" in error) {
    return String((error as { message: unknown }).message);
  }
  return "";
};

/**
 * Turns any error into a short message that is safe to show to a user.
 * The raw error text is never returned, so technical details never leak into the UI.
 */
export const toFriendlyMessage = (
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string => {
  const raw = getRawMessage(error);

  if (/network request failed|failed to fetch|network error|timed? ?out/i.test(raw)) {
    return "No internet connection. Please check your network and try again.";
  }
  if (/not signed in|jwt expired|refresh token|session expired/i.test(raw)) {
    return "Your session has expired. Please sign in again.";
  }
  if (/row-level security|permission denied/i.test(raw)) {
    return "You don't have permission to do that.";
  }
  if (/cancel/i.test(raw)) {
    return "Sign-in was cancelled.";
  }

  return fallback;
};
