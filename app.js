'use strict';
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement, body = document.body;
html.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
// The offline single-file build defines window.MEDIA to serve embedded files.
const asset = name => (typeof window.MEDIA === 'function' && window.MEDIA(name)) || 'media/' + name;
const esc = s => String(s).replace(/[&<>"]/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const icon = id => '<svg class="i" aria-hidden="true"><use href="#' + id + '"/></svg>';

/* ---------------- data ---------------- */
const projects = {
  crm: {
    kicker: 'VoxiFlow · Real-time messaging', title: 'WhatsApp CRM',
    lead: 'A multi-organisation WhatsApp platform where campaigns, chatbots and human agents share the same conversations.',
    problem: 'A customer can reply to a campaign while a bot or an agent is already handling the chat. The team needs that reply in the right inbox, with the campaign history intact.',
    build: ['WhatsApp Cloud API webhooks routed to the right organisation and number', 'WebSocket updates, so agents see new messages without refreshing', 'A drag-and-drop visual flow builder for chatbots', 'Scheduled campaigns with delivery and reply tracking', 'Lead sync to Zoho and Salesforce'],
    practice: 'An agent can follow a conversation, see which campaign prompted the reply and pass the lead to the CRM.',
    flow: ['Meta webhook', 'FastAPI', 'Org router', 'Database', 'WebSocket', 'Agent inbox', 'CRM sync'],
    stack: ['Python', 'FastAPI', 'WebSockets', 'WhatsApp Cloud API', 'Salesforce & Zoho APIs', 'React']
  },
  stockai: {
    kicker: 'AI · Multi-agent', title: 'Stock AI Assistant',
    lead: 'One chat box for live market data, CSV analysis, financial news and chart screenshots, with each question routed to the right agent.',
    problem: 'Market questions arrive in different shapes: a ticker, a spreadsheet, a headline or a chart screenshot. Sending everything to one prompt gives slow, unreliable answers.',
    build: ['A rules-first router that sorts each question into CSV, stock, hybrid, news or vision, and only calls an LLM when it is unsure', 'Plain-English CSV questions turned into DuckDB SQL, checked by a validator that blocks writes and caps query size', 'Server-Sent Events, so the quote card appears first and the news summary streams in after it', 'Per-step timeouts and an idle watchdog, so a slow source shows an error instead of spinning forever', 'A vision agent that reads tickers from chart screenshots, then fetches live quotes for them'],
    practice: 'Upload a sales CSV and ask for the top five products by revenue. You get a table, a chart and a four-line summary.',
    flow: ['Question', 'Router', 'CSV · Stock · News · Vision', 'SQL validator', 'SSE stream', 'Chat UI'],
    stack: ['Python', 'FastAPI', 'DuckDB', 'Pandas', 'LLM APIs', 'Server-Sent Events', 'React', 'TypeScript', 'Tailwind CSS']
  },
  invoice: {
    kicker: 'Oliva Clinics · Data & PDFs', title: 'Oliva Invoices',
    lead: 'Invoice search, previews and PDF exports for teams across Oliva’s clinic centres.',
    problem: 'Teams at different clinics needed to find invoices by centre, date, guest or invoice number, then share a single PDF or a whole batch.',
    build: ['A scheduled Python loader that fetches Zenoti records, removes duplicates and writes them to SQL Server', 'FastAPI routes for invoices, products and revenue reports', 'Bank payment webhooks that keep transaction data in sync', 'Invoice emails sent through Microsoft Graph', 'A React interface with GST filters, previews and ZIP exports'],
    practice: 'A team member can filter by centre and GST rate, check an invoice preview and download the matching PDFs as one ZIP file.',
    flow: ['Zenoti API', 'Python loader', 'SQL Server', 'FastAPI', 'React', 'PDF · ZIP · Email'],
    stack: ['Python', 'FastAPI', 'SQL Server', 'Zenoti API', 'Microsoft Graph', 'React', 'jsPDF']
  },
  campaign: {
    kicker: 'Email · Analytics', title: 'CampaignOS',
    lead: 'An email campaign platform that shows what happened after you hit send.',
    problem: 'A send count alone can’t tell a marketing team which subject line worked or which links people clicked.',
    build: ['Separate FastAPI services for campaign setup, scheduling and event tracking', 'Audience segmentation and A/B subject-line tests', 'Open, click and bounce events collected and logged per recipient', 'Dashboards with the delivery funnel, engagement timeline and link activity', 'JWT authentication and role-based access'],
    practice: 'The campaign dashboard shows the delivery funnel, engagement over time and link clicks in one view.',
    flow: ['Campaign', 'Scheduler', 'Email provider', 'Tracking events', 'MySQL', 'Dashboard'],
    stack: ['Python', 'FastAPI', 'SQLAlchemy', 'MySQL', 'React', 'TypeScript'],
    repo: 'email-campaign'
  },
  trades: {
    kicker: 'Journal · Reports', title: 'Wealth Trader',
    lead: 'A trading journal that keeps the reasoning next to the result.',
    problem: 'A profit figure leaves out why a trade was taken. I wanted one place to review entries, exits, screenshots and the thinking behind each decision.',
    build: ['FastAPI endpoints for trades, notes and screenshots', 'A React dashboard that groups history by market and date', 'A calendar heatmap for reviewing past days', 'A weekly email report with performance numbers'],
    practice: 'I can go from a day on the calendar to the notes on a specific trade, then compare the result with the original plan.',
    flow: ['Trade entry', 'FastAPI', 'MySQL', 'Analytics', 'Calendar', 'Weekly email'],
    stack: ['Python', 'FastAPI', 'SQLAlchemy', 'MySQL', 'React', 'AWS']
  },
  cdr: {
    kicker: 'Data pipelines', title: 'CDR Processor',
    lead: 'One consistent schema for call detail records from different operators.',
    problem: 'CSV exports from different operators describe the same field with different column names, so a single fixed importer misreads them.',
    build: ['A parser that recognises the operator from the file header', 'Operator-specific import rules mapped to one MySQL schema', 'A React view that shows every format with the same column names'],
    practice: 'Files from different operators can be uploaded and reviewed side by side. No real call records are shown in this portfolio.',
    flow: ['CSV upload', 'Header detection', 'Operator rules', 'Normalised rows', 'MySQL', 'Review UI'],
    stack: ['Python', 'FastAPI', 'SQLAlchemy', 'MySQL', 'React']
  },
  civic: {
    kicker: 'Open data', title: 'CivicHealth',
    lead: 'Public healthcare spending, with the data quality issues made visible.',
    problem: 'Government healthcare datasets arrive through an API and spreadsheets. Duplicate imports and missing fields can distort comparisons between regions.',
    build: ['A Python pipeline that collects data from data.gov.in', 'Row validation that sets invalid records aside', 'A loader that can re-run the same input without duplicating rows', 'A dashboard showing spending, fund use and data-quality flags'],
    practice: 'The dashboard shows spending next to flags that explain possible problems in the underlying data.',
    flow: ['data.gov.in', 'Pandas', 'Validation', 'MySQL', 'FastAPI', 'Dashboard'],
    stack: ['Python', 'Pandas', 'FastAPI', 'MySQL', 'React']
  }
};
const films = {
  showreel: {t: 'Editing showreel', s: 'Edit, motion and sound · 2026', dur: '0:36'},
  aethra: {t: 'Aethra Technologies', s: 'Brand film · “AI that does the work”', dur: '0:14', cat: 'product', tag: 'Brand film'},
  okaya: {t: 'Okaya AIRA', s: 'Voice assistant demo film', dur: '0:14', cat: 'product', tag: 'Product film'},
  voice: {t: 'VoxiFlow Voice AI', s: 'Product demo · opening sequence', dur: '0:13', cat: 'product', tag: 'Product demo'},
  sting: {t: 'VoxiFlow 3D logo', s: 'Logo sting · 3D motion', dur: '0:08', cat: 'motion', tag: 'Motion'},
  news: {t: 'DN Finance', s: 'Animated news · opening sequence', dur: '0:12', cat: 'explainer', tag: 'Animation'},
  wealth: {t: 'Wealth Trader Telugu', s: 'Vertical reel · risk and reward', dur: '0:12', cat: 'explainer', tag: 'Reel', vertical: true}
};
const chapters = [[0, 'Intro'], [10, 'Reels'], [12.5, 'Product demos'], [15, 'Company films'], [17.5, 'Awareness'], [20, '2D animation'], [22.5, 'Motion graphics'], [25, 'Web design'], [27.5, 'Finale']];
const lessons = ['Course Introduction', 'Single Candlestick Patterns', 'Two Candle Patterns', 'Three Candle Patterns', 'Trendlines', 'Support & Resistance', 'Trend + Support & Resistance', 'Pin Bar, Engulfing & Flag', 'Inside Bar, Double Top, H&S', 'Risk Management', 'Fibonacci', 'RSI', 'EMA', 'VWAP', 'Volume & Relative Volume', 'Market Structure', 'Multiple Timeframe Analysis', 'Market Conditions', 'ATR & Volatility Stops', 'Market Sessions', 'Index & Sector Context', 'Order Execution Workshop', 'Trading Costs & Net P&L', 'Position Sizing & Loss Limits', 'Breakout, Retest & Journal', 'Failed Breakouts & Liquidity Sweeps', 'Trend Pullback & Continuation', 'Range Trading & Mean Reversion', 'Opening Range Breakout', 'Gap Sessions', 'Stock Selection & Watchlists', 'Swing Trading & Gap Risk', 'Trade Management', 'Index Futures Contract Specs', 'Futures Basis, Rollover & MTM', 'Options Basics', 'ITM, ATM, OTM & Time Value', 'Options Payoff Diagrams', 'Volatility & India VIX', 'Greeks: Delta & Gamma', 'Greeks: Theta & Vega', 'Option Chain, OI & PCR', 'Options Risk Scenarios', 'Options Contract Selection', 'Expiry Day Risks', 'Index vs Stock Derivatives', 'Bull Call & Bear Put Spreads', 'Credit Spreads & Defined Risk', 'Protective Puts & Hedges', 'Event Risk & IV Crush', 'Trading Psychology', 'Personal Trading Plan', 'Journal Review', 'Manual Backtesting Workshop', 'Backtesting Errors', 'Performance Review Metrics', 'Strategy Stress Testing', 'Out-of-Sample & Forward Testing', 'Chart Replay Lab', 'Paper Trading Review', 'Final Assessment'];

/* ---------------- build dynamic content ---------------- */
// Calendar heatmap (deterministic pattern)
$('.heat').innerHTML = Array.from({length: 42}, (_, i) => {
  const v = (i * 37 + (i % 5) * 11) % 9;
  const c = v > 7 ? 'n2' : v > 6 ? 'n1' : v > 4 ? 'l3' : v > 2 ? 'l2' : v > 0 ? 'l1' : '';
  return '<i class="' + c + '"></i>';
}).join('');

// Clip grid
$('#clips').innerHTML = Object.entries(films).filter(([, f]) => f.cat).map(([id, f]) => {
  const img = '<img src="' + asset(id + '.jpg') + '" alt="" loading="lazy" decoding="async"';
  const pics = f.vertical ? img + ' class="bg">' + img + ' class="fg">' : img + '>';
  return '<button class="clip rv" data-film="' + id + '" data-cat="' + f.cat + '" aria-label="Play ' + esc(f.t) + ', ' + f.dur.replace(':', ' minutes ') + ' seconds">' +
    '<span class="thumb' + (f.vertical ? ' vertical' : '') + '">' + pics +
    '<span class="tag mono">' + f.tag + '</span><span class="play">' + icon('play') + '</span><span class="dur mono">' + f.dur + '</span></span>' +
    '<span><span class="clip-t">' + esc(f.t) + '</span><span class="clip-s">' + esc(f.s) + '</span></span></button>';
}).join('');
$$('.clip').forEach((c, i) => c.style.setProperty('--d', (i % 3) * 0.08 + 's'));

// Lesson rows
const lessonChip = (t, n) => '<span class="lesson"><span class="mono">Day ' + String(n).padStart(2, '0') + '</span>' + esc(t) + '</span>';
const rows = $$('.lesson-row');
const half = Math.ceil(lessons.length / 2);
[[0, half], [half, lessons.length]].forEach(([a, b], r) => {
  const chunk = lessons.slice(a, b).map((t, i) => lessonChip(t, a + i)).join('');
  rows[r].innerHTML = reduce ? chunk : chunk + chunk;
  if (!reduce) rows[r].lastElementChild && [...rows[r].children].slice(b - a).forEach(el => el.setAttribute('aria-hidden', 'true'));
});

// Marquee duplication
const mq = $('.marquee-track');
if (!reduce) { const clone = mq.firstElementChild.cloneNode(true); clone.setAttribute('aria-hidden', 'true'); mq.append(clone); }

// Split headings into words
for (const h of $$('.split')) {
  h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
  let i = 0;
  const wrap = (word, em) => '<span class="w" aria-hidden="true"><span style="--i:' + (i++) + '">' + (em ? '<em>' + esc(word) + '</em>' : esc(word)) + '</span></span>';
  h.innerHTML = [...h.childNodes].map(n => {
    const em = n.nodeType === 1;
    return n.textContent.split(/(\s+)/).map(part => /^\s+$/.test(part) ? ' ' : part ? wrap(part, em) : '').join('');
  }).join('');
}

/* ---------------- loader + intro ---------------- */
function start() { body.classList.add('loaded'); setTimeout(() => body.classList.add('ready'), reduce ? 0 : 280); body.classList.remove('is-loading'); }
let seen = false;
try { seen = sessionStorage.getItem('vk-seen') === '1'; sessionStorage.setItem('vk-seen', '1'); } catch {}
if (reduce || seen) { body.classList.add('no-loader'); start(); }
else {
  const tc = $('.tc'), bar = $('.loader-bar'), t0 = performance.now(), D = 1150;
  const fontsReady = Promise.race([document.fonts ? document.fonts.ready : Promise.resolve(), new Promise(r => setTimeout(r, 1600))]);
  const tick = now => {
    const p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 3);
    const frames = Math.round(e * 36); // counts up to 00:00:01:11 at 25 fps
    tc.textContent = '00:00:' + String(Math.floor(frames / 25)).padStart(2, '0') + ':' + String(frames % 25).padStart(2, '0');
    bar.style.setProperty('--p', e);
    if (p < 1) requestAnimationFrame(tick); else fontsReady.then(start);
  };
  requestAnimationFrame(tick);
}

/* ---------------- reveal on scroll ---------------- */
const onView = (els, fn, opts = {rootMargin: '0px 0px -8% 0px'}) => {
  if (!('IntersectionObserver' in window)) { els.forEach(fn); return; }
  const io = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) { fn(e.target); io.unobserve(e.target); }
  }, opts);
  els.forEach(el => io.observe(el));
};
onView($$('.rv, .split, .deck'), el => el.classList.add('in'));
onView($$('.timeline'), el => el.classList.add('drawn'));

// Count-up stats
onView($$('[data-count]'), el => {
  const n = +el.dataset.count;
  if (reduce) return;
  const t0 = performance.now(), D = 1500;
  const step = now => { const p = Math.min(1, (now - t0) / D); el.textContent = Math.round(n * (1 - Math.pow(1 - p, 4))); if (p < 1) requestAnimationFrame(step); };
  el.textContent = '0'; requestAnimationFrame(step);
}, {threshold: .6});

/* Scroll position, read once per scroll event while layout is clean.
   Reading scrollY inside animation frames would force a layout after other writes. */
let sy = scrollY, vh = innerHeight;
addEventListener('scroll', () => { sy = scrollY; }, {passive: true});
addEventListener('resize', () => { vh = innerHeight; sy = scrollY; });

/* ---------------- visibility-gated loops ---------------- */
// Pause each section's looping CSS animations while it is off screen.
{
  const zones = $$('section, footer');
  zones.forEach(z => z.classList.add('zone', 'inview'));
  if ('IntersectionObserver' in window) {
    const zio = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle('inview', e.isIntersecting)), {rootMargin: '120px 0px'});
    zones.forEach(z => zio.observe(z));
  }
}
const visible = new Set();
if ('IntersectionObserver' in window) {
  const vio = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? visible.add(e.target) : visible.delete(e.target)));
  [$('.hero'), $('.marquee'), $('.lessons')].forEach(el => vio.observe(el));
} else [$('.hero'), $('.marquee'), $('.lessons')].forEach(el => visible.add(el));

// Terminal typing (hero)
const term = $('.term');
const scripts = [
  [['k', '$ POST'], ['', ' /webhooks/whatsapp\n'], ['', '→ org routed · '], ['ok', 'saved'], ['', '\nws ▸ inbox.update  '], ['ok', '200 OK']],
  [['k', '$ GET'], ['', ' /invoices?gst=18\n'], ['', '→ all centres · matched\n'], ['f', 'pdf ▸ export.zip  '], ['ok', 'ready']],
  [['k', '$ POST'], ['', ' /chat  "top 5 by revenue"\n'], ['', '→ route: '], ['f', 'csv'], ['', ' · sql '], ['ok', 'validated'], ['', '\nsse ▸ table + chart + summary']]
];
const renderScript = (s, chars) => {
  let out = '', left = chars;
  for (const [cls, text] of s) {
    if (left <= 0) break;
    const part = text.slice(0, left); left -= part.length;
    out += cls ? '<span class="' + cls + '">' + esc(part) + '</span>' : esc(part);
  }
  return out;
};
if (reduce) term.innerHTML = renderScript(scripts[0], 999);
else {
  let si = 0, ci = 0, hold = 0, last = 0;
  const total = s => s.reduce((n, [, t]) => n + t.length, 0);
  const typeLoop = now => {
    requestAnimationFrame(typeLoop);
    if (!visible.has($('.hero')) || now - last < 34) return;
    last = now;
    const s = scripts[si];
    if (ci <= total(s)) { term.innerHTML = renderScript(s, ci); ci += 1 + (Math.random() < .3); }
    else if (++hold > 75) { hold = 0; ci = 0; si = (si + 1) % scripts.length; }
  };
  requestAnimationFrame(typeLoop);
}

// Timeline timecode (hero)
const tcEl = $('.tl-tc');
let tcLast = 0;
if (!reduce) {
  const tcLoop = now => {
    requestAnimationFrame(tcLoop);
    if (!visible.has($('.hero')) || now - tcLast < 40) return;
    tcLast = now;
    const secs = (now % 7000) / 7000 * 21;
    tcEl.textContent = '00:00:' + String(Math.floor(secs)).padStart(2, '0') + ':' + String(Math.floor((secs % 1) * 25)).padStart(2, '0');
  };
  requestAnimationFrame(tcLoop);
}

// Marquee + lesson rows: constant drift, sped up by scroll velocity
let measureDrift = () => {};
if (!reduce) {
  let mx = 0, lastY = sy, vel = 0, dir = 1, prev = performance.now(), mqW = 0;
  const lrows = rows.map(r => ({el: r, d: +r.dataset.dir, x: 0, w: 0}));
  measureDrift = () => { mqW = mq.firstElementChild.offsetWidth; lrows.forEach(r => { r.w = r.el.scrollWidth / 2; }); };
  const drift = now => {
    requestAnimationFrame(drift);
    const dt = Math.min(64, now - prev) / 1000; prev = now;
    const dy = sy - lastY; lastY = sy;
    if (dy) dir = dy > 0 ? 1 : -1;
    vel += (Math.min(40, Math.abs(dy)) - vel) * .08;
    if (visible.has($('.marquee'))) {
      const w = mqW || 1;
      mx -= (55 + vel * 22) * dt * dir;
      if (mx <= -w) mx += w; if (mx > 0) mx -= w;
      mq.style.transform = 'translate3d(' + mx.toFixed(1) + 'px,0,0)';
    }
    if (visible.has($('.lessons'))) {
      for (const r of lrows) {
        const w = r.w || 1;
        r.x -= (28 + vel * 10) * dt * r.d;
        if (r.x <= -w) r.x += w; if (r.x > 0) r.x -= w;
        r.el.style.transform = 'translate3d(' + r.x.toFixed(1) + 'px,0,0)';
      }
    }
  };
  requestAnimationFrame(drift);
}

// Prompt typing (process section)
const promptLines = [
  ['ROLE', 'Motion editor for a fintech explainer'],
  ['GOAL', '60-second reel: why risking 1% per trade matters'],
  ['AUDIENCE', 'New traders who speak Telugu'],
  ['SOURCE', 'Day 9 handout, Risk Management. Use only its numbers.'],
  ['CONSTRAINTS', 'No promised returns. Plain words. A 3-second hook.'],
  ['OUTPUT', 'Table: shot · on-screen text · voice line · seconds'],
  ['#', 'Flag any line you are unsure of instead of guessing.']
];
const promptEl = $('#prompt'), promptCard = $('.prompt');
const promptTotal = promptLines.reduce((n, [, v]) => n + v.length + 1, 0);
const renderPrompt = chars => {
  let out = '', left = chars;
  for (const [k, v] of promptLines) {
    if (left <= 0) break;
    const part = v.slice(0, left - 1); left -= v.length + 1;
    const caret = left <= 0 ? '<span class="caret"></span>' : '';
    out += k === '#'
      ? '<div class="pl note"><span class="c"># ' + esc(part) + '</span>' + caret + '</div>'
      : '<div class="pl"><span class="k">' + k + '</span><span>' + esc(part) + caret + '</span></div>';
  }
  return out;
};
if (reduce) { promptEl.innerHTML = renderPrompt(1e4); promptCard.classList.add('done'); }
else {
  promptEl.innerHTML = '<span class="caret"></span>';
  onView([promptCard], () => {
    let c = 0;
    const typeIt = () => {
      c = Math.min(promptTotal, c + 3);
      promptEl.innerHTML = renderPrompt(c) + (c >= promptTotal ? '' : '');
      if (c < promptTotal) setTimeout(typeIt, 22); else setTimeout(() => promptCard.classList.add('done'), 250);
    };
    setTimeout(typeIt, 400);
  }, {threshold: .35});
}

/* ---------------- roll-over text on buttons ---------------- */
for (const btn of $$('.btn')) {
  for (const n of [...btn.childNodes]) {
    if (n.nodeType !== 3 || !n.textContent.trim()) continue;
    const t = n.textContent.trim();
    const roll = document.createElement('span');
    roll.className = 'roll';
    roll.innerHTML = '<span data-t="' + esc(t) + '">' + esc(t) + '</span>';
    n.replaceWith(roll);
  }
}

/* ---------------- film strip (pinned horizontal scroll on wide screens) ---------------- */
const strip = $('#strip'), track = $('#clips'), stripSticky = $('.strip-sticky');
const stripBar = $('.strip-bar'), stripCount = $('.strip-count b');
const wideMQ = matchMedia('(min-width: 1024px)');
let stripOn = false, stripMax = 0, stripPad = 0;
function layoutStrip() {
  stripOn = wideMQ.matches && !reduce;
  strip.classList.toggle('pinned', stripOn);
  if (!stripOn) { strip.style.height = ''; track.style.transform = ''; track.style.paddingInline = ''; return; }
  stripPad = $('.editing .wrap').getBoundingClientRect().left;
  track.style.paddingInline = stripPad + 'px';
  stripMax = Math.max(0, track.offsetWidth - document.documentElement.clientWidth);
  strip.style.height = (stripSticky.offsetHeight + stripMax) + 'px';
}
const stripFill = $('i', stripBar);
let stripLast = '';
function scrollStrip(y) {
  if (!stripOn) return;
  const p = Math.min(1, Math.max(0, (y - geo.strip) / (stripMax || 1)));
  track.style.transform = 'translate3d(' + (-p * stripMax).toFixed(1) + 'px,0,0)';
  stripFill.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  const n = track.children.length, label = String(Math.min(n, Math.round(p * (n - 1)) + 1)).padStart(2, '0');
  if (label !== stripLast) { stripCount.textContent = label; stripLast = label; }
}
// Focus or find-in-page can scroll the sticky frame sideways; snap it back only when that happens.
stripSticky.addEventListener('scroll', () => { if (stripOn && stripSticky.scrollLeft) stripSticky.scrollLeft = 0; });
// Keep keyboard focus visible inside the pinned strip by scrolling the page instead of the strip.
track.addEventListener('focusin', e => {
  if (!stripOn) return;
  const card = e.target.closest('.clip'); if (!card) return;
  stripSticky.scrollLeft = 0;
  const x = Math.min(stripMax, Math.max(0, card.offsetLeft - stripPad));
  scrollTo({top: strip.getBoundingClientRect().top + scrollY + x, behavior: 'auto'});
});

/* ---------------- wordmark sizing ---------------- */
const wordmark = $('.wordmark'), wordSpan = $('.wordmark span');
function fitWordmark() {
  // Bricolage changes glyph widths with its optical-size axis, so refine the linear guess twice.
  let size = 100;
  for (let i = 0; i < 3; i++) {
    wordSpan.style.setProperty('--wm', size + 'px');
    size = size * wordmark.clientWidth / wordSpan.scrollWidth * .995;
  }
  wordSpan.style.setProperty('--wm', size.toFixed(2) + 'px');
}

/* ---------------- header, progress, active nav, scroll-linked motion ---------------- */
const header = $('.site-header'), prog = $('.progress i'), toTop = $('.totop');
const pill = $('.nav-pill'), wideNav = matchMedia('(min-width: 861px)');
let hovering = null;
const navLinks = $$('nav a'), sections = navLinks.map(a => $(a.hash));
const heroCopy = $('.hero-copy'), heroArt = $('.hero-art');
const lightPanel = $('.process');
// Colour-grade pass over the portrait runs once after load; afterwards hover controls it.
if (!reduce) {
  heroArt.classList.add('grade-intro');
  $('.p-color').addEventListener('animationend', () => heroArt.classList.remove('grade-intro'), {once: true});
}
let lastScroll = scrollY, ticking = false, current = null;
/* Page geometry in document coordinates. Measured only when layout changes,
   so the scroll handler never forces the browser to lay the page out mid-frame. */
const geo = {max: 0, light: [0, 0], secs: [], contact: 0, wm: [0, 0], strip: 0};
function measure() {
  const y = scrollY, top = el => el.getBoundingClientRect().top + y;
  geo.max = document.documentElement.scrollHeight - innerHeight;
  const lt = top(lightPanel); geo.light = [lt, lt + lightPanel.offsetHeight];
  geo.secs = sections.map(top);
  geo.contact = top($('#contact'));
  geo.wm = [top(wordmark), wordmark.offsetHeight];
  geo.strip = top(strip);
}
function onScroll() {
  ticking = false;
  const y = sy;
  body.classList.toggle('scrolled', y > 24);
  body.classList.toggle('on-light', geo.light[0] - y <= 44 && geo.light[1] - y >= 44);
  if (!body.classList.contains('menu-open')) header.classList.toggle('hide', y > 480 && y > lastScroll + 2);
  if (y < lastScroll - 2) header.classList.remove('hide');
  lastScroll = y;
  const p = geo.max > 0 ? Math.min(1, y / geo.max) : 0;
  prog.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  toTop.style.setProperty('--tp', p.toFixed(3));
  toTop.classList.toggle('show', y > vh * .9);
  let idx = -1;
  geo.secs.forEach((t, i) => { if (t - y < vh * .4) idx = i; });
  if (geo.contact - y < vh * .5) idx = -1;
  if (idx !== current) {
    navLinks.forEach((a, i) => i === idx ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
    current = idx;
    movePill();
  }
  if (!reduce) {
    // Hero drifts away as you scroll past it.
    if (y < vh * 1.2) {
      const k = Math.min(1, y / vh);
      heroCopy.style.translate = '0 ' + (y * .22).toFixed(1) + 'px';
      heroCopy.style.opacity = (1 - k * .9).toFixed(3);
      heroArt.style.translate = '0 ' + (y * .1).toFixed(1) + 'px';
    }
    // Wordmark slides in from the right as the footer arrives; reaches rest at the end of the page.
    const wt = geo.wm[0] - y;
    if (wt < vh && wt + geo.wm[1] > 0) {
      const qView = (vh - wt) / (geo.wm[1] + vh * .25), qEnd = 1 - (geo.max - y) / (vh * .75);
      const q = Math.min(1, Math.max(0, qView, qEnd));
      wordSpan.style.translate = ((1 - q) * 14).toFixed(2) + '% 0';
    }
  }
  scrollStrip(y);
}
addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, {passive: true});
let resizeQueued = false;
function onResize() { resizeQueued = false; sy = scrollY; vh = innerHeight; layoutStrip(); fitWordmark(); measureDrift(); measure(); onScroll(); }
const queueResize = () => { if (!resizeQueued) { resizeQueued = true; requestAnimationFrame(onResize); } };
addEventListener('resize', queueResize);
(document.fonts ? document.fonts.ready : Promise.resolve()).then(queueResize);
addEventListener('load', queueResize);
// Late layout shifts (images, fonts, reveals) only need the cached geometry refreshed.
if ('ResizeObserver' in window) new ResizeObserver(() => { measure(); onScroll(); }).observe(document.body);
onResize();

/* ---------------- nav pill (desktop) ---------------- */
function movePill(target = hovering || navLinks[current]) {
  if (!target || !wideNav.matches) { pill.classList.remove('on'); return; }
  pill.style.width = target.offsetWidth + 'px';
  pill.style.transform = 'translateX(' + target.offsetLeft + 'px)';
  pill.classList.add('on');
}
navLinks.forEach(a => {
  a.addEventListener('pointerenter', () => { hovering = a; movePill(); });
  a.addEventListener('focus', () => { hovering = a; movePill(); });
  a.addEventListener('blur', () => { hovering = null; movePill(); });
});
$('#nav').addEventListener('pointerleave', () => { hovering = null; movePill(); });
movePill();

// Mobile menu
const nav = $('#nav'), menuBtn = $('.menu');
function setMenu(open) {
  nav.classList.toggle('open', open);
  body.classList.toggle('menu-open', open);
  html.style.overflow = open ? 'hidden' : '';
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  if (open) header.classList.remove('hide');
}
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
navLinks.forEach(a => a.addEventListener('click', () => setMenu(false)));
addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); menuBtn.focus(); } });
wideNav.addEventListener('change', e => { if (e.matches) setMenu(false); movePill(); });

/* ---------------- pointer effects ---------------- */
if (fine && !reduce) {
  const art = $('.hero-art'), hero = $('.hero');
  const depth = $$('[data-depth]', art).map(el => ({el, d: +el.dataset.depth}));
  const spot = $('.spot');
  let tx = 0, ty = 0, px = 0, py = 0, cx = innerWidth * .66, cy = innerHeight * .42, scx = cx, scy = cy;
  let wx = -400, swx = -400, wy = 0, running = false;
  spot.style.transform = 'translate3d(' + scx.toFixed(0) + 'px,' + scy.toFixed(0) + 'px,0)';

  // One loop that runs only while something is still easing toward the pointer.
  const frame = () => {
    let busy = false;
    if (visible.has(hero)) {
      const dx = tx - px, dy = ty - py, sx = cx - scx, sy = cy - scy;
      if (Math.abs(dx) + Math.abs(dy) > .002 || Math.abs(sx) + Math.abs(sy) > .6) {
        busy = true;
        px += dx * .08; py += dy * .08; scx += sx * .12; scy += sy * .12;
        for (const o of depth) o.el.style.transform = 'translate3d(' + (px * o.d).toFixed(2) + 'px,' + (py * o.d).toFixed(2) + 'px,0)';
        spot.style.transform = 'translate3d(' + scx.toFixed(1) + 'px,' + scy.toFixed(1) + 'px,0)';
      }
    }
    if (Math.abs(wx - swx) > .5) {
      busy = true;
      swx += (wx - swx) * .14;
      wordSpan.style.setProperty('--wx', swx.toFixed(0) + 'px'); wordSpan.style.setProperty('--wy', wy.toFixed(0) + 'px');
    }
    running = busy;
    if (busy) requestAnimationFrame(frame);
  };
  const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };

  // The hero starts at the top of the page, so page coordinates need no layout read.
  hero.addEventListener('pointermove', e => {
    tx = e.clientX / innerWidth * 2 - 1; ty = e.clientY / innerHeight * 2 - 1;
    cx = e.clientX; cy = e.clientY + sy; kick();
  });
  hero.addEventListener('pointerleave', () => { tx = ty = 0; kick(); });
  // Read inside the event, before this frame's writes, so it never forces an extra layout.
  wordmark.addEventListener('pointermove', e => { const r = wordSpan.getBoundingClientRect(); wx = e.clientX - r.left; wy = e.clientY - r.top; kick(); });
  wordmark.addEventListener('pointerleave', () => { wx = -400; kick(); });

  // Magnetic buttons
  for (const el of $$('.magnetic, .go, .totop')) {
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      el.style.translate = ((e.clientX - r.left - r.width / 2) * .25).toFixed(1) + 'px ' + ((e.clientY - r.top - r.height / 2) * .32).toFixed(1) + 'px';
    });
    el.addEventListener('pointerleave', () => { el.style.translate = ''; });
  }

  // Card spotlight + tilt
  for (const card of $$('.card')) {
    card.addEventListener('pointermove', e => {
      const r = card.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      card.style.setProperty('--mx', x + 'px'); card.style.setProperty('--my', y + 'px');
      card.style.setProperty('--ry', ((x / r.width - .5) * 5).toFixed(2) + 'deg');
      card.style.setProperty('--rx', ((.5 - y / r.height) * 4).toFixed(2) + 'deg');
    });
    card.addEventListener('pointerleave', () => { card.style.setProperty('--rx', '0deg'); card.style.setProperty('--ry', '0deg'); });
  }

  // Clip hover previews
  for (const clip of $$('.clip')) {
    const thumb = $('.thumb', clip); let v = null;
    clip.addEventListener('pointerenter', () => {
      if (v) return;
      const vid = v = document.createElement('video');
      Object.assign(vid, {muted: true, loop: true, playsInline: true, preload: 'auto'});
      vid.setAttribute('aria-hidden', 'true');
      vid.src = asset(clip.dataset.film + '.mp4');
      // Only the preview that is still current may mark the card as live.
      vid.addEventListener('playing', () => { if (v === vid) thumb.classList.add('live'); }, {once: true});
      thumb.insertBefore(vid, $('.tag', thumb));
      vid.play().catch(() => {});
    });
    clip.addEventListener('pointerleave', () => {
      thumb.classList.remove('live');
      if (v) { const old = v; v = null; setTimeout(() => { old.pause(); old.removeAttribute('src'); old.load(); old.remove(); }, 400); }
    });
  }
} else {
  html.classList.add('no-cursor-fx');
}

/* ---------------- modal ---------------- */
const modal = $('dialog'), detail = $('#detail');
let opener = null;
function openProject(id) {
  const p = projects[id];
  modal.className = 'modal';
  detail.innerHTML =
    '<p class="eyebrow">' + esc(p.kicker) + '</p>' +
    '<h2 id="modal-title">' + esc(p.title) + '<em>.</em></h2>' +
    '<p class="lead">' + esc(p.lead) + '</p>' +
    '<div class="case-grid"><div><h3>The problem</h3><p>' + esc(p.problem) + '</p><h3 style="margin-top:26px">In practice</h3><p>' + esc(p.practice) + '</p></div>' +
    '<div><h3>What I built</h3><ul>' + p.build.map(b => '<li>' + esc(b) + '</li>').join('') + '</ul></div></div>' +
    '<div class="flow"><h3>How the data moves</h3><ol>' + p.flow.map((s, i) => '<li style="--n:' + i + '"><span>' + esc(s) + '</span></li>').join('') + '</ol></div>' +
    '<div class="tags" aria-label="Tools">' + p.stack.map(s => '<span>' + esc(s) + '</span>').join('') + '</div>' +
    (p.repo ? '<a class="btn btn-light" target="_blank" rel="noopener" href="https://github.com/vamsikrishna4444/' + p.repo + '">' + icon('gh') + 'View code on GitHub</a>' : '');
}
function openFilm(id) {
  const f = films[id];
  modal.className = 'modal movie' + (f.vertical ? ' tall' : '');
  detail.innerHTML = '<h2 id="modal-title">' + esc(f.t) + '</h2><p class="sub">' + esc(f.s) + '</p>' +
    '<video controls playsinline preload="auto" poster="' + asset(id + '.jpg') + '" src="' + asset(id + '.mp4') + '" aria-labelledby="modal-title"></video>';
  const v = $('video', detail);
  if (id === 'showreel') {
    const list = document.createElement('div');
    list.className = 'chapters'; list.setAttribute('role', 'group'); list.setAttribute('aria-label', 'Showreel chapters');
    chapters.forEach(([t, label]) => {
      const b = document.createElement('button'); b.textContent = label;
      b.addEventListener('click', () => { v.currentTime = t; v.play().catch(() => {}); });
      list.append(b);
    });
    detail.append(list);
    let active = -1;
    const sync = () => {
      const n = chapters.reduce((a, [t], i) => v.currentTime >= t ? i : a, 0);
      if (n === active) return;
      if (active >= 0) list.children[active].removeAttribute('aria-current');
      active = n; const item = list.children[n]; item.setAttribute('aria-current', 'true');
      if (list.scrollWidth > list.clientWidth) list.scrollTo({left: item.offsetLeft - list.clientWidth / 2 + item.offsetWidth / 2, behavior: reduce ? 'auto' : 'smooth'});
    };
    v.addEventListener('timeupdate', sync); sync();
  }
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-project],[data-film]');
  if (!t) return;
  opener = t;
  t.dataset.project ? openProject(t.dataset.project) : openFilm(t.dataset.film);
  modal.showModal();
  body.classList.add('modal-open');
  modal.scrollTop = 0;
  const v = $('video', modal);
  if (v) v.play().catch(() => {});
});
$$('[data-project],[data-film]').forEach(b => b.setAttribute('aria-haspopup', 'dialog'));
$('.close').addEventListener('click', () => modal.close());
modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
modal.addEventListener('close', () => {
  body.classList.remove('modal-open');
  const v = $('video', modal);
  if (v) { v.pause(); v.removeAttribute('src'); v.load(); }
  detail.replaceChildren();
  if (opener) opener.focus({preventScroll: true});
});

/* ---------------- copy email + clock ---------------- */
const copied = $('.copied'); let copyTimer;
$('#copy').addEventListener('click', async () => {
  const email = 'vamsikrishnakadambala6@gmail.com';
  try { await navigator.clipboard.writeText(email); copied.textContent = 'Email copied'; }
  catch {
    const a = $('.mail a'), range = document.createRange(); range.selectNodeContents(a);
    const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
    try { copied.textContent = document.execCommand('copy') ? 'Email copied' : 'Email selected'; } catch { copied.textContent = 'Email selected'; }
  }
  clearTimeout(copyTimer); copyTimer = setTimeout(() => { copied.textContent = ''; }, 2600);
});
const clock = $('#clock');
const fmt = new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Kolkata', hour: '2-digit', minute: '2-digit', hour12: false});
const setClock = () => { clock.textContent = fmt.format(new Date()); };
setClock(); setInterval(setClock, 15000);
