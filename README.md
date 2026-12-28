# NammaStay website (https://thenammastay.com)

One repo, one website, one domain. Everything is in this folder:

| Address | What it is |
|---|---|
| `thenammastay.com` (`index.html`) | Marketing homepage — pricing, features, "Request a demo" form |
| `thenammastay.com/login.html` | **Sign in** → the property app (dashboard, bookings, calendar, check-in, Form C, rooms, housekeeping, payments, expenses, reports, settings) |
| `thenammastay.com/signup.html` | Free-trial sign-up → setup wizard (`setup.html`) |
| `thenammastay.com/admin-login.html` | **NammaStay admin login** (link at the bottom of the sign-in page) — 2-step code login → `admin.html`, `subscribers.html`, `revenue.html`, `leads.html`, `activity.html` |
| `thenammastay.com/self-check-in.html` | Guests' online check-in link |
| `terms.html`, `privacy.html`, `refund.html` | Legal pages |

## Setup
1. In the GitHub repo (NammaStayFrontend), set Settings → Pages → Build and deployment → Source to **Deploy from a branch**, then select `main` and `/(root)`.
2. The `CNAME` file holds `thenammastay.com`. In GoDaddy keep only the apex A records (185.199.108–111.153) and `www` CNAME → `anilarchiot.github.io`.
   The old `app` and `admin` CNAME records can be deleted.
3. `assets/js/config.js`: paste the Supabase Project URL + anon key. `siteUrl` stays `https://thenammastay.com`.
4. Supabase → Authentication → URL configuration: Site URL `https://thenammastay.com`, Redirect URLs `https://thenammastay.com/**`.

For cross-device drafts in New booking, apply `supabase/migrations/059_booking_drafts.sql` to the Supabase project before deploying the frontend. Drafts are scoped to the signed-in staff member and property and are cleared after a successful booking or using **Discard saved draft**. Guest contact details, stay dates, room selections and booking source are saved; ID numbers, photos, payment details, notes and additional guest details are not. An internet connection is required to sync, and simultaneous edits on different devices use the last saved draft. Demo drafts remain on the current browser.

The admin pages are safe on the same site: every admin screen and every admin database function checks
`is_platform_admin()` on the server (plus the authenticator-app code when it is turned on). Hostel staff who open
`admin.html` are simply sent back to the admin login.

The subscriber deletion update requires `supabase/migrations/060_platform_admin_access.sql` on the Supabase project
before deploying the frontend. Deletion validates the database operation first, then removes property-prefixed
files from `guest-ids`, `owner-docs`, `staff-docs`, and `stay-photos` through the Storage API, and finally deletes
the property and its records. User login accounts are retained. Storage and database deletion are not atomic:
if deletion fails after files have been removed, correct the error and retry; removed files cannot be restored by
the application. Avoid uploads during deletion. Marketplace listings and `mk-photos` are owned separately by
host accounts and are not deleted by this operation.
This update does not yet grant platform admins every property action: business health, branches, some add-on
functions, and subscription enforcement have separate access checks. Do not treat it as complete platform-wide
admin access until those checks have also been updated and tested.

Subscription reminders use `supabase/migrations/061_billing_reminder_updates.sql`. The in-app renewal banner
works after the frontend is deployed; scheduled email reminders additionally require the existing billing-reminders
job, edge function and email configuration in `backend/supabase/setup/reminders_schedule.sql`.

For the property assistant name, apply `supabase/migrations/062_purni_name.sql` before deploying the frontend.
The assistant is available in the owner and staff mobile app as well as on the web. Owners can rename it in
its settings for each property; staff see the new name after reloading. The mobile design preview uses sample
data and saves its preview name only in the browser, separately from the real property setting. Each user can opt in to
a voice on each device. Only browser-reported local voices are offered, and voice is off by default; support and
available voices vary by device. Demo settings are stored only in the browser.

## Windows desktop app (foundation)
The desktop shell and installer are built with Electron:

```bash
npm install
npm run desktop:dev
npm run desktop:build:win
```

The Windows installer is written to `release/`. The desktop app uses the same Supabase project as the website for
sign-in and all current property, booking, and calendar operations. Its local SQLite store encrypts record values
with a key protected by Windows system encryption; the desktop Supabase session is stored there. The database is
kept in Electron's per-user application data folder, not in the install directory.
It opens maximized without the standard Windows title/menu bar and uses a NammaStay-styled top strip with window
controls.

Build desktop packages on their native operating systems:

```bash
npm run desktop:build:win    # Windows installer (.exe)
npm run desktop:build:mac    # macOS disk image and archive (.dmg, .zip)
npm run desktop:build:linux  # Linux AppImage and Debian package
```

GitHub Actions builds Windows, macOS, and Linux artifacts in separate workflows. For publisher signing:

- **Windows:** configure `WINDOWS_CERTIFICATE_BASE64` (base64-encoded PKCS#12 `.p12`/`.pfx`) and
  `WINDOWS_CERTIFICATE_PASSWORD` repository Actions secrets. CI verifies the Authenticode signature.
- **macOS:** configure `MACOS_CERTIFICATE_BASE64`, `MACOS_CERTIFICATE_PASSWORD`, `APPLE_ID`,
  `APPLE_APP_SPECIFIC_PASSWORD`, and `APPLE_TEAM_ID`. Use a Developer ID Application certificate from an
  Apple Developer account; CI signs, notarizes, and validates the packages.
- **Linux:** Linux distributions do not share a universal executable-signing or antivirus-reputation system.
  The workflow publishes AppImage and Debian packages as GitHub artifacts; users should install through a
  trusted package source and verify the release provenance.

Use certificates issued by the platform's trusted authorities; never use self-signed certificates for public
distribution. Signatures establish publisher identity and package integrity, but cannot guarantee acceptance by
every Defender or antivirus product, particularly for a new app or certificate. Unsigned builds remain possible
when signing secrets are not configured. If a signed release is flagged, submit that exact build to the detecting
vendor for false-positive review.

This is the desktop/local-storage foundation, **not yet an offline copy of the operational app**. Non-booking
business records are still read from and written to Supabase, and booking/calendar changes still require an
internet connection. Keep using the website or desktop app online until the local-data migration and explicit
offline booking/calendar status behavior are completed. Do not treat the current desktop build as an offline
backup of guest or property records.

## Android and iOS apps
The Android and iOS projects launch the functional mobile app shell from `app.html`. Owners and staff use the
Supabase-backed property tools, guests continue into the marketplace, and platform admins continue to admin
sign-in. The screen gallery at `docs/mobile-design.html?mobile=1` remains bundled as a sample-data design preview;
it is not the installed app's launch screen.

```bash
npm install
npm run mobile:android
# or, with an Android device/emulator selected:
npm run mobile:run:android
# build a debug APK:
npm run mobile:apk
```

The Android project is in `mobile/android/`. Run these commands on a computer with Android Studio and its SDK installed.
Android Studio can build and run a debug APK; a Play Store release needs a signed Android App Bundle and Play
Console account. Google Play App Signing is the recommended distribution path; signing/reputation is separate
from Windows Authenticode and macOS notarization. Keep the upload keystore and its passwords in a secure secret
store; never commit them to the repository.

Run iOS commands on macOS with Xcode and CocoaPods installed:

```bash
npm run mobile:ios
# or, with an iPhone simulator/device selected:
npm run mobile:run:ios
# create a signed release IPA:
npm run mobile:ipa
```

The iOS project is in `mobile/ios/App/App.xcworkspace` (run `pod install` in `mobile/ios/App` first). Xcode can run the app in an iPhone simulator or on a device;
App Store/TestFlight distribution requires Apple signing credentials and an Apple Developer account. iOS apps
are signed and distributed through Apple's ecosystem; Windows Defender does not scan or establish trust for iOS
apps. iOS apps cannot be built or signed on Windows or Linux. After changing website pages or assets, the mobile
commands sync the web app into each native project automatically.

The **Build signed iOS app** workflow creates a signed App Store IPA when these repository Actions secrets are
configured: `IOS_DISTRIBUTION_CERTIFICATE_BASE64` (base64-encoded `.p12`), `IOS_DISTRIBUTION_CERTIFICATE_PASSWORD`,
`IOS_APP_STORE_PROFILE_BASE64` (base64-encoded App Store provisioning profile), and `IOS_TEAM_ID`. The profile
must match the app's `com.nammastay.app` bundle identifier. Trigger the workflow manually to produce an artifact;
submission to App Store Connect/TestFlight remains a separate release step.

## Supabase
The backend is the Supabase project `skcqpfyshbxcyyamsgtj`
([dashboard](https://supabase.com/dashboard/project/skcqpfyshbxcyyamsgtj),
[SQL editor](https://supabase.com/dashboard/project/skcqpfyshbxcyyamsgtj/sql)). The site connects with the public
URL and anon key in `assets/js/config.js`; never put the service-role key or database password in this repository.

Migrations live in `supabase/migrations/` (rollbacks in `supabase/rollbacks/`). To manage the project from the
command line, install the [Supabase CLI](https://supabase.com/docs/guides/cli), then:

```bash
supabase login
supabase link --project-ref skcqpfyshbxcyyamsgtj   # asks for the database password
supabase db push                                    # applies migrations that are not applied yet
```

## Source structure
```
.
├── *.html, assets/        Website pages and shared front-end code (deployed as-is)
│   └── assets/js/         shell, core, routes and one script per screen (pages/)
├── desktop/               Windows app (Electron): main, window, ipc, config, preload, local store
├── mobile/                Android and iOS apps (Capacitor): android/, ios/, build-web.cjs
├── scripts/               Shared local dev server and production checks
├── supabase/              Database migrations and rollbacks
├── docs/                  Deployment and go-live guides
└── .github/workflows/     CI (Windows installer build)
```

| App | Where | Commands |
|---|---|---|
| Web | repository root | `npm run dev`, `npm run build` |
| Windows desktop (.exe) | `desktop/` | `npm run desktop:dev`, `npm run desktop:build:win` |
| Android and iOS | `mobile/` | `npm run mobile:android`, `npm run mobile:ios` |

The website stays at the repository root so Cloudflare and GitHub Pages deploy it unchanged (`.assetsignore` keeps the
desktop, mobile and tooling folders out of the upload). The desktop and mobile apps load the same pages;
`mobile/build-web.cjs` copies them into `mobile/www/` (git-ignored) for the native projects. Route metadata is in
`assets/js/routes.js`. `npm run build` validates the published files; `npm run dev` serves the same site locally.
Use Node 20 or later (`.nvmrc`).
