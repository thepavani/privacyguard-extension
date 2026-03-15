// PrivacyGuard Popup Script

const CAT_COLORS = {
  'Advertising': 'var(--red)',
  'Data Broker': 'var(--red)',
  'Analytics':   'var(--amber)',
  'Tag Manager': 'var(--amber)',
  'Social':      'var(--amber)',
  'CRM':         'var(--accent2)',
  'Marketing':   'var(--accent2)',
  'Consent':     'var(--green)',
};

const RISK_COLORS = {
  high:   'var(--red)',
  medium: 'var(--amber)',
  low:    'var(--green)',
};

function getPrivacyScore(trackers) {
  if (!trackers || trackers.length === 0) return { score: 95, label: 'Very Safe', color: 'var(--green)' };
  const highRisk   = trackers.filter(t => t.risk === 'high').length;
  const medRisk    = trackers.filter(t => t.risk === 'medium').length;
  const hasDataBroker = trackers.some(t => t.cat === 'Data Broker');
  let score = 100;
  score -= highRisk * 8;
  score -= medRisk * 3;
  if (hasDataBroker) score -= 15;
  score = Math.max(5, Math.min(100, score));

  let label, color;
  if (score >= 80) { label = 'Safe'; color = 'var(--green)'; }
  else if (score >= 60) { label = 'Low Risk'; color = 'var(--green)'; }
  else if (score >= 40) { label = 'Moderate Risk'; color = 'var(--amber)'; }
  else if (score >= 20) { label = 'High Risk'; color = 'var(--red)'; }
  else { label = 'Very High Risk'; color = 'var(--red)'; }
  return { score, label, color };
}

function timeSince(ms) {
  const s = Math.floor((Date.now() - ms) / 1000);
  if (s < 60) return s + 's';
  return Math.floor(s / 60) + 'm';
}

function renderTracker(t, isNew = false) {
  const catColor = CAT_COLORS[t.cat] || 'var(--muted)';
  const riskColor = RISK_COLORS[t.risk] || 'var(--muted)';
  const catSlug = t.cat.toLowerCase().replace(/\s+/g, '-');
  const item = document.createElement('div');
  item.className = 'tracker-item' + (isNew ? ' new-tracker' : '');
  item.dataset.name = t.name;
  item.innerHTML = `
    <div class="risk-dot" style="background:${riskColor}"></div>
    <span class="tracker-name">${t.name}</span>
    <span class="tracker-cat cat-${catSlug}">${t.cat}</span>
    <span class="tracker-time">${t.firstSeen ? timeSince(t.firstSeen) : 'now'}</span>
  `;
  return item;
}

function updateUI(data) {
  document.getElementById('loadingState').style.display = 'none';
  document.getElementById('mainContent').style.display = 'block';

  const trackers = data ? (data.trackers || []) : [];
  const domain = data ? (data.domain || 'unknown') : 'unknown';

  // Domain pill
  document.getElementById('domainPill').textContent = domain;

  // Score
  const { score, label, color } = getPrivacyScore(trackers);
  const circle = document.getElementById('scoreCircle');
  circle.style.borderColor = color;
  document.getElementById('scoreNum').style.color = color;
  document.getElementById('scoreNum').textContent = score;
  document.getElementById('scoreTitle').textContent = label;

  // Stats
  const ads = trackers.filter(t => t.cat === 'Advertising' || t.cat === 'Social').length;
  const brokers = trackers.filter(t => t.cat === 'Data Broker').length;
  const total = trackers.length;

  const trackerEl = document.getElementById('statTrackers');
  const adsEl = document.getElementById('statAds');
  const brokersEl = document.getElementById('statDataBrokers');

  trackerEl.textContent = total;
  trackerEl.style.color = total === 0 ? 'var(--green)' : total <= 3 ? 'var(--amber)' : 'var(--red)';
  adsEl.textContent = ads;
  adsEl.style.color = ads === 0 ? 'var(--green)' : ads <= 2 ? 'var(--amber)' : 'var(--red)';
  brokersEl.textContent = brokers;
  brokersEl.style.color = brokers === 0 ? 'var(--green)' : 'var(--red)';

  // Badge
  const badge = document.getElementById('trackerBadge');
  badge.textContent = total + ' found';
  if (total === 0) {
    badge.style.background = 'rgba(0,206,201,0.1)';
    badge.style.color = 'var(--green)';
    badge.style.border = '1px solid rgba(0,206,201,0.2)';
  } else if (total <= 3) {
    badge.style.background = 'rgba(253,203,110,0.1)';
    badge.style.color = 'var(--amber)';
    badge.style.border = '1px solid rgba(253,203,110,0.2)';
  } else {
    badge.style.background = 'rgba(255,107,107,0.1)';
    badge.style.color = 'var(--red)';
    badge.style.border = '1px solid rgba(255,107,107,0.2)';
  }

  // Score subtext
  if (data && data.startTime) {
    document.getElementById('scoreSubText').textContent =
      `Monitoring for ${timeSince(data.startTime)} · ${data.requestCount || 0} requests watched`;
  }

  // Tracker list
  const list = document.getElementById('trackerList');
  if (trackers.length === 0) {
    list.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🛡️</div>
        <div class="empty-title">No trackers detected</div>
        <div class="empty-sub">PrivacyGuard is actively watching all network requests on this page in real time.</div>
      </div>`;
  } else {
    list.innerHTML = '';
    // Sort: high risk first, then medium, then low
    const sorted = [...trackers].sort((a, b) => {
      const order = { high: 0, medium: 1, low: 2 };
      return (order[a.risk] || 2) - (order[b.risk] || 2);
    });
    sorted.forEach(t => list.appendChild(renderTracker(t)));
  }

  // Footer
  if (data && data.startTime) {
    document.getElementById('footerTime').textContent =
      `Scanning for ${timeSince(data.startTime)}`;
  }
}

// Open website button
document.getElementById('openWebsite').addEventListener('click', () => {
  const domain = document.getElementById('domainPill').textContent;
  chrome.tabs.create({ url: `https://privacyguard.app/?scan=${encodeURIComponent(domain)}` });
});

// Main init
async function init() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  if (!tab) {
    document.getElementById('loadingState').textContent = 'Could not detect current tab.';
    return;
  }

  // Set domain pill immediately
  try {
    const domain = new URL(tab.url).hostname.replace(/^www\./, '');
    document.getElementById('domainPill').textContent = domain;
  } catch {}

  // Get current data from background
  chrome.runtime.sendMessage({ type: 'GET_TAB_DATA', tabId: tab.id }, (response) => {
    updateUI(response || { domain: new URL(tab.url || '').hostname.replace(/^www\./, ''), trackers: [], requestCount: 0, startTime: Date.now() });
  });

  // Listen for new trackers found in real time while popup is open
  chrome.runtime.onMessage.addListener((msg) => {
    if (msg.type === 'TRACKER_FOUND' && msg.tabId === tab.id) {
      // Re-fetch full data and re-render
      chrome.runtime.sendMessage({ type: 'GET_TAB_DATA', tabId: tab.id }, (response) => {
        if (response) updateUI(response);
      });
    }
  });

  // Auto-refresh every 2 seconds
  setInterval(() => {
    chrome.runtime.sendMessage({ type: 'GET_TAB_DATA', tabId: tab.id }, (response) => {
      if (response) updateUI(response);
    });
  }, 2000);
}

init();
