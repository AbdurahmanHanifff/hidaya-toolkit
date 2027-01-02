# Windows desktop build

The Windows edition packages the existing offline-first web application in a native Electron desktop window. It uses the same bundled Quran, hadith, fonts and local data as the Android/web app; it does not require an account or a remote application server.

## Build locally

1. Install Node.js 22 or later on Windows.
2. Open PowerShell in the repository folder.
3. Run `npm install`.
4. Run `npm run build:win`.
5. Find the installer and portable executable in `dist-windows/`.

The NSIS installer is per-user by default, offers an install location, and creates Start Menu and optional desktop shortcuts. The portable executable can run without installing.

## Desktop security

- The renderer has context isolation enabled, Node integration disabled and Chromium sandboxing enabled.
- The app serves a fixed allowlist of local assets on a fixed loopback-only port so local browser storage remains persistent between launches.
- External links are opened in the system browser; the app does not navigate its privileged window to external sites.
- No production signing certificate, private key or auto-update credential is bundled.

## Release

GitHub Actions builds Windows x64 installer and portable artifacts on the `revamp/windows-desktop` branch. Artifacts are CI outputs, not a signed Microsoft Store package. Code signing and Store submission require owner-controlled certificates and approval.
