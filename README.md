# MEMORY website

This static site now uses the approved `ui/` screens from the supplied MEMORY ZIP. It keeps the original English design and connects account, friends, sharing, albums, chat, notes and storage to the existing Supabase project.

The public site uses only the publishable Supabase key. Never add a service-role key to website files.

## Live project prerequisites

Migrations 001–013 belong to the existing project and were previously applied. Do not rerun them. Migration 014 was applied in the existing Supabase project on 2026-12-25. It adapts the live schema for media messages, message read/star/hide data, chat presence/settings and memory reactions.

The Google provider is enabled in Supabase Auth. The UI uses the site's current origin as its OAuth redirect, so the deployed site URL must be present in Supabase's allowed redirect URLs.

The `send-push` and `delete-account` Edge Functions are deployed. Push delivery still needs owner-generated VAPID keys, Supabase secrets, a webhook, and the public VAPID key added to `config.js`. Keep all private function keys in Supabase secrets.

## Files

- `index.html`, `app.js`, `styles.css`, `fonts.css`, `fonts/`, and `qrcode.js`: static app and original UI.
- `supabase/migrations/014_ui_adapter.sql`: database adapter for the supplied UI.
- `supabase/functions/`: push and account-deletion function source.
- `tools/generate-vapid.html`: creates push keys in the browser on your computer.

## Verification

JavaScript syntax checks pass. The local UI preview opened and showed the MEMORY welcome screen without browser console errors. The backup ZIP helper round-trip passed. Full SQL/RLS and authenticated end-to-end tests have not run: this environment has no local PostgreSQL or Playwright installation, and migration 014 has not been applied to the live Supabase project.
