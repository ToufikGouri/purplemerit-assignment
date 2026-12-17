# Creators.app — login and booking flows

A front-end build of the PurpleMerit Figma assignment. It covers the sign-in / sign-up flow, creator onboarding (profile and website), and the Bookings area (requests, upcoming calls and availability). The goal was to match the design as closely as possible.

**Live demo:** https://purplemerit-assignment-ebon.vercel.app

## Try it

| What | Value |
| --- | --- |
| Existing account (email) | `aanya@example.com` / `Creators@123` |
| Phone sign-in code (OTP) | `123456` (works for any number) |
| Usernames already taken | `aanya`, `admin`, `creators`, `support` |

- **Existing user:** sign in with the email above and you land on the Bookings dashboard with demo requests and calls.
- **New user:** use any other email, or sign in by phone. You go through profile setup and the website preview, then see the first-time Bookings intro until you save your availability.
- **Call states:** the account menu at the bottom of the sidebar switches the next call between "in 2h 15m", "in 8 minutes" and "started". You can also add `?call=later`, `?call=soon` or `?call=live` to any dashboard URL.

Everything is stored in the browser (`localStorage`). Sign out from the account menu to start over.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev      # http://localhost:3000
```

Other scripts:

```bash
npm run build    # production build
npm run start    # serve the production build
npm run lint
```

No environment variables are needed.

## What's included

**Login** (`/login`)
- Email or phone entry, with Google and Apple buttons.
- Existing email → password step, with wrong-password and forgot-password states.
- New email → create-password step.
- Forgot password → reset request → "check your inbox".
- Phone → 6-digit OTP with error and resend.

**Onboarding**
- `/onboarding/profile`: photo upload (PNG/JPG under 5MB) with crop and zoom, name, and username with a "taken" state and suggestions.
- `/onboarding/website`: live preview of the creator's site, with colour and font pickers.

**Bookings** (`/bookings`)
- First-time intro with a two-step "Get started" card.
- Dashboard: stats, fan requests (accept, decline, view details), upcoming calls, and the next-call card.
- Request details side panel, decline modal with reasons and a message, and an Undo toast.
- "Cancel all upcoming calls" menu with Undo.
- Join-window and call-started states, plus the call notification shown on other pages.

**Availability** (`/bookings/availability`)
- Weekly hours with inline editing. Times already used are greyed out.
- Copy one day's hours to other days.
- Unavailable days, picked from a range calendar, with a warning for calls already booked in that range.
- Booking rules with "Reset to recommended".
- Save states and toast, plus an unsaved-changes prompt when leaving the page.

The home page (`/`) is the design's own lo-fi placeholder ("Landing Page — Lo-Fi (Dummy)" in the Figma file), which also sits behind the sign-in modal. The other sidebar pages (Home, Messages, Analytics and so on) are simple placeholders so navigation works. They aren't part of the design.

## Design notes

- Where the Figma has two versions of a screen, the build follows the one most frames use. For example, the Availability page is the version without the Availability/Pricing tabs, because no frame shows the Pricing tab's content.
- The Bookings dashboard follows the main "Calls landing" frame. Overlay frames drawn over an older layout were matched for the overlay itself.
- Layouts are built for the 1440px design and adapt down to tablet and mobile widths.

## Tech

- Next.js 16 (App Router), React 19, TypeScript
- Tailwind CSS v4, with design tokens in `src/app/globals.css`
- Zustand for client state (session, bookings, toasts)
- Phosphor icons and the Geist, Inter, Manrope, Figtree, DM Sans and Urbanist fonts

The backend is mocked. `src/app/api/auth/[action]/route.ts` serves the auth endpoints from an in-memory store (`src/lib/server/auth-db.ts`) with small delays to show loading states. Bookings data is demo data in `src/lib/bookings.ts`.

## Project structure

```
src/
  app/
    login/, onboarding/          auth and onboarding routes
    (dashboard)/                 sidebar layout, bookings, availability, placeholders
    api/auth/[action]/           mock auth API
  components/
    auth/ onboarding/ site/      login steps, profile form, crop modal, creator site
    bookings/ availability/      dashboard, panels, modals, weekly hours, time off
    dashboard/                   sidebar, shell, modal and toast
    ui/                          buttons and fields
  lib/                           session, bookings and UI stores, API client
```
