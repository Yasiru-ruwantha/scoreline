import { RATE_LIMITED } from './api/teamsApi';

// Turns the error from a teams request into text the user can act on.
// RTK Query gives us the Error message string we threw in teamsApi.ts.
export function teamsErrorMessage(error: unknown, whatFailed: string): string {
  if (error === RATE_LIMITED) {
    return 'Too many requests. Please wait about a minute and try again.';
  }
  return `Could not load ${whatFailed}. Check your connection and try again.`;
}
