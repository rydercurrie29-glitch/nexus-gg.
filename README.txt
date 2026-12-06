NEXUS.GG V12 — NEXUS CLOUD

WHAT THIS VERSION ADDS
- Supabase cloud profile reads and updates (display name and bio).
- Cloud save/restore for the app state using the existing cloud_saves table.
- Automatic cloud save after app changes, plus a manual SYNC NOW control.
- V10/V11 local app data migration is retained.

IPHONE DEPLOYMENT
1. Download and extract this ZIP in the iPhone Files app.
2. Upload and replace these root files in the GitHub nexus-gg repository: index.html, styles.css, app.js, sw.js, manifest.webmanifest, README.txt, nexus-auth.js, nexus-cloud.js, supabase-config.js.
3. Leave the existing icons folder alone.
4. Commit the changes and wait for GitHub Pages to deploy.
5. Open the NEXUS.GG web app, go to PROFILE, and sign in to your existing account.
6. Under NEXUS CLOUD, wait for CLOUD SAVED or tap SYNC NOW.

IMPORTANT
- This release syncs the app's own profile and locally tracked app progress. It does not make local friends, chats, tournaments, voice, or marketplace into online features.
- It uses the existing public profiles and cloud_saves tables. Row Level Security must remain enabled.
- The publishable key is intended for browser use. Never put a Supabase secret or service_role key in frontend files.
- Do not share passwords, session tokens, or confirmation links.
- Cloud save uses the current Supabase access token. If your session expires, sign in again.
