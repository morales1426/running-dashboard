// ============================================================
// DATA — default activities (used if localStorage is empty)
// ============================================================
const defaultActivities = [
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

let activities = loadActivities();
let currentSort = { field: null, asc: true };
let currentPeriod = 'all';

// ============================================================
// LOCALSTORAGE
// ============================================================
function loadActivities() {
  try {
    const stored = localStorage.getItem('running_activities');
    if (stored) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch (e) { /* ignore */ }
  return [...defaultActivities];
}

function saveActivities() {
  localStorage.setItem('running_activities', JSON.stringify(activities));
}

// ============================================================
// HELPERS
// ============================================================
function parseDuration(str) {
  if (typeof str === 'number') return str;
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

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('visible');
  setTimeout(() => t.classList.remove('visible'), 2800);
}

// ============================================================
// FILTER BY PERIOD
// ============================================================
function getFilteredActivities() {
  if (currentPeriod === 'all') return [...activities];
  const days = currentPeriod === 'week' ? 7 : 30;
  const cutoff = daysAgo(days);
  return activities.filter(a => a.date >= cutoff);
}

// ============================================================
// SUMMARY CARDS
// ============================================================
function renderSummaryCards() {
  const filtered = getFilteredActivities();
  if (filtered.length === 0) {
    document.getElementById('summaryCards').innerHTML = '<p style="color:var(--text-muted);grid-column:1/-1;text-align:center;padding:48px 0;font-size:0.95rem;">No hay actividades en este período.</p>';
    return;
  }

  const totalDistance = filtered.reduce((a, b) => a + b.distance, 0);
  const totalTimeMin = filtered.reduce((a, b) => a + parseDuration(b.duration), 0);
  const avgPaceMin = totalTimeMin / totalDistance;
  const avgHR = Math.round(filtered.reduce((a, b) => a + b.hr, 0) / filtered.length);
  const avgDistance = (totalDistance / filtered.length).toFixed(1);

  const weeklyGoal = 50;
  const distPercent = Math.min((totalDistance / weeklyGoal) * 100, 100);

  const cards = [
    {
      label: 'Distancia Total',
      value: totalDistance.toFixed(1) + ' km',
      raw: totalDistance,
      unit: ' km',
      decimals: 1,
      sub: `${filtered.length} actividades`,
      accent: 'var(--accent-green)',
      accentGlow: '#00e676',
      bgColor: 'rgba(0, 230, 118, 0.1)',
      progress: distPercent,
      color: '#00e676',
      icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#00e676" stroke-width="2"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`
    },
    {
      label: 'Promedio Pace',
      value: formatMinutes(avgPaceMin) + ' /km',
      raw: avgPaceMin,
      unit: ' /km',
      sub: `Rango: 4:35 - 5:54`,
      accent: 'var(--accent-purple)',
      accentGlow: '#7c4dff',
      bgColor: 'rgba(124, 77, 255, 0.1)',
      progress: Math.max(0, 100 - ((avgPaceMin - 4.5) / 2) * 100),
      color: '#7c4dff',
      icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#7c4dff" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`
    },
    {
      label: 'Promedio HR',
      value: avgHR + ' bpm',
      raw: avgHR,
      unit: ' bpm',
      decimals: 0,
      sub: `Máx: ${Math.max(...filtered.map(a => a.hr))} bpm`,
      accent: 'var(--accent-red)',
      accentGlow: '#ff5252',
      bgColor: 'rgba(255, 82, 82, 0.1)',
      progress: (avgHR / 190) * 100,
      color: '#ff5252',
      icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#ff5252" stroke-width="2"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>`
    },
    {
      label: 'Tiempo Total',
      value: formatMinutes(totalTimeMin),
      raw: totalTimeMin,
      sub: `${avgDistance} km promedio`,
      accent: 'var(--accent-blue)',
      accentGlow: '#40c4ff',
      bgColor: 'rgba(64, 196, 255, 0.1)',
      progress: (totalTimeMin / 600) * 100,
      color: '#40c4ff',
      icon: `<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="#40c4ff" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>`
    },
  ];

  const container = document.getElementById('summaryCards');
  container.innerHTML = cards.map(c => `
    <div class="summary-card" style="--card-accent: ${c.accent}; --card-accent-glow: ${c.accentGlow}">
      <div class="card-icon" style="background: ${c.bgColor};">
        ${c.icon}
      </div>
      <div class="card-info">
        <div class="card-label">${c.label}</div>
        <div class="card-value" data-target="${c.raw}" data-unit="${c.unit || ''}" data-decimals="${c.decimals ?? 1}">${c.value}</div>
        <div class="card-sub positive">${c.sub}</div>
      </div>
      <svg class="card-ring" viewBox="0 0 44 44" width="44" height="44" aria-hidden="true">
        <circle cx="22" cy="22" r="18" fill="none" stroke="rgba(255,255,255,0.04)" stroke-width="3.5"/>
        <circle cx="22" cy="22" r="18" fill="none" stroke="${c.color}" stroke-width="3.5"
          stroke-dasharray="${2 * Math.PI * 18}"
          stroke-dashoffset="${2 * Math.PI * 18 * (1 - Math.min(c.progress, 100) / 100)}"
          stroke-linecap="round"
          transform="rotate(-90 22 22)"
          style="transition: stroke-dashoffset 1.2s cubic-bezier(0.16, 1, 0.3, 1) 0.5s;"
        />
      </svg>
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

function drawGrid(ctx, w, h, left, right, top, bottom, rows) {
  ctx.strokeStyle = 'rgba(30, 45, 72, 0.5)';
  ctx.lineWidth = 1;
  for (let i = 0; i <= rows; i++) {
    const y = top + (i / rows) * (h - top - bottom);
    ctx.beginPath();
    ctx.moveTo(left, y);
    ctx.lineTo(w - right, y);
    ctx.stroke();
  }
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
// WEEKLY CHART
// ============================================================
function getWeeklyData() {
  const filtered = getFilteredActivities();
  const byDay = {};
  const dayNames = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    byDay[key] = { week: dayNames[d.getDay()], distance: 0, time: 0, count: 0 };
  }
  filtered.forEach(a => {
    if (byDay[a.date]) {
      byDay[a.date].distance += a.distance;
      byDay[a.date].time += parseDuration(a.duration);
      byDay[a.date].count++;
    }
  });
  return Object.values(byDay);
}

function drawWeeklyChart(progress = 1) {
  const { ctx, w, h } = getCanvasCtx('weeklyChart');
  const data = getWeeklyData();
  const pad = { top: 20, right: 20, bottom: 40, left: 50 };
  const chartW = w - pad.left - pad.right;
  const chartH = h - pad.top - pad.bottom;
  const maxDist = Math.max(...data.map(d => d.distance), 1) + 2;

  drawGrid(ctx, w, h, pad.left, pad.right, pad.top, pad.bottom, 4);

  ctx.fillStyle = '#4a5568';
  ctx.font = '11px "DM Sans", sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const val = (maxDist * (1 - i / 4)).toFixed(0);
    const y = pad.top + (i / 4) * chartH;
    ctx.fillText(val + ' km', pad.left - 8, y + 4);
  }

  const barW = chartW / data.length * 0.5;
  const gap = chartW / data.length;

  data.forEach((d, i) => {
    const x = pad.left + i * gap + (gap - barW) / 2;
    const barH = (d.distance / maxDist) * chartH * progress;
    const y = pad.top + chartH - barH;

    const grad = ctx.createLinearGradient(x, y, x, pad.top + chartH);
    grad.addColorStop(0, '#00e676');
    grad.addColorStop(1, 'rgba(0, 230, 118, 0.15)');
    ctx.fillStyle = grad;
    roundRect(ctx, x, y, barW, barH, 5);

    if (progress >= 0.95) {
      ctx.fillStyle = '#eef2ff';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(Math.round(d.time) + 'm', x + barW / 2, y - 6);
    }

    ctx.fillStyle = '#8892a8';
    ctx.font = '12px "DM Sans", sans-serif';
    ctx.fillText(d.week, x + barW / 2, h - pad.bottom + 20);
  });

  window._weeklyData = data;
  window._weeklyPad = pad;
  window._weeklyBarW = barW;
  window._weeklyGap = gap;
}

// ============================================================
// HR ZONES CHART (Donut)
// ============================================================
function drawHRZonesChart(progress = 1) {
  const { ctx, w, h } = getCanvasCtx('hrZonesChart');
  const total = hrZones.reduce((a, b) => a + b.minutes, 0);
  const cx = w * 0.35;
  const cy = h * 0.5;
  const outerR = Math.min(cx - 20, cy - 20, 100);
  const innerR = outerR * 0.6;
  let startAngle = -Math.PI / 2;

  hrZones.forEach(z => {
    const sweep = (z.minutes / total) * Math.PI * 2 * progress;
    ctx.beginPath();
    ctx.arc(cx, cy, outerR, startAngle, startAngle + sweep);
    ctx.arc(cx, cy, innerR, startAngle + sweep, startAngle, true);
    ctx.closePath();
    ctx.fillStyle = z.color;
    ctx.fill();
    startAngle += sweep;
  });

  ctx.fillStyle = '#eef2ff';
  ctx.font = 'bold 22px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(Math.round(total * progress) + 'm', cx, cy - 2);
  ctx.font = '11px "DM Sans", sans-serif';
  ctx.fillStyle = '#8892a8';
  ctx.fillText('Total HR', cx, cy + 16);

  const lx = w * 0.68;
  let ly = 24;
  hrZones.forEach(z => {
    ctx.fillStyle = z.color;
    roundRect(ctx, lx, ly, 10, 10, 2);
    ctx.fillStyle = '#eef2ff';
    ctx.font = 'bold 12px "DM Sans", sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText(z.zone, lx + 16, ly + 9);
    ctx.fillStyle = '#8892a8';
    ctx.font = '11px "DM Sans", sans-serif';
    ctx.fillText(z.name, lx + 16, ly + 25);
    ctx.fillStyle = '#eef2ff';
    ctx.font = 'bold 13px "JetBrains Mono", monospace';
    ctx.fillText(Math.round(z.minutes * progress) + 'm', lx + 16, ly + 41);
    ctx.fillStyle = '#4a5568';
    ctx.font = '10px "DM Sans", sans-serif';
    ctx.fillText(((z.minutes / total) * 100).toFixed(0) + '%', lx + 48, ly + 41);
    ly += 56;
  });
}

// ============================================================
// PACE DISTRIBUTION CHART
// ============================================================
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

function drawPaceChart(progress = 1) {
  const { ctx, w, h } = getCanvasCtx('paceChart');
  const pad = { top: 16, right: 16, bottom: 44, left: 36 };
  const chartW = w - pad.left - pad.right;
  const chartH = h - pad.top - pad.bottom;
  const maxCount = Math.max(...paceDistribution.map(d => d.count));
  const barW = chartW / paceDistribution.length * 0.65;
  const gap = chartW / paceDistribution.length;

  drawGrid(ctx, w, h, pad.left, pad.right, pad.top, pad.bottom, 3);

  ctx.fillStyle = '#4a5568';
  ctx.font = '10px "DM Sans", sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 3; i++) {
    const val = Math.round(maxCount * (1 - i / 3));
    const y = pad.top + (i / 3) * chartH;
    ctx.fillText(val, pad.left - 6, y + 3);
  }

  const colors = ['#7c4dff', '#9c7cff', '#7c4dff', '#9c7cff', '#7c4dff', '#9c7cff'];

  paceDistribution.forEach((d, i) => {
    const x = pad.left + i * gap + (gap - barW) / 2;
    const barH = (d.count / maxCount) * chartH * progress;
    const y = pad.top + chartH - barH;

    const grad = ctx.createLinearGradient(x, y, x, pad.top + chartH);
    grad.addColorStop(0, colors[i]);
    grad.addColorStop(1, colors[i] + '15');
    ctx.fillStyle = grad;
    roundRect(ctx, x, y, barW, barH, 5);

    if (progress >= 0.95) {
      ctx.fillStyle = '#eef2ff';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.fillText(d.count, x + barW / 2, y - 6);
    }

    ctx.fillStyle = '#8892a8';
    ctx.font = '10px "DM Sans", sans-serif';
    ctx.save();
    ctx.translate(x + barW / 2, h - pad.bottom + 14);
    ctx.fillText(d.range, 0, 0);
    ctx.restore();
  });

  window._paceData = paceDistribution;
  window._pacePad = pad;
  window._paceBarW = barW;
  window._paceGap = gap;
}

// ============================================================
// ELEVATION CHART
// ============================================================
function drawElevationChart(progress = 1) {
  const { ctx, w, h } = getCanvasCtx('elevationChart');
  const pad = { top: 16, right: 16, bottom: 30, left: 50 };
  const chartW = w - pad.left - pad.right;
  const chartH = h - pad.top - pad.bottom;
  const maxElev = Math.max(...elevationProfile) + 30;

  drawGrid(ctx, w, h, pad.left, pad.right, pad.top, pad.bottom, 4);

  ctx.fillStyle = '#4a5568';
  ctx.font = '10px "DM Sans", sans-serif';
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const val = Math.round(maxElev * (1 - i / 4));
    const y = pad.top + (i / 4) * chartH;
    ctx.fillText(val + 'm', pad.left - 8, y + 3);
  }

  const points = elevationProfile.map((v, i) => ({
    x: pad.left + (i / (elevationProfile.length - 1)) * chartW,
    y: pad.top + chartH - (v / maxElev) * chartH * progress,
  }));

  const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + chartH);
  grad.addColorStop(0, 'rgba(255, 145, 0, 0.3)');
  grad.addColorStop(1, 'rgba(255, 145, 0, 0.01)');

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

  if (progress >= 0.95) {
    const peakIdx = elevationProfile.indexOf(Math.max(...elevationProfile));
    const peak = points[peakIdx];
    ctx.beginPath();
    ctx.arc(peak.x, peak.y, 5, 0, Math.PI * 2);
    ctx.fillStyle = '#ff9100';
    ctx.fill();
    ctx.strokeStyle = '#080c14';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#eef2ff';
    ctx.font = 'bold 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'center';
    ctx.fillText(elevationProfile[peakIdx] + 'm', peak.x, peak.y - 12);
  }

  window._elevPoints = points;
  window._elevPad = pad;
}

// ============================================================
// TABLE with sorting
// ============================================================
function renderTable() {
  const filtered = getFilteredActivities();
  let sorted = [...filtered];

  if (currentSort.field) {
    sorted.sort((a, b) => {
      let va = a[currentSort.field];
      let vb = b[currentSort.field];
      if (currentSort.field === 'duration' || currentSort.field === 'pace') {
        va = parseDuration(va);
        vb = parseDuration(vb);
      } else if (typeof va === 'string') {
        va = va.toLowerCase();
        vb = vb.toLowerCase();
      }
      if (va < vb) return currentSort.asc ? -1 : 1;
      if (va > vb) return currentSort.asc ? 1 : -1;
      return 0;
    });
  }

  const tbody = document.getElementById('activitiesBody');
  tbody.innerHTML = sorted.map(a => `
    <tr>
      <td>${formatDate(a.date)}</td>
      <td><span class="route-name">${a.route}</span></td>
      <td><span class="distance-val">${a.distance} km</span></td>
      <td><span class="duration-val">${a.duration}</span></td>
      <td><span class="pace-val">${a.pace} /km</span></td>
      <td><span class="hr-val">${a.hr} bpm</span></td>
      <td><span class="elev-val">+${a.elevation}m</span></td>
      <td>
        <button class="delete-btn" data-date="${a.date}" data-route="${a.route}" aria-label="Eliminar actividad ${a.route} del ${formatDate(a.date)}" title="Eliminar">
          <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            <polyline points="3 6 5 6 21 6"/>
            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>
          </svg>
        </button>
      </td>
    </tr>
  `).join('');

  document.getElementById('activityCount').textContent = `${sorted.length} actividad${sorted.length !== 1 ? 'es' : ''}`;

  document.querySelectorAll('.delete-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const date = btn.dataset.date;
      const route = btn.dataset.route;
      if (confirm(`¿Eliminar "${route}" del ${formatDate(date)}?`)) {
        activities = activities.filter(a => !(a.date === date && a.route === route));
        saveActivities();
        renderAll();
        showToast('Actividad eliminada');
      }
    });
  });
}

// ============================================================
// SORT TABLE HEADERS
// ============================================================
function initTableSort() {
  document.querySelectorAll('.activities-table th[data-sort]').forEach(th => {
    th.addEventListener('click', () => {
      const field = th.dataset.sort;
      if (currentSort.field === field) {
        currentSort.asc = !currentSort.asc;
      } else {
        currentSort.field = field;
        currentSort.asc = true;
      }
      document.querySelectorAll('.activities-table th').forEach(h => {
        h.classList.remove('sort-asc', 'sort-desc');
      });
      th.classList.add(currentSort.asc ? 'sort-asc' : 'sort-desc');
      renderTable();
    });

    // Keyboard support for sorting
    th.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        th.click();
      }
    });
  });
}

// ============================================================
// TOOLTIPS
// ============================================================
function initTooltips() {
  const weeklyCanvas = document.getElementById('weeklyChart');
  const weeklyTip = document.getElementById('weeklyTooltip');

  weeklyCanvas.addEventListener('mousemove', (e) => {
    const rect = weeklyCanvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const data = window._weeklyData;
    const pad = window._weeklyPad;
    const barW = window._weeklyBarW;
    const gap = window._weeklyGap;

    if (!data || !pad) return;

    let found = false;
    data.forEach((d, i) => {
      const x = pad.left + i * gap + (gap - barW) / 2;
      if (mx >= x && mx <= x + barW && my >= pad.top && my <= pad.top + (rect.height - pad.top - pad.bottom)) {
        weeklyTip.innerHTML = `<div class="tt-label">${d.week}</div><div class="tt-value">${d.distance.toFixed(1)} km · ${Math.round(d.time)} min</div>`;
        weeklyTip.style.left = (x + barW / 2) + 'px';
        weeklyTip.style.top = (pad.top - 10) + 'px';
        weeklyTip.style.transform = 'translate(-50%, -100%)';
        weeklyTip.classList.add('visible');
        found = true;
      }
    });
    if (!found) weeklyTip.classList.remove('visible');
  });

  weeklyCanvas.addEventListener('mouseleave', () => {
    weeklyTip.classList.remove('visible');
  });

  const paceCanvas = document.getElementById('paceChart');
  const paceTip = document.getElementById('paceTooltip');

  paceCanvas.addEventListener('mousemove', (e) => {
    const rect = paceCanvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const data = window._paceData;
    const pad = window._pacePad;
    const barW = window._paceBarW;
    const gap = window._paceGap;

    if (!data || !pad) return;

    let found = false;
    data.forEach((d, i) => {
      const x = pad.left + i * gap + (gap - barW) / 2;
      if (mx >= x && mx <= x + barW && my >= pad.top && my <= pad.top + (rect.height - pad.top - pad.bottom)) {
        paceTip.innerHTML = `<div class="tt-label">${d.range} /km</div><div class="tt-value">${d.count} carreras</div>`;
        paceTip.style.left = (x + barW / 2) + 'px';
        paceTip.style.top = (pad.top - 10) + 'px';
        paceTip.style.transform = 'translate(-50%, -100%)';
        paceTip.classList.add('visible');
        found = true;
      }
    });
    if (!found) paceTip.classList.remove('visible');
  });

  paceCanvas.addEventListener('mouseleave', () => {
    paceTip.classList.remove('visible');
  });

  const elevCanvas = document.getElementById('elevationChart');
  const elevTip = document.getElementById('elevTooltip');

  elevCanvas.addEventListener('mousemove', (e) => {
    const rect = elevCanvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const points = window._elevPoints;
    const pad = window._elevPad;

    if (!points || !pad) return;

    let closest = null;
    let minDist = Infinity;
    points.forEach((p, i) => {
      const dist = Math.abs(p.x - mx);
      if (dist < minDist) { minDist = dist; closest = { ...p, idx: i }; }
    });

    if (closest && minDist < 30) {
      const km = ((closest.idx / (elevationProfile.length - 1)) * 15).toFixed(1);
      elevTip.innerHTML = `<div class="tt-label">km ${km}</div><div class="tt-value">${elevationProfile[closest.idx]}m</div>`;
      elevTip.style.left = closest.x + 'px';
      elevTip.style.top = (closest.y - 10) + 'px';
      elevTip.style.transform = 'translate(-50%, -100%)';
      elevTip.classList.add('visible');
    } else {
      elevTip.classList.remove('visible');
    }
  });

  elevCanvas.addEventListener('mouseleave', () => {
    elevTip.classList.remove('visible');
  });
}

// ============================================================
// MODAL — Add Activity (with focus trap)
// ============================================================
function initModal() {
  const overlay = document.getElementById('modalOverlay');
  const btnAdd = document.getElementById('addActivityBtn');
  const btnClose = document.getElementById('modalClose');
  const form = document.getElementById('activityForm');
  const errorsDiv = document.getElementById('formErrors');

  document.getElementById('formDate').value = new Date().toISOString().slice(0, 10);

  function openModal() {
    overlay.classList.add('active');
    btnClose.focus();
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    overlay.classList.remove('active');
    btnAdd.focus();
    document.body.style.overflow = '';
    errorsDiv.innerHTML = '';
  }

  btnAdd.addEventListener('click', openModal);
  btnClose.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) closeModal();
  });

  // Focus trap
  overlay.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal();
      return;
    }
    if (e.key !== 'Tab') return;

    const focusable = overlay.querySelectorAll('button, input, [tabindex]:not([tabindex="-1"])');
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey) {
      if (document.activeElement === first) {
        e.preventDefault();
        last.focus();
      }
    } else {
      if (document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  // Form validation
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    errorsDiv.innerHTML = '';

    const route = document.getElementById('formRoute').value.trim();
    const distance = document.getElementById('formDistance').value;
    const duration = document.getElementById('formDuration').value.trim();
    const pace = document.getElementById('formPace').value.trim();
    const hr = document.getElementById('formHR').value;
    const elevation = document.getElementById('formElevation').value;
    const date = document.getElementById('formDate').value;

    const errors = [];
    if (!date) errors.push('La fecha es obligatoria.');
    if (!route) errors.push('El nombre de la ruta es obligatorio.');
    if (!distance || parseFloat(distance) <= 0) errors.push('La distancia debe ser mayor a 0.');
    if (!duration || !/^\d{1,2}:\d{2}(:\d{2})?$/.test(duration)) errors.push('Formato de duración: mm:ss o hh:mm:ss');
    if (!pace || !/^\d{1,2}:\d{2}$/.test(pace)) errors.push('Formato de pace: m:ss');
    if (!hr || parseInt(hr) < 40 || parseInt(hr) > 220) errors.push('HR debe estar entre 40 y 220 bpm.');
    if (elevation === '' || parseInt(elevation) < 0) errors.push('La elevación no puede ser negativa.');

    if (errors.length > 0) {
      errorsDiv.innerHTML = errors.map(e => `<div class="form-error-msg">${e}</div>`).join('');
      return;
    }

    const newActivity = {
      date,
      route,
      distance: parseFloat(distance),
      duration,
      pace,
      hr: parseInt(hr),
      elevation: parseInt(elevation),
    };

    activities.unshift(newActivity);
    activities.sort((a, b) => b.date.localeCompare(a.date));
    saveActivities();
    closeModal();
    form.reset();
    document.getElementById('formDate').value = new Date().toISOString().slice(0, 10);
    renderAll();
    showToast('Actividad guardada');
  });
}

// ============================================================
// PERIOD SELECTOR
// ============================================================
function initPeriodSelector() {
  document.querySelectorAll('.period-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.period-btn').forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');
      currentPeriod = btn.dataset.period;
      renderAll();
    });
  });
}

// ============================================================
// HEADER DATE
// ============================================================
function updateHeaderDate() {
  const now = new Date();
  const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  document.getElementById('headerDate').textContent = now.toLocaleDateString('es-ES', options);
}

// ============================================================
// ANIMATIONS
// ============================================================
function animateCharts() {
  const duration = 900;
  const start = performance.now();

  function tick(now) {
    const elapsed = now - start;
    const t = Math.min(elapsed / duration, 1);
    const ease = 1 - Math.pow(1 - t, 3);

    drawWeeklyChart(ease);
    drawHRZonesChart(ease);
    drawPaceChart(ease);
    drawElevationChart(ease);

    if (t < 1) requestAnimationFrame(tick);
  }

  requestAnimationFrame(tick);
}

// ============================================================
// RENDER ALL
// ============================================================
function renderAll() {
  renderSummaryCards();
  renderTable();
  animateCharts();
}

// ============================================================
// INIT
// ============================================================
function init() {
  updateHeaderDate();
  renderAll();
  initTableSort();
  initTooltips();
  initModal();
  initPeriodSelector();
}

window.addEventListener('load', init);
window.addEventListener('resize', () => {
  drawWeeklyChart(1);
  drawHRZonesChart(1);
  drawPaceChart(1);
  drawElevationChart(1);
});
