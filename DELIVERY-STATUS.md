# MEMORY delivery status

## Ready in the GitHub branch

- The supplied English UI is the site root and its visual files were kept intact.
- Supabase app wiring covers account sign-in/sign-up, Google OAuth entry, friend invitations, memories, albums, chat, file attachments, reactions, and preferences.
- The push function now reads the live schema's `push_subscriptions.auth` field.
- The account deletion and push Edge Function source is included.
- The database adapter is `supabase/migrations/014_ui_adapter.sql`.

## Completed in Supabase

- Migration 014 ran successfully in the existing MEMORY project on 2026-12-25.
- `send-push` and `delete-account` are deployed as Edge Functions.
- Google sign-in is enabled, and the production GitHub Pages URL is already allowed as an Auth redirect.
- The updated site is published from GitHub `main`; the live home and chat screen load.

## Still required before all features are live

1. Finish push alerts: generate VAPID keys, save the values in Supabase secrets, set the public key in `config.js`, and create the notification webhook. The function's JWT verification remains enabled; configure the webhook with an accepted Authorization header and the shared webhook secret.
2. Run signed-in checks against the live project, including Google sign-in, media upload, chat send/reply, and account deletion. A test chat message was not sent during this check.

## Checks run here

- `node --check` passes for `app.js`, `backup.js`, and `sw.js`.
- The supplied UI preview opened without browser console errors.
- Backup ZIP creation and restore round-trip passed.
- Migration 014 was run successfully in the Supabase dashboard. Signed-in end-to-end checks remain outstanding.
