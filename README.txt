NEXUS.GG V11 — PHASE 2A AUTH STARTER

WHAT THIS VERSION ADDS
- NEXUS account creation and email/password sign-in using your Supabase project.
- Sign-out and a saved browser session on this device.
- Supabase project configuration in supabase-config.js.
- V10 app features and local save data are retained.

IPHONE DEPLOYMENT
1. Download and extract this ZIP in the iPhone Files app.
2. In your GitHub repository, upload and replace these root files: index.html, styles.css, app.js, sw.js, manifest.webmanifest, README.txt, nexus-auth.js, supabase-config.js.
3. Leave the existing icons folder alone.
4. Commit the changes and wait for GitHub Pages to deploy.
5. Open the site in Safari, refresh, then open the NEXUS.GG Home Screen app.
6. Go to PROFILE > NEXUS ACCOUNT. Create an account using an email you can access. If confirmation is enabled, open the confirmation email before signing in.

SECURITY AND LIMITATIONS
- The publishable key is designed for browser use. Never put a Supabase secret key or service_role key in this project.
- This release adds Supabase Auth only. It does NOT yet sync profile/game data to cloud, enable real friends or messaging, or make other local features online.
- Existing app content remains stored in this browser.
- Database Row Level Security policies must be reviewed and tested before connecting user data or opening registration broadly.
- Use a unique password; do not share it with anyone.
