// ============================================================
// DATA
// ============================================================
const activities = [
  { date: '2026-07-15', route: 'Ruta del Parque', distance: 8.2, duration: '42:15', pace: '5:09', hr: 148, elevation: 85 },
  { date: '2026-07-14', route: 'Circuito urbano Norte', distance: 10.5, duration: '55:30', pace: '5:17', hr: 155, elevation: 120 },
  { date: '2026-07-13', route: 'Trail Montaña Verde', distance: 12.0, duration: '1:10:45', pace: '5:54', hr: 162, elevation: 340 },
  { date: '2026-07-12', route: 'Ruta del Lago', distance: 6.8, duration: '34:00', pace: '5:00', hr: 142, elevation: 45 },
  { date: '2026-07-11', route: 'Intervalos Pista', distance: 7.5, duration: '36:45', pace: '4:54', hr: 168, elevation: 10 },
  { date: '2026-07-10', route: 'Recuperación Costa', distance: 5.0, duration: '28:00', pace: '5:36', hr: 132, elevation: 30 },
  { date: '2026-07-09', route: 'Tempo Run Centro', distance: 9.3, duration: '47:30', pace: '5:06', hr: 158, elevation: 65 },
  { date: '2026-07-08', route: 'Larga Distancia Sur', distance: 15.0, duration: '1:22:30', pace: '5:30', hr: 152, elevation: 210 },
  { date: '2026-07-07', route: 'Sprint Aeropuerto', distance: 4.0, duration: '18:20', pace: '4:35', hr: 175, elevation: 5 },
  { date: '2026-07-06', route: 'Fartlek Bosque', distance: 8.8, duration: '45:00', pace: '5:07', hr: 160, elevation: 95 },
  { date: '2026-07-05', route: 'Rodaje Ligero', distance: 5.5, duration: '29:15', pace: '5:19', hr: 138, elevation: 40 },
  { date: '2026-07-04', route: 'Subida El Castillo', distance: 7.0, duration: '40:30', pace: '5:47', hr: 170, elevation: 280 },
];

const weeklyData = [
  { week: 'Lun', distance: 8.2, time: 42 },
  { week: 'Mar', distance: 10.5, time: 55 },
  { week: 'Mié', distance: 12.0, time: 70 },
  { week: 'Jue', distance: 6.8, time: 34 },
  { week: 'Vie', distance: 7.5, time: 37 },
  { week: 'Sáb', distance: 5.0, time: 28 },
  { week: 'Dom', distance: 9.3, time: 47 },
];

const hrZones = [
  { zone: 'Zona 1', name: 'Recuperación', min: 90, max: 110, minutes: 25, color: '#40c4ff' },
  { zone: 'Zona 2', name: 'Aeróbico', min: 110, max: 130, minutes: 45, color: '#00e676' },
  { zone: 'Zona 3', name: 'Tempo', min: 130, max: 150, minutes: 60, color: '#ffd740' },
  { zone: 'Zona 4', name: 'Umbral', min: 150, max: 170, minutes: 40, color: '#ff9100' },
  { zone: 'Zona 5', name: 'VO2 Max', min: 170, max: 195, minutes: 15, color: '#ff5252' },
];

const paceDistribution = [
  { range: '4:00-4:30', count: 3 },
  { range: '4:30-5:00', count: 5 },
  { range: '5:00-5:20', count: 8 },
  { range: '5:20-5:40', count: 6 },
  { range: '5:40-6:00', count: 4 },
  { range: '6:00+', count: 2 },
];

const elevationProfile = [
  10, 25, 40, 60, 80, 120, 180, 250, 310, 340, 320, 280, 240, 200, 180, 160, 140, 120, 100, 85, 70, 55, 40, 30, 20, 15, 10,
];

// ============================================================
// HELPERS
// ============================================================
function parseDuration(str) {
  if (str.includes(':')) {
    const parts = str.split(':');
    if (parts.length === 3) return parseInt(parts[0]) * 60 + parseInt(parts[1]) + parseInt(parts[2]) / 60;
    return parseInt(parts[0]) + parseInt(parts[1]) / 60;
  }
  return parseFloat(str);
}

function formatMinutes(min) {
  const m = Math.floor(min);
  const s = Math.round((min - m) * 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function formatDate(d) {
  const date = new Date(d + 'T00:00:00');
  return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
}

// ============================================================
// SUMMARY CARDS
// ============================================================
function renderSummaryCards() {
  const totalDistance = activities.reduce((a, b) => a + b.distance, 0);
  const totalTimeMin = activities.reduce((a, b) => a + parseDuration(b.duration), 0);
  const avgPaceMin = totalTimeMin / totalDistance;
  const avgHR = Math.round(activities.reduce((a, b) => a + b.hr, 0) / activities.length);
  const totalElevation = activities.reduce((a, b) => a + b.elevation, 0);
  const avgDistance = (totalDistance / activities.length).toFixed(1);

  const cards = [
    {
      label: 'Distancia Total',
      value: totalDistance.toFixed(1) + ' km',
      sub: `${activities.length} actividades`,
      accent: 'var(--accent-green)',
      bgColor: 'rgba(0, 230, 118, 0.12)',
      icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#00e676" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`
    },
    {
      label: 'Promedio Pace',
      value: formatMinutes(avgPaceMin) + ' /km',
      sub: `Rango: 4:35 - 5:54`,
      accent: 'var(--accent-purple)',
      bgColor: 'rgba(124, 77, 255, 0.12)',
      icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#7c4dff" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`
    },
    {
      label: 'Promedio HR',
      value: avgHR + ' bpm',
      sub: `Máx: 175 bpm`,
      accent: 'var(--accent-red)',
      bgColor: 'rgba(255, 82, 82, 0.12)',
      icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#ff5252" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`
    },
    {
      label: 'Tiempo Total',
      value: formatMinutes(totalTimeMin),
      sub: `${avgDistance} km promedio`,
      accent: 'var(--accent-blue)',
      bgColor: 'rgba(64, 196, 255, 0.12)',
      icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#40c4ff" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`
    },
  ];

  const container = document.getElementById('summaryCards');
  container.innerHTML = cards.map(c => `
    <div class="summary-card" style="--card-accent: ${c.accent}">
      <div class="card-icon" style="background: ${c.bgColor};">
        ${c.icon}
      </div>
      <div class="card-info">
        <div class="card-label">${c.label}</div>
        <div class="card-value">${c.value}</div>
        <div class="card-sub positive">${c.sub}</div>
      </div>
    </div>
  `).join('');
}

// ============================================================
// CANVAS HELPERS
// ============================================================
function getCanvasCtx(id) {
  const canvas = document.getElementById(id);
  const ctx = canvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = canvas.getBoundingClientRect();
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  ctx.scale(dpr, dpr);
  return { ctx, w: rect.width, h: rect.height };
}

function drawGrid(ctx, w, h, left, right, top, bottom, rows, cols) {
  ctx.strokeStyle = 'rgba(42,53,80,0.4)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= rows; i++) {
    const y = top + (i / rows) * (h - top - bottom);
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(w - right, y);
    ctx.stroke();
  }
}

// ============================================================
// WEEKLY CHART
// ============================================================
function drawWeeklyChart() {
  const { ctx, w, h } = getCanvasCtx('weeklyChart');
  const pad = { top: 20, right: 20, bottom: 40, left: 50 };
  const chartW = w - pad.left - pad.right;
  const chartH = h - pad.top - pad.bottom;
  const maxDist = Math.max(...weeklyData.map(d => d.distance)) + 2;

  drawGrid(ctx, w, h, pad.left, pad.right, pad.top, pad.bottom, 4, 0);

  // Y axis labels
  ctx.fillStyle = '#5a6478';
  ctx.font = '11px -apple-system, sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const val = (maxDist * (1 - i / 4)).toFixed(0);
    const y = pad.top + (i / 4) * chartH;
    ctx.fillText(val + ' km', pad.left - 8, y + 4);
  }

  // Bars
  const barW = chartW / weeklyData.length * 0.5;
  const gap = chartW / weeklyData.length;

  weeklyData.forEach((d, i) => {
    const x = pad.left + i * gap + (gap - barW) / 2;
    const barH = (d.distance / maxDist) * chartH;
    const y = pad.top + chartH - barH;

    // Gradient bar
    const grad = ctx.createLinearGradient(x, y, x, pad.top + chartH);
    grad.addColorStop(0, '#00e676');
    grad.addColorStop(1, '#00e67633');
    ctx.fillStyle = grad;
    roundRect(ctx, x, y, barW, barH, 4);

    // Time on top
    ctx.fillStyle = '#f0f4ff';
    ctx.font = 'bold 11px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(d.time + 'm', x + barW / 2, y - 6);

    // Day label
    ctx.fillStyle = '#8892a8';
    ctx.font = '12px -apple-system, sans-serif';
    ctx.fillText(d.week, x + barW / 2, h - pad.bottom + 20);
  });
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
  ctx.fill();
}

// ============================================================
// HR ZONES CHART (Donut)
// ============================================================
function drawHRZonesChart() {
  const { ctx, w, h } = getCanvasCtx('hrZonesChart');
  const total = hrZones.reduce((a, b) => a + b.minutes, 0);
  const cx = w * 0.35;
  const cy = h * 0.5;
  const outerR = Math.min(cx - 20, cy - 20, 100);
  const innerR = outerR * 0.6;
  let startAngle = -Math.PI / 2;

  hrZones.forEach(z => {
    const sweep = (z.minutes / total) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, startAngle, startAngle + sweep);
    ctx.arc(cx, cy, innerR, startAngle + sweep, startAngle, true);
    ctx.closePath();
    ctx.fillStyle = z.color;
    ctx.fill();
    startAngle += sweep;
  });

  // Center text
  ctx.fillStyle = '#f0f4ff';
  ctx.font = 'bold 22px -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(total + 'm', cx, cy - 2);
  ctx.font = '11px -apple-system, sans-serif';
  ctx.fillStyle = '#8892a8';
  ctx.fillText('Total HR', cx, cy + 16);

  // Legend
  const lx = w * 0.68;
  let ly = 24;
  hrZones.forEach(z => {
    ctx.fillStyle = z.color;
    roundRect(ctx, lx, ly, 10, 10, 2);
    ctx.fillStyle = '#f0f4ff';
    ctx.font = 'bold 12px -apple-system, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(z.zone, lx + 16, ly + 9);
    ctx.fillStyle = '#8892a8';
    ctx.font = '11px -apple-system, sans-serif';
    ctx.fillText(z.name, lx + 16, ly + 25);
    ctx.fillStyle = '#f0f4ff';
    ctx.font = 'bold 13px -apple-system, sans-serif';
    ctx.fillText(z.minutes + 'm', lx + 16, ly + 41);
    ctx.fillStyle = '#5a6478';
    ctx.font = '10px -apple-system, sans-serif';
    ctx.fillText(((z.minutes / total) * 100).toFixed(0) + '%', lx + 48, ly + 41);
    ly += 56;
  });
}

// ============================================================
// PACE DISTRIBUTION CHART
// ============================================================
function drawPaceChart() {
  const { ctx, w, h } = getCanvasCtx('paceChart');
  const pad = { top: 16, right: 16, bottom: 44, left: 36 };
  const chartW = w - pad.left - pad.right;
  const chartH = h - pad.top - pad.bottom;
  const maxCount = Math.max(...paceDistribution.map(d => d.count));
  const barW = chartW / paceDistribution.length * 0.65;
  const gap = chartW / paceDistribution.length;

  drawGrid(ctx, w, h, pad.left, pad.right, pad.top, pad.bottom, 3, 0);

  // Y labels
  ctx.fillStyle = '#5a6478';
  ctx.font = '10px -apple-system, sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 3; i++) {
    const val = Math.round(maxCount * (1 - i / 3));
    const y = pad.top + (i / 3) * chartH;
    ctx.fillText(val, pad.left - 6, y + 3);
  }

  const colors = ['#7c4dff', '#9c7cff', '#7c4dff', '#9c7cff', '#7c4dff', '#9c7cff'];

  paceDistribution.forEach((d, i) => {
    const x = pad.left + i * gap + (gap - barW) / 2;
    const barH = (d.count / maxCount) * chartH;
    const y = pad.top + chartH - barH;

    const grad = ctx.createLinearGradient(x, y, x, pad.top + chartH);
    grad.addColorStop(0, colors[i]);
    grad.addColorStop(1, colors[i] + '22');
    ctx.fillStyle = grad;
    roundRect(ctx, x, y, barW, barH, 4);

    // Count on top
    ctx.fillStyle = '#f0f4ff';
    ctx.font = 'bold 11px -apple-system, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(d.count, x + barW / 2, y - 6);

    // Range label
    ctx.fillStyle = '#8892a8';
    ctx.font = '10px -apple-system, sans-serif';
    ctx.save();
    ctx.translate(x + barW / 2, h - pad.bottom + 14);
    ctx.fillText(d.range, 0, 0);
    ctx.restore();
  });
}

// ============================================================
// ELEVATION CHART
// ============================================================
function drawElevationChart() {
  const { ctx, w, h } = getCanvasCtx('elevationChart');
  const pad = { top: 16, right: 16, bottom: 30, left: 50 };
  const chartW = w - pad.left - pad.right;
  const chartH = h - pad.top - pad.bottom;
  const maxElev = Math.max(...elevationProfile) + 30;

  drawGrid(ctx, w, h, pad.left, pad.right, pad.top, pad.bottom, 4, 0);

  // Y labels
  ctx.fillStyle = '#5a6478';
  ctx.font = '10px -apple-system, sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const val = Math.round(maxElev * (1 - i / 4));
    const y = pad.top + (i / 4) * chartH;
    ctx.fillText(val + 'm', pad.left - 8, y + 3);
  }

  // Area fill
  const points = elevationProfile.map((v, i) => ({
    x: pad.left + (i / (elevationProfile.length - 1)) * chartW,
    y: pad.top + chartH - (v / maxElev) * chartH,
  }));

  const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + chartH);
  grad.addColorStop(0, 'rgba(255, 145, 0, 0.35)');
  grad.addColorStop(1, 'rgba(255, 145, 0, 0.02)');

  ctx.beginPath();
  ctx.moveTo(points[0].x, pad.top + chartH);
  ctx.lineTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const cpx = (prev.x + curr.x) / 2;
    ctx.bezierCurveTo(cpx, prev.y, cpx, curr.y, curr.x, curr.y);
  }
  ctx.lineTo(points[points.length - 1].x, pad.top + chartH);
  ctx.closePath();
  ctx.fillStyle = grad;
  ctx.fill();

  // Line
  ctx.beginPath();
  ctx.moveTo(points[0].x, points[0].y);
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const curr = points[i];
    const cpx = (prev.x + curr.x) / 2;
    ctx.bezierCurveTo(cpx, prev.y, cpx, curr.y, curr.x, curr.y);
  }
  ctx.strokeStyle = '#ff9100';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Peak marker
  const peakIdx = elevationProfile.indexOf(Math.max(...elevationProfile));
  const peak = points[peakIdx];
  ctx.beginPath();
  ctx.arc(peak.x, peak.y, 5, 0, Math.PI * 2);
  ctx.fillStyle = '#ff9100';
  ctx.fill();
  ctx.strokeStyle = '#0a0e17';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#f0f4ff';
  ctx.font = 'bold 11px -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(elevationProfile[peakIdx] + 'm', peak.x, peak.y - 12);
}

// ============================================================
// ACTIVITIES TABLE
// ============================================================
function renderTable() {
  const tbody = document.getElementById('activitiesBody');
  tbody.innerHTML = activities.map(a => `
    <tr>
      <td>${formatDate(a.date)}</td>
      <td><span class="route-name">${a.route}</span></td>
      <td><span class="distance-val">${a.distance} km</span></td>
      <td><span class="duration-val">${a.duration}</span></td>
      <td><span class="pace-val">${a.pace} /km</span></td>
      <td><span class="hr-val">${a.hr} bpm</span></td>
      <td><span class="elev-val">+${a.elevation}m</span></td>
    </tr>
  `).join('');
}

// ============================================================
// PERIOD SELECTOR
// ============================================================
document.querySelectorAll('.period-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.period-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
  });
});

// ============================================================
// INIT
// ============================================================
function init() {
  renderSummaryCards();
  renderTable();
  drawWeeklyChart();
  drawHRZonesChart();
  drawPaceChart();
  drawElevationChart();
}

window.addEventListener('load', init);
window.addEventListener('resize', () => {
  drawWeeklyChart();
  drawHRZonesChart();
  drawPaceChart();
  drawElevationChart();
});
