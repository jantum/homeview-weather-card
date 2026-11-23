/*
 * HomeView Weather Card for Home Assistant
 * A wall-panel weather card: large current conditions on a sky gradient,
 * with an hourly "Conditions" panel (temperature, precipitation, outlook).
 *
 * Original work. All icons and backgrounds are drawn in this file.
 * License: MIT (see LICENSE)
 */
const HVW_VERSION = '0.1.0';

const HVW_I18N = {
  de: {
    now: 'Jetzt', conditions: 'Bedingungen', temperature: 'Temperatur', precipitation: 'Niederschlag',
    outlook: 'Prognose', high: 'H', low: 'T', probability: 'Regenwahrscheinlichkeit', hours: 'Std',
    no_data: 'Keine Vorhersage verfügbar', clear: 'Klar', trend: 'Trend',
  },
  en: {
    now: 'Now', conditions: 'Conditions', temperature: 'Temperature', precipitation: 'Precipitation',
    outlook: 'Outlook', high: 'H', low: 'L', probability: 'Chance of rain', hours: 'h',
    no_data: 'No forecast available', clear: 'Clear', trend: 'Trend',
  },
};

/* ---------- Icons (own drawings, viewBox 0 0 64 64) ---------- */
const HVW_CLOUD = 'M19 48h27a11 11 0 0 0 1-22 15 15 0 0 0-28-4 13 13 0 0 0 0 26z';
const HVW_SVG = {
  sun: '<circle cx="32" cy="32" r="12" fill="#FFD43B"/>' +
    [0, 45, 90, 135, 180, 225, 270, 315].map((a) => {
      const r = (a * Math.PI) / 180;
      const x1 = 32 + Math.cos(r) * 18, y1 = 32 + Math.sin(r) * 18;
      const x2 = 32 + Math.cos(r) * 25, y2 = 32 + Math.sin(r) * 25;
      return `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#FFD43B" stroke-width="4" stroke-linecap="round"/>`;
    }).join(''),
  moon: '<path d="M40 10a22 22 0 1 0 14 34A18 18 0 0 1 40 10z" fill="#F3EFD9"/>',
  cloud: `<path d="${HVW_CLOUD}" fill="#FFFFFF"/>`,
  cloudDark: `<path d="${HVW_CLOUD}" fill="#DCE3EA"/>`,
};
function hvwIcon(kind) {
  const smallSun = '<g transform="translate(14 2) scale(0.6)">' + HVW_SVG.sun + '</g>';
  const smallMoon = '<g transform="translate(18 4) scale(0.55)">' + HVW_SVG.moon + '</g>';
  const cloudLow = `<g transform="translate(0 6)">${HVW_SVG.cloud}</g>`;
  const drops = '<line x1="22" y1="52" x2="19" y2="60" stroke="#6FB7FF" stroke-width="4" stroke-linecap="round"/>' +
    '<line x1="33" y1="52" x2="30" y2="60" stroke="#6FB7FF" stroke-width="4" stroke-linecap="round"/>' +
    '<line x1="44" y1="52" x2="41" y2="60" stroke="#6FB7FF" stroke-width="4" stroke-linecap="round"/>';
  const flakes = '<circle cx="21" cy="56" r="3" fill="#fff"/><circle cx="32" cy="59" r="3" fill="#fff"/><circle cx="43" cy="56" r="3" fill="#fff"/>';
  const bolt = '<path d="M34 44l-8 12h7l-3 8 10-13h-7l4-7z" fill="#FFD43B"/>';
  const fog = '<g stroke="#fff" stroke-width="4" stroke-linecap="round"><line x1="12" y1="24" x2="52" y2="24"/><line x1="8" y1="34" x2="48" y2="34"/><line x1="16" y1="44" x2="56" y2="44"/></g>';
  const wind = '<g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M8 26h30a7 7 0 1 0-7-7"/><path d="M8 36h40a7 7 0 1 1-7 7"/><path d="M8 46h18"/></g>';
  let body;
  switch (kind) {
    case 'sun': body = HVW_SVG.sun; break;
    case 'moon': body = HVW_SVG.moon; break;
    case 'partly': body = smallSun + cloudLow; break;
    case 'partly-night': body = smallMoon + cloudLow; break;
    case 'cloud': body = HVW_SVG.cloud; break;
    case 'rain': body = `<g transform="translate(0 -6)">${HVW_SVG.cloudDark}</g>` + drops; break;
    case 'snow': body = `<g transform="translate(0 -6)">${HVW_SVG.cloud}</g>` + flakes; break;
    case 'storm': body = `<g transform="translate(0 -8)">${HVW_SVG.cloudDark}</g>` + bolt; break;
    case 'fog': body = fog; break;
    case 'wind': body = wind; break;
    default: body = HVW_SVG.cloud;
  }
  return `<svg viewBox="0 0 64 64" aria-hidden="true">${body}</svg>`;
}
const HVW_TAB_ICONS = {
  temp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 4a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="17" r="1.8" fill="currentColor"/></svg>',
  rain: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z" fill="currentColor"/></svg>',
  outlook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 16a8 8 0 0 1 16 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 16l4-5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="16" r="1.6" fill="currentColor"/></svg>',
};

/* ---------- Condition helpers ---------- */
function hvwKind(condition, night) {
  switch (condition) {
    case 'sunny': return night ? 'moon' : 'sun';
    case 'clear-night': return 'moon';
    case 'partlycloudy': return night ? 'partly-night' : 'partly';
    case 'cloudy': return 'cloud';
    case 'fog': return 'fog';
    case 'rainy': case 'pouring': return 'rain';
    case 'snowy': case 'snowy-rainy': case 'hail': return 'snow';
    case 'lightning': case 'lightning-rainy': case 'exceptional': return 'storm';
    case 'windy': case 'windy-variant': return 'wind';
    default: return 'cloud';
  }
}
function hvwKindFromText(key) {
  const k = String(key || '').toLowerCase();
  if (/storm|thunder/.test(k)) return 'storm';
  if (/snow/.test(k)) return 'snow';
  if (/rain|shower|wet|precip/.test(k)) return 'rain';
  if (/unsettled|changeable|variable|fairly|becoming|mixed|improv|deteriorat/.test(k)) return 'partly';
  if (/fine|settled|fair|sunny|clear/.test(k)) return 'sun';
  return 'cloud';
}
function hvwSky(kind, night) {
  if (night) {
    if (kind === 'moon' || kind === 'partly-night') return { bg: 'linear-gradient(170deg,#0b1a3a 0%,#1d3260 60%,#2b4677 100%)', deco: 'stars' };
    if (kind === 'rain' || kind === 'storm') return { bg: 'linear-gradient(170deg,#161c26 0%,#2a3442 100%)', deco: 'none' };
    return { bg: 'linear-gradient(170deg,#1b2230 0%,#353f51 100%)', deco: 'none' };
  }
  switch (kind) {
    case 'sun': return { bg: 'linear-gradient(170deg,#2a78d4 0%,#4f97e3 45%,#8cc0f0 100%)', deco: 'glow' };
    case 'partly': return { bg: 'linear-gradient(170deg,#3f7fc4 0%,#6fa3d8 55%,#a9cbea 100%)', deco: 'glow-clouds' };
    case 'rain': return { bg: 'linear-gradient(170deg,#44505f 0%,#66727f 60%,#8893a0 100%)', deco: 'clouds' };
    case 'storm': return { bg: 'linear-gradient(170deg,#2f3642 0%,#4b5462 100%)', deco: 'clouds' };
    case 'snow': return { bg: 'linear-gradient(170deg,#7d92a8 0%,#a9bacb 60%,#d4dee8 100%)', deco: 'clouds' };
    case 'fog': return { bg: 'linear-gradient(170deg,#87929f 0%,#b5bec8 100%)', deco: 'clouds' };
    default: return { bg: 'linear-gradient(170deg,#62768d 0%,#8597ab 55%,#aebccb 100%)', deco: 'clouds' };
  }
}

const HVW_STYLE = `
:host { display:block; height:100%; }
ha-card, .card { display:block; position:relative; height:100%; min-height:300px; box-sizing:border-box; overflow:hidden;
  border-radius:var(--ha-card-border-radius, 22px); border:none; color:#fff; container-type:inline-size;
  font-family:-apple-system, "SF Pro Display", "Helvetica Neue", Roboto, "Segoe UI", sans-serif; }
.wrap { position:relative; z-index:1; display:flex; flex-direction:column; height:100%; box-sizing:border-box; padding:4cqw 4.5cqw; gap:2cqw; }
.deco { position:absolute; inset:0; z-index:0; pointer-events:none; }
.deco.glow { background: radial-gradient(circle at 22% 8%, rgba(255,250,220,.95) 0, rgba(255,240,190,.55) 6cqw, rgba(255,255,255,0) 26cqw); }
.deco.glow-clouds { background: radial-gradient(circle at 22% 8%, rgba(255,250,220,.85) 0, rgba(255,240,190,.4) 6cqw, rgba(255,255,255,0) 24cqw),
  radial-gradient(ellipse 40cqw 10cqw at 80% 22%, rgba(255,255,255,.35), rgba(255,255,255,0)),
  radial-gradient(ellipse 30cqw 7cqw at 60% 34%, rgba(255,255,255,.25), rgba(255,255,255,0)); }
.deco.clouds { background: radial-gradient(ellipse 45cqw 12cqw at 25% 15%, rgba(255,255,255,.22), rgba(255,255,255,0)),
  radial-gradient(ellipse 40cqw 10cqw at 80% 28%, rgba(255,255,255,.18), rgba(255,255,255,0)); }
.deco.stars { background-image:
  radial-gradient(circle at 12% 14%, #fff 0 .35cqw, transparent .45cqw), radial-gradient(circle at 28% 30%, rgba(255,255,255,.8) 0 .25cqw, transparent .35cqw),
  radial-gradient(circle at 46% 9%, #fff 0 .3cqw, transparent .4cqw), radial-gradient(circle at 70% 18%, rgba(255,255,255,.7) 0 .25cqw, transparent .35cqw),
  radial-gradient(circle at 86% 36%, #fff 0 .3cqw, transparent .4cqw), radial-gradient(circle at 60% 40%, rgba(255,255,255,.6) 0 .2cqw, transparent .3cqw); }
.top { display:flex; justify-content:flex-end; font-size:4cqw; font-weight:500; min-height:5cqw; text-shadow:0 1px 2px rgba(0,0,0,.15); }
.hero { flex:1; display:flex; flex-direction:column; align-items:center; justify-content:center; text-align:center; cursor:pointer; text-shadow:0 1px 3px rgba(0,0,0,.18); }
.name { font-size:6.4cqw; font-weight:600; line-height:1.1; }
.temp { font-size:22cqw; font-weight:200; line-height:1; letter-spacing:-.04em; margin-left:3cqw; }
.cond { font-size:4.4cqw; font-weight:500; display:flex; align-items:center; gap:1.2cqw; }
.cond svg { width:6cqw; height:6cqw; }
.hl { font-size:4.2cqw; font-weight:500; opacity:.95; }
.panel { background:rgba(255,255,255,.2); border-radius:4cqw; padding:3cqw 3.5cqw 2.5cqw; border:1px solid rgba(255,255,255,.18); }
.ph { display:flex; justify-content:space-between; align-items:flex-start; margin-bottom:2cqw; }
.pt { font-size:5cqw; font-weight:600; line-height:1.15; }
.ps { font-size:3.4cqw; opacity:.85; }
.tabs { display:flex; gap:1cqw; background:rgba(255,255,255,.18); border-radius:10cqw; padding:.8cqw; }
.tabs button { all:unset; cursor:pointer; width:7.5cqw; height:7.5cqw; border-radius:50%; display:flex; align-items:center; justify-content:center; color:#fff; opacity:.8; }
.tabs button svg { width:4.4cqw; height:4.4cqw; }
.tabs button.on { background:rgba(255,255,255,.4); opacity:1; }
.cols { display:grid; grid-auto-flow:column; grid-auto-columns:1fr; text-align:center; gap:1cqw; }
.col { display:flex; flex-direction:column; align-items:center; gap:1cqw; }
.col .t { font-size:3.5cqw; font-weight:600; white-space:nowrap; }
.col svg { width:7cqw; height:7cqw; }
.col .v { font-size:4cqw; font-weight:600; }
.col .x { font-size:3cqw; line-height:1.2; opacity:.95; }
.bar { width:2.2cqw; height:8cqw; border-radius:2cqw; background:rgba(255,255,255,.25); position:relative; overflow:hidden; }
.bar > i { position:absolute; left:0; right:0; bottom:0; background:#8fd0ff; border-radius:2cqw; }
.prob { font-size:3.6cqw; margin-bottom:1.6cqw; }
.prob b { font-size:4.6cqw; }
.foot { font-size:3.3cqw; margin-top:2cqw; opacity:.92; text-align:left; }
.empty { font-size:3.6cqw; opacity:.85; text-align:center; padding:2cqw 0; }
.compact .temp { font-size:28cqw; }
.compact .name { font-size:8cqw; }
.compact .cond, .compact .hl { font-size:5.5cqw; }
`;

class HomeViewWeatherCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._hourly = null;
    this._daily = null;
    this._tab = null;
    this._unsubs = [];
    this._sig = '';
  }

  static getStubConfig(hass) {
    const w = hass ? Object.keys(hass.states).find((e) => e.startsWith('weather.')) : undefined;
    return { entity: w || 'weather.home' };
  }

  setConfig(config) {
    if (!config || !config.entity || !String(config.entity).startsWith('weather.')) {
      throw new Error('Bitte eine weather-Entität angeben (entity: weather.xyz)');
    }
    this._config = {
      sun_entity: 'sun.sun',
      show_time: true,
      hourly_count: 6,
      compact: false,
      default_tab: 'temp',
      outlook: [],
      ...config,
    };
    this._tab = this._config.default_tab;
    this._sig = '';
    this._resubscribe();
    this._render();
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (first || this._unsubs.length === 0) this._resubscribe();
    const sig = this._signature();
    if (sig !== this._sig) {
      this._sig = sig;
      this._render();
    }
  }

  connectedCallback() {
    this._timer = setInterval(() => this._tick(), 15000);
    if (this._unsubs.length === 0) this._resubscribe();
  }

  disconnectedCallback() {
    clearInterval(this._timer);
    this._unsubscribe();
  }

  getCardSize() { return this._config && this._config.compact ? 4 : 7; }
  getGridOptions() { return { columns: 12, rows: this._config && this._config.compact ? 4 : 7, min_rows: 4 }; }

  /* ---------- data ---------- */
  _lang() {
    const l = (this._hass && ((this._hass.locale && this._hass.locale.language) || this._hass.language)) || 'de';
    return l;
  }
  _t(key) {
    const base = this._lang().split('-')[0];
    return (HVW_I18N[base] || HVW_I18N.en)[key];
  }
  _state(id) { return id && this._hass ? this._hass.states[id] : undefined; }
  _fmt(stateObj) {
    if (!stateObj) return '';
    if (this._hass && typeof this._hass.formatEntityState === 'function') return this._hass.formatEntityState(stateObj);
    return stateObj.state;
  }
  _signature() {
    const c = this._config || {};
    const ids = [c.entity, c.sun_entity, c.precipitation_probability_entity, c.outlook_text_entity, ...(c.outlook || []).map((o) => o.entity)];
    return ids.map((id) => {
      const s = this._state(id);
      return s ? s.last_updated : '-';
    }).join('|');
  }
  _unsubscribe() {
    this._unsubs.forEach((p) => Promise.resolve(p).then((u) => typeof u === 'function' && u()).catch(() => {}));
    this._unsubs = [];
  }
  _resubscribe() {
    if (!this._hass || !this._config || !this._hass.connection || !this.isConnected) return;
    this._unsubscribe();
    const sub = (type) => this._hass.connection.subscribeMessage((msg) => {
      if (type === 'hourly') this._hourly = msg.forecast || [];
      else this._daily = msg.forecast || [];
      this._render();
    }, { type: 'weather/subscribe_forecast', forecast_type: type, entity_id: this._config.entity });
    ['hourly', 'daily'].forEach((type) => {
      try {
        const p = sub(type);
        if (p && p.catch) p.catch(() => {});
        this._unsubs.push(p);
      } catch (e) { /* forecast type not supported */ }
    });
  }
  _isNight() {
    const sun = this._state(this._config.sun_entity);
    if (sun) return sun.state === 'below_horizon';
    const h = new Date().getHours();
    return h < 7 || h >= 19;
  }
  _nightAt(ts) {
    const sun = this._state(this._config.sun_entity);
    const rise = sun && Date.parse(sun.attributes.next_rising);
    const set = sun && Date.parse(sun.attributes.next_setting);
    if (!rise || !set) {
      const h = new Date(ts).getHours();
      return h < 7 || h >= 19;
    }
    if (set < rise) return ts >= set && ts < rise; // currently day
    return ts < rise || ts >= set; // currently night
  }
  _highLow() {
    if (!this._daily || !this._daily.length) return null;
    const today = new Date().toDateString();
    const d = this._daily.find((f) => new Date(f.datetime).toDateString() === today) || this._daily[0];
    if (d.temperature === undefined) return null;
    return { hi: d.temperature, lo: d.templow };
  }
  _round(v) { return v === undefined || v === null || isNaN(Number(v)) ? '–' : Math.round(Number(v)); }
  _hourLabel(dt, i) {
    if (i === 0) return this._t('now');
    return new Date(dt).toLocaleTimeString(this._lang(), { hour: '2-digit' });
  }
  _timeText() {
    return new Date().toLocaleTimeString(this._lang(), { hour: '2-digit', minute: '2-digit' });
  }
  _tick() {
    const el = this.shadowRoot && this.shadowRoot.querySelector('.time');
    if (el) el.textContent = this._timeText();
  }

  /* ---------- render ---------- */
  _render() {
    if (!this._config || !this._hass) return;
    const c = this._config;
    const w = this._state(c.entity);
    if (!w) {
      this.shadowRoot.innerHTML = `<style>${HVW_STYLE}</style><ha-card class="card" style="background:#62768d"><div class="wrap"><div class="empty">${c.entity} nicht gefunden</div></div></ha-card>`;
      return;
    }
    const night = this._isNight();
    const kind = hvwKind(w.state, night);
    const sky = hvwSky(kind, night);
    const unit = w.attributes.temperature_unit || '°C';
    const hl = this._highLow();
    let cond = this._fmt(w);
    if (night && w.state === 'sunny') cond = this._t('clear');
    const name = c.name !== undefined ? c.name : (w.attributes.friendly_name || '');

    const tabs = [['temp', this._t('temperature') + ` (${unit})`]];
    tabs.push(['rain', this._t('precipitation') + ` (${w.attributes.precipitation_unit || 'mm'})`]);
    if (c.outlook && c.outlook.length) tabs.push(['outlook', this._t('outlook')]);
    if (!tabs.find((t) => t[0] === this._tab)) this._tab = 'temp';
    const sub = tabs.find((t) => t[0] === this._tab)[1];

    const panel = c.compact ? '' : `
      <div class="panel">
        <div class="ph">
          <div><div class="pt">${this._t('conditions')}</div><div class="ps">${sub}</div></div>
          <div class="tabs">${tabs.map(([k]) => `<button data-tab="${k}" class="${k === this._tab ? 'on' : ''}" aria-label="${k}">${HVW_TAB_ICONS[k]}</button>`).join('')}</div>
        </div>
        ${this._panelContent(night)}
      </div>`;

    this.shadowRoot.innerHTML = `<style>${HVW_STYLE}</style>
      <ha-card class="card${c.compact ? ' compact' : ''}" style="background:${sky.bg}">
        <div class="deco ${sky.deco}"></div>
        <div class="wrap">
          <div class="top">${c.show_time ? `<span class="time">${this._timeText()}</span>` : ''}</div>
          <div class="hero">
            ${name ? `<div class="name">${name}</div>` : ''}
            <div class="temp">${this._round(w.attributes.temperature)}°</div>
            <div class="cond">${hvwIcon(kind)}<span>${cond}</span></div>
            ${hl ? `<div class="hl">${this._t('high')}:${this._round(hl.hi)}°  ${this._t('low')}:${this._round(hl.lo)}°</div>` : ''}
          </div>
          ${panel}
        </div>
      </ha-card>`;

    this.shadowRoot.querySelectorAll('.tabs button').forEach((b) => b.addEventListener('click', (ev) => {
      ev.stopPropagation();
      this._tab = b.dataset.tab;
      this._render();
    }));
    const hero = this.shadowRoot.querySelector('.hero');
    if (hero) hero.addEventListener('click', () => this.dispatchEvent(new CustomEvent('hass-more-info', { detail: { entityId: c.entity }, bubbles: true, composed: true })));
  }

  _hours() {
    if (!this._hourly) return [];
    const now = Date.now() - 60 * 60 * 1000;
    return this._hourly.filter((f) => new Date(f.datetime).getTime() >= now).slice(0, Math.max(1, Number(this._config.hourly_count) || 6));
  }

  _panelContent() {
    const c = this._config;
    if (this._tab === 'outlook') {
      const cols = c.outlook.map((o) => {
        const s = this._state(o.entity);
        return `<div class="col"><div class="t">${o.label || ''}</div>${hvwIcon(hvwKindFromText(s && s.state))}<div class="x">${s ? this._fmt(s) : '–'}</div></div>`;
      }).join('');
      const tx = this._state(c.outlook_text_entity);
      return `<div class="cols">${cols}</div>${tx ? `<div class="foot">${this._t('trend')}: ${this._fmt(tx)}</div>` : ''}`;
    }
    const hours = this._hours();
    if (this._tab === 'rain') {
      const p = this._state(c.precipitation_probability_entity);
      const head = p ? `<div class="prob">${this._t('probability')} <b>${this._round(p.state)} %</b></div>` : '';
      if (!hours.length) return head + `<div class="empty">${this._t('no_data')}</div>`;
      const max = Math.max(1, ...hours.map((h) => Number(h.precipitation) || 0));
      return head + `<div class="cols">${hours.map((h, i) => {
        const v = Number(h.precipitation) || 0;
        const pct = h.precipitation_probability !== undefined ? `${this._round(h.precipitation_probability)} %` : v.toLocaleString(this._lang(), { maximumFractionDigits: 1 });
        return `<div class="col"><div class="t">${this._hourLabel(h.datetime, i)}</div><div class="bar"><i style="height:${Math.round((v / max) * 100)}%"></i></div><div class="v">${pct}</div></div>`;
      }).join('')}</div>`;
    }
    if (!hours.length) return `<div class="empty">${this._t('no_data')}</div>`;
    return `<div class="cols">${hours.map((h, i) => {
      const nightHour = this._nightAt(new Date(h.datetime).getTime());
      return `<div class="col"><div class="t">${this._hourLabel(h.datetime, i)}</div>${hvwIcon(hvwKind(h.condition, nightHour))}<div class="v">${this._round(h.temperature)}°</div></div>`;
    }).join('')}</div>`;
  }
}

if (!customElements.get('homeview-weather-card')) {
  customElements.define('homeview-weather-card', HomeViewWeatherCard);
}
window.customCards = window.customCards || [];
if (!window.customCards.find((c) => c.type === 'homeview-weather-card')) {
  window.customCards.push({
    type: 'homeview-weather-card',
    name: 'HomeView Weather Card',
    description: 'Wall-panel weather card with hourly conditions and an optional barometric outlook.',
    preview: true,
  });
}
console.info(`%c HOMEVIEW-WEATHER-CARD %c ${HVW_VERSION} `, 'color:#fff;background:#2a78d4;font-weight:700', 'color:#2a78d4;background:#fff');
