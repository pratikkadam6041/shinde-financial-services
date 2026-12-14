# Shinde Financial Services — prototype

This is a single-advisor prototype. It is not a multi-tenant SaaS.

## Run locally

Node.js 22.13 or newer is required. Install dependencies with the Sites installer, run the Sites build helper, then apply the generated D1 migration locally as described in the Sites starter README. Start the app with `npm run dev`. In local development, `/signin-with-chatgpt?return_to=/` simulates the site-owner identity; production identity is provided by Sites.

The public website is at `/`. Website studio lets the owner edit the business profile, choose a seasonal palette, configure a public YouTube channel, add social profile links, and see submitted requests. Data is stored in D1, not browser local storage.

## Service connections

- YouTube: an @handle or channel ID is stored. The public XML feed is checked on site visits at most every 15 minutes or manually in Website Studio. Newly detected videos default to awaiting review; the owner can show, hide, pin, unpin, or opt into automatic publishing for future detections. Alerts are an in-dashboard count, not email or WhatsApp notifications. The feed contains only a limited number of recent videos, so a long period without a site visit can miss older uploads. Previously saved videos that leave the recent feed are checked separately for availability; failures to reach YouTube do not remove them. The original retirement videos use the same visibility controls. A production integration should use supported YouTube APIs and a reliable background scheduler.
- Instagram: a profile link only. Automatic media sync requires an eligible professional account, an app configured with Meta, and the account owner's authorization; it is not implemented.
- Featured Shorts: the owner must mark discovered videos as Shorts and approve them. Automatic mode features the newest such Short for seven days, then selects the highest view count among approved, marked videos known to the site. With the server-side `YOUTUBE_API_KEY`, the official API scans the uploads playlist and retrieves view counts for up to 500 videos. Ranking is disabled if that scan is incomplete or fails, or the key is missing. Manual selection works without the key. Autoplay is muted and respects reduced-motion preferences, but browser or YouTube restrictions can still block playback. The live API integration still needs verification with a configured key.
- LinkedIn: a profile link only. Automatic feed access and permissions are not implemented.
- Assistant: the guide has prepared responses and optional browser speech synthesis. The server route can call Gemini when a server-side `GEMINI_API_KEY` is configured. The live model has not been connected or tested. It is not a real-time speech model, animated lip-sync, or a substitute for professional advice.
- Appointments: visitor requests are persisted and visible to the owner; there is no automatic calendar availability, confirmation, notification, Google Meet generation, or in-site video conference.

## Deployment and launch status

Do not present this prototype as ready for a public financial-services launch. Before a public deployment, complete and test proper owner onboarding, provider account authorization and token lifecycle, access controls for a public site, anti-abuse and rate limiting, privacy/consent and data retention, booking confirmation and notifications, backups, error monitoring, reviewed advisor content and required regulatory/branding checks. Review AI safety, cost limits and data handling before enabling the optional AI endpoint. Review production ownership, custom domain and billing with the client.

The intended initial Sites deployment is private and requires the user's explicit deployment approval. Sites hosting and its identity are separate from the proposed Google Cloud launch; no migration to Google Cloud has been performed.
