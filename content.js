// PrivacyGuard Content Script
// Detects cookie dark patterns on the page and reports to background

(function () {
  // Dark pattern keywords — phrases that indicate manipulative consent UI
  const DARK_PATTERNS = [
    /accept all/i, /accept cookies/i, /i agree/i, /allow all/i,
    /consent to all/i, /enable all/i, /yes, i accept/i,
  ];
  const REJECT_KEYWORDS = [
    /reject all/i, /decline all/i, /refuse all/i, /no, thanks/i,
    /manage preferences/i, /manage settings/i, /cookie settings/i,
  ];

  function findCookieBanner() {
    const selectors = [
      '[class*="cookie"]', '[id*="cookie"]',
      '[class*="consent"]', '[id*="consent"]',
      '[class*="gdpr"]', '[id*="gdpr"]',
      '[class*="banner"]', '[id*="banner"]',
      '[class*="privacy"]',
      '[aria-label*="cookie"]', '[aria-label*="consent"]',
    ];
    for (const sel of selectors) {
      try {
        const els = document.querySelectorAll(sel);
        for (const el of els) {
          if (el.offsetParent !== null && el.innerText && el.innerText.length > 20) {
            return el;
          }
        }
      } catch {}
    }
    return null;
  }

  function analyzeConsent(banner) {
    if (!banner) return null;
    const text = banner.innerText || '';
    const buttons = [...banner.querySelectorAll('button, a[role="button"], [class*="btn"]')];
    const acceptBtns = buttons.filter(b => DARK_PATTERNS.some(r => r.test(b.innerText)));
    const rejectBtns = buttons.filter(b => REJECT_KEYWORDS.some(r => r.test(b.innerText)));

    // Dark pattern: accept is prominent, reject is hidden/missing
    let isDarkPattern = false;
    let reason = '';

    if (acceptBtns.length > 0 && rejectBtns.length === 0) {
      isDarkPattern = true;
      reason = 'No "Reject All" option visible — only "Accept" is shown';
    } else if (acceptBtns.length > 0 && rejectBtns.length > 0) {
      // Check if reject is styled differently (smaller, greyed out)
      const acceptBtn = acceptBtns[0];
      const rejectBtn = rejectBtns[0];
      const aStyle = window.getComputedStyle(acceptBtn);
      const rStyle = window.getComputedStyle(rejectBtn);
      const aSize = parseFloat(aStyle.fontSize);
      const rSize = parseFloat(rStyle.fontSize);
      if (aSize > rSize + 2) {
        isDarkPattern = true;
        reason = '"Accept" button is larger/more prominent than "Reject"';
      }
    }

    return {
      hasBanner: true,
      isDarkPattern,
      reason,
      acceptCount: acceptBtns.length,
      rejectCount: rejectBtns.length,
      bannerText: text.slice(0, 200),
    };
  }

  function run() {
    const banner = findCookieBanner();
    const analysis = analyzeConsent(banner);
    if (analysis) {
      chrome.runtime.sendMessage({
        type: 'COOKIE_ANALYSIS',
        data: analysis,
        url: window.location.href,
      }).catch(() => {});
    }
  }

  // Run on load
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', run);
  } else {
    run();
  }

  // Also run after a short delay (some banners inject late)
  setTimeout(run, 2000);
})();
