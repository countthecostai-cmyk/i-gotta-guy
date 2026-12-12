import type { CapacitorConfig } from '@capacitor/cli';

/**
 * I Gotta Guy CC iPhone app.
 *
 * The app's screens are bundled inside it (www/, built from the website's
 * customer pages by app/vite.config.ts), the same way Connect Clinician and
 * PaddlePerk ship. Nothing loads the website in a frame:
 *  - Data comes straight from Supabase as the signed-in customer (same row
 *    rules as the website).
 *  - Booking, messages, reviews and the rest call the site's server actions
 *    through /api/mobile/action, with the customer's session in headers.
 *  - Website pages like privacy and terms open in an in-app browser sheet.
 *  - A bundled offline screen shows when there's no connection.
 *
 * IGG_APP_URL (read at build time by app/vite.config.ts) can point the app
 * at a preview of the site for testing. Production is the custom domain,
 * never a vercel.app link.
 */
const config: CapacitorConfig = {
  // Final bundle ID depends on which Apple developer account publishes it.
  appId: process.env.IGG_BUNDLE_ID || 'com.softwarely.igottaguy',
  // Home screen name (the App Store listing is "I Gotta Guy CC").
  appName: 'I Gotta Guy',
  webDir: 'www',
  backgroundColor: '#070c08',
  ios: {
    // Screens handle the notch and home bar themselves (viewport-fit=cover).
    contentInset: 'never',
    backgroundColor: '#070c08',
    // Swipe from the left edge to go back, like other iPhone apps.
    allowsBackForwardNavigationGestures: true,
  },
  plugins: {
    SplashScreen: {
      launchAutoHide: false,
      backgroundColor: '#070c08',
      showSpinner: false,
    },
    Keyboard: {
      resize: 'native',
    },
  },
};

export default config;
