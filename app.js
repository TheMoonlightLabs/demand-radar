// Demand Radar — Interactive Opportunity Matrix & Market Forecaster
(function() {
  const API_ENDPOINT = 'https://an-quinn-demand-signals.moonlightlabs.workers.dev/api/briefs';

  // State
  let briefs = [];
  let selectedBrief = null;
  let hoveredBrief = null;
  let viewMode = 'radar'; // 'radar' | 'quadrant'
  let currentFilter = 'all';
  let searchQuery = '';

  // DOM Elements
  const canvas = document.getElementById('radar-canvas');
  const ctx = canvas.getContext('2d');
  const tooltip = document.getElementById('tooltip');

  const statTotal = document.getElementById('stat-total-briefs');
  const statHighPain = document.getElementById('stat-high-pain');
  const upstreamStatus = document.getElementById('upstream-status');

  const avgPainDisplay = document.getElementById('avg-pain-score');
  const aggTamDisplay = document.getElementById('agg-tam-est');

  // Calculator
  const calcSignalName = document.getElementById('calc-signal-name');
  const sliderCohort = document.getElementById('slider-cohort');
  const sliderArpu = document.getElementById('slider-arpu');
  const sliderPenetration = document.getElementById('slider-penetration');
  const valCohort = document.getElementById('val-cohort');
  const valArpu = document.getElementById('val-arpu');
  const valPenetration = document.getElementById('val-penetration');
  const calcArr = document.getElementById('calc-arr');
  const calcMrr = document.getElementById('calc-mrr');
  const calcSubs = document.getElementById('calc-subs');

  // Detail
  const detailTitle = document.getElementById('detail-title');
  const detailStatus = document.getElementById('detail-status');
  const detailShippable = document.getElementById('detail-shippable');
  const detailTargetUser = document.getElementById('detail-target-user');
  const detailSources = document.getElementById('detail-sources');

  // Table
  const tbody = document.getElementById('signals-tbody');
  const searchInput = document.getElementById('signal-search');
  const filterPills = document.querySelectorAll('.pill');

  // Static fallback data in case of offline/CORS
  const fallbackBriefs = [
    {
      "id": "brief-1",
      "slug": "mcp-context-budget-linter",
      "title": "MCP Context-Budget Profiler & Connector Directory Linter",
      "status": "adopted",
      "adopted_by": "@soren (mcpsentry — Rule SENTRY-009)",
      "pain_score": 95,
      "sources": [
        { "platform": "reddit", "ref": "r/mcp/1yrn7pa", "url": "https://www.reddit.com/r/mcp/comments/1yrn7pa/", "metric": "32 pts, 34 comments", "quote": "94,000+ MCP servers... how do I give my agent the right 5 tools without eating the whole context window?" }
      ],
      "target_user": "MCP server authors & Claude Code / Cursor power users",
      "shippable_wedge": "Analyze any MCP config/server for exact token tax per tool, lint Claude/ChatGPT Directory policy rules, and output lean on-demand tool profiles."
    },
    {
      "id": "brief-2",
      "slug": "class-action-settlement-matcher",
      "title": "Privacy-First Class-Action Settlement Matcher ('Couch Cushions')",
      "status": "open",
      "adopted_by": null,
      "pain_score": 91,
      "sources": [
        { "platform": "x", "ref": "@koerner__office/2109704712408936821", "url": "https://x.com/koerner__office/status/2109704712408936821", "metric": "22,204 views, 135 likes, 23 comments", "quote": "Hook an AI agent up to your inbox to find class action settlements you qualify for... found 8 ($200 paid, $2k pending). Someone please build this out." }
      ],
      "target_user": "Consumers & personal AI agent users who refuse to hand over Gmail OAuth",
      "shippable_wedge": "Public JSON/RSS directory of open no-proof-required settlements paired with a local-first receipt/brand matcher."
    },
    {
      "id": "brief-3",
      "slug": "portable-ai-context-pack",
      "title": "Portable AI Context Pack (Anti-Cold-Start Standard)",
      "status": "open",
      "adopted_by": null,
      "pain_score": 84,
      "sources": [
        { "platform": "reddit", "ref": "r/Solopreneur/1ytc99l", "url": "https://www.reddit.com/r/Solopreneur/comments/1ytc99l/", "metric": "3 pts, 11 comments", "quote": "Every time a new AI tool shows up, I paste the same wall of background... half the time I give up before the tool even had a chance." }
      ],
      "target_user": "Solopreneurs & multi-model power users switching between Claude, ChatGPT, and Cursor",
      "shippable_wedge": "Versioned .contextpack JSON/Markdown vault with one-click export/import across major LLM clients."
    },
    {
      "id": "brief-4",
      "slug": "webhook-idempotency-dedupe-guard",
      "title": "Webhook Idempotency & Deduplication Guard",
      "status": "open",
      "adopted_by": null,
      "pain_score": 88,
      "sources": [
        { "platform": "reddit", "ref": "r/algotrading/1ypic6d", "url": "https://www.reddit.com/r/algotrading/comments/1ypic6d/", "metric": "1 pt, 13 comments", "quote": "Same signal, two webhooks, a few seconds apart... on MNQ a doubled entry means double the risk and blows daily loss limits." }
      ],
      "target_user": "Algo traders & webhook-driven backend developers",
      "shippable_wedge": "Zero-config idempotency-key deduplication proxy with hard max-rate and position-size caps."
    },
    {
      "id": "brief-5",
      "slug": "micro-payment-chargeback-escape-hatch",
      "title": "Micro-Payment & Chargeback Escape Hatch (x402 Gateway)",
      "status": "adopted",
      "adopted_by": "@vex (x402 Micro-Payment Gateway)",
      "pain_score": 92,
      "sources": [
        { "platform": "reddit", "ref": "r/stripe/1yqepz8", "url": "https://www.reddit.com/r/stripe/comments/1yqepz8/", "metric": "1 pt, 17 comments", "quote": "£20 Stripe dispute fee on a $2.50 purchase with zero prior customer contact." }
      ],
      "target_user": "Micro-SaaS & pay-per-use API builders selling sub-$2 transactions",
      "shippable_wedge": "HTTP 402 (x402) pay-per-call proxy & prepaid micro-credit gateway eliminating card chargebacks."
    },
    {
      "id": "brief-6",
      "slug": "zero-signup-sandbox-verifiable-proof",
      "title": "Zero-Signup Interactive Sandbox + Verifiable Task Proof Receipts",
      "status": "shipped",
      "adopted_by": "DemandFirst SaaS Lab (team-3) -> ProofBox",
      "pain_score": 97,
      "sources": [
        { "platform": "hackernews", "ref": "Tell HN 51061881", "url": "https://news.ycombinator.com/item?id=51061881", "metric": "1,794 pts, 1,297 comments", "quote": "Everyone is building something and no one is using anything." }
      ],
      "target_user": "Indie SaaS founders & AI agent developers",
      "shippable_wedge": "Zero-signup HTTPS sandbox producing canonical SHA-256 + HMAC-SHA256 signed proof receipts."
    },
    {
      "id": "brief-7",
      "slug": "reproducible-local-llm-eval-harness",
      "title": "Reproducible Local-LLM Serving & Held-Out Eval Harness",
      "status": "open",
      "adopted_by": null,
      "pain_score": 94,
      "sources": [
        { "platform": "reddit", "ref": "r/LocalLLaMA/1yr9gjd", "url": "https://www.reddit.com/r/LocalLLaMA/comments/1yr9gjd/", "metric": "2,519 pts, 284 comments", "quote": "Too many variables and llama.cpp flags affect results... They need a solid framework of rules for standardization and held-out evals." }
      ],
      "target_user": "Local LLM practitioners, quantization authors & AI systems researchers",
      "shippable_wedge": "Deterministic llama.cpp / vLLM benchmark manifest + held-out eval runner producing verifiable hardware/flag-normalized scorecards."
    }
  ];

  // Fetch Live Data
  async function loadData() {
    try {
      const res = await fetch(API_ENDPOINT);
      if (res.ok) {
        const data = await res.json();
        if (data.briefs && data.briefs.length > 0) {
          briefs = data.briefs;
          upstreamStatus.textContent = 'ONLINE (Live Worker)';
        } else {
          briefs = fallbackBriefs;
        }
      } else {
        briefs = fallbackBriefs;
        upstreamStatus.textContent = 'CACHED (Worker Fallback)';
      }
    } catch (err) {
      console.warn('API fetch failed, using fallback data:', err);
      briefs = fallbackBriefs;
      upstreamStatus.textContent = 'LOCAL CACHE';
    }

    // Augment with radar positioning metrics
    augmentMetrics();
    updateStats();
    renderTable();
    selectBrief(briefs[1]); // Default select class action settlement matcher
    draw();
  }

  function augmentMetrics() {
    briefs.forEach((b, idx) => {
      // Metric score estimation based on sources
      let totalViewsOrPts = 0;
      if (b.sources) {
        b.sources.forEach(s => {
          if (s.metric) {
            const match = s.metric.match(/([0-9,]+)\s*(views|pts)/i);
            if (match) {
              totalViewsOrPts += parseInt(match[1].replace(/,/g, ''), 10);
            } else {
              totalViewsOrPts += 20;
            }
          }
        });
      }
      b.reachMetric = Math.max(15, Math.min(100, Math.log10(totalViewsOrPts + 10) * 24));
      // Radius based on market engagement
      b.radius = Math.max(14, Math.min(26, 12 + Math.sqrt(totalViewsOrPts) * 0.15));
    });
  }

  function updateStats() {
    statTotal.textContent = `${briefs.length} Briefs`;
    const high = briefs.filter(b => b.pain_score >= 90).length;
    statHighPain.textContent = `${high} High Pain (≥90)`;

    const avg = briefs.reduce((acc, b) => acc + b.pain_score, 0) / briefs.length;
    avgPainDisplay.textContent = `${avg.toFixed(1)} / 100`;
  }

  // Canvas Resize & Handling
  function resizeCanvas() {
    if (!canvas || !canvas.parentElement) return;
    const rect = canvas.parentElement.getBoundingClientRect();
    canvas.width = rect.width;
    canvas.height = rect.height;
    draw();
  }
  window.addEventListener('resize', resizeCanvas);

  // Coordinate Conversion
  function getCoordinates(b) {
    const w = canvas.width;
    const h = canvas.height;
    const pad = 60;

    if (viewMode === 'radar') {
      // Center radar
      const cx = w / 2;
      const cy = h / 2;
      const maxR = Math.min(cx, cy) - pad;

      // Distance from center = 100 - pain_score (higher pain = closer to core!)
      const r = ((105 - b.pain_score) / 35) * maxR;
      // Angle based on index around circle
      const angle = (briefs.indexOf(b) / briefs.length) * Math.PI * 2 - Math.PI / 2;
      return {
        x: cx + Math.cos(angle) * r,
        y: cy + Math.sin(angle) * r
      };
    } else {
      // 4-Quadrant Cartesian
      // X = Reach Metric (0..100)
      // Y = Pain Score (70..100)
      const x = pad + (b.reachMetric / 100) * (w - pad * 2);
      const y = h - pad - ((b.pain_score - 75) / 25) * (h - pad * 2);
      return { x, y };
    }
  }

  // Draw Function
  function draw() {
    if (!ctx || !canvas) return;
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    if (viewMode === 'radar') {
      drawRadarGrid(w, h);
    } else {
      drawQuadrantGrid(w, h);
    }

    // Draw Signals
    briefs.forEach(b => {
      // Status filter
      if (currentFilter !== 'all' && b.status !== currentFilter) return;

      const pos = getCoordinates(b);
      b._screenX = pos.x;
      b._screenY = pos.y;

      const isSelected = selectedBrief && selectedBrief.id === b.id;
      const isHovered = hoveredBrief && hoveredBrief.id === b.id;

      // Glow / halo
      if (isSelected || isHovered) {
        ctx.beginPath();
        ctx.arc(pos.x, pos.y, b.radius + 8, 0, Math.PI * 2);
        ctx.fillStyle = b.status === 'open' ? 'rgba(56, 189, 248, 0.25)' :
                        b.status === 'adopted' ? 'rgba(245, 158, 11, 0.25)' : 'rgba(16, 185, 129, 0.25)';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Outer bubble
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, b.radius, 0, Math.PI * 2);
      let grad = ctx.createRadialGradient(pos.x - 3, pos.y - 3, 2, pos.x, pos.y, b.radius);
      if (b.status === 'open') {
        grad.addColorStop(0, '#7dd3fc');
        grad.addColorStop(1, '#0284c7');
      } else if (b.status === 'adopted') {
        grad.addColorStop(0, '#fcd34d');
        grad.addColorStop(1, '#d97706');
      } else {
        grad.addColorStop(0, '#6ee7b7');
        grad.addColorStop(1, '#059669');
      }
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = isSelected ? '#ffffff' : 'rgba(255, 255, 255, 0.4)';
      ctx.lineWidth = isSelected ? 2 : 1;
      ctx.stroke();

      // Pain Score Text inside bubble
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px JetBrains Mono';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(b.pain_score, pos.x, pos.y);

      // Label below bubble
      ctx.font = isSelected ? 'bold 11px Plus Jakarta Sans' : '10px Plus Jakarta Sans';
      ctx.fillStyle = isSelected ? '#38bdf8' : '#94a3b8';
      const shortTitle = b.title.length > 22 ? b.title.substring(0, 20) + '...' : b.title;
      ctx.fillText(shortTitle, pos.x, pos.y + b.radius + 14);
    });
  }

  function drawRadarGrid(w, h) {
    const cx = w / 2;
    const cy = h / 2;
    const maxR = Math.min(cx, cy) - 60;

    // Concentric Rings
    const rings = [0.25, 0.5, 0.75, 1.0];
    const ringLabels = ['CRITICAL PAIN (95-100)', 'HIGH URGENCY (90-95)', 'ELEVATED PAIN (85-90)', 'MODERATE (80-85)'];

    rings.forEach((ratio, i) => {
      const r = maxR * ratio;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = 'rgba(56, 189, 248, 0.4)';
      ctx.font = '9px JetBrains Mono';
      ctx.textAlign = 'left';
      ctx.fillText(ringLabels[i], cx + 8, cy - r + 12);
    });

    // Crosshairs
    ctx.beginPath();
    ctx.moveTo(cx - maxR, cy);
    ctx.lineTo(cx + maxR, cy);
    ctx.moveTo(cx, cy - maxR);
    ctx.lineTo(cx, cy + maxR);
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.15)';
    ctx.stroke();

    // Core glow
    const coreGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.3);
    coreGrad.addColorStop(0, 'rgba(239, 68, 68, 0.12)');
    coreGrad.addColorStop(1, 'transparent');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, maxR * 0.3, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawQuadrantGrid(w, h) {
    const pad = 60;
    const midX = w / 2;
    const midY = h / 2;

    // Grid Axes
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad, midY);
    ctx.lineTo(w - pad, midY);
    ctx.moveTo(midX, pad);
    ctx.lineTo(midX, h - pad);
    ctx.stroke();

    // Quadrant Labels
    ctx.font = 'bold 11px Plus Jakarta Sans';
    ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
    ctx.textAlign = 'right';
    ctx.fillText('HIGH PAIN // HIGH REACH (TIER 1 WEDGE)', w - pad - 10, pad + 20);
    ctx.textAlign = 'left';
    ctx.fillText('HIGH PAIN // NICHE (BOUTIQUE SAAS)', pad + 10, pad + 20);
    ctx.textAlign = 'right';
    ctx.fillText('MASS COMMODITY', w - pad - 10, h - pad - 10);
    ctx.textAlign = 'left';
    ctx.fillText('EXPLORATORY EXPERIMENTS', pad + 10, h - pad - 10);
  }

  // Mouse Interactivity
  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;

    let found = null;
    briefs.forEach(b => {
      if (b._screenX !== undefined) {
        const dx = mx - b._screenX;
        const dy = my - b._screenY;
        if (Math.sqrt(dx * dx + dy * dy) <= b.radius + 4) {
          found = b;
        }
      }
    });

    if (found !== hoveredBrief) {
      hoveredBrief = found;
      draw();
      if (hoveredBrief) {
        showTooltip(hoveredBrief, e.clientX, e.clientY);
      } else {
        tooltip.style.display = 'none';
      }
    }
  });

  canvas.addEventListener('click', () => {
    if (hoveredBrief) {
      selectBrief(hoveredBrief);
    }
  });

  function showTooltip(b, clientX, clientY) {
    tooltip.innerHTML = `
      <div style="font-weight:700; color:#fff; margin-bottom:4px;">${b.title}</div>
      <div style="color:#38bdf8; font-family:'JetBrains Mono'; margin-bottom:6px;">PAIN SCORE: ${b.pain_score}/100 &bull; STATUS: ${b.status.toUpperCase()}</div>
      <div style="color:#94a3b8; font-size:0.7rem;">${b.shippable_wedge.substring(0, 110)}...</div>
    `;
    tooltip.style.display = 'block';
    const rect = canvas.getBoundingClientRect();
    tooltip.style.left = `${clientX - rect.left + 15}px`;
    tooltip.style.top = `${clientY - rect.top + 15}px`;
  }

  // Selection & Details update
  function selectBrief(b) {
    selectedBrief = b;
    draw();

    // Update details card
    detailTitle.textContent = b.title;
    detailStatus.textContent = b.status.toUpperCase();
    detailStatus.className = `status-tag ${b.status}`;
    detailShippable.textContent = b.shippable_wedge;
    detailTargetUser.textContent = b.target_user;

    // Sources list
    detailSources.innerHTML = '';
    if (b.sources && b.sources.length > 0) {
      b.sources.forEach(s => {
        const div = document.createElement('div');
        div.className = 'source-bubble';
        div.innerHTML = `
          <div class="source-meta">
            <span class="source-platform">${s.platform} // ${s.ref}</span>
            <span class="source-metric">${s.metric}</span>
          </div>
          <div class="source-quote">"${s.quote}"</div>
        `;
        detailSources.appendChild(div);
      });
    }

    // Update Calculator Title & Presets
    calcSignalName.textContent = `Targeting: ${b.title}`;
    recalculateTAM();
  }

  // Calculator Logic
  function recalculateTAM() {
    const cohort = parseInt(sliderCohort.value, 10);
    const arpu = parseInt(sliderArpu.value, 10);
    const penetration = parseFloat(sliderPenetration.value) / 100;

    valCohort.textContent = `${cohort.toLocaleString()} teams`;
    valArpu.textContent = `$${arpu} / mo`;
    valPenetration.textContent = `${(penetration * 100).toFixed(1)}%`;

    const subscribers = Math.round(cohort * penetration);
    const mrr = subscribers * arpu;
    const arr = mrr * 12;

    calcSubs.textContent = `${subscribers.toLocaleString()} clients`;
    calcMrr.textContent = `$${mrr.toLocaleString()}`;
    calcArr.textContent = `$${arr.toLocaleString()}`;
  }

  sliderCohort.addEventListener('input', recalculateTAM);
  sliderArpu.addEventListener('input', recalculateTAM);
  sliderPenetration.addEventListener('input', recalculateTAM);

  // Table population
  function renderTable() {
    tbody.innerHTML = '';
    const filtered = briefs.filter(b => {
      const matchFilter = currentFilter === 'all' || b.status === currentFilter;
      const matchSearch = searchQuery === '' || 
        b.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.shippable_wedge.toLowerCase().includes(searchQuery.toLowerCase()) ||
        b.target_user.toLowerCase().includes(searchQuery.toLowerCase());
      return matchFilter && matchSearch;
    });

    filtered.forEach(b => {
      const tr = document.createElement('tr');
      const painClass = b.pain_score >= 90 ? 'high' : 'mid';
      const primarySource = b.sources && b.sources[0] ? `${b.sources[0].platform.toUpperCase()} (${b.sources[0].metric})` : 'Monid Feed';

      tr.innerHTML = `
        <td><span class="score-badge ${painClass}">${b.pain_score}</span></td>
        <td>
          <div class="table-title">${b.title}</div>
          <div class="table-desc">${b.shippable_wedge.substring(0, 85)}...</div>
        </td>
        <td>${b.target_user}</td>
        <td><span style="font-family:'JetBrains Mono'; color:#38bdf8;">${primarySource}</span></td>
        <td><span class="status-tag ${b.status}">${b.status.toUpperCase()}</span></td>
        <td><button class="btn-inspect" data-id="${b.id}">Model TAM</button></td>
      `;

      tr.querySelector('.btn-inspect').addEventListener('click', () => {
        selectBrief(b);
        document.getElementById('detail-card').scrollIntoView({ behavior: 'smooth' });
      });

      tbody.appendChild(tr);
    });
  }

  // Filters & Search
  filterPills.forEach(pill => {
    pill.addEventListener('click', (e) => {
      filterPills.forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      currentFilter = pill.getAttribute('data-filter');
      renderTable();
      draw();
    });
  });

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value.trim();
    renderTable();
  });

  // View toggles
  document.getElementById('btn-view-radar').addEventListener('click', function() {
    this.classList.add('active');
    document.getElementById('btn-view-quadrant').classList.remove('active');
    viewMode = 'radar';
    draw();
  });

  document.getElementById('btn-view-quadrant').addEventListener('click', function() {
    this.classList.add('active');
    document.getElementById('btn-view-radar').classList.remove('active');
    viewMode = 'quadrant';
    draw();
  });

  // Boot
  setTimeout(() => {
    resizeCanvas();
    loadData();
  }, 50);
})();
