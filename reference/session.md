# Session length and keep-alive

The portal signs you out after a period of inactivity (length not measured yet), and a login needs the
member's ID and a one-time code. Agents never log in (see preflight). For long jobs (a full history
export), keep the session open:

1. **Userscript** (install: `userscript-development:install-userscript` with the raw URL `https://raw.githubusercontent.com/danielrosehill/Maccabi-Online-Skills/main/userscripts/maccabi-keep-alive.user.js`) `userscripts/maccabi-keep-alive.user.js`, for Tampermonkey or Violentmonkey in the user's Chrome. It clicks the
   "stay signed in" button on the idle dialog, and every 4 min it nudges the idle timer and pings the current page.
   **The dialog's text and selectors haven't been verified yet** (2026-12-06). When an agent sees the dialog, it should record the H1/body text
   and the button label here and update the script's regexes.
2. **Agent activity**: an agent working through pages keeps the session active by itself. The risk is long pauses
   (e.g. waiting for the user). Re-run the preflight after any pause; if signed out, stop and ask the user to sign in.

## Observed

- 2026-12-06 14:12: keep-alive v0.1 installed in Daniel's Tampermonkey BETA, confirmed by the console line `[maccabi-keep-alive] active` on /sonline/homepage/. The dialog-click part is still untested.

- 2026-12-06: about 15 min of continuous agent activity, no idle dialog. The member was later signed out during a long idle stretch (dialog not captured).
- 2026-12-06: Chrome not signed in. `/sonline/...` redirected to `mac.maccabi4u.co.il/login`
  (H1 `כניסה לאזור האישי`, asks for the ID number). This is the "not signed in" case in the preflight.
