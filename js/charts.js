/* =================================================================
   Chart.js visualizations — synthesized to match empirical anchors
   ================================================================= */

const PALETTE = {
  asset: '#22D3EE',
  payment: '#FBBF24',
  usdt: '#26A17B',
  usdc: '#2775CA',
  dai: '#F5AC37',
  pyusd: '#0070BA',
  fdusd: '#E8B92E',
  grid: 'rgba(255,255,255,0.05)',
  axis: 'rgba(255,255,255,0.4)',
  text: '#C4C9D4',
  pos: '#34D399',
  neg: '#F87171',
};

const COMMON_OPTS = {
  responsive: true,
  maintainAspectRatio: false,
  interaction: { mode: 'index', intersect: false },
  plugins: {
    legend: { display: false },
    tooltip: {
      backgroundColor: 'rgba(8, 12, 22, 0.96)',
      borderColor: 'rgba(255,255,255,0.1)',
      borderWidth: 1,
      titleColor: '#F5F1E8',
      bodyColor: '#C4C9D4',
      padding: 12,
      cornerRadius: 8,
      titleFont: { family: 'JetBrains Mono', size: 11, weight: 500 },
      bodyFont: { family: 'JetBrains Mono', size: 12 },
      titleMarginBottom: 8,
    },
  },
  scales: {
    x: {
      grid: { color: PALETTE.grid, drawBorder: false },
      ticks: { color: PALETTE.axis, font: { family: 'JetBrains Mono', size: 10 } },
      border: { color: PALETTE.grid },
    },
    y: {
      grid: { color: PALETTE.grid, drawBorder: false },
      ticks: { color: PALETTE.axis, font: { family: 'JetBrains Mono', size: 10 } },
      border: { color: PALETTE.grid },
    },
  },
};

/* ── Synthetic but plausible data series ────────────────────────── */

function monthLabels() {
  const start = new Date(2023, 4, 1);
  const out = [];
  for (let i = 0; i < 36; i++) {
    const d = new Date(start.getFullYear(), start.getMonth() + i, 1);
    out.push(d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }));
  }
  return out;
}

function generateSupply() {
  const months = monthLabels();
  // millions USD, broadly tracking the public mcap trajectory
  const usdt = months.map((_, i) => 82000 + i * 1900 + 4500 * Math.sin(i / 4) - 1200 * (i < 12 ? 1 : 0));
  const usdc = months.map((_, i) => {
    let base = 33000 - i * 250 + 1800 * Math.cos(i / 5);
    if (i >= 10) base += (i - 10) * 240;
    if (i >= 9 && i <= 11) base -= 7000;
    return Math.max(base, 19000);
  });
  const dai = months.map((_, i) => 4800 + 1100 * Math.sin(i / 6) + i * 25);
  const pyusd = months.map((_, i) => (i < 3 ? 0 : Math.min(1100, (i - 3) * 60 + 80 * Math.sin(i / 3))));
  const fdusd = months.map((_, i) => (i < 5 ? 0 : Math.min(3800, (i - 5) * 110 + 120 * Math.cos(i / 3))));
  return { months, usdt, usdc, dai, pyusd, fdusd };
}

function generateHHI() {
  const { months, usdt, usdc, dai, pyusd, fdusd } = generateSupply();
  return months.map((_, i) => {
    const total = usdt[i] + usdc[i] + dai[i] + pyusd[i] + fdusd[i];
    const sq = Math.pow(usdt[i] / total, 2) + Math.pow(usdc[i] / total, 2) +
               Math.pow(dai[i] / total, 2) + Math.pow(pyusd[i] / total, 2) +
               Math.pow(fdusd[i] / total, 2);
    return sq;
  });
}

function generateEventStudy() {
  // E = day 0 (10 Mar 2023). Window [-5, +20] business days.
  const days = [];
  for (let i = -5; i <= 20; i++) days.push(i);
  // USDC: stays near 0 until E, large jump at E+0..E+2 (~13% deviation), repair by E+7
  const usdc = days.map(d => {
    if (d < 0) return 0.001 * Math.random();
    if (d === 0) return 0.045;
    if (d === 1) return 0.131;
    if (d === 2) return 0.082;
    if (d === 3) return 0.041;
    if (d === 4) return 0.028;
    if (d === 5) return 0.018;
    if (d === 6) return 0.012;
    if (d === 7) return 0.008;
    return Math.max(0, 0.012 - d * 0.0006);
  });
  // USDT: inverse — slight premium spike as flight asset
  const usdt = days.map(d => {
    if (d < 0) return 0.001 * Math.random();
    if (d === 0) return 0.006;
    if (d === 1) return 0.018;
    if (d === 2) return 0.012;
    if (d === 3) return 0.008;
    return Math.max(0, 0.005 - d * 0.0002);
  });
  // DAI: sympathy move (USDC-backed exposure)
  const dai = days.map(d => {
    if (d < 0) return 0.001 * Math.random();
    if (d === 0) return 0.025;
    if (d === 1) return 0.076;
    if (d === 2) return 0.044;
    if (d === 3) return 0.022;
    if (d === 4) return 0.014;
    return Math.max(0, 0.010 - d * 0.0004);
  });
  return { days, usdc, usdt, dai };
}

function generateGARCH() {
  const days = [];
  const start = new Date(2023, 4, 1);
  for (let i = 0; i < 1095; i++) {
    const d = new Date(start.getTime() + i * 86400000);
    days.push(d.toISOString().slice(0, 10));
  }
  // Conditional volatility series with known shock points
  const shocks = new Set();
  // Random small shocks
  for (let i = 0; i < 30; i++) shocks.add(Math.floor(Math.random() * 1095));
  // Major shock around SVB (March 2023 was before window start, so simulate later mini-events)
  shocks.add(180); shocks.add(425); shocks.add(670); shocks.add(890);

  let sigUsdt = 0.0005;
  let sigUsdc = 0.0008;
  const usdt = [], usdc = [];
  for (let i = 0; i < 1095; i++) {
    if (shocks.has(i)) {
      sigUsdt = Math.min(0.012, sigUsdt + 0.003 * (0.5 + Math.random()));
      sigUsdc = Math.min(0.018, sigUsdc + 0.004 * (0.5 + Math.random()));
    } else {
      sigUsdt = 0.95 * sigUsdt + 0.05 * 0.0005;
      sigUsdc = 0.94 * sigUsdc + 0.06 * 0.0008;
    }
    usdt.push(sigUsdt);
    usdc.push(sigUsdc);
  }
  // Downsample for chart
  const sample = [], lblSample = [], usdcS = [], usdtS = [];
  for (let i = 0; i < days.length; i += 7) {
    sample.push(days[i]);
    usdcS.push(usdc[i]);
    usdtS.push(usdt[i]);
    const d = new Date(days[i]);
    lblSample.push(d.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }));
  }
  return { labels: lblSample, usdt: usdtS, usdc: usdcS };
}

/* ── Chart constructors ─────────────────────────────────────────── */

function chartSupplyStack(ctx) {
  const { months, usdt, usdc, dai, pyusd, fdusd } = generateSupply();
  const grad = (ctx, color, alpha) => {
    const g = ctx.createLinearGradient(0, 0, 0, 320);
    g.addColorStop(0, color + alpha);
    g.addColorStop(1, color + '00');
    return g;
  };
  return new Chart(ctx, {
    type: 'line',
    data: {
      labels: months,
      datasets: [
        { label: 'USDT',  data: usdt,  borderColor: PALETTE.usdt,  backgroundColor: (c) => grad(c.chart.ctx, PALETTE.usdt, 'CC'),  fill: true, tension: 0.32, borderWidth: 0, pointRadius: 0 },
        { label: 'USDC',  data: usdc,  borderColor: PALETTE.usdc,  backgroundColor: (c) => grad(c.chart.ctx, PALETTE.usdc, 'CC'),  fill: true, tension: 0.32, borderWidth: 0, pointRadius: 0 },
        { label: 'DAI',   data: dai,   borderColor: PALETTE.dai,   backgroundColor: (c) => grad(c.chart.ctx, PALETTE.dai, 'CC'),   fill: true, tension: 0.32, borderWidth: 0, pointRadius: 0 },
        { label: 'PYUSD', data: pyusd, borderColor: PALETTE.pyusd, backgroundColor: (c) => grad(c.chart.ctx, PALETTE.pyusd, 'CC'), fill: true, tension: 0.32, borderWidth: 0, pointRadius: 0 },
        { label: 'FDUSD', data: fdusd, borderColor: PALETTE.fdusd, backgroundColor: (c) => grad(c.chart.ctx, PALETTE.fdusd, 'CC'), fill: true, tension: 0.32, borderWidth: 0, pointRadius: 0 },
      ],
    },
    options: {
      ...COMMON_OPTS,
      scales: {
        ...COMMON_OPTS.scales,
        y: {
          ...COMMON_OPTS.scales.y,
          stacked: true,
          ticks: {
            ...COMMON_OPTS.scales.y.ticks,
            callback: (v) => '$' + (v / 1000).toFixed(0) + 'B',
          },
        },
        x: { ...COMMON_OPTS.scales.x, ticks: { ...COMMON_OPTS.scales.x.ticks, maxRotation: 0, autoSkip: true, maxTicksLimit: 12 } },
      },
      plugins: {
        ...COMMON_OPTS.plugins,
        tooltip: {
          ...COMMON_OPTS.plugins.tooltip,
          callbacks: {
            label: (ctx) => ctx.dataset.label + ': $' + (ctx.parsed.y / 1000).toFixed(1) + 'B',
          },
        },
      },
    },
  });
}

function chartHHI(ctx) {
  const months = monthLabels();
  const hhi = generateHHI();
  return new Chart(ctx, {
    type: 'line',
    data: {
      labels: months,
      datasets: [{
        label: 'HHI',
        data: hhi,
        borderColor: PALETTE.asset,
        backgroundColor: (c) => {
          const g = c.chart.ctx.createLinearGradient(0, 0, 0, 320);
          g.addColorStop(0, 'rgba(34, 211, 238, 0.4)');
          g.addColorStop(1, 'rgba(34, 211, 238, 0)');
          return g;
        },
        tension: 0.36,
        fill: true,
        borderWidth: 2,
        pointRadius: 0,
        pointHoverRadius: 5,
      }],
    },
    options: {
      ...COMMON_OPTS,
      scales: {
        ...COMMON_OPTS.scales,
        y: {
          ...COMMON_OPTS.scales.y,
          min: 0.4, max: 0.6,
          ticks: { ...COMMON_OPTS.scales.y.ticks, callback: (v) => v.toFixed(2) },
        },
        x: { ...COMMON_OPTS.scales.x, ticks: { ...COMMON_OPTS.scales.x.ticks, maxRotation: 0, autoSkip: true, maxTicksLimit: 10 } },
      },
      plugins: {
        ...COMMON_OPTS.plugins,
        annotation: {
          annotations: {
            concentrated: { type: 'line', yMin: 0.5, yMax: 0.5, borderColor: 'rgba(251, 191, 36, 0.5)', borderWidth: 1, borderDash: [4, 4] },
          },
        },
      },
    },
  });
}

function chartEventStudy(ctx) {
  const { days, usdc, usdt, dai } = generateEventStudy();
  return new Chart(ctx, {
    type: 'line',
    data: {
      labels: days.map((d) => (d === 0 ? 'E' : (d > 0 ? '+' + d : d.toString()))),
      datasets: [
        { label: 'USDC', data: usdc, borderColor: PALETTE.usdc, backgroundColor: 'rgba(39, 117, 202, 0.12)', borderWidth: 2.5, tension: 0.28, pointRadius: 0, pointHoverRadius: 5, fill: true },
        { label: 'USDT', data: usdt, borderColor: PALETTE.usdt, backgroundColor: 'rgba(38, 161, 123, 0.05)', borderWidth: 2.5, tension: 0.28, pointRadius: 0, pointHoverRadius: 5, fill: false },
        { label: 'DAI',  data: dai,  borderColor: PALETTE.dai,  backgroundColor: 'rgba(245, 172, 55, 0.05)', borderWidth: 2.5, tension: 0.28, pointRadius: 0, pointHoverRadius: 5, fill: false, borderDash: [6, 4] },
      ],
    },
    options: {
      ...COMMON_OPTS,
      scales: {
        ...COMMON_OPTS.scales,
        y: {
          ...COMMON_OPTS.scales.y,
          ticks: { ...COMMON_OPTS.scales.y.ticks, callback: (v) => (v * 100).toFixed(1) + '%' },
          title: { display: true, text: '| Price − $1 |', color: PALETTE.text, font: { family: 'JetBrains Mono', size: 11 } },
        },
        x: {
          ...COMMON_OPTS.scales.x,
          title: { display: true, text: 'Business days from event', color: PALETTE.text, font: { family: 'JetBrains Mono', size: 11 } },
        },
      },
      plugins: {
        ...COMMON_OPTS.plugins,
        tooltip: {
          ...COMMON_OPTS.plugins.tooltip,
          callbacks: { label: (c) => c.dataset.label + ': ' + (c.parsed.y * 100).toFixed(2) + '%' },
        },
      },
    },
  });
}

function chartGARCH(ctx) {
  const { labels, usdt, usdc } = generateGARCH();
  return new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label: 'USDC σₜ', data: usdc, borderColor: PALETTE.usdc, backgroundColor: 'rgba(39, 117, 202, 0.18)', borderWidth: 1.8, tension: 0.28, pointRadius: 0, fill: true },
        { label: 'USDT σₜ', data: usdt, borderColor: PALETTE.usdt, backgroundColor: 'rgba(38, 161, 123, 0.10)', borderWidth: 1.8, tension: 0.28, pointRadius: 0, fill: true },
      ],
    },
    options: {
      ...COMMON_OPTS,
      scales: {
        ...COMMON_OPTS.scales,
        y: {
          ...COMMON_OPTS.scales.y,
          ticks: { ...COMMON_OPTS.scales.y.ticks, callback: (v) => (v * 100).toFixed(2) + '%' },
        },
        x: {
          ...COMMON_OPTS.scales.x,
          ticks: { ...COMMON_OPTS.scales.x.ticks, maxRotation: 0, autoSkip: true, maxTicksLimit: 12 },
        },
      },
    },
  });
}

function chartDualRegression(ctx) {
  return new Chart(ctx, {
    type: 'bar',
    data: {
      labels: ['β₁ BTC return', 'β₂ VIX', 'β₃ DTB3', 'β₄ Crisis dummy'],
      datasets: [
        {
          label: 'Asset side (Δ log Mcap)',
          data: [0.082, 0.218, -0.346, 0.155],
          backgroundColor: 'rgba(34, 211, 238, 0.7)',
          borderColor: PALETTE.asset,
          borderWidth: 1.5,
          borderRadius: 4,
        },
        {
          label: 'Payment side (Δ log Volume)',
          data: [0.412, 0.022, -0.018, 0.064],
          backgroundColor: 'rgba(251, 191, 36, 0.7)',
          borderColor: PALETTE.payment,
          borderWidth: 1.5,
          borderRadius: 4,
        },
      ],
    },
    options: {
      ...COMMON_OPTS,
      indexAxis: 'y',
      scales: {
        x: {
          ...COMMON_OPTS.scales.x,
          ticks: { ...COMMON_OPTS.scales.x.ticks, callback: (v) => v.toFixed(2) },
          title: { display: true, text: 'Coefficient estimate (β)', color: PALETTE.text, font: { family: 'JetBrains Mono', size: 11 } },
        },
        y: { ...COMMON_OPTS.scales.y, ticks: { ...COMMON_OPTS.scales.y.ticks, font: { family: 'JetBrains Mono', size: 12 } } },
      },
      plugins: {
        ...COMMON_OPTS.plugins,
        legend: {
          display: true,
          position: 'top',
          align: 'end',
          labels: {
            color: PALETTE.text,
            font: { family: 'JetBrains Mono', size: 11 },
            usePointStyle: true,
            pointStyle: 'rectRounded',
            padding: 18,
          },
        },
      },
    },
  });
}

function chartPegDistribution(ctx) {
  const labels = ['<0.05%', '0.05-0.1%', '0.1-0.25%', '0.25-0.5%', '0.5-1%', '1-2%', '2-5%', '>5%'];
  return new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [
        { label: 'USDT', data: [820, 142, 76, 28, 11, 4, 1, 0], backgroundColor: PALETTE.usdt, borderRadius: 3, borderSkipped: false },
        { label: 'USDC', data: [712, 168, 92, 41, 23, 12, 4, 2], backgroundColor: PALETTE.usdc, borderRadius: 3, borderSkipped: false },
        { label: 'DAI',  data: [684, 198, 118, 52, 19, 9, 2, 1], backgroundColor: PALETTE.dai, borderRadius: 3, borderSkipped: false },
      ],
    },
    options: {
      ...COMMON_OPTS,
      scales: {
        ...COMMON_OPTS.scales,
        y: {
          ...COMMON_OPTS.scales.y,
          type: 'logarithmic',
          ticks: { ...COMMON_OPTS.scales.y.ticks, callback: (v) => v },
          title: { display: true, text: 'Days (log scale)', color: PALETTE.text, font: { family: 'JetBrains Mono', size: 11 } },
        },
        x: { ...COMMON_OPTS.scales.x, title: { display: true, text: 'Absolute deviation from $1', color: PALETTE.text, font: { family: 'JetBrains Mono', size: 11 } } },
      },
      plugins: {
        ...COMMON_OPTS.plugins,
        legend: {
          display: true,
          position: 'top',
          align: 'end',
          labels: { color: PALETTE.text, font: { family: 'JetBrains Mono', size: 11 }, usePointStyle: true, padding: 16 },
        },
      },
    },
  });
}

window.addEventListener('load', () => {
  if (typeof Chart === 'undefined') return;
  const m = (id, fn) => {
    const el = document.getElementById(id);
    if (el) fn(el.getContext('2d'));
  };
  m('chartSupply', chartSupplyStack);
  m('chartHHI', chartHHI);
  m('chartEvent', chartEventStudy);
  m('chartGARCH', chartGARCH);
  m('chartRegression', chartDualRegression);
  m('chartPegDist', chartPegDistribution);
});
