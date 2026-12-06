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


V13 CLOUD SYNC 2.0
- Migrates local V12 app data into V13 without deleting the V12 copy.
- Automatically uploads app changes while signed in and online.
- Restores the saved cloud state on sign-in and when returning online.
- Refreshes expired Supabase sessions when a refresh token is available.
- Keeps the existing app_state_v12 cloud save row for continuity.
- Cloud sync uses the existing cloud_saves table and its row-level security policies.
- Existing local app data remains stored on this device; offline edits queue until connection returns.
- This is account-scoped cloud save sync, not yet shared social data or live multiplayer.


V14 - REAL FRIENDS FOUNDATION
- Adds real Supabase profile discovery using search_public_profiles.
- Adds real friend requests using send_friend_request and respond_to_friend_request.
- Loads online pending/accepted relationships using get_friend_profiles.
- Adds a discoverability toggle for the signed-in profile.
- Existing local friends, local chat board, and other local features remain separate.
- Requires the existing Supabase SQL functions and profile discoverable column to be installed.
- Real-time presence, cross-user chat, squad sync, and blocking UI are not included in this build.
