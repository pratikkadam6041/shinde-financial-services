# Security and launch notes

The public page and the owner studio are separate roles. Studio visibility is driven by `/api/session`; content, video and enquiry-management APIs enforce owner identity server-side. The first owner of an empty database is not chosen by the first visitor: on Sites, configure the site-specific `OWNER_USER_ID`, or `OWNER_EMAILS` as a comma-separated list of authorised platform-authenticated emails. The optional `REVIEW_BOOTSTRAP=1` permits an authorised owner to initialise an empty database with default business details and selected LIC examples; it never replaces an existing site. Studio sign-in is managed by Sites/ChatGPT: this does not create a new username or password. Never make a new installation public before verifying the owner and access controls.

This project relies on Sites dispatch to authenticate users and securely supply identity headers. It must not be exposed as a standalone server that trusts client-supplied identity headers. The local preview uses simulated development sign-in and is not production authentication. The current code targets Sites/Cloudflare D1; it has not been ported to Google Cloud.

Same-origin checks reject cross-site writes for management endpoints. Enquiries are private to the owner, and live AI is restricted to the owner during testing. Before a public launch, implement and test platform-enforced rate limits and bot protection, enquiry retention/deletion and privacy handling, backup and recovery, production identity and access tests, monitoring, secure key storage and budget alerts. Review all financial copy and claims with the advisor. These safeguards have not all been completed, and no system is guaranteed immune from abuse.

The `YOUTUBE_API_KEY` runtime secret is needed for view-count ranking. No key is present in source. Channel scans are limited to the first 500 uploads; an incomplete scan disables popularity ranking rather than asserting a false result. Shorts are identified by the owner. The in-site notification badge is not an email or WhatsApp alert.

Cloudflare D1's free plan has enforced daily usage limits: https://developers.cloudflare.com/changelog/post/2026-09-01-d1-free-tier-limit-enforcement/
YouTube Data API quotas: https://developers.google.com/youtube/data/getting-started
Google Cloud Run pricing: https://cloud.google.com/run/pricing

Do not deploy until the user explicitly approves the deployment and the production account, site audience and hosting location have been reviewed.
