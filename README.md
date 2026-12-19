# MassFreight — web preview

Compiled web build of the MassFreight Flutter app, for trying it on a phone in a browser
(Safari on iPhone). **No source code here** — the source lives in the private
`massfreight` repository.

Open: https://goshbadr89.github.io/massfreight-web/

- Connected to the project's Supabase backend; the only key inside is Supabase's public
  *publishable* key (row-level security protects the data).
- Preview limits: no push notifications, camera or Apple/Google Pay in the browser.
  Payments, address search and SMS invites need the backend server, which is not deployed yet.

Rebuild from the source repo:

```bash
cd mobile
flutter build web --release --base-href /massfreight-web/ --no-web-resources-cdn \
  --dart-define=SUPABASE_URL=https://<ref>.supabase.co \
  --dart-define=SUPABASE_PUBLISHABLE_KEY=<publishable key>
```

## Demo (all roles, fake data)
`/demo/` is the same app built with `--dart-define=DEMO=true --base-href /massfreight-web/demo/`:
no sign-in, no backend, every screen of every role (customer, carrier, driver) on seeded data.
