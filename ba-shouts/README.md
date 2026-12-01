# Ba’ Battle community shouts

- Collector: https://shouts.haydigitalsolutions.co.uk/
- Private review: https://shouts.haydigitalsolutions.co.uk/admin

The admin page requires the collector’s bearer token for every private operation. On the deployment Mac, open Keychain Access, search for **Ba Battle Shout Collector Production Admin**, open the item for account **admin**, and unlock **Show password**. Paste it directly into the admin page. The page keeps it in memory until closed or reloaded. Rotate via Wrangler if needed and update the Keychain item.

## Cloudflare operations

Run from this directory and explicitly name the collector configuration on every command. Wrangler can otherwise discover the parent website configuration. Production uses the existing Workers Free plan, a dedicated EU-jurisdiction D1 database, a dedicated hostname, and a hostname-restricted Turnstile widget.

```sh
npx wrangler d1 execute ba-battle-shouts --config wrangler.toml --remote --file=schema.sql
npx wrangler deploy --config wrangler.toml --dry-run
npx wrangler deploy --config wrangler.toml
```

Check that the deployment names **ba-battle-shouts** and lists the D1 binding before deploying. Secrets required are `ADMIN_TOKEN` and `RATE_SECRET` (independent random values of at least 32 characters) and `TURNSTILE_SECRET`. Set them using Wrangler with `--config wrangler.toml`. The D1 campaign row starts closed. Use the admin dashboard to open it after testing or to pause submissions. `OPEN=no` serves as an infrastructure-level kill switch.

## Recordings

The browser decodes microphone or uploaded audio to mono 16-bit, 16 kHz PCM WAV. The server checks the exact WAV layout and sample count and accepts up to 15 seconds, 480,044 bytes per clip, and 200 stored clips. A visitor can attempt up to eight Turnstile-verified submissions per UTC day. Original source containers remain on contributors’ devices. The submitted WAV is kept at its captured level and used as the source for later editing.

The admin ZIP contains approved WAVs named by team and reference. Keep originals and consent records private. For game integration, copy approved clips into a private audio working folder, trim and level-match them to the existing crowd mix, and encode them into the game’s supported compressed audio format. On macOS, run `python3 export-game-audio.py ba-battle-approved.zip game-audio` to make level-matched mono AAC files with the same names. Review the resulting levels against the existing crowd mix. Keep the reference in the asset list so withdrawals can be traced into later builds.

The daily Cloudflare schedule removes pending and rejected clips older than 90 days and expires daily rate-limit codes. Review approved originals and rights records when they are no longer needed. Handle withdrawals emailed to the published privacy contact using the submission reference. Remove the relevant clip from the dashboard, private exports, and future game builds as applicable, and document the outcome. D1 restore history and already-distributed game copies have separate lifecycles. Verify the privacy contact, applicable transfer information and approved-clip retention schedule as part of campaign operations.
