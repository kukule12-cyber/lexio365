/* 렉시오 365 · 수업 JSON → 전자칠판 슬라이드 HTML + A4 활동지 HTML
 * 버전 1.10.0 · 제작자: 김동규 · © 2026 김동규. All rights reserved.
 * Claude가 돌려준 수업 JSON(sample-lesson.js 모양)을 정해진 틀로 그려요.
 * 같은 코드가 브라우저(앱 미리보기)와 node(샘플 파일 만들기)에서 모두 돌아요.
 */
(function (root) {
  'use strict';
  const VERSION = '1.10.0';
  const TOOLS = root.LexioTools || (typeof require === 'function' ? require('./tools.js') : null);
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- 그림 (인라인 SVG) ---------- */
  const INK = '#191F28';
  function shape(kind, point, opt) {
    const o = opt || {};
    const sw = o.sw || 5;
    const fill = o.fill || tint(point, 0.16);
    const line = `stroke="${INK}" stroke-width="${sw}" stroke-linejoin="round" stroke-linecap="round"`;
    const dash = `stroke="${INK}" stroke-width="${sw - 1}" stroke-dasharray="10 10" stroke-linecap="round" fill="none"`;
    const cone = (ax, ay, rx, by, ry) =>
      `<path d="M${(ax + (ax - rx)) / 2} ${(ay + by) / 2} L${ax} ${ay} L${ax + rx} ${by} A${rx} ${ry} 0 0 1 ${ax - rx} ${by} Z" fill="${fill}" ${line}/>` +
      `<path d="M${ax - rx} ${by} A${rx} ${ry} 0 0 1 ${ax + rx} ${by}" ${dash}/>`;
    let body = '';
    switch (kind) {
      case 'cone': body = cone(100, 28, 58, 162, 16); break;
      case 'cone-wide': body = cone(100, 74, 80, 160, 20); break;
      case 'cone-side': body = `<g transform="rotate(-90 100 100)">${cone(100, 32, 50, 158, 14)}</g>`; break;
      case 'cylinder':
        body = `<path d="M40 100 L40 52 A60 16 0 0 1 160 52 L160 152 A60 16 0 0 1 40 152 Z" fill="${fill}" ${line}/>` +
          `<path d="M40 52 A60 16 0 0 0 160 52" fill="none" ${line}/>` +
          `<path d="M40 152 A60 16 0 0 1 160 152" ${dash}/>`;
        break;
      case 'pyramid4':
        body = `<path d="M85 165 L36 156 L100 30 L148 168 Z" fill="${fill}" ${line}/>` +
          `<path d="M148 168 L170 138 L100 30 Z" fill="${tint(point, 0.28)}" ${line}/>` +
          `<path d="M36 156 L66 128 L170 138 M66 128 L100 30" ${dash}/>`;
        break;
      case 'sphere':
        body = `<circle cx="100" cy="100" r="70" fill="${fill}" ${line}/>` +
          `<path d="M30 100 A70 18 0 0 0 170 100" fill="none" ${line}/>` +
          `<path d="M30 100 A70 18 0 0 1 170 100" ${dash}/>`;
        break;
      default: body = '';
    }
    return `<svg viewBox="0 0 200 200" role="img" aria-label="${esc(SHAPE_NAME[kind] || kind)}">${body}</svg>`;
  }
  const SHAPE_NAME = { cone: '원뿔', 'cone-wide': '납작한 원뿔', 'cone-side': '누운 원뿔', cylinder: '원기둥', pyramid4: '사각뿔', sphere: '구' };

  function tint(hex, a) { // 흰색과 섞은 연한 색 (투명도 대신 실제 색)
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const m = (c) => Math.round(255 - (255 - c) * a);
    return '#' + [m(r), m(g), m(b)].map((v) => v.toString(16).padStart(2, '0')).join('');
  }

  // 템플릿 테마: 선생님이 고른(또는 올려서 분석한) 템플릿의 색·배치. 알려진 값만 받아요.
  let THEME = null;
  /* 1.6.0: 템플릿 글씨체 (제목 글꼴, 본문 글꼴, 구글 폰트 주소 이름). 기본은 도현체 + 고운돋움 */
  const FONTS = { dohyeon: ['Do Hyeon', 'Gowun Dodum', 'Do+Hyeon&family=Gowun+Dodum'], jua: ['Jua', 'Gowun Dodum', 'Jua&family=Gowun+Dodum'], blackhan: ['Black Han Sans', 'Nanum Gothic', 'Black+Han+Sans&family=Nanum+Gothic:wght@400;700'] };
  function withFont(html, f) {
    const F = FONTS[f]; if (!F || f === 'dohyeon') return html;
    return html.replace('family=Do+Hyeon&family=Gowun+Dodum', 'family=' + F[2]).replace(/(['"])Do Hyeon\1/g, '$1' + F[0] + '$1').replace(/font-family="Do Hyeon"/g, 'font-family="' + F[0] + '"')
      .replace(/(['"])Gowun Dodum\1/g, '$1' + F[1] + '$1').replace(/font-family="Gowun Dodum"/g, 'font-family="' + F[1] + '"');
  }
  const HEX = /^#[0-9a-fA-F]{6}$/;
  function cleanTheme(t) {
    if (!t || typeof t !== 'object') return null;
    const o = {}, col = ['bg', 'surface', 'ink', 'band', 'bandText', 'point', 'accent', 'frameColor'];
    col.forEach((k) => { if (HEX.test(String(t[k] || ''))) o[k] = t[k]; });
    if (!o.point) return null;
    o.frame = !!t.frame; o.sparkles = !!t.sparkles;
    o.titleStyle = t.titleStyle === 'plain' ? 'plain' : 'band';
    o.radius = Math.max(16, Math.min(56, Math.round(+t.radius || 36)));
    if (okImg(t.character)) o.character = t.character;
    if (FONTS[t.font]) o.font = t.font;
    /* 1.9.0: 템플릿마다 배치(layout)와 꾸밈(deco)이 달라요 */
    o.layout = ['center', 'card', 'side'].indexOf(t.layout) >= 0 ? t.layout : 'classic';
    o.deco = ['dots', 'blob', 'corner'].indexOf(t.deco) >= 0 ? t.deco : 'none';
    return o;
  }

  // 표지 캐릭터: 템플릿 캐릭터 그림이 있으면 그것, 없으면 웃는 원뿔 친구
  // 원뿔·원기둥 같은 입체도형 차시인지 (이때만 원뿔 친구·원뿔 도식을 써요, 1.5.6)
  let CUR_CONE = false;
  const coneLesson = (L) => { const m = (L && L.meta) || {}; return /수학/.test(m.subject || '') && /원뿔|원기둥|입체/.test((m.unit || '') + ' ' + (m.lessonTitle || '')); };
  // 1.6.1: 원뿔 친구·'원뿔의 모선과 높이' 도식은 차시 이름에 원뿔이 있을 때만 (원기둥·구 차시에는 안 맞아요)
  const coneFace = (L) => { const m = (L && L.meta) || {}; return coneLesson(L) && (/원뿔/.test(m.lessonTitle || '') || !m.lessonTitle); };
  function character(point, mood, L) {
    if (THEME && THEME.character) return `<img class="chara chara-img sway" src="${THEME.character}" alt="캐릭터">`;
    if (L && !coneFace(L)) return ''; // 1.5.6: 단원에 맞는 캐릭터가 없으면 넣지 않아요
    const face = mood === 'wow'
      ? `<circle cx="168" cy="250" r="11" fill="${INK}"/><circle cx="232" cy="250" r="11" fill="${INK}"/><ellipse cx="200" cy="292" rx="16" ry="20" fill="${INK}"/>`
      : `<circle cx="168" cy="248" r="11" fill="${INK}"/><circle cx="232" cy="248" r="11" fill="${INK}"/><path d="M174 284 Q200 308 226 284" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/>` +
        `<circle cx="146" cy="282" r="13" fill="#FFB3A7"/><circle cx="254" cy="282" r="13" fill="#FFB3A7"/>`;
    return `<svg class="chara" viewBox="0 0 400 460" role="img" aria-label="웃는 원뿔 친구">
      <g class="sway">
        <path d="M200 380 L80 360 L200 40 L320 360 Z" fill="${point}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
        <path d="M80 360 A120 30 0 0 0 320 360" fill="${tint(point, 0.55)}" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>
        <path d="M104 300 L296 300 M128 236 L272 236" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity=".55"/>
        <circle cx="200" cy="40" r="20" fill="#FFD43B" stroke="${INK}" stroke-width="8"/>
        <ellipse cx="200" cy="262" rx="74" ry="64" fill="#ffffff" stroke="${INK}" stroke-width="7"/>
        ${face}
        <path d="M150 386 L140 430 M250 386 L260 430" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
      </g>
    </svg>`;
  }

  // 어느 과목에나 쓰는 개념 도식: 가운데 핵심 낱말과 번호 셋 (1.5.6)
  function keyMap(s, point) {
    const word = String(s.key || s.hl || '').trim().slice(0, 8) || '핵심'; // 1.6.1: key가 있으면 그 낱말
    const fs = word.length <= 3 ? 76 : word.length <= 5 ? 60 : 46;
    const node = (x, y, n) => `<g class="pop" style="--i:${n + 1}"><circle cx="${x}" cy="${y}" r="78" fill="#ffffff" stroke="${point}" stroke-width="10"/><text x="${x}" y="${y + 30}" text-anchor="middle" font-family="Do Hyeon" font-size="88" fill="${point}">${n}</text></g>`;
    return `<svg viewBox="0 0 760 700" role="img" aria-label="${esc(word)}의 핵심 세 가지">
      <path class="draw" d="${(s.points || []).length === 2 ? 'M140 560 L380 350 L620 560' : 'M380 104 L380 350 M140 560 L380 350 L620 560'}" fill="none" stroke="${tint(point, 0.45)}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="380" cy="350" r="136" fill="${point}" stroke="${INK}" stroke-width="8"/>
      <text x="380" y="${350 + fs * 0.36}" text-anchor="middle" font-family="Do Hyeon" font-size="${fs}" fill="#ffffff">${esc(word)}</text>
      ${(s.points || []).length === 2 ? `${node(140, 560, 1)}${node(620, 560, 2)}` : `${node(380, 104, 1)}${node(140, 560, 2)}${node(620, 560, 3)}`}
    </svg>`;
  }
  // 사진도 그림도 없을 때: 빈칸 대신 연한 면에 사진 모양과 설명 (1.5.6)
  function photoSpot(point, alt, bare) {
    return `<svg viewBox="0 0 800 560" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(alt || '')}">
      <rect width="800" height="560" rx="40" fill="${tint(point, 0.12)}"/>
      <g fill="none" stroke="${point}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"><rect x="290" y="150" width="220" height="170" rx="24"/><circle cx="350" cy="205" r="20"/><path d="M296 300 L372 236 L420 276 L452 252 L506 300"/></g>
      ${bare ? '' : `<text x="400" y="420" text-anchor="middle" font-family="Do Hyeon" font-size="44" fill="${INK}">${esc(String(alt || '').slice(0, 22))}</text>`}
    </svg>`;
  }
  // 장면 그림 (생활 속 원뿔)
  function scene(kind, point) {
    const s = `stroke="${INK}" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"`;
    const trafficCone = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">
        <path d="M-70 150 L-70 136 L70 136 L70 150 Z" fill="#FF6B00" ${s}/>
        <path d="M0 -10 L-50 136 L50 136 Z" fill="#FF7A1A" ${s}/>
        <path d="M-27 60 L27 60 L36 86 L-36 86 Z" fill="#ffffff" stroke="none"/>
        <path d="M-12 18 L12 18 L18 36 L-18 36 Z" fill="#ffffff" stroke="none"/></g>`;
    const hat = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})">
        <path d="M0 -120 L-60 40 A60 16 0 0 0 60 40 Z" fill="${c}" ${s}/>
        <path d="M-30 -40 L30 -40 M-46 0 L46 0" stroke="#ffffff" stroke-width="10" stroke-linecap="round" opacity=".7"/>
        <circle cx="0" cy="-124" r="14" fill="#FFD43B" ${s}/></g>`;
    const ice = (x, y, k, c) => `<g transform="translate(${x} ${y}) scale(${k})">
        <path d="M0 150 L-52 0 L52 0 Z" fill="#E7A35B" ${s}/>
        <path d="M-34 52 L22 120 M-14 4 L38 56 M34 52 L-22 120 M14 4 L-38 56" stroke="#B9732F" stroke-width="5" stroke-linecap="round"/>
        <path d="M-58 4 A58 50 0 0 1 58 4 Z" fill="${c}" ${s}/></g>`;
    switch (kind) {
      case 'cone-things':
        return `<svg viewBox="0 0 800 560" role="img" aria-label="고깔모자, 러버콘, 아이스크림콘">
          <rect x="0" y="430" width="800" height="130" fill="#F5F6F8"/>
          ${hat(150, 300, 1.05, '#7C5CFF')}${trafficCone(400, 260, 1.15)}${ice(650, 250, 1.05, '#FF8FB1')}
          <g font-family="Do Hyeon" font-size="40" fill="${INK}" text-anchor="middle"><text x="150" y="520">고깔모자</text><text x="400" y="520">러버콘</text><text x="650" y="520">아이스크림콘</text></g>
        </svg>`;
      case 'case-cone-road':
        return `<svg viewBox="0 0 800 520" role="img" aria-label="도로 공사장의 러버콘">
          <rect width="800" height="520" fill="#DCEBFE"/><rect y="300" width="800" height="220" fill="#4E5968"/>
          <path d="M40 410 L200 410 M300 410 L460 410 M560 410 L720 410" stroke="#FFD43B" stroke-width="12" stroke-linecap="round"/>
          <rect x="520" y="150" width="210" height="150" fill="#FFD43B" ${s}/><path d="M560 300 L560 360 M690 300 L690 360" ${s}/>
          <path d="M555 210 L695 210 M555 250 L655 250" stroke="${INK}" stroke-width="10" stroke-linecap="round"/>
          ${trafficCone(150, 240, .95)}${trafficCone(330, 250, .9)}${trafficCone(480, 262, .85)}</svg>`;
      case 'case-party':
        return `<svg viewBox="0 0 800 520" role="img" aria-label="생일 파티의 고깔모자">
          <rect width="800" height="520" fill="#FFF4E6"/><rect y="380" width="800" height="140" fill="#F1D3B3"/>
          <rect x="300" y="270" width="200" height="110" rx="12" fill="#ffffff" ${s}/><path d="M300 310 Q350 336 400 310 Q450 284 500 310" fill="none" stroke="#FF8FB1" stroke-width="12" stroke-linecap="round"/>
          <path d="M360 270 L360 222 M400 270 L400 214 M440 270 L440 222" stroke="${INK}" stroke-width="8" stroke-linecap="round"/>
          <path d="M360 200 Q352 212 360 220 Q368 212 360 200 Z M400 192 Q392 204 400 212 Q408 204 400 192 Z M440 200 Q432 212 440 220 Q448 212 440 200 Z" fill="#FF6B00"/>
          ${hat(140, 300, 1, '#03B26C')}${hat(660, 300, 1, '#3182F6')}
          <path d="M60 60 L120 110 L180 60 L240 110 L300 60 L360 110 L420 60 L480 110 L540 60 L600 110 L660 60 L720 110" fill="none" stroke="#FFD43B" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      case 'case-icecream':
        return `<svg viewBox="0 0 800 520" role="img" aria-label="아이스크림 가게의 콘">
          <rect width="800" height="520" fill="#EAF7F0"/><rect y="400" width="800" height="120" fill="#C9E8D7"/>
          <rect x="60" y="70" width="680" height="70" rx="16" fill="#ffffff" ${s}/>
          <g font-family="Do Hyeon" font-size="44" fill="${INK}" text-anchor="middle"><text x="400" y="122">아이스크림</text></g>
          ${ice(220, 210, 1.05, '#FF8FB1')}${ice(400, 200, 1.1, '#9BE3B6')}${ice(580, 210, 1.05, '#FFE08A')}</svg>`;
      default: return '';
    }
  }

  // 개념 정리 도식: 모선 여러 개 + 높이
  function coneGenHeight(point) {
    const ax = 380, ay = 70, cx = 380, cy = 560, rx = 260, ry = 66;
    const gens = [-0.82, -0.45, 0.0, 0.45, 0.82].map((t, i) => {
      const x = cx + rx * t, y = cy + ry * Math.sqrt(1 - t * t);
      return `<path class="draw" style="--d:${0.3 + i * 0.12}s" d="M${ax} ${ay} L${x.toFixed(1)} ${y.toFixed(1)}" stroke="${point}" stroke-width="9" stroke-linecap="round"/>`;
    }).join('');
    return `<svg viewBox="0 0 760 700" role="img" aria-label="원뿔의 모선과 높이">
      <path class="draw" d="M${(ax + cx - rx) / 2} ${(ay + cy) / 2} L${ax} ${ay} L${cx + rx} ${cy} A${rx} ${ry} 0 0 1 ${cx - rx} ${cy} Z" fill="${tint(point, 0.1)}" stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M${cx - rx} ${cy} A${rx} ${ry} 0 0 1 ${cx + rx} ${cy}" fill="none" stroke="${INK}" stroke-width="6" stroke-dasharray="14 14" stroke-linecap="round"/>
      ${gens}
      <path class="draw" style="--d:1s" d="M${ax} ${ay} L${cx} ${cy}" stroke="#F04452" stroke-width="9" stroke-dasharray="18 16" stroke-linecap="round"/>
      <path d="M${cx} ${cy - 34} L${cx + 34} ${cy - 34} L${cx + 34} ${cy}" fill="none" stroke="#F04452" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/>
      <circle cx="${ax}" cy="${ay}" r="14" fill="${INK}"/>
      <g class="pop" font-family="Do Hyeon" font-size="56" paint-order="stroke" stroke="#fff" stroke-width="14" stroke-linejoin="round">
        <text x="${ax + 30}" y="${ay + 6}" fill="${INK}">원뿔의 꼭짓점</text>
        <text x="${cx + rx - 40}" y="${(ay + cy) / 2 + 40}" fill="${point}">모선</text>
        <text x="${cx - 150}" y="${(ay + cy) / 2 + 80}" fill="#F04452">높이</text>
      </g>
    </svg>`;
  }

  /* ---------- 슬라이드 ---------- */
  /* 사진(앱이 Unsplash·Pixabay·캔바 AI에서 가져와 data URI로 넣음)이 있으면 사진, 없으면 SVG 그림 */
  const okImg = (u) => typeof u === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(u);
  function art(photo, sceneKind, point, alt, bare) {
    if (photo && okImg(photo.src)) return `<img src="${photo.src}" alt="${esc(alt || '')}" draggable="false">`;
    return (CUR_CONE && scene(sceneKind, point)) || photoSpot(point, alt, true); // 1.5.12: 원뿔 장면은 원뿔 차시에서만
  }
  /* 1.9.0: 빈 사진 자리 — 누르면 선생님 기기의 사진을 골라 바로 넣어요(수업에도 저장) */
  const CAM = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6H8l1.5-2h5L16 6h1.5A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3.5"/></svg>';
  const pickIn = () => `<div class="pick-in" data-noedit>${CAM}<span>눌러서 사진 넣기</span></div>`;
  const phAttr = (k, j, q) => (k == null ? '' : ` data-ph="${k}${j == null ? '' : '.' + j}"${q ? ` data-q="${esc(String(q).slice(0, 40))}"` : ''}`);
  const qOf = (s) => (s && s.photoQuery && s.photoQuery.search) || '';
  const hasImg = (ph) => !!(ph && okImg(ph.src));
  // 1.5.12: '사진: 가 / Unsplash, 사진: 나 / Unsplash' → '사진: 가, 나 / Unsplash' 처럼 짧게 묶어요
  function joinCredits(list) {
    const order = [], by = {};
    (list || []).filter(Boolean).forEach((c) => {
      const m = String(c).match(/^\s*(사진|그림|이미지)\s*:\s*(.+?)\s*\/\s*([^/]+?)\s*$/);
      const k = m ? m[1] + '|' + m[3] : '\u0000' + c;
      if (!by[k]) { by[k] = m ? { pre: m[1], src: m[3], names: [] } : { raw: c }; order.push(k); }
      if (m && by[k].names.indexOf(m[2]) < 0) by[k].names.push(m[2]);
    });
    return order.map((k) => by[k].raw || by[k].pre + ': ' + by[k].names.join(', ') + ' / ' + by[k].src).join(', ');
  }
  function credits(L) {
    const c = [];
    L.slides.forEach((s) => { if (s.photo && okImg(s.photo.src) && s.photo.credit) c.push(s.photo.credit); (s.photos || []).forEach((p) => { if (p.photo && okImg(p.photo.src) && p.photo.credit) c.push(p.photo.credit); }); });
    return [...new Set(c)];
  }

  function hlTitle(title, hl) {
    const t = esc(title);
    if (!hl || title.indexOf(hl) < 0) return t;
    return t.replace(esc(hl), `<span class="hl">${esc(hl)}</span>`);
  }
  function titleBlock(s, i) {
    const big = s._ly === 'hero' || s._ly === 'minimal' || s._ly === 'full_bleed' || s._ly === 'immersive';
    const size = big ? (s.title.length <= 13 ? 132 : 108) : s.title.length <= 13 ? 112 : 96;
    return `${s.label ? `<p class="label rise" style="--i:0">${esc(s.label)}</p>` : ''}
      <h1 class="title rise" style="--i:1;font-size:${size}px">${hlTitle(s.title, s.hl)}</h1>`;
  }

  // 1.5.12: 표지 제목은 길이에 맞춰 크기를 정해요 (전자칠판에서 두세 줄 안에, 사진·출처와 닿지 않게)
  function coverSize(t, withArt) {
    const n = String(t || '').length, k = withArt ? 1 : 1.25;
    const px = n <= 8 ? 170 : n <= 14 ? 150 : n <= 20 ? 126 : n <= 26 ? 106 : n <= 34 ? 90 : 78;
    return Math.round(Math.min(190, px * k));
  }
  /* 1.9.3: 분류 카드의 칸 찾기 — 0부터 번호, 1부터 번호, 칸 이름, A·B, 이름 일부 */
  function sortBins(items, bins) {
    const nm = (x) => String(x == null ? '' : x).toLowerCase().replace(/[\s·.,!?'"()\[\]{}:;~\-_/]/g, '');
    const bn = (bins || []).map(nm), n = bn.length, raw = (items || []).map((it) => it && typeof it === 'object' ? (it.bin != null ? it.bin : it.box != null ? it.box : it.group != null ? it.group : it.answer) : null);
    const nums = raw.map((v) => typeof v === 'number' ? v : /^\s*\d+\s*$/.test(String(v == null ? '' : v)) ? Number(v) : null);
    const allNum = nums.every((v) => v != null), oneBased = allNum && nums.length && Math.min(...nums) >= 1 && Math.max(...nums) === n;
    return raw.map((v, k) => {
      if (nums[k] != null) { const x = oneBased ? nums[k] - 1 : nums[k]; return x >= 0 && x < n ? x : -1; }
      const t = nm(v); if (!t) return -1;
      let x = bn.indexOf(t); if (x >= 0) return x;
      if (/^[a-z]$/.test(t) && t.charCodeAt(0) - 97 < n) return t.charCodeAt(0) - 97;
      const hit = bn.map((b, j) => (b && (b.indexOf(t) >= 0 || t.indexOf(b) >= 0)) ? j : -1).filter((j) => j >= 0);
      return hit.length === 1 ? hit[0] : -1;
    });
  }
  /* 1.9.3: 퀴즈 정답 맞추기 — 객관식은 번호(0부터·1부터) 또는 보기 글, OX는 O·X·참·거짓 */
  function quizAns(q) {
    const v = q.a != null ? q.a : q.answer;
    if (q.kind === 'ox') { if (v === true || /^(true|o|○|참|맞)/i.test(String(v))) return 'true'; if (v === false || /^(false|x|×|거짓|틀)/i.test(String(v))) return 'false'; return ''; }
    const ops = (q.options || []).map((o) => String(o).trim()), n = ops.length;
    if (typeof v === 'number' || /^\s*\d+\s*$/.test(String(v))) { const x = Number(v); return x >= 0 && x < n ? String(x) : ''; }
    const c = '①②③④⑤'.indexOf(String(v).trim()); if (c >= 0 && c < n) return String(c);
    const j = ops.indexOf(String(v == null ? '' : v).trim()); return j >= 0 ? String(j) : '';
  }
  /* ---------- 1.10.0: 장면 레이아웃·배경·시각 자료 (AI 지시문 v2.0) ---------- */
  const LAYOUTS = ['full_bleed', 'split', 'hero', 'comparison', 'grid', 'timeline', 'process', 'diagram', 'editorial', 'data', 'immersive', 'minimal'];
  const BGS = ['light', 'soft', 'dark'];
  const MOODS = { clean: ['#FFFFFF', '#1B1F27'], warm: ['#FFF8F0', '#2A1E16'], cool: ['#F3F7FC', '#14202E'], night: ['#FFFFFF', '#141A22', 1], ocean: ['#F2F8FB', '#0D2233', 1], forest: ['#F4F8F3', '#11261C', 1] };
  const VKINDS = ['photo', 'illustration', 'diagram', 'infographic', 'chart', 'map', 'icon', 'timeline', 'comparison', 'process', '3d'];
  const LY_TYPES = { hook: 1, concept: 1, visual: 1 };
  const STACKED = { comparison: 1, grid: 1, timeline: 1, process: 1 };
  let LOOK = null;
  function lum(hex) {
    const n = parseInt(String(hex).slice(1), 16);
    const c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
    return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  }
  // 수업 전체 분위기(mood): 밝은 바탕색과 어두운 바탕색. 템플릿이 있으면 템플릿 바탕을 그대로 두고, 어두운 장만 템플릿 글자색(진하면)으로 칠해요
  function lookOf(L) {
    const raw = (L && (L.look || (L.meta && L.meta.look))) || {};
    const mood = MOODS[raw.mood] ? raw.mood : 'clean', m = MOODS[mood];
    const ink = THEME && HEX.test(THEME.ink || '') ? THEME.ink : '';
    return { mood, light: m[0], dark: ink && lum(ink) < 0.2 ? ink : m[1], darkDefault: !!m[2] && !THEME };
  }
  // 장마다 레이아웃(_ly)·바탕(_bg)·사진 바탕(_bleed)을 정해요. 모르는 값은 버려요
  function prepSlide(s) {
    if (!s || s.type === 'tool') return s;
    const o = Object.assign({}, s);
    let ly = LY_TYPES[s.type] && LAYOUTS.indexOf(s.layout) >= 0 ? s.layout : '';
    let bg = BGS.indexOf(s.bg) >= 0 ? s.bg : '';
    if (ly === 'full_bleed' || ly === 'immersive') {
      if (hasImg(s.photo)) { o._bleed = 1; bg = 'dark'; } else { ly = 'hero'; if (!bg) bg = 'dark'; }
    }
    if (!bg) bg = LOOK && LOOK.darkDefault ? 'dark' : 'light';
    o._ly = ly; o._bg = bg;
    return o;
  }
  function slideCls(s) {
    if (!s || s.type === 'tool') return '';
    return (s._ly ? ' ly-' + s._ly + (STACKED[s._ly] ? ' ly-st' : '') : '') + (s._bg === 'dark' ? ' dk' : s._bg === 'soft' ? ' sf' : '') + (s._bleed ? ' has-bleed' : '');
  }

  /* 선 아이콘 (24칸, 둥근 선) — AI는 이름만 골라요 */
  const PIC = {
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/>',
    cloud: '<path d="M7 18h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.2 9.1 4.5 4.5 0 0 0 7 18z"/>',
    rain: '<path d="M7 14h10a4 4 0 0 0 .6-7.96A6 6 0 0 0 6.2 5.1 4.5 4.5 0 0 0 7 14zM8 17l-1 3M12 17l-1 3M16 17l-1 3"/>',
    snow: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>',
    water: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
    fire: '<path d="M12 3c1 3.5 5 5.5 5 10a5 5 0 0 1-10 0c0-2.5 1.5-4 2.5-5 0 2 1 3 2 3 0-3-1-5.5.5-8z"/>',
    leaf: '<path d="M5 19C5 10 10 5 20 4c0 10-5 15-14 15zM5 19l8-8"/>',
    plant: '<path d="M12 21v-9M12 12c0-4-3-6-7-6 0 4 3 6 7 6zM12 10c0-3 2.5-5 6-5 0 3-2.5 5-6 5zM7 21h10"/>',
    tree: '<path d="M12 3l6 9h-3l4 6H5l4-6H6zM12 18v3"/>',
    mountain: '<path d="M3 20L9.5 9l4 6.5L16 12l5 8z"/>',
    volcano: '<path d="M3 20l6-10h6l6 10zM12 7V3M9.5 7.5L8 5.5M14.5 7.5L16 5.5"/>',
    earth: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.5 3.8 5.7 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.7-3.8-9S9.5 5.5 12 3z"/>',
    map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14"/>',
    pin: '<path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    house: '<path d="M4 11l8-7 8 7M6 9.5V20h12V9.5M10 20v-6h4v6"/>',
    school: '<path d="M4 21V10l8-5 8 5v11M2 21h20M10 21v-5h4v5M12 5V2l3 1.2L12 4.4"/>',
    factory: '<path d="M3 21V11l5 3v-3l5 3v-3l5 3V4h3v17zM3 21h18M7 17h2M12 17h2M17 17h2"/>',
    city: '<path d="M3 21V8h6v13M9 21V3h8v18M17 21v-9h4v9M2 21h20M12 7h2M12 11h2M12 15h2M5 12h2M5 16h2"/>',
    car: '<path d="M3 17v-3.5l2-5A2 2 0 0 1 6.9 7h10.2a2 2 0 0 1 1.9 1.5l2 5V17zM3 13.5h18"/><circle cx="7.5" cy="17.5" r="1.8"/><circle cx="16.5" cy="17.5" r="1.8"/>',
    bus: '<rect x="5" y="3" width="14" height="15" rx="2"/><path d="M5 11h14M7 18v3M17 18v3M8 14.5h.01M16 14.5h.01"/>',
    ship: '<path d="M3 15l1.5 5h15L21 15zM6 15V9h12v6M12 9V4l5 3h-5"/>',
    plane: '<path d="M2 13l8-2 4-8h2l-2 8 6 1 2-2h1l-1 4 1 4h-1l-2-2-6 1 2 8h-2l-4-8-8-2z"/>',
    people: '<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.2c3 .3 5.5 2.6 5.5 5.8"/>',
    person: '<circle cx="12" cy="7" r="4"/><path d="M4 21c0-4.4 3.6-8 8-8s8 3.6 8 8"/>',
    talk: '<path d="M4 5h16v11H9l-5 4z"/>',
    heart: '<path d="M12 20s-8-4.8-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.2 12 20 12 20z"/>',
    money: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="3"/><path d="M6.5 12h.01M17.5 12h.01"/>',
    cart: '<path d="M3 4h2.5l2.2 11h10.6l2-8H6.3"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
    scale: '<path d="M12 3v18M7 21h10M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0z"/>',
    crown: '<path d="M3 8l4.5 4L12 5l4.5 7L21 8l-2 11H5z"/>',
    book: '<path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H12v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H12v16h6.5a1.5 1.5 0 0 0 1.5-1.5z"/>',
    pencil: '<path d="M4 20l1-4L16 5l3 3L8 19zM14 7l3 3"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2V16h5v-.1c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/>',
    question: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01"/>',
    check: '<circle cx="12" cy="12" r="9"/><path d="M8 12.5l2.5 2.5L16 9.5"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M16 16l5 5"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9z"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    chart: '<path d="M4 20V4M4 20h16M8 16v-4M12 16V8M16 16v-6"/>',
    cycle: '<path d="M20 12a8 8 0 0 1-14 5.3M4 12a8 8 0 0 1 14-5.3M18 3v4h-4M6 21v-4h4"/>',
    trash: '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 11v6M14 11v6"/>',
    flask: '<path d="M9 3h6M10 3v6L4.5 19a1.5 1.5 0 0 0 1.3 2h12.4a1.5 1.5 0 0 0 1.3-2L14 9V3M7 15h10"/>',
    magnet: '<path d="M6 3v9a6 6 0 0 0 12 0V3h-4v9a2 2 0 0 1-4 0V3zM6 7h4M14 7h4"/>',
    battery: '<rect x="3" y="7" width="16" height="10" rx="2"/><path d="M21 11v2M6 10v4M9 10v4"/>',
    bolt: '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>',
    music: '<path d="M9 18V5l11-2v13"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>',
    paint: '<path d="M12 3a9 9 0 1 0 0 18c1 0 1.5-.7 1.5-1.5 0-1-.8-1.5-.8-2.5s.8-1.5 1.8-1.5H17a4 4 0 0 0 4-4c0-4.7-4-8.5-9-8.5z"/><circle cx="7.5" cy="11" r="1"/><circle cx="10" cy="7" r="1"/><circle cx="15" cy="7.5" r="1"/>',
    ball: '<circle cx="12" cy="12" r="9"/><path d="M12 3c-2 3-2 15 0 18M3.5 9h17M3.5 15h17"/>',
    phone: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    computer: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4"/>',
    robot: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V5M10 16h4M3 12v3M21 12v3"/><circle cx="12" cy="4" r="1"/><circle cx="9.5" cy="12.5" r="1"/><circle cx="14.5" cy="12.5" r="1"/>',
    flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
    vote: '<path d="M4 14h16v7H4zM8 14V4h8v10M10 9l1.5 1.5L14 7"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>',
    eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    thermometer: '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0zM12 9v8"/>',
    wind: '<path d="M3 8h10a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7"/>',
    fish: '<path d="M2 8l3 4-3 4M5 12c2.5-3.5 6-6 10-6 3 0 5.5 2.5 7 6-1.5 3.5-4 6-7 6-4 0-7.5-2.5-10-6z"/><circle cx="17" cy="11" r="1"/>',
    animal: '<circle cx="8" cy="6.5" r="1.8"/><circle cx="16" cy="6.5" r="1.8"/><circle cx="4.8" cy="11.5" r="1.8"/><circle cx="19.2" cy="11.5" r="1.8"/><path d="M12 12c-3 0-5.5 3.5-5.5 6 0 1.5 1.2 2.5 2.7 2.5 1.2 0 1.8-.7 2.8-.7s1.6.7 2.8.7c1.5 0 2.7-1 2.7-2.5 0-2.5-2.5-6-5.5-6z"/>',
    food: '<path d="M3 11h18a9 9 0 0 1-18 0zM9 7c0-1.5 1-2 1-3.5M14 7c0-1.5 1-2 1-3.5"/>',
    cell: '<ellipse cx="12" cy="12" rx="9" ry="7"/><circle cx="13" cy="11" r="2.5"/><path d="M7 13h.01M9 8h.01M16 15h.01"/>',
    ruler: '<path d="M3 17L17 3l4 4L7 21zM7 13l2 2M10 10l2 2M13 7l2 2"/>',
    shapes: '<circle cx="7" cy="7" r="4"/><rect x="13" y="13" width="8" height="8" rx="1"/><path d="M17 3l4 7h-8zM3 21l4-7 4 7z"/>',
    dot: '<circle cx="12" cy="12" r="4"/>'
  };
  const PIC_ALIAS = { globe: 'earth', world: 'earth', drop: 'water', idea: 'bulb', sprout: 'plant', recycle: 'cycle', law: 'scale', idea2: 'bulb', speech: 'talk', home: 'house', building: 'city', time: 'clock', money2: 'money', coin: 'money', trophy: 'star', light: 'bulb', electricity: 'bolt', energy: 'bolt' };
  const picName = (n) => { n = String(n || '').toLowerCase().trim(); return PIC[n] ? n : PIC[PIC_ALIAS[n]] ? PIC_ALIAS[n] : 'dot'; };
  const pic = (n, cls) => `<svg class="${cls || 'vx-ic'}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PIC[picName(n)]}</svg>`;
  const txt = (v, n) => esc(String(v == null ? '' : v).slice(0, n || 60));
  const arr = (a, lo, hi) => (Array.isArray(a) ? a : []).filter((x) => x != null && x !== '').slice(0, hi);
  const PALETTE = ['#FF9F00', '#03B26C', '#8B5CF6', '#F04452', '#00A3BF', '#3182F6'];
  const pal = (point, k) => (k === 0 ? point : PALETTE.filter((c) => c.toLowerCase() !== String(point).toLowerCase())[(k - 1) % 5]);
  const num = (v) => { const n = typeof v === 'number' ? v : parseFloat(String(v).replace(/,/g, '')); return isFinite(n) ? n : null; };
  const fmt = (n) => (Math.abs(n) >= 1000 ? Math.round(n).toLocaleString('ko-KR') : String(Math.round(n * 100) / 100));

  /* 지도: 세계지도(geo-data)에서 나라를 찾아 그 둘레만 잘라 보여 줘요 */
  function geoBox(d) {
    let x = 0, y = 0, a = [Infinity, Infinity, -Infinity, -Infinity];
    const re = /([Mml])\s*(-?[\d.]+)\s+(-?[\d.]+)/g; let m;
    while ((m = re.exec(d))) { const p = +m[2], q = +m[3]; if (m[1] === 'l') { x += p; y += q; } else { x = p; y = q; } a[0] = Math.min(a[0], x); a[1] = Math.min(a[1], y); a[2] = Math.max(a[2], x); a[3] = Math.max(a[3], y); }
    return a;
  }
  function drawMap(v, L) {
    const G = root.LexioGeo, point = L.meta.point;
    const names = arr(v.places, 1, 8).map((p) => String(p).trim());
    if (!G || !G.countries) return '';
    const norm = (t) => String(t).replace(/\s/g, '');
    let hits = names.map((n) => G.countries.find((c) => norm(c.ko) === norm(n)) || G.countries.find((c) => norm(c.ko).indexOf(norm(n)) >= 0 && norm(n).length >= 2)).filter(Boolean);
    if (!hits.length && v.area) hits = G.countries.filter((c) => c.c === String(v.area).trim());
    const miss = names.filter((n) => !hits.some((c) => norm(c.ko) === norm(n) || norm(c.ko).indexOf(norm(n)) >= 0));
    if (!hits.length) return '';
    const box = [Infinity, Infinity, -Infinity, -Infinity];
    hits.forEach((c) => { c._b = c._b || geoBox(c.d); box[0] = Math.min(box[0], c._b[0]); box[1] = Math.min(box[1], c._b[1]); box[2] = Math.max(box[2], c._b[2]); box[3] = Math.max(box[3], c._b[3]); });
    let w = box[2] - box[0], h = box[3] - box[1];
    const cx = (box[0] + box[2]) / 2, cy = (box[1] + box[3]) / 2;
    w = Math.max(260, w * 1.35); h = Math.max(w * 0.62, h * 1.35);
    if (w < h * 1.2) w = h * 1.2;
    const vb = [cx - w / 2, cy - h / 2, w, h];
    const ids = {}; hits.forEach((c) => { ids[c.id] = 1; });
    const shapes = G.countries.filter((c) => { c._b = c._b || geoBox(c.d); return c._b[2] >= vb[0] && c._b[0] <= vb[0] + w && c._b[3] >= vb[1] && c._b[1] <= vb[1] + h; })
      .map((c) => `<path d="${c.d}" class="${ids[c.id] ? 'vx-hit' : 'vx-land'}"/>`).join('');
    const fz = w * 0.042;
    const marks = (names.length ? hits : []).slice(0, 8).map((c) => `<circle cx="${c.x}" cy="${c.y}" r="${(w * 0.012).toFixed(1)}" class="vx-dot"/><text x="${c.x}" y="${(c.y - w * 0.03).toFixed(1)}" font-size="${fz.toFixed(1)}" class="vx-mlab" text-anchor="middle">${esc(c.ko)}</text>`).join('');
    return `<div class="vx-map"><svg viewBox="${vb.map((n) => n.toFixed(1)).join(' ')}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${esc(hits.map((c) => c.ko).join(', '))} 지도"><rect class="vx-sea" x="${vb[0]}" y="${vb[1]}" width="${w}" height="${h}"/>${shapes}${marks}</svg></div>${miss.length ? `<p class="vx-cap">${esc(miss.join(' · '))}</p>` : ''}`;
  }

  /* 3차원 입체: 정육면체·직육면체·삼각기둥은 겨냥도로, 원뿔·원기둥·구·사각뿔은 기존 그림으로 */
  function solid(kind, point) {
    const fill = tint(point, 0.16), side = tint(point, 0.3);
    const ln = 'stroke="' + INK + '" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"';
    const da = 'stroke="' + INK + '" stroke-width="4" stroke-dasharray="10 10" stroke-linecap="round" fill="none"';
    const box = (w, h, d) => { const x0 = 100 - (w + d * 0.6) / 2, y0 = 100 - (h - d * 0.5) / 2; const A = [x0, y0], B = [x0 + w, y0], C = [x0 + w, y0 + h], D = [x0, y0 + h], dx = d * 0.6, dy = -d * 0.5;
      const p = (q) => q[0].toFixed(1) + ' ' + q[1].toFixed(1), s = (q) => [q[0] + dx, q[1] + dy];
      return `<path d="M${p(A)} L${p(B)} L${p(C)} L${p(D)} Z" fill="${fill}" ${ln}/><path d="M${p(A)} L${p(s(A))} L${p(s(B))} L${p(B)} Z" fill="${side}" ${ln}/><path d="M${p(B)} L${p(s(B))} L${p(s(C))} L${p(C)} Z" fill="${side}" ${ln}/><path d="M${p(D)} L${p(s(D))} L${p(s(C))} M${p(s(D))} L${p(s(A))}" ${da}/>`; };
    let body = '';
    if (kind === 'cube') body = box(96, 96, 80);
    else if (kind === 'cuboid') body = box(128, 80, 70);
    else if (kind === 'prism') body = `<path d="M40 150 L120 150 L80 84 Z" fill="${fill}" ${ln}/><path d="M80 84 L130 50 L170 116 L120 150 Z" fill="${side}" ${ln}/><path d="M40 150 L90 116 L170 116 M90 116 L130 50" ${da}/>`;
    else return shape(kind === 'cone' ? 'cone' : kind === 'cylinder' ? 'cylinder' : kind === 'sphere' ? 'sphere' : 'pyramid4', point);
    return `<svg viewBox="0 0 200 200" role="img" aria-label="${esc(SOLID_NAME[kind] || '')}">${body}</svg>`;
  }
  const SOLID_NAME = { cube: '정육면체', cuboid: '직육면체', prism: '삼각기둥', cone: '원뿔', cylinder: '원기둥', sphere: '구', pyramid: '사각뿔' };

  // 시각 자료 한 개를 그려요. 그릴 수 없으면 '' (그러면 원래 그림·사진 자리로 돌아가요)
  function drawVisual(s, L) {
    let v = s.visual; if (typeof v === 'string') v = { kind: v };
    if (!v || typeof v !== 'object') return '';
    const kind = String(v.kind || '').toLowerCase(), point = L.meta.point;
    if (VKINDS.indexOf(kind) < 0 || kind === 'photo') return '';
    let inner = '';
    if (kind === 'icon') {
      const items = arr(v.items, 1, 6).map((it) => (typeof it === 'string' ? { icon: it, label: '' } : it)).filter((it) => it && typeof it === 'object');
      if (!items.length) return '';
      const n = items.length, cols = n <= 3 ? n : n === 4 ? 2 : 3;
      inner = `<div class="vx-grid" style="--c:${cols};--r:${Math.ceil(n / cols)}">${items.map((it, k) => `<div class="vx-tile rise" style="--i:${k + 2}"><span class="vx-icb">${pic(it.icon)}</span>${it.label ? `<span class="vx-c">${txt(it.label, 24)}</span>` : ''}</div>`).join('')}</div>`;
    } else if (kind === 'illustration') {
      inner = `<div class="vx-ill"><span class="vx-big">${pic(v.icon)}</span>${v.caption ? `<p class="vx-c">${txt(v.caption, 40)}</p>` : ''}</div>`;
    } else if (kind === 'diagram') {
      const nodes = arr(v.nodes, 2, 6).map((x) => (typeof x === 'object' ? x.text || x.label : x));
      if (nodes.length < 2) return '';
      const form = ['radial', 'cycle', 'tree'].indexOf(v.form) >= 0 ? v.form : 'radial', n = nodes.length, center = v.center ? String(v.center) : '';
      let pos = [];
      if (form === 'tree') pos = nodes.map((_, k) => [((k + 0.5) / n) * 100, 74]);
      else if (n === 2) pos = [[18, 50], [82, 50]];
      else pos = nodes.map((_, k) => { const a = (-90 + (360 / n) * k) * Math.PI / 180; return [50 + 34 * Math.cos(a), 50 + 38 * Math.sin(a)]; });
      const c0 = form === 'tree' ? [50, 18] : [50, 50];
      let lines = '';
      if (form === 'cycle') lines = pos.map((p, k) => { const q = pos[(k + 1) % n]; const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; return `<path d="M${p[0].toFixed(1)} ${p[1].toFixed(1)} Q${(mx + (mx - 50) * 0.35).toFixed(1)} ${(my + (my - 50) * 0.35).toFixed(1)} ${q[0].toFixed(1)} ${q[1].toFixed(1)}"/>`; }).join('');
      else if (center || form === 'tree') lines = pos.map((p) => form === 'tree' ? `<path d="M${c0[0]} ${c0[1]} V46 H${p[0].toFixed(1)} V${p[1]}"/>` : `<path d="M50 50 L${p[0].toFixed(1)} ${p[1].toFixed(1)}"/>`).join('');
      const wid = form === 'tree' ? Math.min(30, 92 / n) : n > 4 ? 24 : 26;
      inner = `<div class="vx-dia f-${form}"><svg class="vx-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${lines}</svg>
        ${center ? `<div class="vx-node vx-center" style="left:${c0[0]}%;top:${c0[1]}%"><span class="vx-c">${txt(center, 20)}</span></div>` : ''}
        ${nodes.map((t, k) => `<div class="vx-node rise" style="--i:${k + 2};left:${pos[k][0].toFixed(1)}%;top:${pos[k][1].toFixed(1)}%;width:${wid}%">${form === 'cycle' ? `<b class="vx-k">${k + 1}</b>` : ''}<span class="vx-c">${txt(t, 24)}</span></div>`).join('')}</div>`;
    } else if (kind === 'infographic') {
      const facts = arr(v.facts, 1, 4).filter((f) => f && typeof f === 'object' && f.value != null);
      if (!facts.length) return '';
      const n = facts.length, cols = n === 4 ? 2 : n;
      inner = `<div class="vx-facts" style="--c:${cols}">${facts.map((f, k) => `<div class="vx-fact rise" style="--i:${k + 2}">${f.icon ? pic(f.icon, 'vx-ic sm') : ''}<p class="vx-n">${txt(f.value, 12)}${f.unit ? `<small>${txt(f.unit, 8)}</small>` : ''}</p>${f.label ? `<p class="vx-c">${txt(f.label, 30)}</p>` : ''}</div>`).join('')}</div>`;
    } else if (kind === 'chart') {
      const labels = arr(v.labels, 2, 8), vals = labels.map((_, k) => num((v.values || [])[k]));
      if (labels.length < 2 || vals.some((x) => x == null)) return '';
      const type = ['bar', 'line', 'pie'].indexOf(v.chart) >= 0 ? v.chart : 'bar', unit = v.unit ? txt(v.unit, 8) : '';
      const max = Math.max(...vals.map(Math.abs), 1e-9);
      if (type === 'bar') {
        inner = `<div class="vx-bars" style="--n:${labels.length}">${labels.map((l, k) => `<div class="vx-bar"><i style="height:${Math.max(2, (Math.max(0, vals[k]) / max) * 100).toFixed(1)}%"><span class="vx-v">${fmt(vals[k])}${unit}</span></i><span class="vx-c">${txt(l, 14)}</span></div>`).join('')}</div>`;
      } else if (type === 'line') {
        const lo = Math.min(0, ...vals), hi = Math.max(...vals), rng = hi - lo || 1, n = labels.length;
        const P = vals.map((x, k) => [((k + 0.5) / n) * 100, 92 - ((x - lo) / rng) * 78]);
        inner = `<div class="vx-line"><div class="vx-plot"><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M0 92H100" class="vx-axis"/><path d="M${P.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L')}" class="vx-pl"/></svg>
          ${P.map((p, k) => `<span class="vx-pt" style="left:${p[0].toFixed(1)}%;top:${p[1].toFixed(1)}%"><b class="vx-v">${fmt(vals[k])}${unit}</b></span>`).join('')}</div>
          <div class="vx-xl" style="--n:${n}">${labels.map((l) => `<span class="vx-c">${txt(l, 10)}</span>`).join('')}</div></div>`;
      } else {
        const tot = vals.reduce((a, b) => a + Math.max(0, b), 0) || 1; let acc = 0;
        const segs = vals.map((x, k) => { const f = Math.max(0, x) / tot * 100, o = `<circle r="15.915" cx="21" cy="21" fill="none" stroke="${pal(point, k)}" stroke-width="7" stroke-dasharray="${f.toFixed(2)} ${(100 - f).toFixed(2)}" stroke-dashoffset="${(25 - acc).toFixed(2)}"/>`; acc += f; return o; }).join('');
        inner = `<div class="vx-pie"><svg viewBox="0 0 42 42" aria-hidden="true">${segs}</svg><ul class="vx-leg">${labels.map((l, k) => `<li><i style="background:${pal(point, k)}"></i><span class="vx-c">${txt(l, 14)}</span><b class="vx-v">${fmt(vals[k])}${unit}</b></li>`).join('')}</ul></div>`;
      }
    } else if (kind === 'map') {
      inner = drawMap(v, L);
      if (!inner) inner = `<div class="vx-ill"><span class="vx-big">${pic('earth')}</span>${arr(v.places, 1, 6).length ? `<p class="vx-c">${esc(arr(v.places, 1, 6).join(' · '))}</p>` : ''}</div>`;
    } else if (kind === 'timeline') {
      const ev = arr(v.events, 2, 6).filter((e) => e && typeof e === 'object');
      if (ev.length < 2) return '';
      inner = `<div class="vx-tl" style="--n:${ev.length}">${ev.map((e, k) => `<div class="vx-ev rise" style="--i:${k + 2}"><p class="vx-when">${txt(e.when, 14)}</p><i></i><p class="vx-c">${txt(e.text, 40)}</p></div>`).join('')}</div>`;
    } else if (kind === 'comparison') {
      const side = (o) => (o && typeof o === 'object' ? `<div class="vx-side rise"><p class="vx-h">${txt(o.title, 16)}</p><ul>${arr(o.items, 1, 4).map((x) => `<li class="vx-c">${txt(x, 40)}</li>`).join('')}</ul></div>` : '');
      if (!v.left || !v.right) return '';
      inner = `<div class="vx-cmp">${side(v.left)}${side(v.right)}</div>`;
    } else if (kind === 'process') {
      const st = arr(v.steps, 2, 6).map((x) => (typeof x === 'object' ? x.text || x.label : x));
      if (st.length < 2) return '';
      const n = st.length, cols = n <= 3 ? n : n === 4 ? 2 : 3;
      inner = `<ol class="vx-steps" style="--c:${cols}">${st.map((t, k) => `<li class="rise" style="--i:${k + 2}"><b class="vx-k">${k + 1}</b><span class="vx-c">${txt(t, 40)}</span></li>`).join('')}</ol>`;
    } else if (kind === '3d') {
      const sh = String(v.shape || '').toLowerCase();
      if (!SOLID_NAME[sh]) return '';
      inner = `<div class="vx-ill vx-3d">${solid(sh, point)}<p class="vx-c">${esc(SOLID_NAME[sh])}</p></div>`;
    }
    if (!inner) return '';
    return `<figure class="vis v-${kind} grow" data-cap="${esc(s.title || '')}">${inner}</figure>`;
  }
  /* 1.10.0: 장면 레이아웃 12종·바탕(light·soft·dark)·사진 바탕·시각 자료 CSS */
  function lookCss(point) {
    const K = LOOK || { light: '#FFFFFF', dark: '#1B1F27' };
    const base = THEME ? (THEME.bg || '#FFFFFF') : K.light;
    const pt = tint(point, 0.62);
    return `
:root{--dkbg:${K.dark};--sfbg:${tint(point, 0.07)};--pt:${pt};--sbg:${base}}
${THEME ? '' : `html,body,#stage{background:${base}}`}
.slide{--sbg:${base}}
.split.solo{grid-template-columns:minmax(0,1fr)}
.split.solo>figure{justify-self:center;width:100%;max-width:1440px}
#stage.tall .split.solo{grid-template-rows:minmax(0,1fr)}
/* 시각 자료 */
.vis{margin:0;height:100%;max-height:640px;width:100%;min-width:0;min-height:0;container-type:size;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center}
.vx-c{margin:0;font-size:clamp(24px,5cqmin,46px);line-height:1.32;text-align:center;color:var(--ink);text-wrap:balance;overflow-wrap:break-word}
.vx-ic{width:100%;height:100%;display:block}
.vx-ic.sm{flex:none;width:clamp(44px,11cqmin,88px);height:clamp(44px,11cqmin,88px);color:var(--point)}
.vx-grid{width:100%;height:100%;display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));grid-template-rows:repeat(var(--r),minmax(0,1fr));gap:clamp(14px,3cqmin,28px)}
.vx-tile{min-width:0;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(8px,2cqmin,18px);padding:clamp(12px,3cqmin,28px);background:var(--face);border-radius:32px;overflow:hidden}
.vx-icb{flex:none;display:flex;width:clamp(56px,min(17cqmin,calc(40cqh / var(--r))),150px);aspect-ratio:1;color:var(--point)}
.vx-ill{width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(12px,3cqmin,28px)}
.vx-big{flex:none;display:flex;width:min(62cqmin,440px);aspect-ratio:1;padding:min(11cqmin,80px);border-radius:50%;background:var(--soft);color:var(--point)}
.vx-3d svg{flex:none;width:min(66cqmin,460px);height:min(66cqmin,460px)}
.vx-dia{position:relative;width:100%;height:100%}
.vx-lines{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.vx-lines path{fill:none;stroke:var(--soft2);stroke-width:6;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}
.vx-node{position:absolute;translate:-50% -50%;display:flex;align-items:center;justify-content:center;gap:12px;min-height:clamp(60px,14cqmin,120px);padding:clamp(10px,2.2cqmin,22px) clamp(12px,2.4cqmin,24px);border-radius:28px;background:var(--face);box-shadow:0 0 0 6px var(--sbg)}
.vx-node .vx-c{font-size:clamp(22px,4.4cqmin,40px)}
.vx-center{z-index:1;width:30%;background:var(--point)}
.vx-center .vx-c{color:#fff;font-family:'Do Hyeon'}
.vx-k{flex:none;width:clamp(36px,7cqmin,56px);height:clamp(36px,7cqmin,56px);border-radius:50%;background:var(--point);color:#fff;font-family:'Do Hyeon';font-weight:400;font-size:clamp(22px,4.2cqmin,34px);line-height:1;display:flex;align-items:center;justify-content:center}
.vx-facts{width:100%;display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));gap:clamp(14px,3cqmin,28px)}
.vx-fact{min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(6px,1.6cqmin,14px);padding:clamp(18px,4.4cqmin,44px) clamp(12px,2.4cqmin,24px);background:var(--face);border-radius:32px;text-align:center;overflow:hidden}
.vx-n{margin:0;font-family:'Do Hyeon';font-size:clamp(44px,min(14cqmin,calc(30cqi / var(--c))),124px);line-height:1.05;color:var(--point);white-space:nowrap}
.vx-n small{font-size:.44em;margin-left:.12em;color:var(--ink)}
.vx-bars{width:100%;height:100%;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:clamp(10px,3cqi,36px);padding-top:clamp(40px,9cqmin,72px)}
.vx-bar{min-width:0;min-height:0;display:grid;grid-template-rows:minmax(0,1fr) auto;row-gap:12px}
.vx-bar i{position:relative;align-self:end;justify-self:center;width:min(100%,120px);border-radius:16px 16px 6px 6px;background:var(--point)}
.vx-bar:nth-child(2n) i{opacity:.72}
.vx-v{font-family:'Do Hyeon';font-style:normal;font-size:clamp(22px,4.6cqmin,40px);line-height:1.1;color:var(--ink);white-space:nowrap}
.vx-bar .vx-v{position:absolute;left:50%;bottom:calc(100% + 8px);translate:-50% 0}
.vx-bar .vx-c{font-size:clamp(20px,4cqmin,34px);border-top:3px solid var(--line);padding-top:10px}
.vx-line{width:100%;height:100%;display:grid;grid-template-rows:minmax(0,1fr) auto;row-gap:14px;padding-top:clamp(40px,9cqmin,72px)}
.vx-plot{position:relative;min-height:0}
.vx-plot svg{position:absolute;inset:0;width:100%;height:100%;overflow:visible}
.vx-axis{stroke:var(--line);stroke-width:3;vector-effect:non-scaling-stroke}
.vx-pl{fill:none;stroke:var(--point);stroke-width:6;stroke-linecap:round;stroke-linejoin:round;vector-effect:non-scaling-stroke}
.vx-pt{position:absolute;width:22px;height:22px;translate:-50% -50%;border-radius:50%;background:var(--point);box-shadow:0 0 0 5px var(--sbg)}
.vx-pt .vx-v{position:absolute;left:50%;bottom:calc(100% + 10px);translate:-50% 0;padding:0 8px;border-radius:10px;background:var(--sbg)}
.vx-xl{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr))}
.vx-xl .vx-c{font-size:clamp(20px,4cqmin,34px)}
.vx-pie{width:100%;height:100%;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(16px,4cqi,48px);align-items:center}
.vx-pie svg{width:100%;max-height:100%;aspect-ratio:1;min-height:0}
.vx-leg{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:clamp(8px,2.2cqmin,20px);min-width:0}
.vx-leg li{display:flex;align-items:center;gap:14px}
.vx-leg i{flex:none;width:28px;height:28px;border-radius:8px}
.vx-leg .vx-c{text-align:left;flex:1;min-width:0}
@container (max-aspect-ratio: 1/1){.vx-pie{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;justify-items:center}}
.vx-map{flex:1;min-height:0;width:100%;display:flex}
.vx-map svg{width:100%;height:100%}
.vx-sea{fill:none}
.vx-land{fill:#DCE1E7;stroke:var(--sbg);stroke-width:.6}
.vx-hit{fill:var(--point);stroke:var(--sbg);stroke-width:.6}
.vx-dot{fill:#fff;stroke:var(--ink);stroke-width:1.4}
.vx-mlab{font-family:'Do Hyeon';fill:var(--ink);paint-order:stroke;stroke:var(--sbg);stroke-width:3px;stroke-linejoin:round}
.vx-cap{margin:12px 0 0;font-size:clamp(22px,4cqmin,34px);color:var(--sub);text-align:center}
.vx-tl{position:relative;width:100%;height:100%;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));column-gap:clamp(8px,2cqi,24px)}
.vx-tl::before{content:"";position:absolute;left:2%;right:2%;top:50%;height:6px;translate:0 -50%;border-radius:3px;background:var(--soft2)}
.vx-ev{position:relative;min-width:0;display:grid;grid-template-rows:minmax(0,1fr) auto minmax(0,1fr);justify-items:center;row-gap:clamp(10px,2.4cqmin,22px);text-align:center}
.vx-when{align-self:end;margin:0;font-family:'Do Hyeon';font-size:clamp(26px,5.4cqmin,48px);line-height:1.1;color:var(--point)}
.vx-ev i{width:clamp(22px,4.4cqmin,34px);height:clamp(22px,4.4cqmin,34px);border-radius:50%;background:var(--point);box-shadow:0 0 0 6px var(--sbg)}
.vx-ev .vx-c{align-self:start;font-size:clamp(20px,4.2cqmin,38px)}
@container (max-aspect-ratio: 9/10){
.vx-tl{grid-template-columns:minmax(0,1fr);grid-template-rows:repeat(var(--n),minmax(0,1fr));row-gap:0}
.vx-tl::before{left:30%;right:auto;top:3%;bottom:3%;width:6px;height:auto;translate:-50% 0}
.vx-ev{grid-template-rows:none;grid-template-columns:minmax(0,1fr) auto minmax(0,2fr);align-items:center;column-gap:20px}
.vx-when{align-self:center;justify-self:end;text-align:right}.vx-ev .vx-c{align-self:center;justify-self:start;text-align:left}}
.vx-cmp{width:100%;height:100%;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:clamp(14px,3cqi,32px)}
.vx-side{min-width:0;min-height:0;display:flex;flex-direction:column;gap:clamp(10px,2.4cqmin,22px);padding:clamp(18px,4cqmin,40px);border-radius:32px;background:var(--face);overflow:hidden}
.vx-side+.vx-side{background:var(--soft)}
.vx-h{margin:0;font-family:'Do Hyeon';font-size:clamp(30px,7cqmin,60px);line-height:1.15;color:var(--point);text-align:center}
.vx-side ul{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:clamp(8px,2cqmin,18px)}
.vx-side li.vx-c{text-align:left;padding-left:1.1em;position:relative}
.vx-side li.vx-c::before{content:"";position:absolute;left:.2em;top:.56em;width:.42em;height:.42em;border-radius:50%;background:var(--point)}
.vx-steps{list-style:none;margin:0;padding:0;width:100%;display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));gap:clamp(14px,3cqmin,28px)}
.vx-steps li{min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(8px,2cqmin,18px);padding:clamp(16px,3.6cqmin,36px) clamp(12px,2.4cqmin,24px);border-radius:28px;background:var(--face)}
/* 레이아웃 */
.slide.ly-hero>.label,.slide.ly-hero>.title,.slide.ly-minimal>.label,.slide.ly-minimal>.title{align-self:center;text-align:center;max-width:1600px}
.ly-hero .split{display:flex;flex-direction:column;align-items:center;gap:32px}
.ly-hero .split>figure{order:-1;flex:1 1 0;min-height:0;height:auto;width:100%;max-width:1240px}
.ly-hero .split>figure.art.pick-photo{min-height:0}
.ly-hero .col,.ly-minimal .col{align-items:center;text-align:center;max-width:1440px;width:100%}
.ly-hero .points,.ly-minimal .points{align-self:stretch;text-align:left}
.slide.ly-minimal{justify-content:center}
.ly-minimal .split{flex:0 1 auto;display:flex;flex-direction:column;align-items:center;gap:40px}
.ly-minimal .split>figure{order:-1;height:340px;max-height:340px;width:100%;max-width:900px}
.ly-minimal .fig-auto,.ly-st .fig-auto{display:none}
.ly-editorial .split{grid-template-columns:minmax(0,1.3fr) minmax(0,.75fr)}
.ly-editorial .split>figure{order:1}
.ly-editorial .col{order:0}
.ly-editorial>.title{max-width:1500px}
.ly-diagram .split,.ly-data .split{grid-template-columns:minmax(0,1.5fr) minmax(0,1fr)}
.ly-diagram .split>figure,.ly-data .split>figure{order:-1;max-height:720px}
.ly-diagram .split.solo,.ly-data .split.solo{grid-template-columns:minmax(0,1fr)}
.ly-st .split{display:flex;flex-direction:column;align-items:stretch;gap:32px}
.ly-st .split>figure{order:-1;flex:1 1 0;min-height:0;height:auto;max-height:none;width:100%}
.ly-st .col{flex:0 1 auto;min-height:0}
.ly-st .split:not(:has(>figure:not(.fig-auto))) .col{flex:1 1 auto;justify-content:center}
.ly-grid .points{display:grid;grid-template-columns:repeat(auto-fit,minmax(380px,1fr));gap:24px}
.ly-grid .points li,.ly-comparison .points li,.ly-process .points li{flex-direction:column;gap:16px;padding:28px 32px;border-radius:28px;background:var(--face)}
.ly-comparison .points{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px}
.ly-timeline .points,.ly-process .points{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:28px;position:relative}
.ly-timeline .points li{flex-direction:column;gap:20px;position:relative}
.ly-timeline .points::before{content:"";position:absolute;left:36px;right:36px;top:36px;height:6px;translate:0 -50%;border-radius:3px;background:var(--soft2)}
.ly-st .points li.step{--phl:0px;--pht:96px}
.ly-grid .points li.step,.ly-comparison .points li.step,.ly-process .points li.step{--pht:112px}
#stage.tall .ly-st .points{display:flex;flex-direction:column;gap:20px}
#stage.tall .ly-st .points li{flex-direction:row}
#stage.tall .ly-st .points li.step{--phl:100px;--pht:0px}
#stage.tall .ly-grid .points li.step,#stage.tall .ly-comparison .points li.step,#stage.tall .ly-process .points li.step{--phl:120px}
#stage.tall .ly-st .split:not(:has(>figure:not(.fig-auto))) .col{justify-content:flex-start}
#stage.tall .ly-timeline .points::before{display:none}
#stage.tall .ly-editorial .split,#stage.tall .ly-diagram .split,#stage.tall .ly-data .split{grid-template-columns:minmax(0,1fr)}
#stage.tall .ly-editorial .split>figure{order:-1}
/* 진한 바탕 */
.slide.dk{background:var(--dkbg);color:#F4F6F8;--ink:#F4F6F8;--sub:#B9C2CE;--line:rgba(255,255,255,.22);--face:rgba(255,255,255,.08);--soft:rgba(255,255,255,.1);--soft2:rgba(255,255,255,.3);--sbg:var(--dkbg)}
.slide.slide.dk>.label{color:var(--pt);background:none;padding:0;border-radius:0}
.slide.dk>.label::before{background:var(--pt)}
.slide.dk .hl,.slide.dk .qtext b,.slide.dk .score b,.slide.dk .vx-n,.slide.dk .vx-h,.slide.dk .vx-when,.slide.dk .vx-icb,.slide.dk .vx-big,.slide.dk .vx-ic.sm{color:var(--pt)}
.slide.dk .hl{background-image:linear-gradient(rgba(255,255,255,.16),rgba(255,255,255,.16))}
.slide.dk .points li,.slide.dk .conclusion,.slide.dk .reveal-box,.slide.dk .tcard,.slide.dk .case{background:rgba(255,255,255,.08);box-shadow:none;color:#F4F6F8}
.slide.dk .ly-timeline .points li,.ly-timeline.dk .points li{background:none}
.slide.dk .mc-btn,.slide.dk .ox-btn,.slide.dk .sort-item,.slide.dk .pill-btn,.slide.dk .case-art figcaption{color:#191F28}
.slide.dk .mc-btn .n{color:#6B7684}
.slide.dk .ox-btn svg{stroke:#191F28}
.slide.dk .vx-land{fill:rgba(255,255,255,.2)}
.slide.dk .vx-dot{fill:var(--dkbg);stroke:#fff}
.slide.dk .credit{color:#B9C2CE}
#stage.on-dk::before{border-color:rgba(255,255,255,.3)}
#stage.on-dk .top,#stage.on-dk .top button{color:#C9D1DB}
/* 연한 바탕 */
.slide.sf{background:var(--sfbg);--face:#FFFFFF;--soft:#FFFFFF;--sbg:var(--sfbg)}
.slide.sf .points li,.slide.sf .conclusion,.slide.sf .reveal-box{background:#FFFFFF}
.slide.sf .ly-timeline .points li,.ly-timeline.sf .points li{background:none}
/* 사진이 화면을 가득 채우는 장 */
.slide.has-bleed{z-index:0;background:#141A22;color:#fff;--ink:#fff;--sub:rgba(255,255,255,.86);--sbg:#141A22}
.slide.has-bleed::before,.slide.has-bleed::after{display:none}
.bleed{position:absolute;inset:0;margin:0;z-index:-1;overflow:hidden}
.bleed>img{width:100%;height:100%;object-fit:cover;display:block}
.bleed::after{content:"";position:absolute;inset:0;pointer-events:none;background:linear-gradient(0deg,rgba(10,14,20,.88) 0%,rgba(10,14,20,.62) 48%,rgba(10,14,20,.22) 100%)}
.ly-immersive .bleed::after{background:linear-gradient(90deg,rgba(10,14,20,.9) 0%,rgba(10,14,20,.74) 46%,rgba(10,14,20,.18) 78%)}
.slide.ly-full_bleed{justify-content:flex-end;padding-bottom:150px}
.slide.ly-immersive{justify-content:center}
.slide.has-bleed .split{flex:0 1 auto;display:block}
.slide.has-bleed>.title,.slide.has-bleed .col{max-width:1320px}
.slide.ly-immersive>.title,.slide.ly-immersive>.label,.slide.ly-immersive .col{max-width:980px}
.slide.slide.has-bleed>.label{align-self:flex-start;background:var(--point);color:#fff;padding:10px 26px;border-radius:999px}
.slide.has-bleed .hl{color:#fff;background:var(--point);background-size:auto;padding:0 .12em;border-radius:12px;-webkit-box-decoration-break:clone;box-decoration-break:clone;animation:none}
.slide.has-bleed .points li,.slide.has-bleed .conclusion,.slide.has-bleed .reveal-box{background:rgba(10,14,20,.55);box-shadow:none;color:#fff}
#stage.tall .ly-immersive .bleed::after{background:rgba(10,14,20,.7)}
#stage.tall .slide.ly-full_bleed{padding-bottom:180px}
`;
  }
  const SLIDE = {
    tool(s, L) {
      return `${s.title ? titleBlock(s) : ''}${TOOLS ? TOOLS.render(s, L) : ''}`;
    },
    cover(s, L) {
      // 1.5.6: 표지 그림은 차시에 맞는 사진(photoQuery로 찾은 것)이나 원뿔 차시의 원뿔 친구만. 없으면 글만 크게
      const ph = s.photo && okImg(s.photo.src), ch = ph ? '' : character(L.meta.point, s.character, L);
      /* 1.9.0: 사진이 있으면 사진이 화면을 가득 채우고 발문을 그 위에 크게 (사진 표지) */
      if (ph) return `<div class="cover photo-led">
        <figure class="cover-bg"${phAttr(s._k, null, qOf(s))} data-cap="${esc(s.title)}">${art(s.photo, '', L.meta.point, s.title)}</figure>
        <div class="cover-text">
          <p class="label rise" style="--i:0">${esc(s.label)}</p>
          <h1 class="cover-title rise" style="--i:1;font-size:${Math.min(150, coverSize(s.title, false))}px">${hlTitle(s.title, s.hl)}</h1>
          ${s.sub ? `<p class="sub rise" style="--i:2">${esc(s.sub)}</p>` : ''}
        </div>
      </div>${s.photo.credit ? `<p class="credit on-photo">${esc(s.photo.credit)}</p>` : ''}`;
      const coverArt = ch ? `<div class="cover-art grow">${ch}</div>` : '';
      const coverPick = ch ? '' : `<button class="cover-pick" type="button"${phAttr(s._k, null, qOf(s) || String(L.meta.lessonTitle || '').replace(/\d+차시/, '').trim())} data-noedit aria-label="표지 사진 넣기">${CAM}</button>`;
      return `${coverPick}<div class="cover${coverArt ? '' : ' solo'}">
        <div class="cover-text">
          <p class="label rise" style="--i:0">${esc(s.label)}</p>
          <h1 class="cover-title rise" style="--i:1;font-size:${coverSize(s.title, !!coverArt)}px">${hlTitle(s.title, s.hl)}</h1>
          ${s.sub ? `<p class="sub rise" style="--i:2">${esc(s.sub)}</p>` : ''}
        </div>
        ${coverArt}
      </div>${ph && s.photo.credit ? `<p class="credit">${esc(s.photo.credit)}</p>` : ''}`;
    },
    hook(s, L) {
      const has = hasImg(s.photo), sc = !has && CUR_CONE && scene(s.scene, L.meta.point), vis = s._bleed ? '' : drawVisual(s, L); // 1.10.0: 시각 자료가 있으면 그것을 그려요
      const fig = s._bleed ? '' : vis || (has || sc ? `<figure class="art grow zoomable"${phAttr(s._k)} data-cap="${esc(s.title)}">${has ? art(s.photo, s.scene, L.meta.point, s.title) : sc}</figure>`
        : `<figure class="art grow pick-photo fig-auto"${phAttr(s._k, null, qOf(s))} tabindex="0" role="button" aria-label="사진 넣기">${pickIn()}</figure>`);
      return `${titleBlock(s)}
        <div class="split">
          <div class="col">
            <p class="body rise" style="--i:2">${esc(s.body)}</p>
            ${reveal(s.reveal, 3)}
          </div>
          ${fig}
        ${!s._bleed && !vis && s.photo && okImg(s.photo.src) && s.photo.credit ? `<p class="credit">${esc(s.photo.credit)}</p>` : ''}
        </div>`;
    },
    sort(s, L) {
      // 1.9.3: 카드의 칸(bin)이 번호든 칸 이름이든 제 칸을 찾아요. 어느 칸인지 모르는 카드는 빼요(아무 칸이나 맞다고 하지 않아요)
      const binIx = sortBins(s.items, s.bins);
      const items = s.items.map((it, k) => [it, binIx[k], k]).filter((x) => x[1] >= 0).map(([it, b, k]) => SHAPE_NAME[it.shape] // 1.5.6: 그림 카드(도형)와 글 카드 모두 돼요
        ? `<button class="sort-item" data-bin="${b}" data-k="${k}" aria-label="${esc(SHAPE_NAME[it.shape])}">${shape(it.shape, L.meta.point)}</button>`
        : `<button class="sort-item txt" data-bin="${b}" data-k="${k}">${esc(it.text || it.name || '')}</button>`).join('');
      const bins = s.bins.map((b, k) => `<div class="bin" data-bin="${k}"><p class="bin-name">${esc(b)}</p><div class="bin-in"></div></div>`).join('');
      return `${titleBlock(s)}
        <div class="sort" data-nodrag${coneLesson(L) && s.items.every((it) => SHAPE_NAME[it.shape]) ? ' data-cone="1"' : ''}${s.done ? ` data-done="${esc(s.done)}"` : ''}${s.retry ? ` data-retry="${esc(s.retry)}"` : ''}>
          <div class="sort-tray rise" style="--i:2">${items}</div>
          <div class="bins rise" style="--i:3;--nb:${s.bins.length}">${bins}</div>
          <p class="state sub" aria-live="polite">${esc(s.hint)}</p>
        </div>`;
    },
    parts3d(s, L) {
      const btns = s.parts.map((p) => `<button class="pill-btn" data-part="${p.key}">${esc(p.name)}</button>`).join('');
      return `${titleBlock(s)}
        <div class="split">
          <div class="viewer grow" data-nodrag data-tool="cone3d"><svg class="v3d" viewBox="-400 -400 800 800"></svg><p class="hint">손가락으로 돌려 보세요</p></div>
          <div class="col">
            <p class="body rise" style="--i:2">${esc(s.body)}</p>
            <div class="part-btns rise" style="--i:3">${btns}</div>
            <div class="part-box rise" style="--i:4" aria-live="polite"><p class="key">이름을 눌러 보세요</p><p class="sub"></p></div>
          </div>
        </div>`;
    },
    concept(s, L) {
      // 1.9.0: 정리할 내용·결론은 눌러야 하나씩 보여요(학생이 먼저 생각할 시간)
      const st = s.steps === false ? '' : ' step';
      const pts = s.points.map((p, k) => `<li class="rise${st}" style="--i:${k + 2}"><span class="num">${k + 1}</span><span>${esc(p)}</span></li>`).join('');
      const vis = s._bleed ? '' : drawVisual(s, L), ph = !vis && s.photo && okImg(s.photo.src), cg = !vis && !ph && coneFace(L);
      const fig = s._bleed ? '' : vis || `<figure class="art grow${ph ? ' zoomable' : cg ? '' : ' fig-auto'}"${phAttr(s._k)} data-cap="${esc(s.title)}">${ph ? art(s.photo, '', L.meta.point, s.title) : cg ? coneGenHeight(L.meta.point) : keyMap(s, L.meta.point)}</figure>`;
      return `${titleBlock(s)}
        <div class="split">
          ${fig}
          <div class="col">
            <ol class="points">${pts}</ol>
            ${s.conclusion ? `<p class="conclusion rise${st}" style="--i:6">${esc(s.conclusion)}</p>` : ''}
          </div>
        </div>${!s._bleed && ph && s.photo.credit ? `<p class="credit">${esc(s.photo.credit)}</p>` : ''}`;
    },
    /* 1.10.0: 시각 자료 장 — 그림(도식·차트·지도·아이콘·연표·비교·과정·입체·사진) 하나가 주인공, 글은 짧게 */
    visual(s, L) {
      const vis = s._bleed ? '' : drawVisual(s, L), has = !s._bleed && !vis && hasImg(s.photo);
      const fig = s._bleed ? '' : vis || (has ? `<figure class="art grow zoomable"${phAttr(s._k)} data-cap="${esc(s.title)}">${art(s.photo, '', L.meta.point, s.title)}</figure>`
        : `<figure class="art grow pick-photo fig-auto"${phAttr(s._k, null, qOf(s))} tabindex="0" role="button" aria-label="사진 넣기">${pickIn()}</figure>`);
      const st = s.steps === true ? ' step' : '';
      const pts = arr(s.points, 1, 4).map((p, k) => `<li class="rise${st}" style="--i:${k + 3}"><span class="num">${k + 1}</span><span>${esc(p)}</span></li>`).join('');
      const text = `${s.body ? `<p class="body rise" style="--i:2">${esc(s.body)}</p>` : ''}${pts ? `<ol class="points">${pts}</ol>` : ''}${s.conclusion ? `<p class="conclusion rise${st}" style="--i:7">${esc(s.conclusion)}</p>` : ''}`;
      return `${titleBlock(s)}
        <div class="split${text ? '' : ' solo'}">
          ${fig}
          ${text ? `<div class="col">${text}</div>` : ''}
        </div>${has && s.photo.credit ? `<p class="credit">${esc(s.photo.credit)}</p>` : ''}`;
    },
    revolve(s, L) {
      const rows = s.reveal.rows.map((r) => `<tr><th>${esc(r[0])}</th><td>${esc(r[1])}</td></tr>`).join('');
      return `${titleBlock(s)}
        <div class="split">
          <div class="viewer grow" data-nodrag data-tool="revolve" data-axis="${s.tri.axis}" data-base="${s.tri.base}" data-slant="${s.tri.slant}"><svg class="vrev" viewBox="-420 -400 840 800"></svg></div>
          <div class="col">
            <p class="body rise" style="--i:2">${esc(s.body)}</p>
            <div class="slider rise" style="--i:3" data-nodrag>
              <button class="round-btn play" aria-label="한 바퀴 돌리기">${ICON.play}</button>
              <input type="range" min="0" max="360" step="1" value="0" aria-label="돌린 각도">
              <span class="deg">0°</span>
            </div>
            <div class="reveal rise" style="--i:4">
              <button class="big-btn">${esc(s.reveal.button)}</button>
              <div class="reveal-box"><table class="facts">${rows}</table><p class="sub">${esc(s.reveal.note)}</p></div>
            </div>
          </div>
        </div>`;
    },
    quiz(s, L) {
      const qs = s.questions.map((q, k) => {
        const ans = q.kind === 'ox'
          ? `<div class="ox"><button class="ox-btn" data-v="true" aria-label="O">${ICON.o}</button><button class="ox-btn" data-v="false" aria-label="X">${ICON.x}</button></div>`
          : `<div class="mc">${q.options.map((o, j) => `<button class="mc-btn" data-v="${j}"><span class="n">${'①②③④'[j]}</span>${esc(o)}</button>`).join('')}</div>`;
        return `<div class="q" data-k="${k}" data-kind="${q.kind}" data-a="${quizAns(q)}">
          <p class="qtype">${q.kind === 'ox' ? 'OX' : '객관식'} · ${k + 1} / ${s.questions.length}</p>
          <h2 class="qtext">${esc(q.q)}</h2>${ans}
          <p class="explain" aria-live="polite" data-text="${esc(q.explain)}"></p></div>`;
      }).join('');
      return `<div class="quiz-head"><p class="label rise" style="--i:0">${esc(s.label)}</p><p class="score">맞힌 문제 <b>0</b>개</p></div>
        <div class="quiz rise" style="--i:1" data-nodrag>${qs}
          <div class="q-end"><h2 class="qtext">${s.questions.length}문제 중 <b class="final">0</b>개 맞혔어요</h2><button class="big-btn again">다시 풀어 볼까요</button></div>
        </div>
        <div class="quiz-nav"><button class="big-btn next-q" disabled>다음 문제</button></div>`;
    },
    activity(s, L) {
      const tasks = s.tasks.map((t, k) => `<li class="rise" style="--i:${k + 2}"><span class="num">${k + 1}</span><span>${esc(t)}</span></li>`).join('');
      return `${titleBlock(s)}
        <div class="split">
          <ol class="points">${tasks}</ol>
          <div class="big-timer grow" data-nodrag data-min="${s.minutes}">
            <div class="t-face"><svg viewBox="0 0 400 400"><circle cx="200" cy="200" r="180" fill="none" stroke="#F2F4F6" stroke-width="22"/><circle class="ring" cx="200" cy="200" r="180" fill="none" stroke="${L.meta.point}" stroke-width="22" stroke-linecap="round" transform="rotate(-90 200 200)" pathLength="1" stroke-dasharray="1 1"/></svg>
            <p class="t-num">${String(s.minutes).padStart(2, '0')}:00</p></div>
            <div class="t-btns"><button class="big-btn t-go">시작</button><button class="big-btn ghost t-reset">다시</button></div>
          </div>
        </div>`;
    },
    /* 1.9.0: 생각해 볼까요 — 지도서 발문을 한 장씩 꺼내 보고, 답은 '답 보기'로 */
    think(s, L) {
      const cards = (s.cards || []).slice(0, 3).map((c, k) => `<div class="tcard rise step" style="--i:${k + 2}"><span class="num">${k + 1}</span>
          <p class="tq">${esc(c.q)}</p>${c.a ? `<div class="reveal tans"><button class="big-btn">답 보기</button><div class="reveal-box"><p class="key">${esc(c.a)}</p></div></div>` : ''}</div>`).join('');
      const sec = Math.max(0, Math.min(180, +s.seconds || 0));
      return `${titleBlock(s)}
        <div class="think">${cards}</div>
        ${sec ? `<div class="think-foot rise" style="--i:6"><button class="think-go" data-sec="${sec}" data-nodrag>${ICON.timer}<span>${sec}초 생각하기</span><i class="bar"></i></button></div>` : ''}`;
    },
    cases(s, L) {
      const cards = s.photos.map((p, k) => { const has = hasImg(p.photo), sc = !has && CUR_CONE && scene(p.scene, L.meta.point);
        return `<div class="case rise" style="--i:${k + 2}">
          ${has || sc ? `<figure class="case-art zoomable"${phAttr(s._k, k)} data-cap="${esc(p.caption)}" data-group="cases" tabindex="0">${has ? art(p.photo, p.scene, L.meta.point, p.caption, true) : sc}<figcaption>${esc(p.caption)}</figcaption></figure>`
            : `<figure class="case-art pick-photo"${phAttr(s._k, k, qOf(p) || p.caption)} tabindex="0" role="button" aria-label="사진 넣기">${pickIn()}<figcaption>${esc(p.caption)}</figcaption></figure>`}
          <p class="case-q">${esc(p.q)}</p>
          <div class="reveal small"><button class="big-btn">정답 보기</button><div class="reveal-box"><p class="case-a">${esc(p.answer)}</p></div></div>
        </div>`; }).join('');
      return `${titleBlock(s)}
        <div class="cases">${cards}</div>
        <p class="credit">${esc([s.body, joinCredits((s.photos || []).filter((p) => p.photo && okImg(p.photo.src)).map((p) => p.photo.credit)) || s.credit].filter(Boolean).join(' · '))}</p>`;
    }
  };

  function reveal(r, i) {
    if (!r) return '';
    return `<div class="reveal rise" style="--i:${i}"><button class="big-btn">${esc(r.button)}</button><div class="reveal-box"><p class="key">${esc(r.text)}</p></div></div>`;
  }

  const ICON = {
    timer: '<svg viewBox="0 0 24 24"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2.5M9.5 2.5h5"/></svg>',
    pick: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/></svg>',
    toc: '<svg viewBox="0 0 24 24"><path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/></svg>',
    full: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    prev: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>',
    next: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
    close: '<svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg>',
    play: '<svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
    o: '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="38" fill="none" stroke-width="14"/></svg>',
    x: '<svg viewBox="0 0 120 120"><path d="M28 28l64 64M92 28l-64 64" fill="none" stroke-width="14" stroke-linecap="round"/></svg>'
  };

  /* ---------- 슬라이드 CSS ---------- */
  function deckCss(point) {
    return `
:root{--point:${point};--soft:${tint(point, 0.1)};--soft2:${tint(point, 0.2)};--ink:#191F28;--sub:#6B7684;--line:#E5E8EB;--face:#F5F6F8;--ok:#3182F6;--bad:#F04452}
*{box-sizing:border-box}
html,body{margin:0;height:100%;background:#fff;overflow:hidden}
body{font-family:'Gowun Dodum',sans-serif;color:var(--ink);word-break:keep-all;overflow-wrap:break-word;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}
button{font:inherit;color:inherit;cursor:pointer;-webkit-tap-highlight-color:transparent}
#stage{position:absolute;left:50%;top:50%;width:1920px;height:1080px;transform:translate(-50%,-50%) scale(var(--s,1));overflow:hidden;background:#fff}
.slide{position:absolute;inset:0;padding:128px 96px;display:none;flex-direction:column;gap:24px}
.slide.on{display:flex}
.top{position:absolute;z-index:6;top:40px;left:96px;right:max(96px,var(--xr,0px));display:flex;justify-content:space-between;align-items:center;font-family:'Do Hyeon';font-size:28px;color:var(--sub);pointer-events:none}
.top button{pointer-events:auto;border:0;background:none;padding:8px 0;font-size:28px;color:var(--sub)}
.top .right{display:flex;gap:24px;align-items:center}.top .left-time{color:var(--point)}
.label{margin:0;font-family:'Do Hyeon';font-size:36px;color:var(--point)}
.title{margin:0;font-family:'Do Hyeon';font-weight:400;line-height:1.12;text-wrap:balance;letter-spacing:-.01em}
.hl{color:var(--point);background:linear-gradient(var(--soft2),var(--soft2)) no-repeat 0 88%/0% 34%}
.slide.in .hl{animation:hl .7s .55s ease-out forwards}
@keyframes hl{to{background-size:100% 34%}}
.body{margin:0;font-size:48px;line-height:1.45;text-wrap:pretty}
.sub{margin:0;font-size:36px;line-height:1.45;color:var(--sub)}
.key{margin:0;font-family:'Do Hyeon';font-size:56px;line-height:1.3;color:var(--ink)}
.split{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:64px;align-items:center}
#stage.tall .split{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:40px}
#stage.tall .split:has(> .col:first-child),#stage.tall .split:has(> .points:first-child){grid-template-rows:auto minmax(220px,1fr)}
#stage.tall .cover:not(.solo){grid-template-columns:minmax(0,1fr)}
#stage.tall .cases{grid-template-columns:minmax(0,1fr);grid-auto-rows:minmax(0,1fr);gap:32px}
#stage.tall .case{display:grid;grid-template-columns:440px minmax(0,1fr);grid-template-rows:auto auto 1fr;column-gap:32px;row-gap:16px;align-content:center}
#stage.tall .case-art{grid-row:1/4;height:100%;min-height:240px;max-height:360px}#stage.tall .case-q{font-size:46px}#stage.tall .case .big-btn{justify-self:start}
.col{display:flex;flex-direction:column;gap:36px;min-width:0}
.art{margin:0;height:100%;max-height:640px;display:flex;align-items:center;justify-content:center}
.art svg{width:100%;height:100%;max-height:640px}
.art img{width:100%;height:100%;max-height:640px;object-fit:cover;border-radius:32px;display:block}
.case-art img{width:100%;height:100%;object-fit:cover;display:block}
.lb-img img{max-width:100%;max-height:100%;object-fit:contain;border-radius:24px}
.zoomable{cursor:zoom-in}
/* 표지 */
.cover{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,.75fr);gap:48px;align-items:center}
.cover-text{display:flex;flex-direction:column;gap:32px;min-width:0;max-height:100%}
.cover-title{margin:0;font-family:'Do Hyeon';font-weight:400;font-size:160px;line-height:1.08;letter-spacing:-.02em;text-wrap:balance}
.cover-art{height:100%;max-height:760px;display:flex;align-items:center;justify-content:center}
.cover.solo{grid-template-columns:minmax(0,1fr)}
.cover.solo .cover-text{max-width:1500px}
.cover-photo{margin:0;max-height:640px;border-radius:40px;overflow:hidden}
.cover-photo img{width:100%;height:100%;object-fit:cover}
.cover.photo-led{position:absolute;inset:0;display:block;overflow:hidden;z-index:0}
.cover-bg,.photo-led>.cover-bg[data-ph]{position:absolute;inset:0;margin:0;overflow:hidden}
.cover-bg>img{width:100%;height:100%;object-fit:cover;display:block}
.cover-bg::after{content:"";position:absolute;inset:0;background:rgba(12,16,22,.46);pointer-events:none}
.photo-led .cover-text{position:absolute;left:96px;right:96px;bottom:150px;max-height:calc(100% - 300px);max-width:1560px;gap:28px;z-index:1}
.photo-led .label{align-self:flex-start;background:var(--point);color:#fff;padding:10px 26px;border-radius:999px}
.photo-led .cover-title{color:#fff}
.photo-led .cover-title .hl{color:#fff;background:var(--point);background-size:auto;padding:0 .14em;border-radius:14px;-webkit-box-decoration-break:clone;box-decoration-break:clone;animation:none}
.photo-led .sub{color:rgba(255,255,255,.92)}
.credit.on-photo{color:rgba(255,255,255,.86);z-index:2}
#stage.tall .photo-led .cover-text{left:64px;right:64px;bottom:200px}
.cover-pick{display:none;position:absolute;right:120px;top:150px;width:96px;height:96px;border-radius:28px;border:4px dashed var(--soft2);background:var(--soft);color:var(--sub);align-items:center;justify-content:center;cursor:pointer;z-index:3}
.cover-pick svg{width:52px;height:52px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
body.editing .cover-pick{display:flex}
.chara{height:100%;max-height:720px;width:100%}
.sway{transform-origin:200px 430px;animation:sway 3.6s ease-in-out infinite}
@keyframes sway{0%,100%{transform:rotate(-3deg)}50%{transform:rotate(3deg)}}
/* 버튼 */
.big-btn{min-height:88px;padding:0 48px;border:0;border-radius:24px;background:var(--point);color:#fff;font-family:'Do Hyeon';font-size:44px;align-self:flex-start}
.big-btn.ghost{background:var(--face);color:var(--ink)}
.big-btn:disabled{opacity:.35;cursor:default}
.big-btn:active,.pill-btn:active,.round-btn:active{transform:scale(.97)}
.reveal{display:flex;flex-direction:column;gap:24px}
.reveal-box{display:none;background:var(--soft);border-radius:32px;padding:36px 40px}
.reveal.open .big-btn{display:none}
.reveal.open .reveal-box{display:block;animation:up .5s ease-out both}
/* 분류 */
.sort{flex:1;min-height:0;min-width:0;width:100%;max-width:100%;display:flex;flex-direction:column;gap:20px}
.sort-tray{flex:none;min-width:0;max-width:100%;display:flex;flex-wrap:wrap;gap:16px;justify-content:center;align-items:center;align-content:center;min-height:120px}
.sort-item{width:190px;height:190px;border:3px solid var(--line);border-radius:32px;background:#fff;padding:12px;touch-action:none;display:flex;align-items:center;justify-content:center}
.sort-item svg{width:100%;height:100%;pointer-events:none}
.sort-item.drag{position:relative;z-index:20;pointer-events:none;border-color:var(--point)}
.sort-item.picked{border-color:var(--point);background:var(--soft)}
.sort-item.done{width:150px;height:150px;border-color:var(--ok);cursor:default}
.sort-item.txt{width:auto;min-width:160px;max-width:560px;height:auto;min-height:84px;padding:12px 26px;font-family:'Do Hyeon',sans-serif;font-size:38px;line-height:1.2;color:var(--ink);text-align:center;border-radius:24px}
.sort-item.txt.done{width:auto;height:auto;min-height:60px;max-width:100%;font-size:30px;padding:8px 18px;border-radius:18px}
.bins{flex:1;display:grid;grid-template-columns:repeat(var(--nb,2),minmax(0,1fr));gap:32px;min-height:220px;width:100%;min-width:0;box-sizing:border-box}
.bin{border:4px dashed var(--line);border-radius:40px;padding:20px 28px;display:flex;flex-direction:column;gap:12px;min-height:0;min-width:0;overflow:auto;cursor:pointer}
.bin.hot{border-color:var(--point);background:var(--soft)}
.bin-name{margin:0;font-family:'Do Hyeon';font-size:46px;line-height:1.15}
.bin-in{flex:1;display:flex;flex-wrap:wrap;gap:12px;align-content:flex-start}
.state{flex:none;min-height:52px;margin:0;text-align:center}
.state.good{color:var(--ok)}.state.bad{color:var(--bad)}
#stage.tall .bins{grid-template-columns:minmax(0,1fr);grid-auto-rows:minmax(200px,1fr)}
/* 3D 보기 */
.viewer{position:relative;height:100%;max-height:700px;background:var(--face);border-radius:40px;touch-action:none;cursor:grab;display:flex;align-items:center;justify-content:center;overflow:hidden}
.viewer svg{width:100%;height:100%}
.viewer .hint{position:absolute;left:0;right:0;bottom:24px;margin:0;text-align:center;font-size:28px;color:var(--sub);pointer-events:none}
.part-btns{display:flex;flex-wrap:wrap;gap:16px}
.pill-btn{min-height:80px;padding:0 32px;border:3px solid var(--line);border-radius:24px;background:#fff;font-family:'Do Hyeon';font-size:40px}
.pill-btn.on{border-color:var(--point);background:var(--point);color:#fff}
.part-box{background:var(--soft);border-radius:32px;padding:32px 40px;display:flex;flex-direction:column;gap:12px;min-height:210px}
.part-box .sub{color:var(--ink)}
/* 개념 */
.points{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:32px}
.points li{display:flex;gap:28px;align-items:flex-start;font-size:48px;line-height:1.4}
.num{flex:none;width:72px;height:72px;border-radius:24px;background:var(--point);color:#fff;font-family:'Do Hyeon';font-size:44px;display:flex;align-items:center;justify-content:center;margin-top:-2px}
.slide.in .num{animation:pop .45s cubic-bezier(.3,1.6,.5,1) both;animation-delay:calc(var(--i,0)*.11s + .25s)}
.conclusion{margin:0;padding:32px 40px;border-radius:32px;background:var(--soft);font-family:'Do Hyeon';font-size:52px;line-height:1.3;color:var(--ink)}
.draw{stroke-dasharray:2000;stroke-dashoffset:0}
.slide.in .draw{animation:draw 1.1s ease-out both;animation-delay:var(--d,.2s)}
@keyframes draw{from{stroke-dashoffset:2000}to{stroke-dashoffset:0}}
.slide.in .pop{animation:fade .5s 1.2s both}
/* 돌려 만들기 */
.slider{display:flex;align-items:center;gap:28px}
.slider input{flex:1;height:72px;accent-color:var(--point);touch-action:none}
.slider input::-webkit-slider-thumb{width:56px;height:56px}
.deg{font-family:'Do Hyeon';font-size:48px;width:130px;text-align:right}
.round-btn{flex:none;width:88px;height:88px;border:0;border-radius:28px;background:var(--point);color:#fff;display:flex;align-items:center;justify-content:center}
.round-btn svg{width:44px;height:44px;fill:#fff}
.facts{border-collapse:collapse;width:100%;font-size:44px}
.facts th{text-align:left;font-weight:400;color:var(--sub);padding:8px 0}
.facts td{text-align:right;font-family:'Do Hyeon';font-size:56px;color:var(--point);padding:8px 0}
/* 퀴즈 */
.quiz-head{display:flex;justify-content:space-between;align-items:baseline}
.score{margin:0;font-family:'Do Hyeon';font-size:40px;color:var(--sub)}.score b{color:var(--point);font-weight:400}
.quiz{flex:1;min-height:0;position:relative}
.q,.q-end{position:absolute;inset:0;display:none;flex-direction:column;gap:40px}
.q.on,.q-end.on{display:flex}
.qtype{margin:0;font-family:'Do Hyeon';font-size:32px;color:var(--sub)}
.qtext{margin:0;font-family:'Do Hyeon';font-weight:400;font-size:88px;line-height:1.18;text-wrap:balance}
.qtext b{color:var(--point);font-weight:400}
.ox{display:flex;gap:64px;justify-content:center}
.ox-btn{width:240px;height:240px;border:4px solid var(--line);border-radius:48px;background:#fff;display:flex;align-items:center;justify-content:center}
.ox-btn svg{width:150px;height:150px;stroke:var(--ink)}
.mc{display:grid;grid-template-columns:1fr 1fr;gap:24px}
.mc-btn{min-height:112px;border:4px solid var(--line);border-radius:32px;background:#fff;font-family:'Do Hyeon';font-size:56px;display:flex;align-items:center;gap:24px;padding:0 36px;text-align:left}
.mc-btn .n{color:var(--sub)}
.ok-pick{border-color:var(--ok)!important;background:var(--ok)!important;color:#fff!important;animation:pop .4s cubic-bezier(.3,1.6,.5,1)}
.ok-pick svg{stroke:#fff!important}.ok-pick .n{color:#fff!important}
.bad-pick{border-color:var(--bad)!important;color:var(--bad)!important;animation:shake .45s}
.bad-pick svg{stroke:var(--bad)!important}
.explain{margin:0;font-size:44px;line-height:1.4;min-height:62px}
.explain.good{color:var(--ok)}.explain.bad{color:var(--bad)}
.quiz-nav{display:flex;justify-content:flex-end;margin-right:440px}
.flash{position:absolute;inset:0;background:var(--bad);opacity:0;pointer-events:none;z-index:30}
.flash.go{animation:flash .45s}
@keyframes flash{30%{opacity:.14}100%{opacity:0}}
@keyframes shake{20%,60%{transform:translateX(-18px)}40%,80%{transform:translateX(18px)}}
@keyframes pop{0%{transform:scale(.6)}100%{transform:scale(1)}}
/* 큰 타이머 */
.big-timer{position:relative;height:100%;max-height:660px;aspect-ratio:1/1.08;justify-self:center;display:flex;flex-direction:column;align-items:center;gap:28px}
.t-face{position:relative;flex:1;min-height:0;aspect-ratio:1/1;max-width:100%;container-type:size}
.t-face svg{position:absolute;inset:0;width:100%;height:100%}
.t-num{position:absolute;inset:0;margin:0;display:flex;align-items:center;justify-content:center;font-family:'Do Hyeon';font-size:130px;font-size:min(150px,26cqw);line-height:1;white-space:nowrap;font-variant-numeric:tabular-nums}
.t-btns{display:flex;gap:20px}.t-btns .big-btn{align-self:auto}
.big-timer.end .t-num{color:var(--point)}
/* 생활 속 사례 */
.cases{flex:1;min-height:0;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:40px}
.case{display:flex;flex-direction:column;gap:20px;min-width:0}
.case-art{position:relative;margin:0;height:300px;border-radius:32px;overflow:hidden;background:var(--face)}
.case-art svg{width:100%;height:100%;display:block}
.case-art figcaption{position:absolute;left:20px;top:20px;padding:6px 18px;border-radius:16px;background:#fff;font-family:'Do Hyeon';font-size:30px}
.case-q{margin:0;font-size:38px;line-height:1.35}
.case .big-btn{min-height:76px;font-size:38px;padding:0 36px}
.case .reveal-box{padding:22px 28px;border-radius:24px}
.case-a{margin:0;font-size:36px;line-height:1.35}
.credit{position:absolute;left:96px;right:560px;bottom:44px;margin:0;font-size:26px;line-height:1.3;color:var(--sub);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;pointer-events:none}
#stage.tall .credit{white-space:normal;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;font-size:24px;bottom:36px}
/* 도구 줄 */
.tools{position:absolute;z-index:8;right:32px;bottom:28px;display:flex;gap:12px}
.tool{width:72px;height:72px;border:2px solid var(--line);border-radius:20px;background:rgba(255,255,255,.92);display:flex;align-items:center;justify-content:center}
.tool svg,.mclose svg{width:34px;height:34px;fill:none;stroke:var(--sub);stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.tool.on{border-color:var(--point)}.tool.on svg{stroke:var(--point)}
/* 모달 */
.modal{position:absolute;inset:0;z-index:40;display:none;align-items:center;justify-content:center;background:rgba(25,31,40,.45)}
.modal.open{display:flex}
.panel{position:relative;width:1000px;max-height:900px;overflow:auto;background:#fff;border-radius:40px;padding:56px 64px;display:flex;flex-direction:column;gap:32px}
.panel h2{margin:0;font-family:'Do Hyeon';font-weight:400;font-size:64px}
.mclose{position:absolute;right:24px;top:24px;width:72px;height:72px;border:0;border-radius:20px;background:var(--face);display:flex;align-items:center;justify-content:center}
.row{display:flex;gap:16px;flex-wrap:wrap;align-items:center}
.chip-btn{min-height:76px;padding:0 32px;border:3px solid var(--line);border-radius:22px;background:#fff;font-family:'Do Hyeon';font-size:40px}
.chip-btn.on{border-color:var(--point);color:var(--point)}
.m-num{margin:0;font-family:'Do Hyeon';font-size:200px;line-height:1;text-align:center}
.m-num.end{color:var(--point)}
.picked-list{font-size:32px;color:var(--sub);margin:0;min-height:44px}
.toc{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:12px}
.toc button{width:100%;min-height:76px;border:0;border-radius:20px;background:var(--face);font-size:34px;text-align:left;padding:12px 24px;display:flex;gap:16px;align-items:center}
.toc button.cur{background:var(--soft);color:var(--point)}
.toc b{font-family:'Do Hyeon';font-weight:400;color:var(--point);width:40px}
.made{margin:0;font-size:26px;color:var(--sub);text-align:center}
.note{margin:0;font-size:30px;color:var(--sub);text-align:center}
/* 크게 보기 */
.lightbox{position:absolute;inset:0;z-index:50;display:none;background:rgba(17,20,24,.94);align-items:center;justify-content:center;flex-direction:column;gap:24px}
.lightbox.open{display:flex}
.lb-img{width:94%;height:82%;display:flex;align-items:center;justify-content:center}
.lb-img svg{width:100%;height:100%}
.lb-cap{margin:0;color:#fff;font-family:'Do Hyeon';font-size:44px}
.lb-btn{position:absolute;width:72px;height:72px;border:0;border-radius:20px;background:rgba(255,255,255,.14);display:flex;align-items:center;justify-content:center}
.lb-btn svg{width:36px;height:36px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.lb-x{right:32px;top:32px}.lb-l{left:32px;top:50%}.lb-r{right:32px;top:50%}
canvas.confetti{position:absolute;inset:0;z-index:45;pointer-events:none}
/* 등장 */
.slide.in .rise{animation:up .6s ease-out both;animation-delay:calc(var(--i,0)*.11s)}
.slide.in .grow{animation:grow .6s ease-out both;animation-delay:.2s}
@keyframes up{from{opacity:0;transform:translateY(28px)}to{opacity:1;transform:none}}
@keyframes grow{from{opacity:0;transform:scale(.94)}to{opacity:1;transform:none}}
@keyframes fade{from{opacity:0}to{opacity:1}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation:none!important;transition:none!important}.hl{background-size:100% 34%}}
#edBox{display:none;position:absolute;z-index:40;border:4px dashed var(--point);border-radius:24px;pointer-events:none;--h:56px}
#edBox .eh{position:absolute;width:var(--h);height:var(--h);border-radius:50%;border:0;background:var(--point);color:#fff;display:grid;place-items:center;pointer-events:auto;touch-action:none;padding:0;box-shadow:0 0 0 4px #fff}
#edBox .eh svg{width:56%;height:56%}
#edBox .mv{left:calc(var(--h) / -2);top:calc(var(--h) / -2);cursor:move}
#edBox .rs{right:calc(var(--h) / -2);bottom:calc(var(--h) / -2);cursor:nwse-resize}
body.editing [contenteditable]{outline:3px dashed transparent;outline-offset:6px;border-radius:8px;cursor:text;-webkit-user-select:text;user-select:text}
body.editing [contenteditable]:hover{outline-color:var(--soft2)}
body.editing [contenteditable]:focus{outline-color:var(--point);background:var(--soft)}
body.editing .slide *{animation:none!important}
body.editing .slide .hl{background-size:100% 34%}
/* 1.9.0 눌러서 하나씩 보기: 장이 넘어가자마자 답·정리가 다 보이지 않게 */
.step{position:relative;cursor:pointer}
.step:not(.shown)>:not(.num){visibility:hidden}
.conclusion.step:not(.shown){color:transparent}
.step:not(.shown)::after{content:"눌러서 볼까요?" / "";position:absolute;top:var(--pht,0px);bottom:0;left:var(--phl,0px);right:0;display:flex;align-items:center;padding:0 32px;border:4px dashed var(--soft2);border-radius:24px;color:var(--sub);font-family:'Do Hyeon';font-size:36px;pointer-events:none}
.points li.step,.tcard.step{--phl:100px}
.slide.in .step.shown{animation:stepIn .5s cubic-bezier(.2,1.3,.4,1) both}
@keyframes stepIn{0%{opacity:0;transform:translateY(18px) scale(.97)}100%{opacity:1;transform:none}}
.slide.in .conclusion.step.shown{animation:stepIn .5s cubic-bezier(.2,1.3,.4,1) both,glow 1.4s .4s ease-out}
@keyframes glow{0%{box-shadow:0 0 0 0 var(--soft2)}60%{box-shadow:0 0 0 18px transparent}100%{box-shadow:none}}
body.editing .step>*{visibility:visible!important}body.editing .step::after{content:none}body.editing .conclusion.step{color:inherit}
#nextBtn.more{position:relative}#nextBtn.more::after{content:"";position:absolute;right:10px;top:10px;width:16px;height:16px;border-radius:50%;background:var(--point);animation:blink 1.6s ease-in-out infinite}
@keyframes blink{50%{opacity:.25}}
/* 1.9.0 생각해 볼까요 */
.think{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:28px}
.tcard{display:grid;grid-template-columns:72px minmax(0,1fr) auto;gap:28px;align-items:center;padding:28px 36px;border-radius:32px;background:var(--face);border:3px solid var(--line)}
.tq{margin:0;font-size:46px;line-height:1.38}
.tans{align-items:flex-end;max-width:620px}.tans .big-btn{min-height:76px;font-size:38px;padding:0 36px;align-self:auto}
.tans .reveal-box{padding:20px 28px;border-radius:24px}.tans .key{font-size:44px}
.slide.in .tcard:not(.shown){animation:flipIn .6s ease-out both;animation-delay:calc(var(--i,0)*.12s)}
@keyframes flipIn{from{opacity:0;transform:perspective(900px) rotateX(-28deg) translateY(20px)}to{opacity:1;transform:none}}
.think-foot{display:flex;justify-content:center}
.think-go{position:relative;overflow:hidden;min-height:88px;padding:0 44px;border:0;border-radius:24px;background:var(--soft);color:var(--ink);font-family:'Do Hyeon';font-size:40px;display:flex;align-items:center;gap:18px}
.think-go svg{width:44px;height:44px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.think-go span{position:relative}.think-go svg{position:relative}
.think-go .bar{position:absolute;left:0;top:0;bottom:0;width:0;background:var(--soft2)}
.think-go.run .bar{width:100%;transition:width var(--sec,30s) linear}
.think-go.end{background:var(--point);color:#fff}
#stage.tall .tcard{grid-template-columns:72px minmax(0,1fr)}#stage.tall .tans{grid-column:2;align-items:flex-start}
/* 1.9.0 빈 사진 자리: 누르면 사진 넣기 */
.pick-photo{cursor:pointer;border:5px dashed var(--soft2);border-radius:32px;background:var(--soft);display:flex;align-items:center;justify-content:center}
.pick-in{display:flex;flex-direction:column;align-items:center;gap:18px;color:var(--point);font-family:'Do Hyeon';font-size:40px;pointer-events:none}
.pick-in svg{width:120px;height:120px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
.slide.in .pick-in svg{animation:breathe 2.6s ease-in-out 1s infinite}
@keyframes breathe{50%{transform:scale(1.08)}}
.art.pick-photo{width:100%;height:100%;min-height:360px;box-sizing:border-box}
.case-art.pick-photo .pick-in{font-size:30px}.case-art.pick-photo .pick-in svg{width:84px;height:84px}
.ps{position:absolute;inset:0;z-index:60;display:none;background:rgba(17,20,24,.5);align-items:center;justify-content:center}
.ps.open{display:flex}
.ps-box{width:min(1560px,calc(100% - 120px));height:calc(100% - 140px);max-height:980px;background:#fff;border-radius:40px;padding:40px;box-sizing:border-box;display:flex;flex-direction:column;gap:24px;min-height:0}
.ps-top{display:flex;gap:16px}
.ps-q{flex:1;min-width:0;height:96px;border:3px solid var(--soft2);border-radius:24px;padding:0 32px;font:400 40px 'Gowun Dodum',sans-serif;color:var(--ink);outline:none}
.ps-q:focus{border-color:var(--point)}
.ps-go,.ps-x{width:96px;height:96px;flex:none;border:0;border-radius:24px;display:flex;align-items:center;justify-content:center;cursor:pointer}
.ps-go{background:var(--point);color:#fff}.ps-x{background:var(--soft);color:var(--ink)}
.ps-go svg,.ps-x svg,.ps-up svg{width:48px;height:48px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.ps-kind{display:flex;flex-wrap:wrap;gap:12px;align-items:center}
.ps-kind button{height:76px;padding:0 30px;border:3px solid var(--soft2);border-radius:999px;background:#fff;color:var(--ink);font:400 32px 'Do Hyeon',sans-serif;cursor:pointer;display:flex;align-items:center;gap:10px}
.ps-kind button.on{background:var(--ink);border-color:var(--ink);color:#fff}
.ps-kind .ps-up{background:var(--soft);border-color:transparent}
.ps-sep{width:3px;height:48px;background:var(--soft2);margin:0 8px}
.ps-grid{flex:1;min-height:0;overflow:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));grid-auto-rows:190px;gap:16px;align-content:start;overscroll-behavior:contain}
.ps-it{position:relative;border:0;padding:0;border-radius:20px;overflow:hidden;background:var(--soft);cursor:pointer}
.ps-it img{width:100%;height:100%;object-fit:cover;display:block}
.ps-it.ic img{object-fit:contain;padding:36px;box-sizing:border-box}
.ps-it span{position:absolute;left:10px;bottom:10px;background:rgba(25,31,40,.72);color:#fff;font:400 20px 'Gowun Dodum',sans-serif;padding:4px 12px;border-radius:999px}
.ps-it.busy{opacity:.45}.ps-it:focus-visible{outline:5px solid var(--point);outline-offset:-5px}
.ps-wait{grid-column:1/-1;margin:24px 0;font-size:34px;color:var(--sub)}
.ps-note{margin:0;font-size:26px;color:var(--sub)}
#stage.tall .ps-grid{grid-template-columns:repeat(auto-fill,minmax(300px,1fr));grid-auto-rows:230px}
.ph-swap{display:none;position:absolute;right:16px;bottom:16px;z-index:5;width:72px;height:72px;border:0;border-radius:20px;background:rgba(25,31,40,.72);color:#fff;align-items:center;justify-content:center}
.ph-swap svg{width:40px;height:40px;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
body.editing .ph-swap{display:flex}
[data-ph]{position:relative}
/* 1.9.0 더 살아 있는 등장 */
.slide.in{animation:fade .35s ease-out both}
.slide.in .label{animation:slideR .55s ease-out both}
@keyframes slideR{from{opacity:0;transform:translateX(-36px)}to{opacity:1;transform:none}}
.slide.in .cover-title{animation:wipe .9s .15s cubic-bezier(.3,.8,.3,1) both}
@keyframes wipe{from{clip-path:inset(0 100% 0 0);opacity:.2}to{clip-path:inset(0 0 0 0);opacity:1}}
.art:has(>img),.cover-photo{overflow:hidden;border-radius:32px}
.slide.in .art>img,.slide.in .cover-photo img,.slide.in .case-art>img{animation:kb 12s ease-out both}
@keyframes kb{from{transform:scale(1.1)}to{transform:none}}
.slide.in .reveal.open .key,.slide.in .reveal.open .case-a{animation:pop .45s cubic-bezier(.3,1.6,.5,1) both}
`;
  }

  /* ---------- 슬라이드 동작 (전자칠판에서 실행) ---------- */
  function deckRuntime() {
    const L = window.LESSON;
    const stage = document.getElementById('stage');
    const slides = Array.from(stage.querySelectorAll('.slide'));
    const KEY = 'lexio-deck-' + L.id;
    let S = 1, cur = 0;
    const store = {
      get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
      set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
    };
    const $ = (sel, el) => (el || document).querySelector(sel);
    const $$ = (sel, el) => Array.from((el || document).querySelectorAll(sel));

    function fit() {
      const w = window.innerWidth, h = window.innerHeight, a = w / h;
      const tall = a < 0.9; /* 세로로 든 휴대폰·태블릿: 좁고 긴 무대에 위아래로 쌓기 (1.5.6) */
      const sw = a >= 16 / 9 ? Math.min(1080 * a, 2560) : tall ? 1200 : 1920;
      const sh = a >= 16 / 9 ? 1080 : tall ? Math.min(1200 / a, 2600) : Math.min(1920 / a, 1440);
      stage.classList.toggle('tall', tall);
      S = Math.min(w / sw, h / sh);
      stage.style.width = sw + 'px'; stage.style.height = sh + 'px';
      stage.style.setProperty('--s', S);
      stage.dataset.fit = Math.round(sw) + 'x' + Math.round(sh);
      reserveX();
      if (window.__lexioPos && slides[cur]) window.__lexioPos(slides[cur]);
    }
    /* 1.5.12: 앱의 전체 화면 보기 안에서는 앱의 닫기(X) 버튼 자리를 재서, 쪽 번호가 그 밑에 깔리지 않게 비켜요 */
    function reserveX() {
      let r = 0;
      try {
        const fe = window.frameElement, pd = fe && fe.ownerDocument;
        const xs = pd ? Array.from(pd.querySelectorAll('.full .fbar, .full .x, [data-deck-cover]')) : [];
        const fr = fe ? fe.getBoundingClientRect() : null, sr = stage.getBoundingClientRect();
        xs.forEach((x) => {
          const b = x.getBoundingClientRect(); if (!fr || !b.width || !b.height || !fr.width) return;
          const q = fr.width / (window.innerWidth || fr.width); // 액자가 줄어 있으면(점검 화면) 그만큼 나눠요
          const left = (b.left - fr.left) / q, bottom = (b.bottom - fr.top) / q;
          if (bottom <= sr.top || left >= sr.right) return; // 무대 밖이면 비킬 필요 없어요
          r = Math.max(r, (sr.right - left) / S + Math.max(24, 12 / S));
        });
      } catch (e) { if (document.body.classList.contains('framed')) r = 84 / S + 24; }
      stage.style.setProperty('--xr', Math.ceil(r) + 'px');
    }
    try { if (window.self !== window.top) document.body.classList.add('framed'); } catch (e) { document.body.classList.add('framed'); }

    /* 1.5.12: 글이 길어 칸을 넘거나 다른 것과 겹치면, 그 장의 글자를 조금씩 줄여 맞춰요 (전자칠판·PC·휴대폰 모두) */
    const FIT = [
      ['.cover-title', 72], ['.title', 60], ['.qtext', 48], ['.vt-q', 32], ['.key', 32], ['.body', 32], ['.points li', 30],
      ['.conclusion', 32], ['.tq', 30], ['.case-q', 26], ['.case figcaption', 24], ['.reveal-box p', 28], ['.sort-item.txt', 26], ['.vt-name', 26],
      ['.bin-name', 32], ['.sub', 26], ['.mc-btn', 32], ['.label', 24], ['.tw .card', 24], ['.todo li', 30], ['.cover-text .sub', 26],
      ['.vx-n', 36], ['.vx-h', 24], ['.vx-when', 20], ['.vx-c', 18], ['.vx-v', 16]
    ];
    const BOXES = '.vt-list,.vt-name,.sort,.sort-tray,.bins,.bin,.sort-item,.split,.col,.cover,.cover-text,.quiz,.q.on,.mc-btn,.cases,.case,.points,.reveal-box,.tw,.tw-foot,.mc,.ox,.think,.tcard,.vx-fact,.vx-tile,.vx-side,.vx-steps li,.vx-node,.vis';
    function overflows(sl) {
      const sr = sl.getBoundingClientRect(); if (!sr.width) return false;
      const lim = { t: sr.top + 96 * S, b: sr.bottom - 104 * S, l: sr.left + 48 * S, r: sr.right - 48 * S };
      const els = sl.querySelectorAll('*');
      for (let i = 0; i < els.length; i++) {
        const el = els[i];
        if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') continue;
        if (el.closest('.credit,.lightbox,.hint,[data-ed],#edBox,.bleed,.cover-bg') || el.matches('.cover.photo-led')) continue; // 1.10.0: 화면을 가득 채운 사진은 넘침이 아니에요
        const b = el.getBoundingClientRect(); if (!b.width || !b.height) continue;
        if (b.bottom > lim.b + 1 || b.top < lim.t - 1 || b.left < lim.l - 1 || b.right > lim.r + 1) return true;
      }
      const boxes = sl.querySelectorAll(BOXES);
      for (let i = 0; i < boxes.length; i++) { const el = boxes[i]; if (!el.offsetWidth) continue; if (el.scrollHeight > el.clientHeight + 3 || el.scrollWidth > el.clientWidth + 3) return true; }
      // 1.5.12: 칸 안의 글과 그림이 서로 겹치는지 (세로 화면에서 칸이 모자라면 겹쳐 보여요)
      const pars = sl.querySelectorAll(':scope > *, .split, .col, .cover, .cover-text, .case, .reveal');
      for (let i = 0; i < pars.length; i++) {
        const kids = Array.from(pars[i].children).filter((c) => { const p = getComputedStyle(c).position; return p !== 'absolute' && p !== 'fixed' && c.offsetWidth && !c.hasAttribute('data-ed'); });
        for (let a = 0; a < kids.length; a++) for (let b = a + 1; b < kids.length; b++) {
          const A = kids[a].getBoundingClientRect(), B = kids[b].getBoundingClientRect();
          const w = Math.min(A.right, B.right) - Math.max(A.left, B.left), h = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
          if (w > 2 && h > 2) return true;
        }
      }
      if (sl.children.length) { const kids = Array.from(sl.children).filter((c) => getComputedStyle(c).position !== 'absolute' && c.offsetWidth && !c.hasAttribute('data-ed'));
        for (let a = 0; a + 1 < kids.length; a++) { const A = kids[a].getBoundingClientRect(), B = kids[a + 1].getBoundingClientRect(); if (A.bottom - B.top > 2 && Math.min(A.right, B.right) > Math.max(A.left, B.left)) return true; } }
      const ct = sl.querySelector('.cover-title');
      if (ct) { const lh = parseFloat(getComputedStyle(ct).lineHeight) || parseFloat(getComputedStyle(ct).fontSize) * 1.1; if (ct.getBoundingClientRect().height / S > lh * 3.3) return true; }
      return false;
    }
    function fitSlide(sl, keep) {
      if (!sl || !sl.classList.contains('on')) return;
      const key = stage.dataset.fit;
      const groups = FIT.map(([sel, min]) => [Array.from(sl.querySelectorAll(sel)), min]).filter((g) => g[0].length);
      if (!keep || sl.dataset.fitted !== key) groups.forEach(([els]) => els.forEach((el) => {
        if (el.dataset.fz0 == null) el.dataset.fz0 = el.style.fontSize || '';
        el.style.fontSize = el.dataset.fz0;
      }));
      sl.dataset.fitted = key;
      for (let n = 0; n < 30 && overflows(sl); n++) {
        let best = null, ratio = 1.02;
        groups.forEach((g) => { const fz = parseFloat(getComputedStyle(g[0][0]).fontSize); if (fz / g[1] > ratio) { ratio = fz / g[1]; best = g; } });
        if (!best) break;
        best[0].forEach((el) => { const fz = parseFloat(getComputedStyle(el).fontSize); el.style.fontSize = Math.max(best[1], Math.floor(fz * 0.93)) + 'px'; });
      }
    }
    const refit = (keep) => { fitSlide(slides[cur], keep); if (window.__lexioInk) window.__lexioInk(slides[cur]); }; // 1.9.2: 글자 크기가 바뀌면 가운데 맞춤도 다시
    window.addEventListener('resize', () => { fit(); refit(); }); fit();
    try { window.parent && window.parent !== window && window.parent.addEventListener('resize', () => setTimeout(reserveX, 50)); } catch (e) {}
    stage.addEventListener('click', () => setTimeout(() => refit(true), 240)); // 1.8.0: 눌림 효과(살짝 내려감)가 끝난 뒤에 재요
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => refit());

    /* 넘기기 */
    const pageNo = $('#pageNo');
    function go(n, quiet) {
      n = Math.max(0, Math.min(slides.length - 1, n));
      // 1.9.0: 앞으로 넘어올 때는 정리·답을 다시 숨겨요(뒤로 올 때는 그대로)
      if (n > cur && !document.body.classList.contains('editing')) $$('.step', slides[n]).forEach((x) => x.classList.remove('shown')), $$('.reveal', slides[n]).forEach((x) => x.classList.remove('open'));
      slides.forEach((s, i) => { s.classList.toggle('on', i === n); s.classList.remove('in'); });
      cur = n; store.set(KEY, n); stage.classList.toggle('on-dk', slides[n].classList.contains('dk') || slides[n].classList.contains('has-bleed')); // 1.10.0: 진한 장에서는 위쪽 글씨를 밝게
      const s = slides[n]; if (window.__lexioPos) window.__lexioPos(s); fitSlide(s, true); reserveX(); void s.offsetWidth; s.classList.add('in'); if (window.__lexioInk) window.__lexioInk(s); // 1.9.2: 보이는 장에서 다시 재요(숨은 장은 잴 수 없어요)
      pageNo.textContent = (n + 1) + ' / ' + slides.length; moreDot();
      $$('.toc button').forEach((b, i) => b.classList.toggle('cur', i === n));
      if (!quiet && s.dataset.type && enter[s.dataset.type]) enter[s.dataset.type](s);
      try { if (window.__lexioSlide) window.__lexioSlide(n); } catch (e) {}
    }
    const enter = {};
    /* 1.9.0: 다음 버튼·방향키·밀기는 남은 내용을 하나씩 먼저 보여 주고, 다 보이면 다음 장으로 */
    const pending = (sl) => $$('.step:not(.shown), .reveal:not(.open)', sl).filter((x) => !(x.classList.contains('reveal') && x.closest('.step:not(.shown)')));
    function moreDot() { const b = $('#nextBtn'); if (!b) return; const m = !document.body.classList.contains('editing') && pending(slides[cur]).length > 0; b.classList.toggle('more', m); b.setAttribute('aria-label', m ? '다음 내용 보기' : '다음'); }
    function showStep(x) { if (x.classList.contains('reveal')) x.classList.add('open'); else x.classList.add('shown'); moreDot(); setTimeout(() => refit(true), 60); }
    function advance() { const p = pending(slides[cur]); if (p.length && !document.body.classList.contains('editing')) showStep(p[0]); else go(cur + 1); }
    const modalOpen = () => !!$('.modal.open, .lightbox.open');
    document.addEventListener('keydown', (e) => {
      if (document.body.classList.contains('editing') && e.target && e.target.isContentEditable) { if (e.key === 'Escape') e.target.blur(); return; }
      if (e.key === 'Escape') { closeAll(); return; }
      if (modalOpen()) { if ($('.lightbox.open')) { if (e.key === 'ArrowRight') lbStep(1); if (e.key === 'ArrowLeft') lbStep(-1); } return; }
      if (e.target.matches && e.target.matches('input')) return;
      if (['ArrowRight', 'PageDown', ' ', 'Enter'].includes(e.key)) { if (e.key === 'Enter' && e.target.matches && e.target.matches('button')) return; e.preventDefault(); advance(); }
      else if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(cur - 1); }
      else if (/^[0-9]$/.test(e.key)) { go(e.key === '0' ? 9 : +e.key - 1); }
    });
    let sx = null, sy = 0;
    stage.addEventListener('pointerdown', (e) => { if (document.body.classList.contains('editing') || modalOpen() || e.target.closest('[data-nodrag],button,input')) { sx = null; return; } sx = e.clientX; sy = e.clientY; });
    stage.addEventListener('pointerup', (e) => { if (sx == null) return; const dx = e.clientX - sx, dy = e.clientY - sy; sx = null; if (Math.abs(dx) > 80 * S + 30 && Math.abs(dx) > Math.abs(dy) * 1.5) { if (dx < 0) advance(); else go(cur - 1); } });
    { const hb = $('#homeBtn'); if (hb) hb.onclick = () => go(0); }
    $('#prevBtn').onclick = () => go(cur - 1);
    $('#nextBtn').onclick = () => advance();
    stage.addEventListener('click', (e) => { if (document.body.classList.contains('editing')) return; const st = e.target.closest('.step:not(.shown)'); if (st) { e.stopPropagation(); showStep(st); } });
    $('#fullBtn').onclick = () => {
      try {
        if (document.fullscreenElement) document.exitFullscreen();
        else { const p = document.documentElement.requestFullscreen && document.documentElement.requestFullscreen(); if (p && p.catch) p.catch(() => toast('키보드의 F11을 눌러 전체 화면으로 볼 수 있어요')); }
      } catch (e) { toast('키보드의 F11을 눌러 전체 화면으로 볼 수 있어요'); }
    };
    function toast(t) { const n = $('#toast'), p = n.querySelector('p'); (p || n).textContent = t; n.classList.add('open'); clearTimeout(toast.t); toast.t = setTimeout(() => n.classList.remove('open'), 2600); }

    /* 모달 */
    function openModal(id) { closeAll(); $('#' + id).classList.add('open'); }
    function closeAll() { $$('.modal.open,.lightbox.open').forEach((m) => m.classList.remove('open')); }
    $$('.modal').forEach((m) => m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('.mclose')) m.classList.remove('open'); }));
    $('#tocBtn').onclick = () => openModal('tocModal');
    $$('.toc button').forEach((b, i) => b.onclick = () => { closeAll(); go(i); });

    /* 도구: 타이머 */
    const tm = { total: 180, left: 180, run: false, id: 0 };
    const tNum = $('#tNum'), tTop = $('#tTop');
    const fmt = (s) => String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0');
    function tDraw() { tNum.textContent = fmt(tm.left); tNum.classList.toggle('end', tm.left === 0); tTop.textContent = tm.run || (tm.left < tm.total && tm.left > 0) ? fmt(tm.left) : ''; $('#tGo').textContent = tm.run ? '멈춤' : '시작'; $('#timerBtn').classList.toggle('on', tm.run); }
    function tSet(sec) { tm.total = tm.left = sec; tm.run = false; clearInterval(tm.id); tDraw(); }
    $$('#timerModal [data-sec]').forEach((b) => b.onclick = () => { $$('#timerModal [data-sec]').forEach((x) => x.classList.toggle('on', x === b)); tSet(+b.dataset.sec); });
    $('#tPlus').onclick = () => { tm.left += 30; tm.total = Math.max(tm.total, tm.left); tDraw(); };
    $('#tGo').onclick = () => {
      if (tm.run) { tm.run = false; clearInterval(tm.id); }
      else { if (tm.left === 0) tm.left = tm.total; tm.run = true; tm.id = setInterval(() => { tm.left--; if (tm.left <= 0) { tm.left = 0; tm.run = false; clearInterval(tm.id); openModal('timerModal'); } tDraw(); }, 1000); }
      tDraw();
    };
    $('#tReset').onclick = () => tSet(tm.total);
    $('#timerBtn').onclick = () => openModal('timerModal');
    tDraw();

    /* 도구: 발표자 뽑기 */
    const pk = { n: store.get('lexio-pick-n', L.meta.classSize || 18), out: [] };
    function pkDraw() { $('#pkN').textContent = pk.n + '명'; $('#pkOut').textContent = pk.out.length ? '뽑힌 번호: ' + pk.out.join(', ') : ''; }
    $('#pkMinus').onclick = () => { pk.n = Math.max(2, pk.n - 1); store.set('lexio-pick-n', pk.n); pkDraw(); };
    $('#pkPlus').onclick = () => { pk.n = Math.min(40, pk.n + 1); store.set('lexio-pick-n', pk.n); pkDraw(); };
    $('#pkReset').onclick = () => { pk.out = []; $('#pkNum').textContent = '?'; pkDraw(); };
    $('#pkGo').onclick = () => {
      const left = []; for (let i = 1; i <= pk.n; i++) if (!pk.out.includes(i)) left.push(i);
      if (!left.length) { $('#pkNum').textContent = '끝'; return; }
      const pick = left[Math.floor(Math.random() * left.length)];
      let k = 0; const el = $('#pkNum'); el.classList.remove('end');
      const id = setInterval(() => { el.textContent = left[Math.floor(Math.random() * left.length)]; if (++k > 14) { clearInterval(id); el.textContent = pick + '번'; el.classList.add('end'); pk.out.push(pick); pkDraw(); } }, 70);
    };
    $('#pickBtn').onclick = () => openModal('pickModal');
    pkDraw();

    /* 꽃가루 */
    const cv = $('canvas.confetti'), cx = cv.getContext('2d');
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function confetti() {
      if (reduce) return;
      cv.width = stage.offsetWidth; cv.height = stage.offsetHeight;
      const cols = ['#3182F6', '#03B26C', '#FF6B00', '#FFD43B', '#F04452', '#7C5CFF'];
      const ps = Array.from({ length: 140 }, () => ({ x: cv.width / 2 + (Math.random() - .5) * 300, y: cv.height * .55, vx: (Math.random() - .5) * 34, vy: -Math.random() * 30 - 12, r: Math.random() * 10 + 8, c: cols[Math.floor(Math.random() * cols.length)], a: Math.random() * 6 }));
      const t0 = performance.now();
      (function f(t) { const k = (t - t0) / 1700; cx.clearRect(0, 0, cv.width, cv.height); if (k >= 1) return; ps.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += 1.1; p.a += .2; cx.save(); cx.globalAlpha = 1 - k; cx.translate(p.x, p.y); cx.rotate(p.a); cx.fillStyle = p.c; cx.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); cx.restore(); }); requestAnimationFrame(f); })(t0);
    }
    function flash() { const f = $('.flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
    /* 1.9.2: 글자 가운데 맞춤 — 도현체·주아체 같은 글꼴은 글자 모양이 줄 칸보다 살짝 위에 그려져요.
       동그라미·네모 안에 들어가는 숫자와 버튼 글자를, 실제로 그려지는 글자 모양(잉크) 기준으로 가운데에 옮겨요. */
    const INK = 'button,.num,.chip-btn,.pill-btn,.dc-card,.die b,.pk-big,.tm-num,.t-num,.m-num,.sb-score,.sb-name,.mc-btn,.ox-btn,.rh-count,.jg-c,.sf-b,.el-n,.li-n,.wm-ipin span,.gr-g span,.bt-c,.wh-out,.vt-m,.vt-p,.pn-song i,.ch-tab,.sol-btn,.stp-b,.nc-ex,.qtype,.bin-name,.sort-item.txt,[data-ink]';
    const INK_XY = '.num,.tm-num,.t-num,.m-num,.pk-big,.dc-card,.die b,.el-n,.li-n,.jg-c,.bt-c,[data-ink="xy"]';
    const inkCv = document.createElement('canvas').getContext('2d');
    const TEXTY = /^(B|I|SMALL|SPAN|SUB|SUP|EM|STRONG)$/;
    function inkOk(el) { // 글자만 들어 있는 칸만 (아이콘이 같이 있으면 아이콘까지 움직이므로 빼요)
      for (const c of el.children) { if (!TEXTY.test(c.tagName) || c.children.length) return false; }
      return /\S/.test(el.textContent || '');
    }
    /* 글자에 자기 테두리·배경이 있으면(버튼 등) 칸째 움직이면 소용없으니, 칸은 두고 안쪽 여백으로 글자만 옮겨요.
       테두리·배경이 없으면(원 안의 숫자 등) 글자 칸을 translate로 옮겨요. */
    function ownBox(cs) {
      const bg = cs.backgroundColor;
      return (bg && bg !== 'transparent' && !/,\s*0\)$/.test(bg)) || cs.backgroundImage !== 'none' || parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderLeftWidth) > 0 || (cs.boxShadow && cs.boxShadow !== 'none');
    }
    function inkReset(el) { // 전에 넣은 값을 지워 원래 모습으로
      if (el.dataset.inkPad != null) { const o = el.dataset.inkPad.split('|'); el.style.paddingTop = o[0]; el.style.paddingBottom = o[1]; el.style.paddingLeft = o[2]; el.style.paddingRight = o[3]; delete el.dataset.inkPad; }
      if (el.dataset.inkTr != null) { if (!el.hasAttribute('data-ed')) el.style.translate = ''; delete el.dataset.inkTr; } // 직접 옮긴 자리(data-ed)는 건드리지 않아요
    }
    const inkRg = document.createRange();
    function inkErr(el, q) { // 실제로 그려진 글자 모양의 세로 가운데 − 칸의 세로 가운데 (무대 px, 아래가 +)
      inkRg.selectNodeContents(el); const b = el.getBoundingClientRect(), k = el.offsetHeight ? b.height / el.offsetHeight : 0;
      const rs = Array.from(inkRg.getClientRects()).filter((x) => x.width > 1); if (!rs.length || !k) return null;
      const bc = b.top + b.height / 2;
      if (rs.length === 1 && q.fA + q.fD > 0) { // 한 줄: 글꼴의 기준선에서 글자 모양을 재요(가운뎃점처럼 다른 글꼴로 그려지는 글자가 있어도 맞게)
        const R = rs[0], kk = R.height / (q.fA + q.fD), base = R.top + q.fA * kk;
        return (base - (q.aA - q.aD) / 2 * kk - bc) / k;
      }
      const t = inkRg.getBoundingClientRect();
      return (t.top + t.height / 2 - bc) / k - q.dy * q.fz;
    }
    function inkMeasure(el) { // 읽기만 해요 (화면을 바꾸지 않음)
      if (!inkOk(el)) return null;
      const cs = getComputedStyle(el), fz = parseFloat(cs.fontSize) || 16, t = el.textContent.trim().replace(/\s+/g, ' ');
      const lines = t.length > 14 && el.getClientRects().length > 1;
      inkCv.font = `${cs.fontStyle} ${cs.fontWeight} ${fz}px ${cs.fontFamily}`;
      const m = inkCv.measureText(lines ? t.slice(0, 14) : t);
      if (!m.fontBoundingBoxAscent && m.fontBoundingBoxAscent !== 0) return null; // 이 브라우저는 재지 못해요
      let dy = ((m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) - (m.fontBoundingBoxAscent - m.fontBoundingBoxDescent)) / 2;
      let dx = 0;
      if (!lines && el.matches(INK_XY)) dx = (m.actualBoundingBoxLeft - m.actualBoundingBoxRight + m.width) / 2;
      dy = Math.max(-0.12, Math.min(0.12, dy / fz)); dx = Math.max(-0.08, Math.min(0.08, dx / fz));
      if (Math.abs(dy) < 0.004) dy = 0; if (Math.abs(dx) < 0.004) dx = 0;
      const own = ownBox(cs) && cs.display !== 'inline';
      const r = { t, fz, dy, dx, own, fA: m.fontBoundingBoxAscent, fD: m.fontBoundingBoxDescent, aA: m.actualBoundingBoxAscent, aD: m.actualBoundingBoxDescent, e0: null, pt: parseFloat(cs.paddingTop) || 0, pb: parseFloat(cs.paddingBottom) || 0, pl: parseFloat(cs.paddingLeft) || 0, pr: parseFloat(cs.paddingRight) || 0, bs: cs.boxSizing, h: cs.height };
      if (own) r.e0 = inkErr(el, r);
      return r;
    }
    /* 세로: 위·아래 여백 차이(u)를 바꿔 글자를 옮겨요. 반대쪽 여백이 모자라면 한쪽에만 더해요 */
    function inkV(r, u) { const h = u / 2; return h >= 0 ? (r.pb >= h ? [r.pt + h, r.pb - h] : [r.pt + u, r.pb]) : (r.pt >= -h ? [r.pt + h, r.pb - h] : [r.pt, r.pb - u]); }
    function inkSet(el, pt, pb, pl, pr) { el.style.paddingTop = pt.toFixed(2) + 'px'; el.style.paddingBottom = pb.toFixed(2) + 'px'; el.style.paddingLeft = pl.toFixed(2) + 'px'; el.style.paddingRight = pr.toFixed(2) + 'px'; }
    function inkApply(el, r) {
      if (!r) return;
      el.dataset.inkFor = r.t;
      if (!r.own) { if ((!r.dy && !r.dx) || el.hasAttribute('data-ed') || el.style.translate) return; el.style.translate = r.dx.toFixed(3) + 'em ' + r.dy.toFixed(3) + 'em'; el.dataset.inkTr = ''; return; }
      // 칸이 있는 글자: 실제로 잰 어긋남(e0)만큼 안쪽 여백으로 옮겨요. 글자 크기의 1/4보다 크게 어긋난 것은 일부러 그렇게 둔 배치라 건드리지 않아요
      if (r.e0 == null) return; // 숨은 장이라 잴 수 없어요. 그 장을 열 때 다시 맞춰요
      const e0 = r.e0;
      const doV = Math.abs(e0) > 0.75 && Math.abs(e0) < r.fz * 0.25;
      const sh = (a, b, d) => { const v = d * r.fz; if (!v) return [a, b]; if (v > 0) return b >= v ? [a + v, b - v] : [a + 2 * v, b]; return a >= -v ? [a + v, b - v] : [a, b - 2 * v]; };
      const [pl, pr] = sh(r.pl, r.pr, r.dx);
      if (!doV && pl === r.pl && pr === r.pr) return;
      r.u = doV ? -2 * e0 : 0; r.e0v = e0; r.pl2 = pl; r.pr2 = pr;
      const [pt, pb] = doV ? inkV(r, r.u) : [r.pt, r.pb];
      el.dataset.inkPad = [el.style.paddingTop, el.style.paddingBottom, el.style.paddingLeft, el.style.paddingRight].join('|');
      inkSet(el, pt, pb, pl, pr);
    }
    /* 한 번 옮긴 뒤 다시 재서, 칸이 여백에 따라 달리 움직이는 경우(높이가 정해진 칸 등)까지 맞춰요 */
    function inkCal(el, r, e1) {
      if (!r || !r.own || !r.u || e1 == null || Math.abs(e1) <= 0.75) return;
      const k = (e1 - r.e0v) / r.u;
      const u2 = k > 0.15 && k < 1.5 ? r.u - e1 / k : (Math.abs(e1) < Math.abs(r.e0v) ? r.u : 0);
      const [pt, pb] = inkV(r, u2); inkSet(el, pt, pb, r.pl2, r.pr2);
    }
    const inkE1 = (el, r) => (r && r.own && r.u ? inkErr(el, r) : null);
    function inkOne(el) { inkReset(el); const r = inkMeasure(el); inkApply(el, r); inkCal(el, r, inkE1(el, r)); }
    function inkFit(root) { // 지우기 → 모두 재기 → 모두 넣기 → 다시 재서 맞추기 (화면 계산을 몇 번만 하려고)
      const els = $$(INK, root || document); els.forEach(inkReset); const rs = els.map(inkMeasure); els.forEach((el, i) => inkApply(el, rs[i]));
      const e1 = els.map((el, i) => inkE1(el, rs[i])); els.forEach((el, i) => inkCal(el, rs[i], e1[i]));
    }
    let inkT = 0;
    const inkMo = new MutationObserver((ms) => {
      if (inkT) return;
      inkT = requestAnimationFrame(() => { inkT = 0; const seen = new Set();
        ms.forEach((r) => { let el = r.target.nodeType === 3 ? r.target.parentElement : r.target; while (el && el !== document.body) { if (el.matches && el.matches(INK)) { seen.add(el); break; } el = el.parentElement; }
          r.addedNodes && r.addedNodes.forEach((n) => { if (n.nodeType !== 1) return; if (n.matches(INK)) seen.add(n); n.querySelectorAll(INK).forEach((x) => seen.add(x)); }); });
        seen.forEach((el) => { if (el.dataset.inkFor !== el.textContent.trim().replace(/\s+/g, ' ')) inkOne(el); });
      });
    });
    inkMo.observe(document.body, { subtree: true, childList: true, characterData: true });
    inkFit();
    if (document.fonts) { document.fonts.ready.then(() => inkFit()); document.fonts.addEventListener && document.fonts.addEventListener('loadingdone', () => inkFit()); }
    let inkRz = 0; addEventListener('resize', () => { clearTimeout(inkRz); inkRz = setTimeout(() => inkFit(), 200); });
    window.__lexioInk = inkFit;
    window.__deck = { confetti, flash, toast, store, reduce, scale: () => S, refit: (keep) => refit(keep), ink: inkFit };

    /* 눌러서 공개 */
    $$('.reveal .big-btn').forEach((b) => b.onclick = (e) => { const st = b.closest('.step:not(.shown)'); if (st && !document.body.classList.contains('editing')) { showStep(st); return; } b.closest('.reveal').classList.add('open'); moreDot(); });
    /* 1.9.0: 생각할 시간 */
    $$('.think-go').forEach((b) => b.onclick = () => {
      const sec = +b.dataset.sec || 30, sp = $('span', b); clearInterval(b.__t); b.classList.remove('end', 'run'); void b.offsetWidth; b.style.setProperty('--sec', sec + 's'); b.classList.add('run');
      let left = sec; sp.textContent = left + '초';
      b.__t = setInterval(() => { left--; if (left > 0) { sp.textContent = left + '초'; return; } clearInterval(b.__t); b.classList.remove('run'); b.classList.add('end'); sp.textContent = '이제 답을 볼까요?'; toast('생각할 시간이 끝났어요'); moreDot(); }, 1000);
    });

    /* 크게 보기 */
    let lbList = [], lbI = 0;
    function lbShow() { const f = lbList[lbI]; $('.lb-img').innerHTML = f.querySelector('img,svg').outerHTML; $('.lb-cap').textContent = f.dataset.cap || ''; $$('.lb-l,.lb-r').forEach((b) => b.style.display = lbList.length > 1 ? 'flex' : 'none'); }
    function lbStep(d) { lbI = (lbI + d + lbList.length) % lbList.length; lbShow(); }
    function bindZoom(f) {
      if (f.__zb) return; f.__zb = 1;
      const open = () => { if (document.body.classList.contains('editing')) return; lbList = f.dataset.group ? $$('.zoomable[data-group="' + f.dataset.group + '"]', f.closest('.slide')) : [f]; lbI = lbList.indexOf(f); lbShow(); $('.lightbox').classList.add('open'); };
      f.addEventListener('click', (e) => { if (!f.classList.contains('zoomable') || e.target.closest('.ph-swap')) return; open(); }); f.addEventListener('keydown', (e) => { if (f.classList.contains('zoomable') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); open(); } });
    }
    $$('.zoomable').forEach(bindZoom);

    /* 1.9.0: 빈 사진 자리를 누르면 기기의 사진을 골라 바로 넣어요. 편집 중에는 있는 사진도 바꿀 수 있어요 */
    const SWAP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6H8l1.5-2h5L16 6h1.5A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z"/><path d="M9.5 12.5a2.5 2.5 0 0 1 4.3-1.7M14.5 12.5a2.5 2.5 0 0 1-4.3 1.7"/></svg>';
    const CAMI = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8.5A2.5 2.5 0 0 1 6.5 6H8l1.5-2h5L16 6h1.5A2.5 2.5 0 0 1 20 8.5v8a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 16.5z"/><circle cx="12" cy="12.5" r="3.5"/></svg>';
    const picker = document.createElement('input'); picker.type = 'file'; picker.accept = 'image/*'; picker.style.display = 'none'; document.body.appendChild(picker);
    let pickFor = null;
    function shrink(file, icon) {
      return new Promise((ok, no) => {
        const u = URL.createObjectURL(file), im = new Image();
        im.onload = () => {
          if (icon) { const c = document.createElement('canvas'); c.width = c.height = 800; const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, 800, 800); g.drawImage(im, 100, 100, 600, 600); URL.revokeObjectURL(u); ok(c.toDataURL('image/png')); return; }
          const k = Math.min(1, 1280 / Math.max(im.width, im.height)), c = document.createElement('canvas');
          c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
          const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
          let d = c.toDataURL('image/jpeg', 0.82); if (d.length > 1.6e6) d = c.toDataURL('image/jpeg', 0.68); ok(d);
        };
        im.onerror = () => { URL.revokeObjectURL(u); no(); }; im.src = u;
      });
    }
    function putPhoto(f, url) {
      if (f.classList.contains('cover-pick')) { // 표지: 사진이 화면을 채우는 사진 표지로 바꿔요
        const sl = f.closest('.slide'), cv = sl.querySelector('.cover'), fig = document.createElement('figure');
        fig.className = 'cover-bg'; fig.dataset.ph = f.dataset.ph; if (f.dataset.q) fig.dataset.q = f.dataset.q;
        const ct = sl.querySelector('.cover-title'); fig.dataset.cap = ct ? ct.textContent : '';
        fig.innerHTML = '<img alt="" draggable="false">'; fig.firstChild.src = url;
        cv.classList.remove('solo'); cv.classList.add('photo-led'); cv.prepend(fig); f.remove();
        if (ct && parseFloat(ct.style.fontSize) > 150) ct.style.fontSize = '150px';
        addSwap(fig); setTimeout(() => refit(true), 80); return fig;
      }
      const old = f.querySelector(':scope > .pick-in, :scope > svg, :scope > img'), im = document.createElement('img');
      im.src = url; im.alt = f.dataset.cap || ''; im.draggable = false;
      if (old) old.replaceWith(im); else f.prepend(im);
      f.classList.remove('pick-photo'); f.removeAttribute('role'); f.removeAttribute('aria-label'); if (!f.classList.contains('cover-bg')) f.classList.add('zoomable');
      if (!f.dataset.cap) { const fc = f.querySelector('figcaption'); f.dataset.cap = fc ? fc.textContent : ''; }
      bindZoom(f); addSwap(f); setTimeout(() => refit(true), 80); return f;
    }
    function addSwap(f) { if (f.querySelector('.ph-swap')) return; const b = document.createElement('button'); b.className = 'ph-swap'; b.type = 'button'; b.setAttribute('aria-label', '사진 바꾸기'); b.setAttribute('data-noedit', ''); b.innerHTML = SWAP; b.onclick = (e) => { e.stopPropagation(); psOpen(f); }; f.appendChild(b); }
    function placePhoto(f, url, credit) {
      const ph = f.dataset.ph, sl = f.closest('.slide'); f = putPhoto(f, url) || f;
      if (credit) { let c = sl.querySelector(':scope > .credit, .split > .credit'); if (!c) { c = document.createElement('p'); c.className = 'credit'; sl.appendChild(c); }
        if (f.classList.contains('cover-bg')) c.classList.add('on-photo'); c.textContent = c.textContent && f.closest('.case') ? c.textContent + ' · ' + credit : credit; }
      const [k, j] = String(ph).split('.');
      let saved = false; try { saved = !!(window.__lexioPhoto && window.__lexioPhoto(+k, j == null ? null : +j, url, credit || '')); } catch (e) {}
      toast(saved ? '사진을 넣고 수업에 저장했어요' : '사진을 넣었어요');
    }
    async function useFile(file, f) {
      if (!file || !f) return;
      if (!/^image\//.test(file.type)) { toast('사진 파일을 골라 주세요'); return; }
      try { placePhoto(f, await shrink(file, file.type === 'image/svg+xml'), ''); psClose(); } catch (e) { toast('이 사진은 열 수 없어요. 다른 사진을 골라 주세요'); }
    }
    picker.addEventListener('change', () => { const file = picker.files && picker.files[0], f = pickFor; pickFor = null; useFile(file, f); });

    /* 1.9.0: 사진 찾기 — 위키미디어·Openverse·Iconify(키 없이), 서버에 키가 있으면 Unsplash·Pixabay까지 찾아 바로 넣어요 */
    const SEARCH_I = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>';
    const ps = document.createElement('div'); ps.className = 'ps'; ps.setAttribute('role', 'dialog'); ps.setAttribute('aria-label', '사진 찾기'); ps.setAttribute('data-noedit', '');
    ps.innerHTML = '<div class="ps-box"><div class="ps-top"><input class="ps-q" type="search" enterkeyhint="search" placeholder="찾을 낱말 (예: 태양 고도, 나침반, 화산)"><button class="ps-go" type="button" aria-label="찾기">' + SEARCH_I + '</button><button class="ps-x" type="button" aria-label="닫기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>'
      + '<div class="ps-kind"><button type="button" class="ps-up">' + CAMI + '<span>내 사진 올리기</span></button><span class="ps-sep"></span><button type="button" data-k="photo" class="on">사진</button><button type="button" data-k="art">그림·도식</button><button type="button" data-k="icon">아이콘</button></div>'
      + '<div class="ps-grid" role="list"></div><p class="ps-note">사진을 누르면 바로 들어가요. 출처는 사진 아래에 저절로 적혀요.</p></div>';
    stage.appendChild(ps);
    let psFor = null, psKind = 'photo', psSeq = 0;
    const psGrid = $('.ps-grid', ps), psQ = $('.ps-q', ps), psNote = $('.ps-note', ps), NOTE0 = psNote.textContent;
    function psOpen(f) {
      psFor = f; ps.classList.add('open'); psGrid.innerHTML = ''; psNote.textContent = NOTE0;
      const q = f.dataset.q || ''; psQ.value = q; if (q) psRun(); else setTimeout(() => psQ.focus(), 50);
    }
    function psClose() { ps.classList.remove('open'); psFor = null; }
    const stripTags = (h) => String(h || '').replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().slice(0, 40);
    async function srcWiki(q, kind) {
      const u = 'https://commons.wikimedia.org/w/api.php?action=query&format=json&origin=*&generator=search&gsrnamespace=6&gsrlimit=24&gsrsearch=' + encodeURIComponent(q + (kind === 'art' ? ' filetype:drawing' : ' filetype:bitmap'))
        + '&prop=imageinfo&iiprop=url|size|extmetadata&iiurlwidth=360&iiextmetadatafilter=Artist|LicenseShortName';
      const r = await fetch(u); if (!r.ok) return [];
      const pages = Object.values(((await r.json()).query || {}).pages || {}).sort((a, b) => (a.index || 0) - (b.index || 0));
      return pages.map((pg) => { const ii = (pg.imageinfo || [])[0]; if (!ii || !ii.thumburl) return null; const md = ii.extmetadata || {};
        const big = /\.svg$/i.test(ii.url) || ii.width > 1600 ? ii.thumburl.replace(/\/\d+px-/, '/1280px-') : ii.url;
        return { thumb: ii.thumburl, full: big, src: 'Wikimedia', credit: (kind === 'art' ? '그림: ' : '사진: ') + (stripTags(md.Artist && md.Artist.value) || '작가 미상') + ' / Wikimedia Commons' + (md.LicenseShortName ? ' (' + stripTags(md.LicenseShortName.value) + ')' : '') };
      }).filter(Boolean);
    }
    async function srcOpenverse(q, kind) {
      const u = 'https://api.openverse.org/v1/images/?page_size=20&mature=false&license=by,by-sa,cc0,pdm&category=' + (kind === 'art' ? 'illustration,digitized_artwork' : 'photograph') + '&q=' + encodeURIComponent(q);
      const r = await fetch(u, { headers: { Accept: 'application/json' } }); if (!r.ok) return [];
      return ((await r.json()).results || []).filter((x) => x && x.id).map((x) => { const l = String(x.license || '').toLowerCase(), lic = l === 'pdm' ? '퍼블릭 도메인' : l === 'cc0' ? 'CC0' : l ? 'CC ' + l.toUpperCase() : '';
        const t = 'https://api.openverse.org/v1/images/' + encodeURIComponent(x.id) + '/thumb/'; return { thumb: t, full: t, src: 'Openverse', credit: (kind === 'art' ? '그림: ' : '사진: ') + stripTags(x.creator || '작가 미상') + ' / Openverse' + (lic ? ' (' + lic + ')' : '') }; });
    }
    async function srcIcon(q) {
      const r = await fetch('https://api.iconify.design/search?limit=48&prefixes=tabler,lucide,ph,material-symbols,mdi&query=' + encodeURIComponent(q)); if (!r.ok) return [];
      const col = encodeURIComponent(getComputedStyle(document.documentElement).getPropertyValue('--point').trim() || '#191F28');
      return ((await r.json()).icons || []).map((id) => { const [pf, nm] = String(id).split(':'); if (!pf || !nm) return null; const u = 'https://api.iconify.design/' + pf + '/' + nm + '.svg?height=96&color=' + col;
        return { thumb: u, full: u, src: 'Iconify', icon: true, credit: '아이콘: Iconify (' + pf + ')' }; }).filter(Boolean);
    }
    /* 1.9.0: 긴 발문 대신 짧은 낱말로도 찾아 봐요 (조사·물음 끝말 빼기) */
    const STOPW = /^(여러|우리|함께|무엇|어떻게|어떤|왜|오늘|생각|공부|알아보기|살펴보기|친구들|사진|속)$/;
    function shortQs(q) {
      const w = String(q).split(/\s+/).filter((x) => !/(까요|볼까|해요|봐요|나요|세요|하기)\??$/.test(x))
        .map((x) => x.replace(/[?!.,]/g, '').replace(/(에서|으로|의|을|를|이|가|은|는|와|과|에|로|도)$/, '')).filter((x) => x.length > 1 && !STOPW.test(x));
      const u = w.filter((x, i) => w.indexOf(x) === i), c = [];
      if (u.length > 1) c.push(u.slice(-2).join(' '), u.slice(0, 2).join(' '));
      u.slice().reverse().forEach((x) => c.push(x));
      return c.filter((x, i) => x && x !== q && c.indexOf(x) === i).slice(0, 4);
    }
    async function gather(q, kind) {
      let en = '', out = [];
      if (window.__lexioSearch) { try { const r = await window.__lexioSearch(q, kind); if (r) { en = r.en || ''; out = out.concat(r.items || []); } } catch (e) {} }
      const asc = /^[\x00-\x7f]+$/.test(q), qe = en || (asc ? q : '');
      const jobs = kind === 'icon' ? [qe ? srcIcon(qe) : Promise.resolve([])] : [srcWiki(q, kind)].concat(qe && qe !== q ? [srcWiki(qe, kind)] : []).concat([srcOpenverse(qe || q, kind)]);
      (await Promise.allSettled(jobs)).forEach((r) => { if (r.status === 'fulfilled') out = out.concat(r.value || []); });
      return { en, out };
    }
    async function psRun() {
      let q = psQ.value.trim(); const kind = psKind, my = ++psSeq; if (!q) { psQ.focus(); return; }
      psGrid.innerHTML = '<p class="ps-wait">찾고 있어요…</p>'; psNote.textContent = NOTE0;
      let { en, out } = await gather(q, kind);
      if (!out.length && my === psSeq) for (const c of shortQs(q)) { const r = await gather(c, kind); if (my !== psSeq) return; if (r.out.length) { q = c; psQ.value = c; en = r.en; out = r.out; break; } }
      const asc = /^[\x00-\x7f]+$/.test(q), qe = en || (asc ? q : '');
      if (my !== psSeq) return;
      const seen = {}; out = out.filter((x) => x && x.thumb && !seen[x.thumb] && (seen[x.thumb] = 1)).slice(0, 60);
      psGrid.innerHTML = '';
      if (!out.length) { psGrid.innerHTML = '<p class="ps-wait">' + (kind === 'icon' && !qe ? '아이콘은 영어 낱말로 찾아 주세요 (예: sun, plant)' : '찾은 사진이 없어요. 다른 낱말로 찾아 보세요') + '</p>'; return; }
      out.forEach((it) => { const b = document.createElement('button'); b.type = 'button'; b.className = 'ps-it' + (it.icon ? ' ic' : ''); b.setAttribute('role', 'listitem'); b.setAttribute('aria-label', it.credit);
        const im = document.createElement('img'); im.loading = 'lazy'; im.alt = ''; im.referrerPolicy = 'no-referrer'; im.src = it.thumb; im.onerror = () => b.remove(); b.appendChild(im);
        const sm = document.createElement('span'); sm.textContent = it.src; b.appendChild(sm); b.onclick = () => psPick(it, b); psGrid.appendChild(b); });
    }
    async function psPick(it, b) {
      const f = psFor; if (!f) return; b.classList.add('busy'); psNote.textContent = '사진을 가져오고 있어요…';
      let url = null;
      for (const u of [it.full, it.thumb]) { if (url || !u) continue;
        try { const r = await fetch(u, { referrerPolicy: 'no-referrer' }); if (!r.ok) continue; const bl = await r.blob(); if (!/^image\//.test(bl.type) || bl.size > 12e6) continue; url = await shrink(bl, !!it.icon || bl.type === 'image/svg+xml'); } catch (e) {} }
      if (!url && window.__lexioFetch) { try { const d = await window.__lexioFetch(it); if (d && /^data:image\//.test(d)) { const bl = await (await fetch(d)).blob(); url = await shrink(bl, !!it.icon || bl.type === 'image/svg+xml'); } } catch (e) {} }
      b.classList.remove('busy');
      if (!url) { psNote.textContent = '이 사진은 가져올 수 없어요. 다른 사진을 골라 주세요'; return; }
      placePhoto(f, url, it.credit || ''); psClose();
    }
    $('.ps-go', ps).onclick = psRun; psQ.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); psRun(); } if (e.key === 'Escape') psClose(); });
    $('.ps-x', ps).onclick = psClose; ps.addEventListener('click', (e) => { if (e.target === ps) psClose(); });
    $('.ps-up', ps).onclick = () => { pickFor = psFor; picker.value = ''; picker.click(); };
    $$('.ps-kind [data-k]', ps).forEach((k) => k.onclick = () => { psKind = k.dataset.k; $$('.ps-kind [data-k]', ps).forEach((x) => x.classList.toggle('on', x === k)); if (psQ.value.trim()) psRun(); });
    ['pointerdown', 'touchstart', 'wheel'].forEach((ev) => ps.addEventListener(ev, (e) => e.stopPropagation(), { passive: true }));
    // 사진 파일을 빈 자리에 끌어다 놓아도 돼요
    $$('[data-ph]').forEach((f) => { f.addEventListener('dragover', (e) => { e.preventDefault(); }); f.addEventListener('drop', (e) => { const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0]; if (file) { e.preventDefault(); useFile(file, f); } }); });
    $$('.cover-pick').forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); psOpen(b); }));
    $$('.pick-photo').forEach((f) => {
      const go2 = () => { if (document.body.classList.contains('editing') && !f.classList.contains('pick-photo')) return; psOpen(f); };
      f.addEventListener('click', (e) => { if (f.classList.contains('pick-photo')) { e.stopPropagation(); go2(); } });
      f.addEventListener('keydown', (e) => { if (f.classList.contains('pick-photo') && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); go2(); } });
    });
    $$('[data-ph]').forEach((f) => { if (!f.classList.contains('pick-photo') && f.querySelector(':scope > img')) addSwap(f); });
    $('.lightbox').addEventListener('click', (e) => { if (e.target.closest('.lb-l')) lbStep(-1); else if (e.target.closest('.lb-r')) lbStep(1); else $('.lightbox').classList.remove('open'); });

    /* 끌어서 나누기 */
    $$('.slide[data-type="sort"]').forEach((sl) => {
      const tray = $('.sort-tray', sl), state = $('.state', sl), hint = state.textContent, box = $('.sort', sl), cone = box.dataset.cone === '1';
      const total = $$('.sort-item', sl).length; let picked = null;
      const say = (t, cls) => { state.textContent = t; state.className = 'state sub ' + (cls || ''); };
      function judge(item, bin) {
        if (+item.dataset.bin === +bin.dataset.bin) {
          $('.bin-in', bin).appendChild(item); item.classList.add('done'); item.classList.remove('picked');
          const left = total - $$('.sort-item.done', sl).length;
          // 1.5.12: 원뿔 도형 분류일 때만 원뿔 설명, 다른 수업은 그 수업 글(done) 또는 일반 칭찬
          if (left === 0) { say(box.dataset.done || (cone ? '모두 맞혔어요! 밑면이 원이고 뾰족한 꼭짓점이 있는 도형이 원뿔이에요.' : '모두 맞혔어요! 잘 나누었어요.'), 'good'); confetti(); }
          else say('맞았어요! 남은 ' + (cone ? '도형' : '카드') + ' ' + left + '개', 'good');
        } else {
          item.classList.remove('picked'); item.animate && item.animate([{ transform: 'translateX(-16px)' }, { transform: 'translateX(16px)' }, { transform: 'none' }], { duration: 360 });
          flash(); say(box.dataset.retry || (cone ? (bin.dataset.bin === '0' ? '다시 볼까요? 밑면이 원 하나인지, 뾰족한 점이 있는지 살펴봐요.' : '다시 볼까요? 이 도형은 밑면이 원이고 꼭짓점이 하나예요.') : '아쉬워요. 다른 칸에 들어가는 카드예요. 다시 생각해 볼까요?'), 'bad');
        }
        picked = null;
      }
      $$('.sort-item', sl).forEach((it) => {
        let st = null;
        it.addEventListener('pointerdown', (e) => { if (it.classList.contains('done')) return; try { it.setPointerCapture(e.pointerId); } catch (er) {} st = { x: e.clientX, y: e.clientY, moved: false }; });
        it.addEventListener('pointermove', (e) => {
          if (!st) return; const dx = (e.clientX - st.x) / S, dy = (e.clientY - st.y) / S;
          if (!st.moved && Math.hypot(dx, dy) < 8) return; st.moved = true; it.classList.add('drag');
          it.style.transform = 'translate(' + dx + 'px,' + dy + 'px) scale(1.06)';
          const under = document.elementFromPoint(e.clientX, e.clientY); $$('.bin', sl).forEach((b) => b.classList.toggle('hot', !!under && b.contains(under)));
        });
        const end = (e) => {
          if (!st) return; const moved = st.moved; st = null; it.classList.remove('drag'); it.style.transform = '';
          $$('.bin', sl).forEach((b) => b.classList.remove('hot'));
          if (!moved) { if (picked === it) { it.classList.remove('picked'); picked = null; say(hint); } else { $$('.sort-item', sl).forEach((x) => x.classList.remove('picked')); it.classList.add('picked'); picked = it; say('어느 칸에 넣을까요? 칸을 눌러 보세요.'); } return; }
          const under = document.elementFromPoint(e.clientX, e.clientY); const bin = under && under.closest('.bin');
          if (bin && sl.contains(bin)) judge(it, bin);
        };
        it.addEventListener('pointerup', end); it.addEventListener('pointercancel', () => { st = null; it.classList.remove('drag'); it.style.transform = ''; });
      });
      $$('.bin', sl).forEach((b) => b.addEventListener('click', (e) => { if (picked && !e.target.closest('.sort-item')) judge(picked, b); }));
    });

    /* 3D 원뿔 (돌려 보기) */
    function rot(p, yaw, pitch) {
      const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
      const x = p[0] * cy + p[2] * sy, z1 = -p[0] * sy + p[2] * cy;
      const y = p[1] * cp - z1 * sp, z = p[1] * sp + z1 * cp;
      return [x, y, z];
    }
    function coneSvg(o) { // o: {R,H,yaw,pitch,k,part,sweep,tri}
      const N = 72, R = o.R, H = o.H, k = o.k, off = H / 2;
      const P = (p) => rot([p[0], p[1] - off, p[2]], o.yaw, o.pitch);
      const sc = (q) => [q[0] * k, -q[1] * k];
      const apex = P([0, H, 0]), ctr = P([0, 0, 0]);
      const base = []; for (let i = 0; i < N; i++) { const t = i / N * Math.PI * 2; base.push(P([R * Math.cos(t), 0, R * Math.sin(t)])); }
      const tri = (a, b, c) => { const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; return u[0] * v[1] - u[1] * v[0]; };
      const visSide = base.map((b, i) => tri(apex, base[(i + 1) % N], b) > 0); // 시계 반대 방향 = 보임
      const baseVis = tri(base[0], base[N / 4], base[N / 2]) > 0;
      const pt = (q) => sc(q).map((v) => v.toFixed(1)).join(' ');
      const pc = o.color, soft = o.soft, soft2 = o.soft2;
      let out = '';
      // 면
      const sweepN = o.sweep == null ? N : Math.round(o.sweep / 360 * N);
      if (baseVis && sweepN === N) out += `<path d="M${base.map(pt).join(' L')} Z" fill="${o.part === 'base' ? soft2 : '#F2F7FF'}" stroke="none"/>`;
      for (let i = 0; i < sweepN; i++) { if (!visSide[i] && sweepN === N) continue; out += `<path d="M${pt(apex)} L${pt(base[i])} L${pt(base[(i + 1) % N])} Z" fill="${o.part === 'side' ? soft2 : soft}" stroke="${o.part === 'side' ? soft2 : soft}" stroke-width="1.5" ${sweepN < N ? 'opacity=".75"' : ''}/>`; }
      // 밑면 둘레 (보이는 부분 실선, 가려진 부분 점선)
      const edgeVis = (i) => baseVis || visSide[i];
      for (let i = 0; i < sweepN; i++) {
        const a = base[i], b = base[(i + 1) % N];
        const hidden = sweepN === N && !edgeVis(i);
        out += `<path d="M${pt(a)} L${pt(b)}" stroke="${o.part === 'base' ? pc : '#191F28'}" stroke-width="${o.part === 'base' ? 10 : 6}" stroke-linecap="round" ${hidden ? 'stroke-dasharray="0.1 16" opacity=".55"' : ''}/>`;
      }
      if (sweepN < N) { // 아직 다 돌리지 않은 원은 점선으로
        for (let i = sweepN; i < N; i += 2) out += `<path d="M${pt(base[i])} L${pt(base[(i + 1) % N])}" stroke="#B0B8C1" stroke-width="4" stroke-linecap="round"/>`;
      }
      // 옆선(윤곽)
      if (sweepN === N) for (let i = 0; i < N; i++) { if (visSide[i] !== visSide[(i - 1 + N) % N]) out += `<path d="M${pt(apex)} L${pt(base[i])}" stroke="#191F28" stroke-width="6" stroke-linecap="round"/>`; }
      // 강조
      const lab = (q, t, dx, dy, col) => { const s = sc(q); return `<text x="${(s[0] + dx).toFixed(0)}" y="${(s[1] + dy).toFixed(0)}" font-family="Do Hyeon" font-size="46" fill="${col || pc}" paint-order="stroke" stroke="#fff" stroke-width="12" stroke-linejoin="round" text-anchor="middle">${t}</text>`; };
      if (o.part === 'height' || o.tri) {
        out += `<path d="M${pt(apex)} L${pt(ctr)}" stroke="${o.tri ? '#191F28' : pc}" stroke-width="${o.tri ? 5 : 9}" stroke-dasharray="16 14" stroke-linecap="round"/>`;
      }
      if (o.part === 'height') out += lab([(apex[0] + ctr[0]) / 2, (apex[1] + ctr[1]) / 2, 0], '높이', -70, 10);
      if (o.part === 'gen') {
        let bi = 0; base.forEach((b, i) => { if (b[2] > base[bi][2]) bi = i; });
        out += `<path d="M${pt(apex)} L${pt(base[bi])}" stroke="${pc}" stroke-width="11" stroke-linecap="round"/>`;
        out += lab([(apex[0] + base[bi][0]) / 2, (apex[1] + base[bi][1]) / 2, 0], '모선', 70, 0);
      }
      if (o.part === 'base') out += lab(ctr, '밑면', 0, 16);
      if (o.part === 'side') out += lab([(apex[0] * .45 + ctr[0] * .55), (apex[1] * .45 + ctr[1] * .55), 0], '옆면', 0, 16);
      if (o.part === 'apex') out += `<circle cx="${sc(apex)[0].toFixed(1)}" cy="${sc(apex)[1].toFixed(1)}" r="18" fill="${pc}"/>` + lab(apex, '원뿔의 꼭짓점', 0, -36);
      if (o.tri) { // 돌리는 직각삼각형
        const t = o.sweep / 180 * Math.PI, q = P([R * Math.cos(t), 0, R * Math.sin(t)]);
        out += `<path d="M${pt([(apex[0] + ctr[0]) / 2, (apex[1] + ctr[1]) / 2])} L${pt(apex)} L${pt(q)} L${pt(ctr)} Z" fill="${pc}" fill-opacity=".55" stroke="${pc}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`;
        const top = P([0, H + 1.6, 0]), bot = P([0, -1.4, 0]);
        out += `<path d="M${pt(top)} L${pt(bot)}" stroke="#191F28" stroke-width="4" stroke-dasharray="4 12" stroke-linecap="round"/>`;
        out += lab([(apex[0] + ctr[0]) / 2, (apex[1] + ctr[1]) / 2, 0], o.tri.axis + ' cm', -78, 14, '#191F28');
        out += lab([(ctr[0] + q[0]) / 2, (ctr[1] + q[1]) / 2, 0], o.tri.base + ' cm', 0, 54, '#191F28');
        out += lab([(apex[0] + q[0]) / 2, (apex[1] + q[1]) / 2, 0], o.tri.slant + ' cm', 76, 0, '#191F28');
        out += `<circle cx="${sc(apex)[0].toFixed(1)}" cy="${sc(apex)[1].toFixed(1)}" r="9" fill="#191F28"/>`;
      }
      return out;
    }
    const tint = (hex, a) => { const n = parseInt(hex.slice(1), 16), m = (c) => Math.round(255 - (255 - c) * a); return 'rgb(' + m(n >> 16) + ',' + m((n >> 8) & 255) + ',' + m(n & 255) + ')'; };
    const PC = L.meta.point, SOFT = tint(PC, .14), SOFT2 = tint(PC, .45);

    $$('.slide[data-type="parts3d"]').forEach((sl) => {
      const svg = $('.v3d', sl), view = $('.viewer', sl);
      const st = { yaw: -0.5, pitch: 0.32, part: null, touched: false };
      const parts = (L.slides[+sl.dataset.k].parts || []);
      const draw = () => { svg.innerHTML = coneSvg({ R: 6, H: 8, k: 38, yaw: st.yaw, pitch: st.pitch, part: st.part, color: PC, soft: SOFT, soft2: SOFT2 }); };
      let drag = null;
      view.addEventListener('pointerdown', (e) => { view.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, yaw: st.yaw, pitch: st.pitch }; st.touched = true; $('.hint', sl).style.opacity = 0; view.style.cursor = 'grabbing'; });
      view.addEventListener('pointermove', (e) => { if (!drag) return; st.yaw = drag.yaw + (e.clientX - drag.x) / S * 0.008; st.pitch = Math.max(-1.1, Math.min(1.3, drag.pitch + (e.clientY - drag.y) / S * 0.006)); draw(); });
      const up = () => { drag = null; view.style.cursor = ''; };
      view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
      $$('.pill-btn', sl).forEach((b) => b.onclick = () => {
        const p = parts.find((x) => x.key === b.dataset.part); st.part = st.part === p.key ? null : p.key;
        $$('.pill-btn', sl).forEach((x) => x.classList.toggle('on', x.dataset.part === st.part));
        $('.part-box .key', sl).textContent = st.part ? p.name : '이름을 눌러 보세요';
        $('.part-box .sub', sl).textContent = st.part ? p.text : '';
        if (p.key === 'base' && st.part && st.pitch > -0.2) { st.pitch = -0.45; }
        if (p.key !== 'base' && st.part && st.pitch < 0.1) { st.pitch = 0.32; }
        draw();
      });
      (function idle() { if (!st.touched && sl.classList.contains('on') && !reduce) { st.yaw += 0.004; draw(); } requestAnimationFrame(idle); })();
      draw();
    });

    $$('.slide[data-type="revolve"]').forEach((sl) => {
      const v = $('.viewer', sl), svg = $('.vrev', sl), range = $('input', sl), deg = $('.deg', sl);
      const tri = { axis: +v.dataset.axis, base: +v.dataset.base, slant: +v.dataset.slant };
      const draw = () => { const a = +range.value; deg.textContent = a + '°'; svg.innerHTML = coneSvg({ R: tri.base, H: tri.axis, k: 34, yaw: -0.38, pitch: 0.3, sweep: a, tri, color: PC, soft: SOFT, soft2: SOFT2 }); };
      range.addEventListener('input', draw);
      let anim = 0;
      $('.play', sl).onclick = () => { cancelAnimationFrame(anim); const from = +range.value >= 360 ? 0 : +range.value, t0 = performance.now(); (function f(t) { const k = Math.min(1, (t - t0) / 3200); range.value = Math.round(from + (360 - from) * k); draw(); if (k < 1) anim = requestAnimationFrame(f); })(t0); };
      draw();
    });

    /* 퀴즈 */
    $$('.slide[data-type="quiz"]').forEach((sl) => {
      const qs = $$('.q', sl), end = $('.q-end', sl), next = $('.next-q', sl), sc = $('.score b', sl);
      let i = 0, right = 0;
      const show = (n) => { qs.forEach((q, k) => q.classList.toggle('on', k === n)); end.classList.toggle('on', n >= qs.length); next.disabled = true; next.style.visibility = n >= qs.length ? 'hidden' : 'visible'; next.textContent = n === qs.length - 1 ? '결과 보기' : '다음 문제'; };
      qs.forEach((q) => {
        const kind = q.dataset.kind, a = q.dataset.a, ex = $('.explain', q);
        $$('.ox-btn,.mc-btn', q).forEach((b) => b.onclick = () => {
          if (q.dataset.done) return; q.dataset.done = 1;
          const ok = a !== '' && String(b.dataset.v) === String(a);
          if (ok) { b.classList.add('ok-pick'); right++; sc.textContent = right; confetti(); ex.className = 'explain good'; ex.textContent = '정답이에요! ' + ex.dataset.text; }
          else { b.classList.add('bad-pick'); flash(); $$('.ox-btn,.mc-btn', q).forEach((x) => { if (String(x.dataset.v) === String(a)) x.style.borderColor = 'var(--ok)'; }); ex.className = 'explain bad'; ex.textContent = '아쉬워요. ' + ex.dataset.text; }
          next.disabled = false;
        });
      });
      next.onclick = () => { i++; if (i >= qs.length) { $('.final', sl).textContent = right; if (right === qs.length) confetti(); } show(i); };
      $('.again', sl).onclick = () => { i = 0; right = 0; sc.textContent = 0; qs.forEach((q) => { delete q.dataset.done; $('.explain', q).textContent = ''; $('.explain', q).className = 'explain'; $$('.ox-btn,.mc-btn', q).forEach((x) => { x.className = x.className.replace(/ ?(ok|bad)-pick/g, ''); x.style.borderColor = ''; }); }); show(0); };
      show(0);
    });

    /* 활동 타이머 */
    $$('.big-timer').forEach((bt) => {
      const total = (+bt.dataset.min || 5) * 60; let left = total, run = false, id = 0;
      const num = $('.t-num', bt), ring = $('.ring', bt), goB = $('.t-go', bt);
      const draw = () => { num.textContent = fmt(left); ring.style.strokeDasharray = (left / total) + ' 1'; goB.textContent = run ? '멈춤' : (left === 0 ? '다시 시작' : '시작'); bt.classList.toggle('end', left === 0); };
      goB.onclick = () => { if (run) { run = false; clearInterval(id); } else { if (left === 0) left = total; run = true; id = setInterval(() => { left--; if (left <= 0) { left = 0; run = false; clearInterval(id); } draw(); }, 1000); } draw(); };
      $('.t-reset', bt).onclick = () => { run = false; clearInterval(id); left = total; draw(); };
      draw();
    });

    /* 화면 넘침 검사 (앱의 자동 검수에서 불러요) */
    window.__lexioCheck = function () {
      const keep = cur, out = [];
      slides.forEach((s, i) => {
        go(i, true); s.classList.remove('in');
        const sr = s.getBoundingClientRect();
        s.querySelectorAll('h1,h2,p,li,button,.bin,.case,figure,.viewer,.big-timer,.reveal-box,table').forEach((el) => {
          if (el.closest('.q:not(.on),.q-end:not(.on),.reveal-box:not(:only-child)') && getComputedStyle(el).display === 'none') return;
          const r = el.getBoundingClientRect(); if (!r.width && !r.height) return;
          const tol = 2;
          if (r.left < sr.left - tol || r.right > sr.right + tol || r.top < sr.top - tol || r.bottom > sr.bottom + tol) out.push({ slide: i + 1, what: (el.textContent || el.className).trim().slice(0, 24), why: '화면 밖으로 나감' });
          else if (el.scrollWidth > el.clientWidth + tol && getComputedStyle(el).overflow !== 'visible') out.push({ slide: i + 1, what: (el.textContent || '').trim().slice(0, 24), why: '글이 잘림' });
        });
      });
      go(keep, true); slides[keep].classList.add('in');
      return out;
    };


    /* 1.6.0: 선생님이 직접 고치기 — 글자 고치기, 칸(글·그림·도구) 옮기기와 크기 바꾸기.
       고친 것은 수업의 edits에 장 번호·칸 자리별로 남고, 다시 열 때 그대로 입혀요.
       옮기기·크기는 가로 화면(w)과 세로 화면(n)을 따로 기억해요(배치가 달라서). */
    (function editor() {
      const E = (L.edits && typeof L.edits === 'object') ? L.edits : (L.edits = {});
      const CONT = '.split,.cover,.cover-text,.col,.quiz-head';
      const lay = () => (stage.classList.contains('tall') ? 'n' : 'w');
      const isBlock = (el) => el && el.parentElement && (el.parentElement.classList.contains('slide') || el.parentElement.matches(CONT));
      const pathOf = (sl, el) => { const p = []; while (el && el !== sl) { p.unshift(Array.prototype.indexOf.call(el.parentElement.children, el)); el = el.parentElement; } return p.join('.'); };
      const byPath = (sl, p) => { let el = sl; String(p).split('.').forEach((i) => { el = el && el.children[+i]; }); return el || null; };
      const OKTAG = /^(BR|B|STRONG|EM|I)$/;
      function clean(html) {
        const d = document.createElement('div'); d.innerHTML = String(html || '');
        (function walk(n) {
          Array.from(n.childNodes).forEach((c) => {
            if (c.nodeType === 3) return;
            if (c.nodeType !== 1) { c.remove(); return; }
            walk(c);
            const hl = c.tagName === 'SPAN' && c.classList.contains('hl');
            if (hl || OKTAG.test(c.tagName)) { Array.from(c.attributes).forEach((a) => { if (!(hl && a.name === 'class')) c.removeAttribute(a.name); }); if (hl) c.className = 'hl'; return; }
            if (c.tagName === 'DIV' || c.tagName === 'P') c.before(document.createElement('br'));
            c.replaceWith(...Array.from(c.childNodes));
          });
        })(d);
        return d.innerHTML.replace(/(<br>)+$/, '').slice(0, 2000);
      }
      const leafy = (el) => Array.from(el.children).every((c) => c.tagName === 'BR' || OKTAG.test(c.tagName) || (c.tagName === 'SPAN' && c.classList.contains('hl') && !c.children.length));
      const SKIP = 'svg,button,canvas,.big-timer,.num,.t-num,.score,.qtype,.hint,.credit,.lightbox,[data-noedit],select,input,textarea';
      function texts(sl) {
        return Array.from(sl.querySelectorAll('h1,h2,h3,p,li,figcaption,td,th,span,div')).filter((el) => {
          if (el.closest(SKIP) || !el.textContent.trim() || /^[\d\s:./%+-]+$/.test(el.textContent) || !leafy(el)) return false;
          if (el.tagName === 'SPAN' && el.classList.contains('hl')) return false;
          if (el.tagName === 'DIV' && !el.children.length && el.childNodes.length !== 1) return false;
          return true;
        }).filter((el, i, a) => !a.some((o) => o !== el && o.contains(el)));
      }
      const S_ = () => S || 1;
      function setPos(el, v) {
        if (!v) { el.style.translate = ''; el.style.scale = ''; el.removeAttribute('data-ed'); return; }
        el.style.transformOrigin = '0 0'; el.style.translate = (v.x || 0) + 'px ' + (v.y || 0) + 'px'; el.style.scale = String(v.k || 1);
        el.setAttribute('data-ed', '');
      }
      function clamp(el, v) { // 무대 밖으로 나가지 않게
        const s = S_(), sr = stage.getBoundingClientRect(), r = el.getBoundingClientRect(); if (!r.width) return v;
        let dx = 0, dy = 0;
        if (r.right > sr.right) dx = (sr.right - r.right) / s; if (r.left + dx * s < sr.left) dx = (sr.left - r.left) / s;
        if (r.bottom > sr.bottom) dy = (sr.bottom - r.bottom) / s; if (r.top + dy * s < sr.top) dy = (sr.top - r.top) / s;
        if (dx || dy) { v = Object.assign({}, v, { x: Math.round((v.x || 0) + dx), y: Math.round((v.y || 0) + dy) }); setPos(el, v); }
        return v;
      }
      /* 처음 열 때: 글 고친 것 입히기 */
      slides.forEach((sl, k) => {
        const es = E[k]; if (!es) return;
        Object.keys(es).forEach((p) => { const o = es[p], el = byPath(sl, p); if (!el || (o.g && o.g !== el.tagName)) return; if (o.t != null) el.innerHTML = clean(o.t); });
      });
      /* 보일 때마다: 옮기기·크기 (가로·세로 화면 따로) */
      window.__lexioPos = (sl) => {
        const k = slides.indexOf(sl), es = E[k]; if (!es) return;
        Object.keys(es).forEach((p) => { const o = es[p], el = byPath(sl, p); if (!el || (o.g && o.g !== el.tagName)) return; setPos(el, o[lay()] || null); });
        requestAnimationFrame(() => Object.keys(es).forEach((p) => { const o = es[p], el = byPath(sl, p); if (el && o[lay()]) o[lay()] = clamp(el, o[lay()]); }));
      };
      const changed = () => { try { window.__lexioEditChanged && window.__lexioEditChanged(E); } catch (e) {} };
      const rec = (sl, el) => { const k = slides.indexOf(sl), p = pathOf(sl, el); E[k] = E[k] || {}; E[k][p] = E[k][p] || { g: el.tagName }; return E[k][p]; };

      const box = document.createElement('div'); box.id = 'edBox';
      box.innerHTML = '<button class="eh mv" aria-label="옮기기"><svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'
        + '<button class="eh rs" aria-label="크기 바꾸기"><svg viewBox="0 0 24 24"><path d="M9 21H3v-6M15 3h6v6M3 21l7-7M21 3l-7 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
      stage.appendChild(box);
      let sel = null, selSl = null, on = false;
      function place() {
        if (!sel || !on || !sel.offsetWidth) { box.style.display = 'none'; return; }
        const s = S_(), sr = stage.getBoundingClientRect(), r = sel.getBoundingClientRect();
        box.style.display = 'block'; box.style.setProperty('--h', Math.max(56, 40 / s) + 'px');
        box.style.left = (r.left - sr.left) / s - 8 + 'px'; box.style.top = (r.top - sr.top) / s - 8 + 'px';
        box.style.width = r.width / s + 16 + 'px'; box.style.height = r.height / s + 16 + 'px';
      }
      function pick(el) { sel = el; selSl = el ? el.closest('.slide') : null; place(); }
      function blockOf(t) { let el = t; while (el && !el.classList.contains('slide')) { if (isBlock(el)) return el; el = el.parentElement; } return null; }
      function editable(onoff) {
        slides.forEach((sl) => texts(sl).forEach((el) => { if (onoff) { el.setAttribute('contenteditable', 'true'); el.setAttribute('spellcheck', 'false'); } else { el.removeAttribute('contenteditable'); el.removeAttribute('spellcheck'); } }));
      }
      stage.addEventListener('pointerdown', (e) => {
        if (!on || e.target.closest('#edBox,.ph-swap,.pick-photo') || !e.target.closest('.slide')) return;
        e.stopPropagation();
        const b = blockOf(e.target); pick(b);
        if (!e.target.isContentEditable) e.preventDefault();
      }, true);
      ['click', 'pointerup', 'dblclick'].forEach((ev) => stage.addEventListener(ev, (e) => {
        if (!on || e.target.closest('#edBox,.ph-swap,.pick-photo') || !e.target.closest('.slide')) return;
        e.stopPropagation(); if (!e.target.isContentEditable) e.preventDefault();
      }, true));
      stage.addEventListener('input', (e) => {
        const el = e.target; if (!on || !el.isContentEditable) return;
        const sl = el.closest('.slide'); if (!sl) return;
        rec(sl, el).t = clean(el.innerHTML); place(); clearTimeout(stage.__edT); stage.__edT = setTimeout(changed, 400);
      });
      stage.addEventListener('paste', (e) => { if (!on || !e.target.isContentEditable) return; e.preventDefault(); const t = (e.clipboardData || window.clipboardData).getData('text'); document.execCommand('insertText', false, t); });
      function drag(kind, e) {
        if (!sel) return; e.preventDefault(); e.stopPropagation();
        const h = e.currentTarget; try { h.setPointerCapture(e.pointerId); } catch (x) {}
        const o = rec(selSl, sel), v0 = Object.assign({ x: 0, y: 0, k: 1 }, o[lay()] || {}), s = S_(), sx = e.clientX, sy = e.clientY;
        const w0 = sel.getBoundingClientRect().width / s / (v0.k || 1);
        const mv = (ev) => {
          const dx = (ev.clientX - sx) / s, dy = (ev.clientY - sy) / s;
          const v = kind === 'mv' ? Object.assign({}, v0, { x: Math.round(v0.x + dx), y: Math.round(v0.y + dy) })
            : Object.assign({}, v0, { k: Math.max(0.4, Math.min(2.5, Math.round((v0.k + dx / Math.max(80, w0)) * 100) / 100)) });
          setPos(sel, v); o[lay()] = v; place();
        };
        const up = () => { h.removeEventListener('pointermove', mv); h.removeEventListener('pointerup', up); h.removeEventListener('pointercancel', up); o[lay()] = clamp(sel, o[lay()]); place(); changed(); };
        h.addEventListener('pointermove', mv); h.addEventListener('pointerup', up); h.addEventListener('pointercancel', up);
      }
      $('.eh.mv', box).addEventListener('pointerdown', (e) => drag('mv', e));
      $('.eh.rs', box).addEventListener('pointerdown', (e) => drag('rs', e));
      window.addEventListener('resize', () => setTimeout(place, 60));
      window.__lexioEdit = (v) => {
        on = !!v; document.body.classList.toggle('editing', on); editable(on);
        if (on) { $$('.step').forEach((x) => x.classList.add('shown')); $$('figure[data-ph]:not(.pick-photo)').forEach(addSwap); } moreDot();
        if (!on) { pick(null); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); }
        else toast('글자를 눌러 고치고, 손잡이로 옮기거나 크기를 바꿔요');
        return on;
      };
      window.__lexioCur = () => cur;
      window.__lexioResetSlide = () => { delete E[cur]; changed(); return cur; };
      window.__lexioEditCount = () => Object.keys(E).filter((k) => E[k] && Object.keys(E[k]).length).length;
      const goNext = $('#nextBtn').onclick, goPrev = $('#prevBtn').onclick;
      $('#nextBtn').onclick = () => { pick(null); goNext(); }; $('#prevBtn').onclick = () => { pick(null); goPrev(); };
    })();

    go(Math.min(store.get(KEY, 0), slides.length - 1));
    document.fonts && document.fonts.ready.then(fit);
  }

  /* 템플릿(사진): 표지는 템플릿 사진을 배경으로, 다른 장은 위아래 가장자리에 템플릿 띠 */
  function tplCss(t) {
    if (!t) return '';
    const bg = t.bg || '#FFFFFF', ink = t.ink || '#191F28', band = t.band || ink, bandText = t.bandText || '#FFFFFF';
    const acc = t.accent || t.point, fr = t.frameColor || ink, r = t.radius;
    const plus = (c) => `<path d='M20 4v32M4 20h32' stroke='${c}' stroke-width='5' stroke-linecap='round'/>`;
    const spark = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='150' height='110' viewBox='0 0 150 110'><g transform='translate(8 6)'>${plus(t.point)}</g><g transform='translate(70 44) scale(.75)'>${plus(acc)}</g><g transform='translate(104 4) scale(.6)'>${plus(ink)}</g></svg>`);
    return `
:root{--point:${t.point};--soft:${tint(t.point, 0.14)};--soft2:${tint(acc, 0.3)};--ink:${ink};--face:${t.surface || '#FFFFFF'};--line:${tint(ink, 0.22)}}
html,body,#stage{background:${bg}}
body{color:${ink}}
.hl{color:${acc}}
.part-box,.reveal-box,.conclusion{border-radius:${r}px}
.parts .part-box:nth-child(2n) .num,.steps li:nth-child(2n) .num{background:${acc}}
${t.titleStyle === 'band' ? `.slide:not([data-type=cover]) .label{align-self:flex-start;background:${band};color:${bandText};padding:10px 36px;border-radius:999px}` : ''}
${t.frame ? `#stage::before{content:"";position:absolute;inset:26px;border:5px solid ${fr};border-radius:44px;pointer-events:none;z-index:1}` : ''}
${t.sparkles ? `.slide::after{content:"";position:absolute;right:120px;top:120px;width:150px;height:110px;background:url("${spark}") no-repeat;pointer-events:none}
.slide[data-type=quiz]::after,.slide[data-type=cases]::after,.slide[data-type=tool]::after{display:none}` : ''}
.chara-img{width:100%;height:100%;object-fit:contain}
${layoutCss(t, ink, acc)}`;
  }
  /* 1.9.0: 템플릿마다 배치·꾸밈이 달라요 — 가운데(center) / 카드(card) / 옆 띠(side), 점·동그라미·모서리 꾸밈 */
  function layoutCss(t, ink, acc) {
    const P = t.point, out = [];
    if (t.layout === 'center') out.push(`
.slide:not([data-type=cover])>.label{align-self:center;text-align:center;padding-bottom:10px;background:linear-gradient(${P},${P}) no-repeat 50% 100%/72px 6px}
.slide:not([data-type=cover])>.title{text-align:center}
.cover-text{align-items:center;text-align:center}.cover-text .big-btn{align-self:center}
.num{border-radius:50%}
.conclusion{text-align:center}
.think .tcard{border-radius:999px;padding-left:28px}
.slide[data-type=activity] .points,.slide[data-type=think] .think{max-width:1500px;margin:0 auto;width:100%}`);
    if (t.layout === 'card') out.push(`
.points li{background:${t.surface || '#FFFFFF'};border-radius:28px;padding:22px 28px;box-shadow:0 2px 0 ${tint(ink, 0.08)}}
.points{gap:22px}
.conclusion,.reveal-box,.tcard,.case{background:${t.surface || '#FFFFFF'};box-shadow:0 2px 0 ${tint(ink, 0.08)}}
.tcard{border:0}
.case{padding:20px;border-radius:32px}
.slide:not([data-type=cover])>.label{align-self:flex-start;background:${t.surface || '#FFFFFF'};color:${P};padding:10px 30px;border-radius:999px}
.num{border-radius:50%;background:${tint(P, 0.18)};color:${P}}
.parts .part-box:nth-child(2n) .num,.steps li:nth-child(2n) .num{background:${tint(acc, 0.2)};color:${acc}}`);
    if (t.layout === 'side') out.push(`
.slide::before{content:"";position:absolute;left:0;top:0;bottom:0;width:24px;background:${P};pointer-events:none}
.slide[data-type=cover]::before{width:48px}
.slide:not([data-type=cover])>.label{display:flex;align-items:center;gap:16px}
.slide:not([data-type=cover])>.label::before{content:"";width:48px;height:6px;border-radius:3px;background:${P}}
.num{border-radius:8px}
.big-btn,.think-go{border-radius:10px}
.conclusion{background:none;border-left:12px solid ${P};border-radius:0 ${t.radius || 24}px ${t.radius || 24}px 0;padding-left:40px}
.tcard{border-width:0 0 4px;border-radius:0;background:none;padding-left:0}`);
    if (t.deco === 'dots') out.push(`
.slide:not([data-type=cover])::after{content:"";position:absolute;left:40px;bottom:36px;width:196px;height:84px;background:radial-gradient(circle,${tint(P, 0.45)} 5px,transparent 6px) 0 0/28px 28px;pointer-events:none;z-index:-1}
.slide:has(.credit)::after{display:none}
.slide{z-index:0}`);
    if (t.deco === 'blob') out.push(`
.slide::before{content:"";position:absolute;right:-120px;top:-140px;width:440px;height:440px;border-radius:50%;background:${tint(P, 0.16)};pointer-events:none;z-index:-1}
.slide::after{content:"";position:absolute;left:-90px;bottom:-110px;width:300px;height:300px;border-radius:50%;background:${tint(acc, 0.16)};pointer-events:none;z-index:-1}
.slide.in::before,.slide.in::after{animation:float 9s ease-in-out infinite}
@keyframes float{50%{transform:translate(18px,14px)}}
.slide{z-index:0}`);
    if (t.deco === 'corner') out.push(`
.slide:not([data-type=cover])::after{content:"";position:absolute;right:52px;bottom:40px;width:84px;height:84px;border-right:10px solid ${P};border-bottom:10px solid ${P};border-radius:0 0 20px 0;pointer-events:none;z-index:-1}
.slide{z-index:0}`);
    return out.join('\n');
  }

  function renderSlides(L) {
    THEME = cleanTheme(L.meta.theme);
    CUR_CONE = coneLesson(L);
    L = Object.assign({}, L, { slides: L.slides.map((x, i) => Object.assign({}, x, { _k: i })) }); // 1.9.0: 사진 넣기가 원래 몇째 장인지 알게
    // 1.5.12: 돌려 보기(원뿔 전용) 장은 원뿔 차시가 아니면 빼요
    if (!CUR_CONE) L = Object.assign({}, L, { slides: L.slides.filter((x) => x.type !== 'parts3d' && x.type !== 'revolve') });
    const point = (THEME && THEME.point) || L.meta.point || '#3182F6';
    L = Object.assign({}, L, { meta: Object.assign({}, L.meta, { point }) });
    LOOK = lookOf(L); // 1.10.0: 수업 분위기, 장마다 레이아웃·바탕
    L = Object.assign({}, L, { slides: L.slides.map(prepSlide) });
    const hasTool = L.slides.some((s) => s.type === 'tool');
    const short = L.meta.tryOnly ? '' : `${L.meta.grade}학년 ${L.meta.subject} · ${L.meta.lessonTitle}`;
    const bleed = (s) => s._bleed ? `<figure class="bleed"${phAttr(s._k)}><img src="${esc(s.photo.src)}" alt=""></figure>${s.photo.credit ? `<p class="credit on-photo">${esc(s.photo.credit)}</p>` : ''}` : '';
    const slides = L.slides.map((s, i) => `<section class="slide${slideCls(s)}" data-type="${s.type}" data-k="${i}" aria-label="${i + 1}번 화면">${bleed(s)}${(SLIDE[s.type] || (() => ''))(s, L)}</section>`).join('\n');
    const toc = L.slides.map((s, i) => `<li><button><b>${i + 1}</b>${esc(s.title || s.label)}</button></li>`).join('');
    return withFont(`<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only">
<title>${esc(L.meta.lessonTitle)} · 렉시오 365</title>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Do+Hyeon&family=Gowun+Dodum&display=swap" rel="stylesheet">
<style>${deckCss(point)}${hasTool && TOOLS ? TOOLS.css() : ''}${tplCss(THEME)}${lookCss(point)}</style></head>
<body>
<div id="stage">
  <div class="top">${short ? `<button id="homeBtn" aria-label="첫 화면으로">${esc(short)}</button>` : '<span></span>'}<div class="right"><span class="left-time" id="tTop"></span><span id="pageNo"></span></div></div>
  ${slides}
  <div class="tools">
    <button class="tool" id="timerBtn" aria-label="타이머">${ICON.timer}</button>
    <button class="tool" id="pickBtn" aria-label="발표자 뽑기">${ICON.pick}</button>
    <button class="tool" id="tocBtn" aria-label="목차">${ICON.toc}</button>
    <button class="tool" id="fullBtn" aria-label="전체 화면">${ICON.full}</button>
    <button class="tool" id="prevBtn" aria-label="이전">${ICON.prev}</button>
    <button class="tool" id="nextBtn" aria-label="다음">${ICON.next}</button>
  </div>
  <div class="modal" id="timerModal"><div class="panel"><button class="mclose" aria-label="닫기">${ICON.close}</button><h2>타이머</h2>
    <div class="row"><button class="chip-btn" data-sec="60">1분</button><button class="chip-btn on" data-sec="180">3분</button><button class="chip-btn" data-sec="300">5분</button><button class="chip-btn" data-sec="600">10분</button><button class="chip-btn" id="tPlus">+30초</button></div>
    <p class="m-num" id="tNum">03:00</p>
    <div class="row" style="justify-content:center"><button class="big-btn" id="tGo">시작</button><button class="big-btn ghost" id="tReset">다시</button></div></div></div>
  <div class="modal" id="pickModal"><div class="panel"><button class="mclose" aria-label="닫기">${ICON.close}</button><h2>발표자 뽑기</h2>
    <div class="row"><button class="chip-btn" id="pkMinus" aria-label="한 명 빼기">−</button><span class="chip-btn" id="pkN" style="border:0">18명</span><button class="chip-btn" id="pkPlus" aria-label="한 명 더하기">+</button></div>
    <p class="m-num" id="pkNum">?</p><p class="picked-list" id="pkOut"></p>
    <div class="row" style="justify-content:center"><button class="big-btn" id="pkGo">뽑기</button><button class="big-btn ghost" id="pkReset">처음부터</button></div></div></div>
  <div class="modal" id="tocModal"><div class="panel"><button class="mclose" aria-label="닫기">${ICON.close}</button><h2>목차</h2><ul class="toc">${toc}</ul>
    <p class="made">렉시오 365로 만든 수업 · v${VERSION} · 제작자 김동규</p></div></div>
  <div class="lightbox" role="dialog" aria-label="크게 보기"><div class="lb-img"></div><p class="lb-cap"></p>
    <button class="lb-btn lb-x" aria-label="닫기">${ICON.close}</button><button class="lb-btn lb-l" aria-label="이전 그림">${ICON.prev}</button><button class="lb-btn lb-r" aria-label="다음 그림">${ICON.next}</button></div>
  <div class="modal" id="toast" style="background:none;pointer-events:none;align-items:flex-end;padding-bottom:140px"><p class="panel note" style="width:auto;padding:24px 44px;font-size:36px;color:var(--ink,#191F28);box-shadow:0 8px 30px rgba(0,0,0,.18)"></p></div>
  <div class="flash"></div><canvas class="confetti"></canvas>
</div>
<script>window.LESSON=${JSON.stringify(L).replace(/</g, '\\u003c')};</script>
<script>{(${deckRuntime.toString()})();}</script>
${hasTool && TOOLS ? `<script>{window.__toolGeo=(${TOOLS.geo.toString()})();(${TOOLS.runtime.toString()})();(${(TOOLS.runtimeMore || function () {}).toString()})();(${(TOOLS.runtimePlus || function () {}).toString()})();}</script>` : ''}
</body></html>`, THEME && THEME.font);
  }

  /* ---------- 활동지 (A4 세로) ---------- */
  function wsDiagram(kind, point) {
    const st = 'stroke="#191F28" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"';
    if (kind === 'cone-parts-blank') {
      return `<svg viewBox="0 0 520 330" class="ws-svg">
        <path d="M137 175 L200 40 L300 250 A100 26 0 0 1 100 250 Z" fill="#F5F6F8" ${st}/>
        <path d="M100 250 A100 26 0 0 1 300 250" fill="none" stroke="#191F28" stroke-width="3" stroke-dasharray="8 8" stroke-linecap="round"/>
        <path d="M200 40 L200 250" stroke="#191F28" stroke-width="3" stroke-dasharray="8 8"/><path d="M200 234 L216 234 L216 250" fill="none" ${st} stroke-width="3"/>
        <circle cx="200" cy="40" r="6" fill="#191F28"/>
        <g ${st} stroke-width="2" fill="none"><path d="M206 36 L330 30"/><path d="M262 160 L350 130"/><path d="M200 150 L118 120"/><path d="M230 266 L350 296"/></g>
        <g font-family="Gowun Dodum" font-size="22" fill="#191F28"><text x="338" y="38">① (            )</text><text x="358" y="138">② (            )</text><text x="12" y="118">③ (          )</text><text x="358" y="304">④ (            )</text></g>
      </svg>`;
    }
    if (kind === 'revolve-tri') {
      return `<svg viewBox="0 0 360 330" class="ws-svg">
        <path d="M120 20 L120 310" stroke="#191F28" stroke-width="2.5" stroke-dasharray="6 8"/>
        <path d="M120 165 L120 40 L240 280 L120 280 Z" fill="${tint(point, 0.18)}" ${st}/>
        <path d="M120 262 L138 262 L138 280" fill="none" ${st} stroke-width="3"/>
        <g font-family="Gowun Dodum" font-size="22" fill="#191F28"><text x="62" y="168">8 cm</text><text x="158" y="308">6 cm</text><text x="196" y="150">10 cm</text></g>
        <path d="M84 300 A40 12 0 1 0 156 300" fill="none" stroke="#191F28" stroke-width="3" stroke-linecap="round"/><path d="M150 292 L157 301 L146 304" fill="none" ${st} stroke-width="3"/>
      </svg>`;
    }
    return '';
  }
  function renderWorksheet(L) {
    const W = L.worksheet, m = L.meta, point = m.point;
    /* 1.9.2: 활동지 문제를 모양(type)대로 그려요 — 동그라미·고르기·OX·선 잇기·나누기는 보기 낱말(그림)을 칸에 그리고, 쓰는 문제만 줄칸.
       서버 1.6.14 필드: circle{items,answer} choice{questions[{q,options,answer}]} ox{questions[{q,answer}]} match{pairs[[왼,오]]}
       sort{bins,items[{text,bin}]} fill{rows,answers} write{lines}. 예전 수업(kind만 있음)은 예전대로 그려요. 정답(answer·key)은 학생 활동지에 쓰지 않아요. */
    const NUMS = '①②③④⑤⑥';
    const word = (x) => (x && typeof x === 'object' ? x : { text: x });
    const chip = (x) => { const w = word(x), src = w.img || w.src; return `<div class="ws-chip${src ? ' pic' : ''}">${src ? `<img src="${esc(src)}" alt="">` : ''}<span>${esc(w.text || '')}</span></div>`; };
    const gridCols = (n) => (n <= 4 ? n : n <= 6 ? 3 : 4);
    const choiceLike = /동그라미|골라|고르|고른|선으로|이어|잇기|나누어|분류|O\s*[,·]?\s*X|○|맞으면|틀리면|표시해/;
    const miss = '<p class="ws-miss">이 문제에 고를 낱말(보기)이 오지 않았어요. 활동지를 다시 만들면 보기가 함께 나와요. (인쇄에는 이 안내 대신 쓰는 칸이 나와요)</p>';
    const lines = (n) => `<div class="ws-lines">${'<i></i>'.repeat(n || 3)}</div>`;
    const blankFill = (r) => esc(r).replace(/\(\s*\)|_{2,}|\(\s{2,}\)/g, '<span class="ws-blank"></span>');
    const acts = W.acts.map((a) => {
      let inner = '';
      const type = a.type || '';
      const qs = Array.isArray(a.questions) ? a.questions.filter((q) => q && q.q) : [];
      if (a.kind === 'circle-shapes' && Array.isArray(a.shapes)) inner = `<div class="ws-shapes">${a.shapes.map((k) => `<div class="ws-shape">${shape(k, point, { fill: '#F5F6F8', sw: 4 })}</div>`).join('')}</div>`;
      else if (a.kind === 'label-diagram') inner = wsDiagram(a.diagram, point);
      else if (type === 'circle' && Array.isArray(a.items) && a.items.length) {
        inner = `<div class="ws-chips" style="--c:${gridCols(a.items.length)}">${a.items.map(chip).join('')}</div>`;
      } else if (type === 'choice' && qs.length) {
        inner = qs.map((q, k) => { const o = (q.options || []).slice(0, 6);
          return `<div class="ws-q"><p class="ws-qt">${qs.length > 1 ? `<b>${k + 1}.</b> ` : ''}${esc(q.q)}</p><div class="ws-opts" style="--c:${o.length === 3 ? 3 : 2}">${o.map((x, n) => `<div class="ws-opt"><b>${NUMS[n]}</b><span>${esc(word(x).text)}</span></div>`).join('')}</div></div>`; }).join('');
      } else if (type === 'ox' && qs.length) {
        inner = `<div class="ws-ox">${qs.map((q, k) => `<div class="ws-oxr"><b>${k + 1}.</b><span>${esc(q.q)}</span><i>O</i><i>X</i></div>`).join('')}</div>`;
      } else if (type === 'match' && Array.isArray(a.pairs) && a.pairs.length > 1) {
        const P2 = a.pairs.filter((p) => Array.isArray(p) && p.length > 1), right = P2.map((p) => p[1]), n = right.length;
        const sh = n > 2 ? 2 : 1, uniqMix = right.slice(sh).concat(right.slice(0, sh)); // 오른쪽을 밀어 섞어요(어느 줄도 바로 옆이 정답이 되지 않게)
        inner = `<div class="ws-match">${P2.map((p, k) => `<div class="ws-ml">${esc(p[0])}<i></i></div><div></div><div class="ws-mr"><i></i>${esc(uniqMix[k])}</div>`).join('')}</div>`;
      } else if (type === 'sort' && Array.isArray(a.bins) && a.bins.length && Array.isArray(a.items) && a.items.length) {
        inner = `<div class="ws-chips bank" style="--c:${gridCols(a.items.length)}">${a.items.map(chip).join('')}</div>
          <div class="ws-bins" style="--c:${a.bins.length}">${a.bins.map((b) => `<div class="ws-bin"><p>${esc(b)}</p></div>`).join('')}</div>`;
      } else if (type === 'fill' && Array.isArray(a.rows) && a.rows.length) {
        inner = `<ol class="ws-fill">${a.rows.map((r) => `<li>${blankFill(r)}</li>`).join('')}</ol>`;
      } else if (a.kind === 'blanks' && !type) inner = `<div class="ws-two${a.diagram ? '' : ' one'}">${a.diagram ? wsDiagram(a.diagram, point) : ''}<ul class="ws-blanks">${(a.rows || []).map((r) => `<li>${esc(r)}</li>`).join('')}</ul></div>`;
      else {
        const n = a.lines || 3;
        inner = (choiceLike.test((a.title || '') + ' ' + (a.guide || '')) || (type && type !== 'write') ? miss : '') + lines(n);
      }
      return `<section class="ws-act"><h3>${esc(a.title)}</h3>${a.guide ? `<p class="ws-guide">${esc(a.guide)}</p>` : ''}${inner}</section>`;
    }).join('');
    const self = W.self.map((t) => `<tr><td>${esc(t)}</td><td class="c">○</td><td class="c">○</td><td class="c">○</td></tr>`).join('');
    return `<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only">
<title>활동지 · ${esc(m.lessonTitle)}</title>
<link href="https://fonts.googleapis.com/css2?family=Do+Hyeon&family=Gowun+Dodum&display=swap" rel="stylesheet">
<style>
@page{size:A4 portrait;margin:12mm}
*{box-sizing:border-box}
html{background:#F2F4F6}
body{margin:0;font-family:'Gowun Dodum',sans-serif;color:#191F28;word-break:keep-all;overflow-wrap:break-word}
.sheet{width:210mm;min-height:297mm;margin:0 auto;background:#fff;padding:12mm 13mm;display:flex;flex-direction:column;gap:4.2mm;transform-origin:top left}
.wrap{padding:16px 0}
header{display:flex;justify-content:space-between;align-items:flex-end;gap:6mm;border-bottom:2.5px solid #191F28;padding-bottom:3mm}
.tag{margin:0 0 1.5mm;font-family:'Do Hyeon';font-size:13pt;color:${point}}
h1{margin:0;font-family:'Do Hyeon';font-weight:400;font-size:24pt;line-height:1.15}
.who{flex:none;font-size:11pt;white-space:nowrap}
.goal{margin:0;padding:3mm 4.5mm;border-radius:4mm;background:${tint(point, 0.1)};font-size:12pt}
.goal b{font-family:'Do Hyeon';font-weight:400;color:${point};margin-right:2mm}
.ws-act{border:1.6px solid #D1D6DB;border-radius:4mm;padding:3.5mm 4.5mm;display:flex;flex-direction:column;gap:2mm;break-inside:avoid}
.ws-act h3{margin:0;font-family:'Do Hyeon';font-weight:400;font-size:14.5pt}
.ws-guide{margin:0;font-size:10.5pt;color:#4E5968}
.ws-shapes{display:grid;grid-template-columns:repeat(6,1fr);gap:2mm}
.ws-shape{border:1.2px solid #E5E8EB;border-radius:3mm;aspect-ratio:1;padding:1.5mm}
.ws-shape svg{width:100%;height:100%}
.ws-svg{width:100%;max-height:56mm}
.ws-two{display:grid;grid-template-columns:42% 1fr;gap:5mm;align-items:center}
.ws-two .ws-svg{max-height:50mm}
.ws-blanks{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:5mm;font-size:13pt}
.ws-two.one{grid-template-columns:1fr}
.ws-chips{display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));gap:2.5mm}
.ws-chip{min-height:13mm;border:1.4px solid #B0B8C1;border-radius:3mm;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1mm;padding:1.5mm 2mm;text-align:center;font-family:'Do Hyeon';font-size:14pt;line-height:1.2;break-inside:avoid}
.ws-chip.pic img{width:100%;height:22mm;object-fit:contain}
.ws-chips.bank .ws-chip{min-height:10mm;font-size:12.5pt;border-style:dashed}
.ws-q{display:flex;flex-direction:column;gap:2mm;break-inside:avoid}.ws-q+.ws-q{margin-top:2.5mm}
.ws-qt{margin:0;font-size:12pt}.ws-qt b{font-family:'Do Hyeon';font-weight:400}
.ws-opts{display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));gap:2mm}
.ws-opt{display:flex;align-items:center;gap:2.5mm;min-height:10mm;border:1.2px solid #D1D6DB;border-radius:2.5mm;padding:1.5mm 3mm;font-size:12pt;line-height:1.25}
.ws-opt b{flex:none;font-family:'Do Hyeon';font-weight:400;font-size:14pt;color:${point}}
.ws-ox{display:flex;flex-direction:column}
.ws-oxr{display:grid;grid-template-columns:7mm 1fr 11mm 11mm;gap:2mm;align-items:center;padding:2mm 0;border-bottom:1.2px dashed #D1D6DB;font-size:12pt;break-inside:avoid}
.ws-oxr b{font-family:'Do Hyeon';font-weight:400}
.ws-oxr i{font-style:normal;width:10mm;height:10mm;border:1.4px solid #B0B8C1;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:'Do Hyeon';font-size:14pt;color:#8B95A1}
.ws-match{display:grid;grid-template-columns:minmax(0,1fr) 26mm minmax(0,1fr);row-gap:3mm;align-items:center}
.ws-ml,.ws-mr{display:flex;align-items:center;gap:3mm;min-height:11mm;border:1.2px solid #D1D6DB;border-radius:2.5mm;padding:1.5mm 3mm;font-size:12pt;line-height:1.25}
.ws-ml{justify-content:space-between}.ws-mr{justify-content:flex-start}
.ws-ml i,.ws-mr i{flex:none;width:3.2mm;height:3.2mm;border-radius:50%;background:#191F28}
.ws-ml i{margin-right:-4.6mm}.ws-mr i{margin-left:-4.6mm}
.ws-bins{display:grid;grid-template-columns:repeat(var(--c),minmax(0,1fr));gap:3mm;margin-top:1mm}
.ws-bin{border:1.4px solid #B0B8C1;border-radius:3mm;min-height:30mm;padding:2mm 3mm}
.ws-bin p{margin:0;padding-bottom:1.5mm;border-bottom:1.2px solid #E5E8EB;font-family:'Do Hyeon';font-size:13pt;text-align:center;color:${point}}
.ws-fill{margin:0;padding-left:6mm;display:flex;flex-direction:column;gap:3.5mm;font-size:12.5pt;line-height:1.5}
.ws-blank{display:inline-block;min-width:26mm;border-bottom:1.4px solid #191F28;margin:0 1.5mm;transform:translateY(-1mm)}
.ws-miss{margin:0;padding:2mm 3mm;border-radius:2.5mm;background:#FFF4E5;color:#8A4B00;font-size:10.5pt}
.ws-lines{display:flex;flex-direction:column}
.ws-lines i{display:block;height:10mm;border-bottom:1.3px dashed #B0B8C1}
table{width:100%;border-collapse:collapse;font-size:10.5pt}
th,td{border:1.2px solid #D1D6DB;padding:1.8mm 2.5mm}
th{background:#F5F6F8;font-weight:400;font-family:'Do Hyeon';font-size:11.5pt}
td.c{text-align:center;width:15mm;color:#8B95A1}
.foot{margin-top:auto;font-size:8.5pt;color:#8B95A1;text-align:right}
@media print{html{background:#fff}.ws-miss{display:none}.wrap{padding:0}.sheet{margin:0;transform:none!important;width:auto;min-height:auto;padding:0}}
</style></head><body><div class="wrap"><main class="sheet">
<header><div><p class="tag">${m.grade}학년 ${esc(m.subject)} · ${esc(m.unit)} · ${esc(m.lessonRange || m.lessonNo)}차시</p><h1>${esc(L.slides[0].title)}</h1></div>
<p class="who">6학년 (&nbsp;&nbsp;&nbsp;)반 (&nbsp;&nbsp;&nbsp;)번 이름 (&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)</p></header>
<p class="goal"><b>학습 문제</b>${esc(W.problem)}</p>
${acts}
<section class="ws-act"><h3>스스로 평가해 볼까요?</h3><table><tr><th>평가 내용</th><th>잘함</th><th>보통</th><th>노력</th></tr>${self}</table></section>
<p class="foot">렉시오 365 · ${esc(m.pages || '')}</p>
</main></div>
<script>{const fit=()=>{const s=document.querySelector('.sheet');const w=document.documentElement.clientWidth;const k=Math.min(1,(w-16)/s.offsetWidth);s.style.transform=k<1?'scale('+k+')':'';s.parentElement.style.height=k<1?(s.offsetHeight*k+32)+'px':'';s.style.marginLeft=k<1?'8px':'';};window.addEventListener('resize',fit);fit();document.fonts&&document.fonts.ready.then(fit);}</script>
</body></html>`;
  }

  /* ---------- 자동 검수 (지침서 9장 중 코드로 볼 수 있는 것) ---------- */
  function review(L) {
    const r = [];
    const add = (group, item, ok, note) => r.push({ group, item, ok: !!ok, note: note || '' });
    const titles = L.slides.map((s) => s.title || (s.type === 'quiz' ? (s.questions || [])[0] && s.questions[0].q : ''));
    const noT = L.slides.filter((s) => s.type !== 'quiz' && !(s.type === 'tool' && !s.title) && !(s.title || '').trim()); // 1.10.0: 제목은 질문이 아니어도 돼요(내용이 정해요)
    add('교육', '모든 화면에 제목이 있어요', !noT.length, noT.length ? noT.length + '장 고치기' : L.slides.length + '장 모두');
    const quiz = L.slides.find((s) => s.type === 'quiz'); const qn = quiz ? quiz.questions.length : 0;
    add('교육', '확인 퀴즈가 4~5문제예요', qn >= 4 && qn <= 5, qn + '문제 (OX ' + (quiz ? quiz.questions.filter((q) => q.kind === 'ox').length : 0) + ', 객관식 ' + (quiz ? quiz.questions.filter((q) => q.kind === 'mc').length : 0) + ')');
    add('교육', '활동지 학습 문제가 질문형이에요', (L.worksheet.problem || '').trim().endsWith('?'), '');
    const tools = L.slides.filter((s) => ['sort', 'parts3d', 'revolve', 'quiz', 'tool'].includes(s.type)).length;
    add('디자인', '직접 해 보는 활동이 있어요', tools >= 1, tools + '개 + 타이머·발표자 뽑기');
    add('디자인', '표지에 큰 그림이 있어요', L.slides[0] && L.slides[0].type === 'cover', coneFace(L) ? '웃는 원뿔 친구' : '웃는 말풍선 친구');
    add('디자인', '포인트 색을 하나만 써요', /^#[0-9A-Fa-f]{6}$/.test(L.meta.point || ''), L.meta.point);
    const long = L.slides.filter((s) => (s.points || s.tasks || []).length > 3);
    add('콘텐츠', '한 화면 목록이 3개 이하예요', !long.length, long.length ? long.length + '장 고치기' : '');
    add('콘텐츠', '자료 출처를 적었어요', (L.sources || []).length > 0, (L.sources || []).map((s) => s.from).join(', '));
    const solid = /수학/.test(L.meta.subject || '') && /원기둥|원뿔|각기둥|각뿔|입체/.test(L.meta.unit + L.meta.lessonTitle);
    add('콘텐츠', '입체도형은 돌려 보는 도구가 있어요', !solid || L.slides.some((s) => s.type === 'parts3d' || s.type === 'revolve' || (s.type === 'tool' && /solid3d|net_fold/.test(s.tool))), solid ? '3D 돌려 보기' : '해당 없음');
    return r;
  }

  const api = { VERSION, TOOLS: TOOLS ? TOOLS.SPEC : [], cleanTheme, renderSlides, renderWorksheet, review, shape, tint, credits };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.LexioRender = api;
})(typeof window !== 'undefined' ? window : globalThis);
