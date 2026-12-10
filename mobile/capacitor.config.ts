import type { CapacitorConfig } from '@capacitor/cli';

/**
 * I Gotta Guy iPhone app.
 *
 * The web app is server-rendered Next.js (sign-in, jobs, messages and
 * payments all run on the server), so the app loads the live site instead of
 * bundling static files. Things that make it an app, not a browser tab:
 *  - "IGottaGuyApp" is added to the user agent, and the site's proxy sends the
 *    app straight to sign-in or the person's home (no marketing page, no
 *    sample-data tour).
 *  - www/ holds a bundled offline screen (server.errorPath) shown when there's
 *    no connection, with a Try again button.
 *  - Stripe checkout stays inside the app (allowNavigation).
 *
 * APP_URL can be overridden at build time (e.g. a preview link for TestFlight
 * testing). Production must be the custom domain, never a vercel.app link.
 */
const APP_URL = process.env.IGG_APP_URL || 'https://igottaguy.softwarely.ai';

const config: CapacitorConfig = {
  // Final bundle ID depends on which Apple developer account publishes it.
  appId: process.env.IGG_BUNDLE_ID || 'com.softwarely.igottaguy',
  appName: 'I Gotta Guy',
  webDir: 'www',
  appendUserAgent: 'IGottaGuyApp',
  backgroundColor: '#070c08',
  server: {
    url: `${APP_URL}/app`,
    errorPath: 'offline.html',
    allowNavigation: [new URL(APP_URL).hostname, 'checkout.stripe.com', 'connect.stripe.com', '*.stripe.com'],
  },
  ios: {
    // The site handles safe areas itself (viewport-fit=cover + env(safe-area-inset-*)).
    contentInset: 'never',
    backgroundColor: '#070c08',
    limitsNavigationsToAppBoundDomains: false,
  },
};

export default config;
