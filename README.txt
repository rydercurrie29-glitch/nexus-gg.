NEXUS.GG — V3 iPhone PWA
================================

WHAT THIS IS
A mobile-first installable web app. It runs in Safari and can be added to the iPhone Home Screen.
It is not a native App Store app. It does not connect to Xbox, PlayStation, Epic, Steam, or other game accounts.

FILES
- index.html: app layout
- styles.css: black/neon-red design
- app.js: navigation, library, favorites, quests, local social features, profile, local storage
- manifest.webmanifest: install metadata
- sw.js: offline app-shell caching
- icons/: app icons

IMPORTANT
The app saves its data in this browser on this device. Clearing Safari website data can remove saved app data. V3 adds local friend contacts, an on-device chat board, profile bio, XP levels, local leaderboard, and an in-app activity/notification center. These features do not sync to other players or devices.
The Google Fonts import is optional; the app uses system fonts as fallbacks.

NO-COMPUTER SETUP (iPhone)
1. Download the ZIP and extract it in the iPhone Files app.
2. Create a GitHub account or sign in at https://github.com/.
3. In Safari, open https://github.com/new and create a PUBLIC repository named nexus-gg.
4. Open the new repository, choose Add file > Upload files.
5. Upload the contents of the extracted nexus_gg folder (the files and icons folder; do not upload the ZIP itself).
6. Commit the files to the main branch.
7. In the repository, open Settings > Pages.
8. Under Build and deployment, choose Deploy from a branch.
9. Select branch main and folder /(root), then Save.
10. Wait for GitHub Pages to publish. Your site URL will look like:
    https://YOUR-USERNAME.github.io/nexus-gg/
11. Open that URL in Safari on your iPhone.
12. Tap Share > Add to Home Screen. If offered, enable Open as Web App, then tap Add.

UPDATING
Upload changed files to the same repository and commit them. Refresh the website. If an old version remains, close and reopen the Home Screen app.

PRIVACY
Game library, profile, friends list, messages, notifications, favorites, quests, and squad cards are stored locally in browser storage. Friends, chat, leaderboard, and notifications are local-only demonstrations; they are not real-time multiplayer services.
Do not enter passwords, account tokens, or private information. Squad cards are local and are not sent to other players.

TROUBLESHOOTING
- If Add to Home Screen is missing, use Safari (not an in-app browser) and make sure the site is HTTPS.
- If the page looks old after an update, close the app and reopen it. Service worker caching may take a moment to update.
- The app shell is cached for offline use after the first successful online visit. External fonts may not load offline.


NEXUS.GG V5 — OVERDRIVE
This release adds the futuristic Overdrive dashboard, player progression display, featured game tiles, local achievement badges, activity feed, and quick-deploy shortcuts. Existing V4/V3 local data is migrated on this device when the app is opened.

All profile, friends, messages, achievements, XP, and activity features are local to this device/browser. This release does not connect to PlayStation, Xbox, Steam, Epic, or live multiplayer services.

To update GitHub Pages: keep a backup of your current files, extract this ZIP, upload and commit the six root files (index.html, styles.css, app.js, sw.js, manifest.webmanifest, README.txt), and leave your existing icons folder in place. Then reopen the site in Safari.
