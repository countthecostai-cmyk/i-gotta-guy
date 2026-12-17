#!/usr/bin/env node
/**
 * Run after `npx cap add ios` (and safe to re-run). Makes the generated iOS
 * project match what App Review approved for Connect Clinician and PaddlePerk:
 *
 *  - Usage strings for what the app really does. Customers and Guys attach
 *    photos of the yard and finished work through a normal photo picker,
 *    which on iPhone also offers "Take Photo", so camera and photo library
 *    strings are required (iOS closes the app without them). The app does not
 *    use location, microphone, contacts or tracking, so none are declared.
 *  - ITSAppUsesNonExemptEncryption = false (standard HTTPS only), so builds
 *    don't sit at "Missing Compliance".
 *  - iPhone only (TARGETED_DEVICE_FAMILY = 1) and portrait only for v1, so no
 *    iPad screenshots or layouts are needed.
 *  - Push notifications: aps-environment = production entitlement and the
 *    two AppDelegate hooks Capacitor's push plugin needs. The app asks for
 *    permission only after a booking, and works fully without it.
 *  - App icon from public/brand/igg-app-icon-1024.png (the hat-logo design,
 *    full bleed, no alpha) and launch screen from public/brand/igg-badge-1024.png
 *    on the brand's dark background (App Store icons can't be transparent).
 *
 * Usage (from mobile/): node scripts/patch-ios.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const mobileDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const repoRoot = path.resolve(mobileDir, '..');
const iosApp = path.join(mobileDir, 'ios/App/App');
const plistPath = path.join(iosApp, 'Info.plist');
const pbxPath = path.join(mobileDir, 'ios/App/App.xcodeproj/project.pbxproj');
const catalog = path.join(iosApp, 'Assets.xcassets');
const badgePng = path.join(repoRoot, 'public/brand/igg-badge-1024.png');
const appIconPng = path.join(repoRoot, 'public/brand/igg-app-icon-1024.png');
const BG = '#0f1311';

const USAGE = {
  NSCameraUsageDescription:
    'I Gotta Guy uses your camera only when you choose to take a photo of your yard for a job request, or of the finished work.',
  NSPhotoLibraryUsageDescription:
    'I Gotta Guy uses your photo library only when you choose a photo of your yard for a job request, or of the finished work.',
};

function escapeXml(s) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function insertKey(plist, key, valueXml) {
  if (plist.includes(`<key>${key}</key>`)) return plist;
  return plist.replace(/<\/dict>\s*<\/plist>\s*$/, `\t<key>${key}</key>\n\t${valueXml}\n</dict>\n</plist>\n`);
}

function patchPlist() {
  if (!fs.existsSync(plistPath)) {
    console.log('  (skip) Info.plist not found. Run "npx cap add ios" first.');
    return;
  }
  let plist = fs.readFileSync(plistPath, 'utf8');
  for (const [key, text] of Object.entries(USAGE)) plist = insertKey(plist, key, `<string>${escapeXml(text)}</string>`);
  plist = insertKey(plist, 'ITSAppUsesNonExemptEncryption', '<false/>');
  // Portrait only on iPhone.
  plist = plist.replace(
    /<key>UISupportedInterfaceOrientations<\/key>\s*<array>[\s\S]*?<\/array>/,
    '<key>UISupportedInterfaceOrientations</key>\n\t<array>\n\t\t<string>UIInterfaceOrientationPortrait</string>\n\t</array>',
  );
  plist = plist.replace(/<key>CFBundleDisplayName<\/key>\s*<string>[^<]*<\/string>/, '<key>CFBundleDisplayName</key>\n\t<string>I Gotta Guy</string>');
  fs.writeFileSync(plistPath, plist);
  console.log('  ✔ Info.plist: usage strings, encryption flag, portrait, display name');
}

function iphoneOnly() {
  if (!fs.existsSync(pbxPath)) {
    console.log('  (skip) project.pbxproj not found.');
    return;
  }
  const before = fs.readFileSync(pbxPath, 'utf8');
  const after = before.replace(/TARGETED_DEVICE_FAMILY = "?1,2"?;/g, 'TARGETED_DEVICE_FAMILY = 1;');
  fs.writeFileSync(pbxPath, after);
  console.log('  ✔ iPhone only');
}

async function icons() {
  let sharp;
  try {
    sharp = (await import('sharp')).default;
  } catch {
    console.log('  (warn) sharp not installed, default icon left in place.');
    return;
  }
  const badge = fs.readFileSync(badgePng);
  const appIcon = fs.readFileSync(appIconPng);

  async function square(px, badgeRatio, file, source) {
    const inner = Math.round(px * badgeRatio);
    const art = await sharp(source).resize(inner, inner).png().toBuffer();
    const composed = await sharp({ create: { width: px, height: px, channels: 3, background: BG } })
      .composite([{ input: art, gravity: 'center' }])
      .png()
      .toBuffer();
    // Second pass: App Store Connect rejects icons with an alpha channel.
    await sharp(composed).flatten({ background: BG }).removeAlpha().png().toFile(file);
  }

  for (const [set, ratio, source] of [['AppIcon.appiconset', 1, appIcon], ['Splash.imageset', 0.22, badge]]) {
    const dir = path.join(catalog, set);
    const contentsPath = path.join(dir, 'Contents.json');
    if (!fs.existsSync(contentsPath)) {
      console.log(`  (skip) ${set} not found.`);
      continue;
    }
    const contents = JSON.parse(fs.readFileSync(contentsPath, 'utf8'));
    let n = 0;
    for (const img of contents.images || []) {
      if (!img.filename) continue;
      let px = 2732;
      if (set === 'AppIcon.appiconset') {
        px = Math.round(parseFloat(String(img.size || '1024x1024').split('x')[0]) * parseFloat(String(img.scale || '1x')));
      }
      await square(px, ratio, path.join(dir, img.filename), source);
      n++;
    }
    console.log(`  ✔ ${set}: ${n} image(s)`);
  }
}

function pushSetup() {
  const entPath = path.join(iosApp, 'App.entitlements');
  fs.writeFileSync(
    entPath,
    '<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n<plist version="1.0">\n<dict>\n\t<key>aps-environment</key>\n\t<string>production</string>\n</dict>\n</plist>\n',
  );
  if (fs.existsSync(pbxPath)) {
    let pbx = fs.readFileSync(pbxPath, 'utf8');
    if (!pbx.includes('CODE_SIGN_ENTITLEMENTS')) {
      pbx = pbx.replace(/(\n(\s*)INFOPLIST_FILE = App\/Info\.plist;)/g, '\n$2CODE_SIGN_ENTITLEMENTS = App/App.entitlements;$1');
      fs.writeFileSync(pbxPath, pbx);
    }
  }
  const delegatePath = path.join(iosApp, 'AppDelegate.swift');
  if (fs.existsSync(delegatePath)) {
    let swift = fs.readFileSync(delegatePath, 'utf8');
    if (!swift.includes('capacitorDidRegisterForRemoteNotifications')) {
      const hooks = `
    func application(_ application: UIApplication, didRegisterForRemoteNotificationsWithDeviceToken deviceToken: Data) {
        NotificationCenter.default.post(name: .capacitorDidRegisterForRemoteNotifications, object: deviceToken)
    }

    func application(_ application: UIApplication, didFailToRegisterForRemoteNotificationsWithError error: Error) {
        NotificationCenter.default.post(name: .capacitorDidFailToRegisterForRemoteNotifications, object: error)
    }
`;
      swift = swift.replace(/(var window: UIWindow\?\n)/, `$1${hooks}`);
      fs.writeFileSync(delegatePath, swift);
    }
  }
  const ok = fs.existsSync(pbxPath) && fs.readFileSync(pbxPath, 'utf8').includes('CODE_SIGN_ENTITLEMENTS') &&
    fs.existsSync(delegatePath) && fs.readFileSync(delegatePath, 'utf8').includes('capacitorDidRegisterForRemoteNotifications');
  console.log(ok ? '  ✔ Push: entitlement and AppDelegate hooks' : '  (warn) Push setup incomplete; check AppDelegate.swift and project.pbxproj');
}

console.log('Patching iOS project for I Gotta Guy...');
patchPlist();
iphoneOnly();
pushSetup();
await icons();
console.log('Done.');
