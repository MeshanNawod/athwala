# Athwala – find workers near you (Sri Lanka)

Find carpenters, masons, tree cutters, coconut pluckers, tractors, paddy ploughing, electricians, plumbers and more. Customers see workers on a map with GPS and contact them directly. Workers join for free, go online or offline, and see nearby jobs. Admins manage categories, verify or hide workers, and handle reports.

- **3 languages:** English, Sinhala, Tamil (switch at the top; the choice is remembered)
- **3 roles:** customer, worker, admin
- **Map + GPS:** Google Maps when you add a key; free OpenStreetMap without one
- **Fast:** no framework or build step, the map loads after the page shows, and an offline cache makes repeat visits load straight away
- Hosts on **GitHub Pages**, like Guru Hub

## Pages

| Page | Who | What |
|---|---|---|
| `index.html` | Everyone | Work tiles → map + nearest workers → details (Call, WhatsApp, Directions, rate, report) |
| `jobs.html` | Everyone | Jobs near you; logged-in users post jobs and mark them done |
| `worker.html` | Workers | Join, go online/offline, profile, work location on the map, matching jobs |
| `login.html` | Everyone | Email/password or Google sign-in; pick "Find workers" or "Get work" |
| `admin.html` | Admins | Stats, categories (EN/SI/TA + icon + colour), verify/hide workers, jobs, accounts, reports |

## Try it now (demo mode)

With no Firebase keys the app runs in **demo mode**. Data is kept in your browser, with 8 sample workers and 2 sample jobs.

```powershell
py -m http.server 5520
```

Open http://localhost:5520. To see the admin panel, log in as `admin@athwala.lk` with any password.

## Go live

### 1. Firebase (accounts + database)
1. Go to https://console.firebase.google.com, choose **Add project**, then add a **Web app**.
2. Copy its config into `js/config.js` → `firebaseConfig`.
3. **Authentication → Sign-in method:** turn on **Email/Password** and **Google**. Under **Settings → Authorized domains**, add `YOUR-NAME.github.io`.
4. **Firestore Database → Create database** (production mode, region `asia-south1`).
5. **Firestore → Rules:** paste `firestore.rules`, put your admin email in place of `admin@athwala.lk`, then **Publish**.
6. In `js/config.js`, put the same email in `adminEmails`.
7. Log in with that email, open **Admin → Categories**, and press **Add the 14 starting categories**.

### 2. Google Maps (optional)
1. Go to https://console.cloud.google.com, enable **Maps JavaScript API**, and create an **API key**.
2. Restrict the key: **Application restrictions → Websites** → `https://YOUR-NAME.github.io/*` and `http://localhost:5520/*`.
3. Paste the key into `js/config.js` → `googleMapsKey`.

Google needs billing turned on, but the monthly free usage covers a small site. Without a key the app uses OpenStreetMap, which costs nothing.

### 3. Publish on GitHub Pages
1. Push this folder to a GitHub repo.
2. **Settings → Pages → Deploy from branch → main / root**.
3. GPS only works on `https://` (GitHub Pages) or `localhost`.

When you change files after going live, bump `VERSION` in `sw.js` so phones pick up the new version.

## Data (Firestore)

| Collection | Id | Fields |
|---|---|---|
| `users` | uid | name, email, phone, role (`user`/`worker`/`admin`), created |
| `workers` | uid | name, phone, cats[], rate, unit, exp, radiusKm, about, lat, lng, online, verified, blocked, rating, ratingCount, ratingSum |
| `categories` | slug | en, si, ta, icon, color, order, active |
| `jobs` | auto | uid, name, phone, cat, details, when, lat, lng, status, created |
| `reviews` | workerId_uid | workerId, uid, stars (1–5), text, created |
| `reports` | auto | workerId, workerName, uid, created |

The security rules stop workers from verifying or unhiding themselves. They also make each customer rate a worker only once, and let only admins read reports or change categories.

## Changing text

All text is in `js/i18n.js`, one line per phrase: `key: [English, සිංහල, தமிழ்]`. Category names are edited in the admin panel.

## Growing later
- **Many workers (10,000+):** add a `geohash` field and query by area instead of loading all workers.
- **Phone-number login (OTP):** Firebase Phone Auth (needs the Blaze plan).
- **Push notifications** for new jobs nearby: Firebase Cloud Messaging.
- **Worker photos / ID check:** Firebase Storage + an "ID uploaded" step in `worker.html`.
