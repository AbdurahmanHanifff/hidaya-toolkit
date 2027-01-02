# Windows desktop build

The Windows edition packages the same offline-first application used by Android and the web in a native Electron window. The desktop app shares the bundled Quran, hadith, fonts, local data and visual design system; it does not require an account or a remote application server.

## Build locally

1. Install Node.js 22 or later on Windows.
2. Open PowerShell in the repository folder.
3. Run `npm install`.
4. Run `npm test`.
5. Run `npm run build:win`.
6. Find the NSIS installer and portable executable in `dist-windows/`.

The NSIS installer is per-user by default, offers an install location, and creates Start Menu and optional desktop shortcuts. The portable executable can run without installing.

## Desktop experience

- A dedicated wide-screen navigation rail and two-column home dashboard.
- Native File, Edit, View and Help menus, including keyboard-accessible zoom controls and fullscreen.
- The app remembers local browser storage across launches.
- Window minimum dimensions keep the desktop layout from collapsing into the phone layout.

## Desktop security

- The renderer has context isolation enabled, Node integration disabled and Chromium sandboxing enabled.
- The app serves a fixed allowlist of local assets on a stable loopback-only port so localStorage and IndexedDB remain available between launches. It does not expose a LAN listener. If the port is occupied, the app displays a clear startup error rather than silently changing the data origin.
- External links are opened in the system browser; the privileged app window cannot navigate away from its own local origin.
- Developer tools are disabled in packaged builds.
- No production signing certificate, private key or auto-update credential is bundled.

## Continuous integration and release

Pull requests run the Windows x64 build and retain the installer and portable executable as CI artifacts. When the Android test-release workflow completes successfully on `main`, the Windows workflow builds the same source commit and attaches both Windows executables to that matching GitHub test release.

These Windows executables are currently unsigned. Windows SmartScreen may warn before running them. Code signing and Microsoft Store submission require an owner-controlled certificate and separate approval.

The Android package uses a public test key and is not suitable for Google Play. A Play Store release needs a private owner-controlled signing key outside this repository and a separate policy/device review.
