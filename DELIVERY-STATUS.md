# MEMORY delivery status

## Ready in the GitHub branch

- The supplied English UI is the site root and its visual files were kept intact.
- Supabase app wiring covers account sign-in/sign-up, Google OAuth entry, friend invitations, memories, albums, chat, file attachments, reactions, and preferences.
- The push function now reads the live schema's `push_subscriptions.auth` field.
- The account deletion and push Edge Function source is included.
- The database adapter is `supabase/migrations/014_ui_adapter.sql`.

## Still required before this is the live website

1. Apply migration 014 in the existing Supabase project. Migrations 001–013 were previously applied; do not rerun them.
2. Deploy `send-push` and `delete-account` to Supabase. Push alerts additionally need owner-generated VAPID keys, Supabase secrets, and database webhooks. `config.js` needs the VAPID public key for browser subscriptions.
3. Confirm the production site URL is in Supabase Auth's allowed redirect URLs, then publish the branch to the website's production branch.
4. Run signed-in checks against the live project, including Google sign-in, media upload, send/reply, and deletion. These checks cannot pass until items 1–3 are complete.

## Checks run here

- `node --check` passes for `app.js`, `backup.js`, and `sw.js`.
- The supplied UI preview opened without browser console errors.
- Backup ZIP creation and restore round-trip passed.
- The live database migration and authenticated flows have not been run from this environment; it has no Supabase admin session or credential.
