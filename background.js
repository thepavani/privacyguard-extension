// PrivacyGuard Background Service Worker
// Intercepts every network request, identifies trackers, stores per-tab data

const TRACKERS = {
  // Advertising
  'doubleclick.net':           { name: 'Google DoubleClick',   cat: 'Advertising',  risk: 'high' },
  'googlesyndication.com':     { name: 'Google AdSense',       cat: 'Advertising',  risk: 'high' },
  'googleadservices.com':      { name: 'Google Ads',           cat: 'Advertising',  risk: 'high' },
  'google-analytics.com':      { name: 'Google Analytics',     cat: 'Analytics',    risk: 'medium' },
  'googletagmanager.com':      { name: 'Google Tag Manager',   cat: 'Tag Manager',  risk: 'medium' },
  'analytics.google.com':      { name: 'Google Analytics 4',   cat: 'Analytics',    risk: 'medium' },
  'connect.facebook.net':      { name: 'Meta Pixel',           cat: 'Advertising',  risk: 'high' },
  'graph.facebook.com':        { name: 'Meta Graph API',       cat: 'Advertising',  risk: 'high' },
  'analytics.tiktok.com':      { name: 'TikTok Pixel',         cat: 'Advertising',  risk: 'high' },
  'log.tiktok.com':            { name: 'TikTok Analytics',     cat: 'Advertising',  risk: 'high' },
  'ads-twitter.com':           { name: 'X / Twitter Ads',      cat: 'Advertising',  risk: 'high' },
  'static.ads-twitter.com':    { name: 'X Ads',                cat: 'Advertising',  risk: 'high' },
  'snap.com':                  { name: 'Snapchat Pixel',        cat: 'Advertising',  risk: 'high' },
  'sc-static.net':             { name: 'Snapchat',             cat: 'Advertising',  risk: 'high' },
  'linkedin.com':              { name: 'LinkedIn Insight Tag', cat: 'Advertising',  risk: 'high' },
  'criteo.com':                { name: 'Criteo',               cat: 'Advertising',  risk: 'high' },
  'criteo.net':                { name: 'Criteo',               cat: 'Advertising',  risk: 'high' },
  'outbrain.com':              { name: 'Outbrain',             cat: 'Advertising',  risk: 'high' },
  'taboola.com':               { name: 'Taboola',              cat: 'Advertising',  risk: 'high' },
  'amazon-adsystem.com':       { name: 'Amazon Ads',           cat: 'Advertising',  risk: 'high' },
  'adroll.com':                { name: 'AdRoll',               cat: 'Advertising',  risk: 'high' },
  'rubiconproject.com':        { name: 'Rubicon Project',      cat: 'Advertising',  risk: 'high' },
  'pubmatic.com':              { name: 'PubMatic',             cat: 'Advertising',  risk: 'high' },
  'openx.net':                 { name: 'OpenX',                cat: 'Advertising',  risk: 'high' },
  'appnexus.com':              { name: 'Xandr / AppNexus',     cat: 'Advertising',  risk: 'high' },
  'moatads.com':               { name: 'Moat',                 cat: 'Advertising',  risk: 'high' },
  'adsrvr.org':                { name: 'The Trade Desk',       cat: 'Advertising',  risk: 'high' },
  'casalemedia.com':           { name: 'Index Exchange',       cat: 'Advertising',  risk: 'high' },
  'smartadserver.com':         { name: 'Smart AdServer',       cat: 'Advertising',  risk: 'high' },
  // Data Brokers
  'segment.com':               { name: 'Segment',              cat: 'Data Broker',  risk: 'high' },
  'segment.io':                { name: 'Segment',              cat: 'Data Broker',  risk: 'high' },
  'quantserve.com':            { name: 'Quantcast',            cat: 'Data Broker',  risk: 'high' },
  'scorecardresearch.com':     { name: 'comScore',             cat: 'Data Broker',  risk: 'high' },
  'bluekai.com':               { name: 'Oracle BlueKai',       cat: 'Data Broker',  risk: 'high' },
  'demdex.net':                { name: 'Adobe Audience Mgr',  cat: 'Data Broker',  risk: 'high' },
  'rlcdn.com':                 { name: 'LiveRamp',             cat: 'Data Broker',  risk: 'high' },
  // Analytics
  'hotjar.com':                { name: 'Hotjar',               cat: 'Analytics',    risk: 'medium' },
  'clarity.ms':                { name: 'Microsoft Clarity',    cat: 'Analytics',    risk: 'medium' },
  'mixpanel.com':              { name: 'Mixpanel',             cat: 'Analytics',    risk: 'medium' },
  'amplitude.com':             { name: 'Amplitude',            cat: 'Analytics',    risk: 'medium' },
  'fullstory.com':             { name: 'FullStory',            cat: 'Analytics',    risk: 'medium' },
  'mouseflow.com':             { name: 'Mouseflow',            cat: 'Analytics',    risk: 'medium' },
  'logrocket.com':             { name: 'LogRocket',            cat: 'Analytics',    risk: 'medium' },
  'heap.io':                   { name: 'Heap Analytics',       cat: 'Analytics',    risk: 'medium' },
  'newrelic.com':              { name: 'New Relic',            cat: 'Analytics',    risk: 'low' },
  'sentry.io':                 { name: 'Sentry',               cat: 'Analytics',    risk: 'low' },
  // CRM / Marketing
  'hubspot.com':               { name: 'HubSpot',              cat: 'CRM',          risk: 'medium' },
  'hs-scripts.com':            { name: 'HubSpot',              cat: 'CRM',          risk: 'medium' },
  'intercom.io':               { name: 'Intercom',             cat: 'CRM',          risk: 'low' },
  'intercomcdn.com':           { name: 'Intercom CDN',         cat: 'CRM',          risk: 'low' },
  'salesforce.com':            { name: 'Salesforce',           cat: 'CRM',          risk: 'medium' },
  'klaviyo.com':               { name: 'Klaviyo',              cat: 'Marketing',    risk: 'medium' },
  'mailchimp.com':             { name: 'Mailchimp',            cat: 'Marketing',    risk: 'low' },
  'cheetahmail.com':           { name: 'Cheetah Digital',      cat: 'Marketing',    risk: 'medium' },
  // Consent (less risky but worth knowing)
  'cookiebot.com':             { name: 'Cookiebot',            cat: 'Consent',      risk: 'low' },
  'onetrust.com':              { name: 'OneTrust',             cat: 'Consent',      risk: 'low' },
  'trustarc.com':              { name: 'TrustArc',             cat: 'Consent',      risk: 'low' },
};

// Tab data store: tabId -> { domain, trackers: Map<name, info>, requestCount, startTime }
const tabData = new Map();

function getTrackerInfo(url) {
  try {
    const host = new URL(url).hostname.replace(/^www\./, '');
    for (const [domain, info] of Object.entries(TRACKERS)) {
      if (host === domain || host.endsWith('.' + domain)) {
        return { ...info, matchedDomain: domain };
      }
    }
  } catch {}
  return null;
}

function getRiskColor(trackers) {
  const highCount = [...trackers.values()].filter(t => t.risk === 'high').length;
  if (highCount >= 5) return '#ff6b6b';
  if (highCount >= 2) return '#fdcb6e';
  return '#00cec9';
}

function updateBadge(tabId) {
  const data = tabData.get(tabId);
  if (!data) return;
  const count = data.trackers.size;
  const color = getRiskColor(data.trackers);
  chrome.action.setBadgeText({ tabId, text: count > 0 ? String(count) : '' });
  chrome.action.setBadgeBackgroundColor({ tabId, color });
}

// Intercept every web request
chrome.webRequest.onBeforeRequest.addListener(
  (details) => {
    const { tabId, url, initiator } = details;
    if (tabId < 0) return;

    const tracker = getTrackerInfo(url);
    if (!tracker) return;

    if (!tabData.has(tabId)) {
      tabData.set(tabId, { trackers: new Map(), requestCount: 0, startTime: Date.now() });
    }

    const data = tabData.get(tabId);
    if (!data.trackers.has(tracker.name)) {
      data.trackers.set(tracker.name, { ...tracker, firstSeen: Date.now(), url });
      updateBadge(tabId);
      // Notify popup if open
      chrome.runtime.sendMessage({
        type: 'TRACKER_FOUND',
        tabId,
        tracker: { ...tracker, url }
      }).catch(() => {});
    }
    data.requestCount++;
  },
  { urls: ['<all_urls>'] }
);

// Reset tracker data when a new page starts loading
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'loading' && changeInfo.url) {
    tabData.set(tabId, {
      domain: new URL(changeInfo.url).hostname.replace(/^www\./, ''),
      trackers: new Map(),
      requestCount: 0,
      startTime: Date.now()
    });
    chrome.action.setBadgeText({ tabId, text: '' });
  }
});

// Clean up when tab is closed
chrome.tabs.onRemoved.addListener((tabId) => {
  tabData.delete(tabId);
});

// Respond to popup asking for current tab data
chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'GET_TAB_DATA') {
    const data = tabData.get(msg.tabId);
    if (data) {
      sendResponse({
        domain: data.domain,
        trackers: [...data.trackers.values()],
        requestCount: data.requestCount,
        startTime: data.startTime
      });
    } else {
      sendResponse(null);
    }
    return true;
  }
});
