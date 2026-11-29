/**
 * Client-safe implicit hash redirect helper (no server dependency graph).
 * Used by SupabaseImplicitAuthRedirect so the client chunk never pulls auth-magic.
 */
export { implicitAuthHashRedirectTarget } from "./auth-session-bridge";