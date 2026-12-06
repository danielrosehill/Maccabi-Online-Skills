// ==UserScript==
// @name         Maccabi Online keep-alive
// @namespace    https://github.com/danielrosehill/Maccabi-Online-Skills
// @version      0.1
// @description  Keeps a signed-in Maccabi Online session open during long agent sessions: clicks the "stay signed in" button on the idle-timeout dialog and nudges the idle timer. Unofficial; your own session only.
// @match        https://online.maccabi4u.co.il/*
// @run-at       document-idle
// @grant        none
// @updateURL    https://raw.githubusercontent.com/danielrosehill/Maccabi-Online-Skills/main/userscripts/maccabi-keep-alive.user.js
// @downloadURL  https://raw.githubusercontent.com/danielrosehill/Maccabi-Online-Skills/main/userscripts/maccabi-keep-alive.user.js
// ==/UserScript==
(function () {
  'use strict';
  // UNVERIFIED (2026-12-06): the timeout dialog's real text and button haven't been observed yet.
  // These are guesses. Update CONTINUE_TEXT / DIALOG_HINTS once the dialog is seen
  // (record it in reference/session.md).
  const CONTINUE_TEXT = /^(להמשיך|המשך|המשך גלישה|הישאר מחובר|השאר מחובר|אני עדיין כאן|הארכת|הארך|כן)/;
  const DIALOG_HINTS = /(יסתיים|תסתיים|עומד להסתיים|התנתקות אוטומטית|חוסר פעילות|זמן החיבור|ההתחברות)/;
  const log = (...a) => console.log('[maccabi-keep-alive]', ...a);

  function clickContinue() {
    const dialogs = document.querySelectorAll('[role="dialog"], [role="alertdialog"], .modal, [class*="modal"], [class*="popup"], [class*="Dialog"]');
    for (const d of dialogs) {
      if (!d.offsetParent || !DIALOG_HINTS.test(d.innerText || '')) continue;
      for (const b of d.querySelectorAll('button, a, [role="button"]')) {
        if (CONTINUE_TEXT.test((b.innerText || '').trim())) { b.click(); log('clicked', b.innerText.trim()); return true; }
      }
    }
    return false;
  }

  function nudge() {
    // Reset client-side idle timers. These are synthetic events, so no clicks on page content.
    ['mousemove', 'keydown', 'scroll'].forEach(t => document.dispatchEvent(new Event(t, { bubbles: true })));
    // Touch the server session with a same-origin GET of the current page (cookies included).
    fetch(location.href, { credentials: 'include', cache: 'no-store' }).then(r => log('ping', r.status)).catch(e => log('ping failed', e));
  }

  new MutationObserver(() => clickContinue()).observe(document.body, { childList: true, subtree: true });
  setInterval(clickContinue, 30 * 1000);
  setInterval(nudge, 4 * 60 * 1000);
  log('active');
})();
