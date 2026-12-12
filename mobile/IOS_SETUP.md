# I Gotta Guy iPhone app: setup and release

The iPhone app is a native shell (Capacitor) that opens the live site at
`https://igottaguy.softwarely.ai/app`. Builds run in GitHub Actions on a Mac
runner, the same way Connect Clinician ships. No Mac is needed for normal builds.

## One-time setup (Andre)

1. **Apple developer account:** the same one that publishes Connect Clinician
   and PaddlePerk (team ID `FD3ZZ9BJ6A`, already set in the workflow). Its legal
   name shows on the App Store as the seller.
2. **Register the bundle ID** in the Apple Developer portal
   (Certificates, Identifiers & Profiles > Identifiers > +, App IDs > App).
   Suggested: `com.softwarely.igottaguy`. No extra capabilities are needed.
3. **Create the app record** in App Store Connect (Apps > + > New App):
   platform iOS, name `I Gotta Guy` (or the backup name in the listing doc),
   primary language English (U.S.), the bundle ID above, SKU `igottaguy-ios`.
4. **API key**: reuse the App Store Connect API key that Connect Clinician's
   builds use (same account). GitHub never shows a saved secret again, so copy
   the three values from wherever you kept them when you set up Connect Clinician.
5. In the `i-gotta-guy` GitHub repo, Settings > Secrets and variables > Actions:
   - secrets `APP_STORE_CONNECT_API_KEY_ID`, `APP_STORE_CONNECT_API_ISSUER_ID`,
     `APP_STORE_CONNECT_API_KEY_BASE64` (the .p8 file contents)
   - no team ID variable is needed

## Before every build

- The database must be up and the site must work at
  `https://igottaguy.softwarely.ai` (sign in, request a job, message).
- Migrations `0025_account_deletion.sql` and `0026_reports_and_blocks.sql`
  must be applied, or Delete account and Report/Block will fail.

## Build and upload to TestFlight

GitHub > Actions > iOS Build > Run workflow. Enter the version (1.0.0 for the
first release) and the bundle ID. About 15 minutes later the build appears in
App Store Connect > TestFlight. Install it from TestFlight on an iPhone and test
the demo accounts before submitting.

## What the build does

- `npx cap add ios`, then `scripts/patch-ios.mjs`: camera and photo library
  usage strings (photo picker for yard photos), no other permissions,
  encryption exemption, iPhone only, portrait, real app icon and launch screen.
- Signs with automatic signing using the API key and uploads with altool.
- Submitting for review is a separate manual step in App Store Connect.

## Optional: open in Xcode on a Mac

```
cd mobile
npm install
npx cap add ios
node scripts/patch-ios.mjs
npx cap open ios
```
