# Uvigo — web preview

Compiled web builds of the two Uvigo Flutter apps, for trying them on a phone in a browser
(Safari on iPhone). **No source code here** — the source lives in the private
`massfreight` repository.

| App | For | Open |
|---|---|---|
| **Uvigo** | customers: post a shipment, compare offers, pay, track | https://goshbadr89.github.io/massfreight-web/ |
| **Uvigo Driver** | carrier companies, owner-operators, company drivers | https://goshbadr89.github.io/massfreight-web/driver/ |
| **Demo** | every screen of every role on fake data, no sign-in | https://goshbadr89.github.io/massfreight-web/demo/ |

- Uvigo and Uvigo Driver are connected to the project's Supabase backend; the only key
  inside is Supabase's public *publishable* key (row-level security protects the data).
  One account works in both apps.
- Preview limits: no push notifications, camera or Apple/Google Pay in the browser.
  Payments, address search and SMS invites need the backend server, which is not deployed yet.

Rebuild from the source repo (`mobile/`):

```bash
# Uvigo (customer) → site root
flutter build web --release --base-href /massfreight-web/ --no-web-resources-cdn \
  --dart-define=APP=customer \
  --dart-define=SUPABASE_URL=https://<ref>.supabase.co \
  --dart-define=SUPABASE_PUBLISHABLE_KEY=<publishable key>

# Uvigo Driver → driver/
flutter build web --release --base-href /massfreight-web/driver/ --no-web-resources-cdn \
  --dart-define=APP=driver --dart-define=SUPABASE_URL=... --dart-define=SUPABASE_PUBLISHABLE_KEY=...

# Demo → demo/
flutter build web --release --base-href /massfreight-web/demo/ --no-web-resources-cdn \
  --dart-define=DEMO=true
```
