#!/usr/bin/env python3
"""Revoke throwaway Apple *Development* certificates that Xcode automatic signing
creates on fresh CI runners ("Created via API").

Why: every CI run on a clean macOS runner makes a new Apple Development certificate
via the App Store Connect API. Apple caps certificates per team, so after a handful of
builds `xcodebuild archive` fails with "reached the maximum number of certificates".

Safety: only certificates whose name/displayName contains "Created via API" AND whose
type is a development type are deleted. Distribution certificates and certificates
created by people (Xcode/Keychain) are never touched. Failures are non-fatal.

Env: API_KEY_ID, API_ISSUER_ID, API_KEY_PATH
"""
import json
import os
import sys
import time
import urllib.error
import urllib.request

try:
    import jwt  # PyJWT
except ImportError:
    print("PyJWT not installed", file=sys.stderr)
    sys.exit(0)

KEY_ID = os.environ["API_KEY_ID"]
ISSUER = os.environ["API_ISSUER_ID"]
KEY = open(os.environ["API_KEY_PATH"]).read()
BASE = "https://api.appstoreconnect.apple.com"
DEV_TYPES = {"DEVELOPMENT", "IOS_DEVELOPMENT", "MAC_APP_DEVELOPMENT"}


def token():
    now = int(time.time())
    return jwt.encode(
        {"iss": ISSUER, "iat": now, "exp": now + 600, "aud": "appstoreconnect-v1"},
        KEY,
        algorithm="ES256",
        headers={"kid": KEY_ID, "typ": "JWT"},
    )


def call(method, url):
    req = urllib.request.Request(url, method=method, headers={"Authorization": "Bearer " + token()})
    with urllib.request.urlopen(req, timeout=60) as r:
        body = r.read()
        return json.loads(body) if body else {}


def main():
    url = BASE + "/v1/certificates?limit=200"
    certs = []
    while url:
        page = call("GET", url)
        certs.extend(page.get("data", []))
        url = page.get("links", {}).get("next")
    print("total certificates on team:", len(certs))

    targets = []
    for c in certs:
        a = c.get("attributes", {})
        label = "%s | %s" % (a.get("name", ""), a.get("displayName", ""))
        if a.get("certificateType") in DEV_TYPES and "created via api" in label.lower():
            targets.append((c["id"], label, a.get("certificateType")))
    print("throwaway development certificates to revoke:", len(targets))

    revoked = 0
    for cid, label, ctype in targets:
        try:
            call("DELETE", "%s/v1/certificates/%s" % (BASE, cid))
            revoked += 1
            print("revoked", cid, ctype)
        except urllib.error.HTTPError as e:
            print("could not revoke", cid, e.code, file=sys.stderr)
    print("revoked %d of %d" % (revoked, len(targets)))


if __name__ == "__main__":
    try:
        main()
    except Exception as e:  # never fail the build because of cleanup
        print("cert cleanup skipped:", e, file=sys.stderr)
    sys.exit(0)
