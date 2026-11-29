/**
 * Analytics config — the single source of truth for the GA4 wiring, shared by
 * the root layout (which loads gtag) and the privacy policy (which discloses
 * it), so behavior and policy can never drift apart.
 *
 * The measurement id is a PUBLIC client-side value (it ships in every page), so
 * it lives in code rather than a secret. A `NEXT_PUBLIC_GA_ID` env var still
 * overrides it if a separate property is ever wanted per environment.
 *
 * GA runs ONLY on the production Vercel deployment — never preview builds, never
 * local dev — so those don't send noise to the GA property. (Vercel sets
 * `VERCEL_ENV` to "production" | "preview" | "development"; it's undefined off
 * Vercel.) Google Signals / advertising features must stay OFF in the GA admin
 * to keep the privacy policy's "no advertising/cross-site cookies" promise.
 */
export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID ?? 'G-CZJVVJHPPK'

/** True only on the production Vercel deployment (not preview, not local). */
export const gaEnabled = process.env.VERCEL_ENV === 'production'
