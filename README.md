# MEMORY website

This folder is the complete static website. Keep the files and `icons/` and `js/` folders together when hosting it on GitHub Pages or another HTTPS host.

The invitation QR is generated on the device with the locally bundled `qrcode-generator` library. The invitation code stays in the URL fragment (`#join=...`) and is not sent to a QR service.

Before using this version, apply project migrations 001–013 in order to the connected Supabase project. Friends, replies and chat require 009; note moods require 010; offline retry, push subscription storage and invitation approval require 011–012; chat reactions require 013. Migrations 009–013 have been applied to the live Supabase project. The site uses only the publishable client key; never put a service-role key in website files.

Birthday settings save only month and day. Anniversary celebrations appear when both connected profiles have the same anniversary date. Chat messages are server-stored and are not end-to-end encrypted. Offline text messages and replies queue locally and retry when online. Small photo attachments are supported through the chat's plus button. Chats include per-day separators, quoted previews and five emoji reactions. Before removing a friend, the site offers a chat export and asks for a separate final confirmation. Push subscription storage is present, but actual push delivery still needs VAPID keys, an Edge Function and database webhooks.

## Design update
The default visual theme is Berry, with Midnight as the designed dark theme. The UI uses a plum header and floating bottom navigation, responsive cards and a quiet patterned chat background. Inter and Poppins are bundled in `fonts/` so those fonts load offline. Gujarati and Devanagari use installed Noto/system fallbacks.

The site remains connected to the real Supabase project and does not contain sample friend or memory data. Push delivery still needs VAPID keys, the `send-push` Edge Function and database webhooks. Voice notes and calls are not available.
