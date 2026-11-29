# Ba' Battle — community shout collection

Standalone Cloudflare Worker. No changes to the existing main site or game deployment. Proposed public address: https://shouts.haydigitalsolutions.co.uk/ (not yet provisioned).

## Deployment gate
Use the existing Cloudflare account, verify free-plan availability and account-wide spending controls before provisioning; no paid upgrade or spend. From this directory:
1. Create a D1 database using `npx wrangler d1 create ba-battle-shouts`; copy its actual ID into wrangler.toml (never credentials).
2. Run `npx wrangler d1 execute ba-battle-shouts --remote --file=schema.sql`.
3. Create a free Turnstile widget restricted to the final public hostname. Set TURNSTILE_SITEKEY in wrangler.toml and run `npx wrangler secret put TURNSTILE_SECRET`. Use `npx wrangler secret put ADMIN_TOKEN` with a cryptographically random password of at least 32 characters. Store it in a password manager; never commit it. Keep OPEN=no initially.
4. Deploy using `npx wrangler deploy` from this directory only. Add the dedicated custom domain using Cloudflare's dashboard or use the assigned workers.dev URL; do not replace the existing website worker.
5. Verify the privacy wording, controller/contact and retention process, including hosting/Turnstile processing and any transfer safeguards. Confirm permissions and legal compliance before launch. Review server duration/container validation (currently client-side duration and server signature/size only); ensure moderation rejects malformed or inappropriate recordings. Do not treat MIME sniffing as complete audio validation.
6. Set OPEN=yes and deploy to a controlled test hostname; test iPhone Safari, Android Chrome, Facebook in-app browser/fallback, file uploads, permission refusal, 15-second stop, retries, bad tokens, admin authentication, downloads, deletion and 200-record cap. Only then open the public campaign. Use OPEN=no to pause intake; admin remains accessible.
7. Confirm scheduled 90-day purge executes, delete test submissions and verify access controls and no public audio endpoints. Review Cloudflare logs/settings to ensure request bodies and secrets are not logged. Implement an operational withdrawal workflow for published audio, including removal from future releases and backups according to applicable rules.

## Review
Visit /admin, enter the secret token, listen, approve/reject, download or delete. Keep only approved, appropriate recordings for game integration; no automatic publication. Each submission stores the version of consent/permission text and a random receipt reference. The recording, nickname, team and timestamp are private. Max 200 stored submissions, 500 KB audio each; pending/rejected records are automatically purged after 90 days. No analytics scripts beyond necessary Turnstile protection. Keep the collection closed when not actively recruiting.

## Status
Initial implementation, not yet deployed, browser-tested or independently security-reviewed. No live URL is claimed. Do not share a Facebook campaign until the production upload and private download are verified end to end.
