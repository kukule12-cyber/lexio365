/* 렉시오 365 · 수업 도구 부품 (슬라이드 type "tool")
 * 버전 1.9.0 · 제작자: 김동규 · © 2026 김동규. All rights reserved.
 * 수업 JSON의 슬라이드 { "type":"tool", "tool":"chart", ...설정 } 을 그리고(render), 전자칠판에서 움직이게(runtime) 해요.
 * runtime은 문자열로 슬라이드 HTML 안에 들어가므로 바깥 변수를 쓰지 않아요.
 */
(function (root) {
  'use strict';
  /* 늘린 36가지 도구 (tools-more.js) */
  const More = root.LexioToolsMore || (typeof require === 'function' ? require('./tools-more.js') : null);
  const Plus = root.LexioToolsPlus || (typeof require === 'function' ? require('./tools-plus.js') : null);
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const int = (v, d) => { const n = Math.round(+v); return isFinite(n) ? n : d; };
  const num = (v) => { const n = +v; return isFinite(n) ? n : 0; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const lcm = (a, b) => (a / gcd(a, b)) * b;
  const fmt = (v) => { const r = Math.round(v * 100) / 100; const [i, f] = String(Math.abs(r)).split('.'); return (r < 0 ? '-' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (f ? '.' + f : ''); };
  function tint(hex, a) { const n = parseInt(hex.slice(1), 16), m = (c) => Math.round(255 - (255 - c) * a); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((c) => m(c).toString(16).padStart(2, '0')).join(''); }
  const lum = (hex) => { const n = parseInt(hex.slice(1), 16); return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255; };
  const onColor = (hex) => (lum(hex) > 0.62 ? '#191F28' : '#FFFFFF');
  const tintC = (hex, a) => { const n = parseInt(hex.slice(1), 16), m = (c) => Math.round(255 - (255 - c) * a); return 'rgb(' + m(n >> 16) + ',' + m((n >> 8) & 255) + ',' + m(n & 255) + ')'; };
  const pal = (p) => [p, '#FF9F43', '#2EC4B6', '#8B5CF6', '#F06595', '#FFD43B', '#4DABF7', '#A9B4BE'];
  const frac = (n, d) => (d === 1 ? String(n) : `<span class="fr"><b>${n}</b><i>${d}</i></span>`);
  function mixed(n, d) { const g = gcd(n, d); n /= g; d /= g; if (d === 1) return String(n); if (n > d) return Math.floor(n / d) + frac(n % d, d); return frac(n, d); }

  /* Claude에게 알려 주는 도구 목록 (이름과 설정값) */
  const SPEC = [
    { tool: 'scoreboard', name: '모둠 점수판', set: 'groups(2~8), names[모둠 이름], unit' },
    { tool: 'timer', name: '타이머', set: 'seconds, name(활동 이름)' },
    { tool: 'picker', name: '발표자 뽑기', set: 'count(번호 수), putBack(true면 다시 넣기)' },
    { tool: 'dice', name: '주사위·수 카드', set: 'mode(dice|cards), count, faces(주사위 면 수), cards[뽑을 숫자들]' },
    { tool: 'chart', name: '그래프', set: 'chart(bar|line|pie|band|pict 처음 보일 종류), items[[이름,값]...최대 8], unit, source, big(그림그래프 큰 그림 값), sets{종류:{title,items,unit}}(종류마다 다른 자료일 때), switch(false면 종류 바꾸기 버튼 숨김)' },
    { tool: 'solid3d', name: '입체도형 3D', set: 'solid(prism|pyramid|cube|cuboid|cylinder|cone|sphere), sides(3~8), dims[가로,세로,높이], choose[슬라이드에서 고를 수 있는 입체도형], switch(false면 바꾸기 버튼 숨김)' },
    { tool: 'net_fold', name: '전개도 접기', set: 'solid(cube|cuboid|prism|pyramid|cylinder|cone), sides(3~8 각기둥·각뿔의 밑면 변 수), net(정육면체 전개도 0~10, 또는 "wrong"), dims[직육면체 가로,세로,높이 / 원기둥·원뿔 반지름,높이(원뿔은 모선)], choose[슬라이드에서 고를 수 있는 입체도형], switch(false면 바꾸기 버튼 숨김)' },
    { tool: 'fraction_bar', name: '분수 막대', set: 'a[분자,분모] ÷ b[분자,분모] (자연수는 [k,1])' },
    { tool: 'double_line', name: '이중 수직선', set: 'top{name,unit}, bottom{name,unit}, base[위 값,아래 값], ticks(2~8), ask(정답을 가릴 눈금 번호)' },
  ];
  if (More) SPEC.push(...More.SPEC);
  if (Plus) SPEC.push(...Plus.SPEC);
  /* 다음 버전에서 늘릴 도구 (v1.4.0에서 모두 만들어 지금은 비어 있어요) */
  const LATER = [];

  /* 도구함: 과목·아이콘·써 보기 설정 (앱의 도구함 화면과 수업안 추천에 써요) */
  const SUBJECTS = ['수학', '과학', '사회', '국어', '음악', '공통'];
  const L1 = (d) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
  const ICONS = {
    scoreboard: '<path d="M3.5 20.5h17M9 20.5v-8h6v8M3.5 20.5v-5H9M15 20.5v-6.5h5.5v6.5"/><path d="m12 3.8.95 1.9 2.1.3-1.5 1.5.35 2.1-1.9-1-1.9 1 .35-2.1-1.5-1.5 2.1-.3z"/>',
    timer: '<circle cx="12" cy="13.5" r="7"/><path d="M12 13.5V9.8M10 3.5h4M12 3.5v3M18.2 7.3l1.3-1.3"/>',
    picker: '<circle cx="12" cy="12" r="8.5"/><path d="m10.2 7.5-1.1 9M14.9 7.5l-1.1 9M8 10.3h8.5M7.5 13.7h8.5"/>',
    dice: '<rect x="4" y="4" width="16" height="16" rx="3.5"/><circle cx="8.6" cy="8.6" r="1.15" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.4" cy="15.4" r="1.15" fill="currentColor" stroke="none"/>',
    chart: '<path d="M3.5 20.5h17"/><path d="M7 20.5v-6M11.5 20.5V8.5M16 20.5v-9M20 20.5V5"/>',
    solid3d: '<path d="M12 3.5 19.5 7.5v9L12 20.5 4.5 16.5v-9z"/><path d="M4.5 7.5 12 11.5l7.5-4M12 11.5v9"/>',
    net_fold: '<path d="M9.5 3.5h5v5h5v5h-5v7h-5v-7h-5v-5h5z"/><path d="M9.5 8.5h5M9.5 13.5h5"/>',
    fraction_bar: '<rect x="3.5" y="8" width="17" height="8" rx="1.6"/><rect x="3.5" y="8" width="5.7" height="8" rx="1.6" fill="currentColor" opacity=".3" stroke="none"/><path d="M9.2 8v8M14.8 8v8"/>',
    double_line: '<path d="M3.5 8h17M3.5 16h17M6.5 6v4M12 6v4M17.5 6v4M6.5 14v4M12 14v4M17.5 14v4"/>',
    수학: '<circle cx="7.5" cy="7.5" r="3.5"/><rect x="13" y="4" width="7" height="7" rx="1.2"/><path d="M7.5 13.5 11.5 20h-8z"/><path d="M14 16.5h6M17 13.5v6"/>',
    과학: '<path d="M9.5 3.5h5M10.5 3.5v6L5 18.5a1.5 1.5 0 0 0 1.3 2.2h11.4a1.5 1.5 0 0 0 1.3-2.2L13.5 9.5v-6"/><path d="M7.4 14.6h9.2"/>',
    사회: '<path d="M3.5 6.5 9 4.5l6 2 5.5-2v13l-5.5 2-6-2-5.5 2z"/><path d="M9 4.5v13M15 6.5v13"/>',
    국어: '<path d="M5.5 4.5h13v15h-13z"/><path d="M8.5 9h7M8.5 12.5h7M8.5 16h4"/>',
    공통: '<rect x="4" y="4" width="7" height="7" rx="1.8"/><rect x="13" y="4" width="7" height="7" rx="1.8"/><rect x="4" y="13" width="7" height="7" rx="1.8"/><circle cx="16.5" cy="16.5" r="3.5"/>',
  };
  const CATALOG = [
    { tool: 'scoreboard', name: '모둠 점수판', subj: ['공통'] },
    { tool: 'timer', name: '타이머', subj: ['공통'] },
    { tool: 'picker', name: '발표자 뽑기', subj: ['공통'] },
    { tool: 'dice', name: '주사위·수 카드', subj: ['수학', '공통'] },
    { tool: 'chart', name: '그래프', subj: ['수학', '사회', '과학'] },
    { tool: 'solid3d', name: '입체도형 3D', subj: ['수학'] },
    { tool: 'net_fold', name: '전개도 접기', subj: ['수학'] },
    { tool: 'fraction_bar', name: '분수 막대', subj: ['수학'] },
    { tool: 'double_line', name: '이중 수직선', subj: ['수학'] },
  ];
  if (More) { CATALOG.push(...More.CATALOG); Object.keys(More.ICONS).forEach((k) => { if (!ICONS[k]) ICONS[k] = More.ICONS[k]; }); }
  if (Plus) { CATALOG.push(...Plus.CATALOG); Object.keys(Plus.ICONS).forEach((k) => { if (!ICONS[k]) ICONS[k] = Plus.ICONS[k]; }); }
  const LATER_LIST = LATER.map((x) => { const i = x.indexOf(' '), id = x.slice(0, i); return { tool: id, name: x.slice(i + 1), subj: ['공통'], soon: true }; });
  const toolIcon = (id) => L1(ICONS[id] || ICONS[(LATER_LIST.find((x) => x.tool === id) || { subj: ['공통'] }).subj[0]] || ICONS.공통);
  const toolName = (id) => ((CATALOG.find((x) => x.tool === id) || {}).name || id);
  const isTool = (id) => CATALOG.some((x) => x.tool === id);
  /* 진행용 도구: 수업 내용이 아니라 수업 진행을 돕는 것. 선생님이 직접 고를 때만 슬라이드로 넣어요 (1.5.6) */
  const PROC = ['timer', 'picker', 'scoreboard', 'groups', 'wheel'];

  /* 써 보기·시험 모드에서 넣는 기본 설정 (차시에 맞게 조금 바꿔요) */
  function demoSlide(id, meta) {
    const t = meta ? [meta.unit, meta.lessonTitle, meta.goal].join(' ') : '';
    const D = {
      scoreboard: { groups: 4, unit: '점', title: '어느 모둠이 앞서고 있을까요?', hl: '어느' },
      timer: { seconds: 180, name: '모둠 활동', title: '', hl: '' }, // 1.5.6: 진행용 도구라 발문을 붙이지 않아요
      picker: { title: '누가 발표해 볼까요?', hl: '누가' },
      dice: { mode: 'dice', count: 2, title: '어떤 수가 나올까요?', hl: '어떤' },
      chart: { chart: /비율|띠그래프|원그래프|백분율|여러 가지 그래프/.test(t) ? 'band' : 'bar', items: [['축구', 8], ['피구', 5], ['줄넘기', 4], ['배드민턴', 3]], unit: '명',
        sets: { bar: { title: '우리 반이 좋아하는 운동 (20명)', items: [['축구', 8], ['피구', 5], ['줄넘기', 4], ['배드민턴', 3]], unit: '명' }, pie: { title: '우리 반이 좋아하는 운동 (20명)', items: [['축구', 8], ['피구', 5], ['줄넘기', 4], ['배드민턴', 3]], unit: '명' }, band: { title: '우리 반이 좋아하는 운동 (20명)', items: [['축구', 8], ['피구', 5], ['줄넘기', 4], ['배드민턴', 3]], unit: '명' },
          line: { title: '강낭콩 키는 어떻게 자랐을까요?', items: [['1주', 2], ['2주', 5], ['3주', 9], ['4주', 14], ['5주', 18]], unit: 'cm' },
          pict: { title: '마을별 쌀 생산량', items: [['가 마을', 320], ['나 마을', 250], ['다 마을', 410], ['라 마을', 180]], unit: 't', big: 100 } },
        title: '어떤 그래프로 나타내면 좋을까요?', hl: '어떤' },
      solid3d: /원기둥/.test(t) ? { solid: 'cylinder', title: '원기둥은 어떻게 생겼을까요?', hl: '어떻게' }
        : /각뿔/.test(t) ? { solid: 'pyramid', sides: 4, title: '사각뿔은 어떻게 생겼을까요?', hl: '어떻게' }
        : { solid: 'prism', sides: 5, title: '오각기둥은 어떻게 생겼을까요?', hl: '어떻게' },
      net_fold: /원기둥/.test(t) ? { solid: 'cylinder', title: '원기둥의 전개도는 어떻게 생겼을까요?', hl: '어떻게' }
        : /원뿔/.test(t) ? { solid: 'cone', title: '원뿔의 옆면을 펼치면 어떤 모양일까요?', hl: '어떤' }
        : /각뿔/.test(t) ? { solid: 'pyramid', sides: 4, title: '사각뿔의 전개도를 접어 볼까요?', hl: '접어' }
        : /각기둥/.test(t) ? { solid: 'prism', sides: 5, title: '오각기둥의 전개도를 접어 볼까요?', hl: '접어' }
        : /직육면체/.test(t) ? { solid: 'cuboid', dims: [3, 2, 1.5], title: '직육면체의 전개도를 접어 볼까요?', hl: '접어' }
        : { solid: 'cube', net: 3, title: '전개도를 접으면 어떤 모양이 될까요?', hl: '어떤' },
      fraction_bar: { a: [3, 4], b: [3, 1], title: '3/4 ÷ 3은 얼마일까요?', hl: '얼마' },
      double_line: { top: { name: '설탕', unit: 'g' }, bottom: { name: '물', unit: 'mL' }, base: [15, 100], ticks: 6, ask: 4, title: '설탕이 60g이면 물은 얼마일까요?', hl: '얼마' },
    };
    return Object.assign({ type: 'tool', tool: id, label: toolName(id) }, D[id] || (More && More.demo(id, meta)) || (Plus && Plus.demo(id, meta)) || { title: toolName(id) + '을 해 볼까요?' });
  }
  /* 차시에 맞는 추천 도구 1~3개 (서버가 고르지 못했을 때 쓰는 기본값) */
  function recommend(meta) {
    const t = meta ? [meta.subject, /수학|과학/.test(meta.subject || '') ? meta.unit : '', meta.lessonTitle, meta.goal].join(' ') : '', out = []; // 1.9.1: 사회·국어 등은 단원 이름이 넓어서(예: '세계의 자연환경') 차시 이름·목표·활동으로만 골라요
    const add = (id) => { if (out.indexOf(id) < 0) out.push(id); };
    if (/분수의 나눗셈|분수.*나누/.test(t)) add('fraction_bar');
    if (/비와 비율|비례|비율/.test(t)) add('double_line');
    if (/각기둥|각뿔|직육면체|정육면체|전개도/.test(t)) { add('solid3d'); add('net_fold'); }
    if (/원기둥|원뿔|입체도형|공간과 입체/.test(t)) { add('solid3d'); if (/원기둥|원뿔/.test(t)) add('net_fold'); }
    if (/그래프|통계|백분율/.test(t)) add('chart');
    if (/가능성|경우의 수/.test(t)) add('dice');
    if (Plus) Plus.recommend(meta).forEach(add);
    if (More) More.recommend(meta).forEach(add);
    // 1.5.6: 타이머·발표자 뽑기·점수판·모둠 나누기는 진행용이라 추천하지 않아요(슬라이드 아래 도구 줄에 늘 있어요)
    return out.filter((id) => PROC.indexOf(id) < 0).slice(0, 3);
  }

  const KN = { 3: '삼각', 4: '사각', 5: '오각', 6: '육각', 7: '칠각', 8: '팔각' };
  function solidName(kind, n) {
    return ({ prism: (KN[n] || '') + '기둥', pyramid: (KN[n] || '') + '뿔', cube: '정육면체', cuboid: '직육면체', cylinder: '원기둥', cone: '원뿔', sphere: '구' })[kind] || '';
  }
  const PARTS = {
    prism: [['base', '밑면', '서로 평행하고 합동인 두 면이에요'], ['side', '옆면', '두 밑면과 만나는 면이에요. 모두 직사각형이에요'], ['edge', '모서리', '면과 면이 만나는 선분이에요'], ['vertex', '꼭짓점', '모서리와 모서리가 만나는 점이에요'], ['height', '높이', '두 밑면 사이의 거리예요'], ['count', '몇 개일까?', '']],
    pyramid: [['base', '밑면', '밑에 놓인 면이에요'], ['side', '옆면', '밑면과 만나는 면이에요. 모두 삼각형이에요'], ['edge', '모서리', '면과 면이 만나는 선분이에요'], ['vertex', '꼭짓점', '모서리와 모서리가 만나는 점이에요'], ['apex', '각뿔의 꼭짓점', '옆면이 모두 만나는 점이에요'], ['height', '높이', '각뿔의 꼭짓점에서 밑면에 수직인 선분의 길이예요'], ['count', '몇 개일까?', '']],
    cylinder: [['base', '밑면', '서로 평행하고 합동인 두 원이에요'], ['side', '옆면', '두 밑면과 만나는 굽은 면이에요'], ['height', '높이', '두 밑면에 수직인 선분의 길이예요']],
    cone: [['base', '밑면', '평평한 원 모양의 면이에요'], ['side', '옆면', '옆을 둘러싼 굽은 면이에요'], ['apex', '원뿔의 꼭짓점', '뾰족한 부분의 점이에요'], ['slant', '모선', '원뿔의 꼭짓점과 밑면인 원의 둘레의 한 점을 이은 선분이에요'], ['height', '높이', '원뿔의 꼭짓점에서 밑면에 수직인 선분의 길이예요']],
    sphere: [['center', '구의 중심', '구에서 가장 안쪽에 있는 점이에요'], ['radius', '구의 반지름', '구의 중심에서 구의 겉면의 한 점을 이은 선분이에요']],
  };
  PARTS.cube = PARTS.prism.map((p) => (p[0] === 'base' ? [p[0], p[1], '서로 평행한 두 면이에요. 정육면체는 어느 면이든 밑면이 될 수 있어요'] : p[0] === 'side' ? [p[0], p[1], '밑면과 만나는 면이에요. 모두 정사각형이에요'] : p));
  PARTS.cuboid = PARTS.prism.map((p) => (p[0] === 'base' ? [p[0], p[1], '서로 평행한 두 면이에요'] : p));

  /* 1.7.0: 슬라이드 안에서 입체도형 고르기 (s.choose로 고를 것을 줄이고, switch:false면 버튼을 숨겨요) */
  const SOLIDS3 = ['prism', 'pyramid', 'cube', 'cuboid', 'cylinder', 'cone', 'sphere'], NETS = ['cube', 'cuboid', 'prism', 'pyramid', 'cylinder', 'cone'];
  function solChoose(s, all) {
    const ch = Array.isArray(s.choose) ? s.choose.filter((k) => all.indexOf(k) >= 0) : all;
    return ` data-choose="${esc(JSON.stringify(ch.length ? ch : all))}"`;
  }
  const solBtn = (s) => (s.switch === false ? '' : '<button class="sol-btn" aria-label="입체도형 바꾸기"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"/></svg>바꾸기</button>');
  function solidKind(s) {
    const k = String(s.solid || 'prism');
    return PARTS[k] ? k : 'prism';
  }

  const R = {
    scoreboard(s) {
      const n = clamp(int(s.groups || (s.names || []).length, 4), 2, 8), unit = String(s.unit || '점').slice(0, 4);
      const cards = Array.from({ length: n }, (_, i) => {
        const name = String((s.names && s.names[i]) || (i + 1) + '모둠').slice(0, 10);
        return `<div class="sb-g" data-g="${i}"><p class="sb-name">${esc(name)}</p>
          <div class="sb-row"><button class="sb-btn sb-m" aria-label="${esc(name)} 1${esc(unit)} 빼기">−</button><p class="sb-score"><b>0</b><small>${esc(unit)}</small></p><button class="sb-btn sb-p" aria-label="${esc(name)} 1${esc(unit)} 더하기">+</button></div>
          <div class="sb-bar"><i></i></div></div>`;
      }).join('');
      return `<div class="sb" style="--cols:${n <= 4 ? n : Math.ceil(n / 2)}">${cards}</div>
        <div class="tw-foot"><button class="big-btn ghost sb-reset">처음부터</button><button class="big-btn sb-win">1등 발표</button></div>`;
    },
    timer(s, P) {
      const sec = clamp(int(s.seconds, 300), 10, 3600);
      const mm = (v) => String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0');
      const pre = [60, 180, 300, 600].map((v) => `<button class="chip-btn${v === sec ? ' on' : ''}" data-sec="${v}">${v / 60}분</button>`).join('');
      return `<div class="split">
          <div class="col">${s.name ? `<p class="key">${esc(s.name)}</p>` : ''}${s.body ? `<p class="body">${esc(s.body)}</p>` : ''}<div class="row tm-pre">${pre}<button class="chip-btn" data-add="30">+30초</button></div></div>
          <div class="tm" data-sec="${sec}">
            <div class="tm-face"><svg viewBox="0 0 400 400"><circle cx="200" cy="200" r="180" fill="none" stroke="#F2F4F6" stroke-width="22"/><circle class="tm-ring" cx="200" cy="200" r="180" fill="none" stroke="${P.point}" stroke-width="22" stroke-linecap="round" transform="rotate(-90 200 200)" pathLength="1" stroke-dasharray="1 1"/></svg>
            <p class="tm-num">${mm(sec)}</p></div>
            <div class="t-btns"><button class="big-btn tm-go">시작</button><button class="big-btn ghost tm-reset">다시</button></div>
          </div></div>`;
    },
    picker(s, P) {
      const n = clamp(int(s.count, P.classSize || 18), 2, 40);
      return `<div class="split">
          <div class="pk-face"><p class="pk-big">?</p></div>
          <div class="col"><div class="row"><button class="big-btn pk-go">뽑기</button><button class="big-btn ghost pk-reset">처음부터</button></div>
            <p class="sub pk-left">${n}명 중에서 뽑아요</p><p class="pk-list" aria-live="polite"></p></div></div>`;
    },
    dice(s) {
      const cards = s.mode === 'cards';
      const n = cards ? clamp(int(s.count, 3), 2, 6) : clamp(int(s.count, 2), 1, 3);
      const face = (i) => (cards ? `<div class="dc-card" data-i="${i}"><b>?</b></div>`
        : `<div class="die" data-i="${i}">${Array.from({ length: 9 }, () => '<i></i>').join('')}<b></b></div>`);
      return `<div class="dc"><div class="dc-row">${Array.from({ length: n }, (_, i) => face(i)).join('')}</div>
        <p class="key dc-sum" aria-live="polite"></p>
        <button class="big-btn dc-go">${cards ? '카드 뽑기' : '굴리기'}</button></div>`;
    },
    chart(s, P) {
      const TYPES = ['bar', 'line', 'pie', 'band', 'pict'];
      const clean = (arr) => (Array.isArray(arr) ? arr : []).filter((it) => Array.isArray(it) && it.length >= 2).slice(0, 8).map((it) => [String(it[0]).slice(0, 12), Math.max(0, num(it[1]))]);
      const first = TYPES.includes(s.chart) ? s.chart : 'bar';
      const base = { items: clean(s.items), unit: String(s.unit || '').slice(0, 10), title: '', source: s.source || '', big: s.big };
      const sets = (s.sets && typeof s.sets === 'object') ? s.sets : {};
      const dataFor = (t) => { const o = sets[t]; return o && typeof o === 'object' ? { items: clean(o.items).length ? clean(o.items) : base.items, unit: String(o.unit != null ? o.unit : base.unit).slice(0, 10), title: String(o.title || '').slice(0, 40), source: o.source || base.source, big: o.big || base.big } : base; };
      if (!dataFor(first).items.length) return '<p class="sub">그래프 자료가 없어요</p>';
      const shown = s.switch === false ? [first] : TYPES.filter((t) => t === first || dataFor(t).items.length);
      const C = pal(P.point);
      const draw = (type, d) => {
        const items = d.items, unit = d.unit; let g = '';
        if (type === 'bar' || type === 'line') {
          const max = Math.max(...items.map((i) => i[1])) || 1, step = niceStep(max / 4), top = Math.ceil(max / step) * step || 1;
          const x0 = 150, x1 = 1560, y0 = 470, y1 = 50, sw = (x1 - x0) / items.length, Y = (v) => y0 - (v / top) * (y0 - y1);
          for (let v = 0; v <= top + 1e-9; v += step) g += `<line x1="${x0}" x2="${x1}" y1="${Y(v)}" y2="${Y(v)}" stroke="${v ? '#E5E8EB' : '#191F28'}" stroke-width="${v ? 2 : 4}"/><text x="${x0 - 20}" y="${Y(v) + 10}" text-anchor="end" class="ch-ax">${fmt(v)}</text>`;
          if (unit) g += `<text x="${x0 - 20}" y="22" text-anchor="end" class="ch-ax">(${esc(unit)})</text>`;
          const pts = items.map((it, j) => [x0 + sw * (j + 0.5), Y(it[1])]);
          if (type === 'line') g += `<polyline class="ch-line" points="${pts.map((p) => p.join(',')).join(' ')}" fill="none" stroke="${P.point}" stroke-width="8" stroke-linejoin="round" stroke-linecap="round" pathLength="1"/>`;
          items.forEach((it, j) => {
            const [cx, cy] = pts[j], bw = Math.min(150, sw * 0.56);
            const mark = type === 'bar' ? `<rect class="ch-bar" style="--j:${j}" x="${cx - bw / 2}" y="${cy}" width="${bw}" height="${Math.max(0, y0 - cy)}" rx="10" fill="${P.point}"/>`
              : `<circle cx="${cx}" cy="${cy}" r="16" fill="#fff" stroke="${P.point}" stroke-width="8"/>`;
            g += `<g class="dp" tabindex="0" role="button" aria-label="${esc(it[0])} ${fmt(it[1])}${esc(unit)}"><rect x="${cx - sw / 2}" y="${y1 - 40}" width="${sw}" height="${y0 - y1 + 110}" fill="transparent"/>${mark}
              <text class="dv" x="${cx}" y="${cy - 26}" text-anchor="middle">${fmt(it[1])}</text><text class="ch-lab" x="${cx}" y="${y0 + 52}" text-anchor="middle">${esc(it[0])}</text></g>`;
          });
        } else if (type === 'pict') {
          // 그림그래프: 큰 그림 = big, 작은 그림 = big/10
          const max = Math.max(...items.map((i) => i[1])) || 1;
          let big = num(d.big); if (!(big > 0)) big = Math.pow(10, Math.max(1, Math.floor(Math.log10(max))));
          const small = big / 10, rowH = Math.min(96, 470 / items.length), y0 = 20, x0 = 300;
          items.forEach((it, j) => {
            const nb = Math.floor(it[1] / big + 1e-9), ns = Math.round((it[1] - nb * big) / small), cy = y0 + rowH * (j + 0.5);
            let icons = '', x = x0;
            for (let k = 0; k < Math.min(nb, 14); k++) { icons += `<circle class="ch-pic" style="--j:${j}" cx="${x + 34}" cy="${cy}" r="${Math.min(34, rowH * 0.38)}" fill="${P.point}"/>`; x += 80; }
            for (let k = 0; k < Math.min(ns, 9); k++) { icons += `<circle class="ch-pic" style="--j:${j}" cx="${x + 18}" cy="${cy}" r="${Math.min(18, rowH * 0.2)}" fill="${tintC(P.point, 0.55)}"/>`; x += 44; }
            g += `<g class="dp" tabindex="0" role="button" aria-label="${esc(it[0])} ${fmt(it[1])}${esc(unit)}"><rect x="0" y="${cy - rowH / 2}" width="1600" height="${rowH}" fill="transparent"/>
              ${j ? `<line x1="40" x2="1560" y1="${cy - rowH / 2}" y2="${cy - rowH / 2}" stroke="#E5E8EB" stroke-width="2"/>` : ''}
              <text class="ch-lab" x="250" y="${cy + 14}" text-anchor="end">${esc(it[0])}</text>${icons}
              <text class="dv" x="1560" y="${cy + 14}" text-anchor="end">${fmt(it[1])}${esc(unit)}</text></g>`;
          });
          const ly = y0 + rowH * items.length + 40;
          g += `<circle cx="330" cy="${ly}" r="26" fill="${P.point}"/><text class="ch-ax" x="370" y="${ly + 10}">${fmt(big)}${esc(unit)}</text>
            <circle cx="620" cy="${ly}" r="15" fill="${tintC(P.point, 0.55)}"/><text class="ch-ax" x="650" y="${ly + 10}">${fmt(small)}${esc(unit)}</text>`;
        } else {
          const total = items.reduce((a, i) => a + i[1], 0) || 1, pct = items.map((i) => (i[1] / total) * 100);
          const show = (p) => (Math.abs(total - 100) < 0.01 ? fmt(p) : String(Math.round(p * 10) / 10)) + '%';
          if (type === 'pie') {
            const cx = 300, cy = 280, r = 250; let a0 = -Math.PI / 2;
            items.forEach((it, j) => {
              const a1 = a0 + (pct[j] / 100) * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0, col = C[j % C.length], mid = (a0 + a1) / 2;
              const dd = pct[j] >= 99.99 ? `M${cx} ${cy - r}A${r} ${r} 0 1 1 ${cx - 0.01} ${cy - r}Z` : `M${cx} ${cy}L${cx + r * Math.cos(a0)} ${cy + r * Math.sin(a0)}A${r} ${r} 0 ${big} 1 ${cx + r * Math.cos(a1)} ${cy + r * Math.sin(a1)}Z`;
              g += `<g class="dp" tabindex="0" role="button" aria-label="${esc(it[0])} ${show(pct[j])}"><path class="ch-sl" style="--j:${j}" d="${dd}" fill="${col}" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>
                ${pct[j] >= 7 ? `<text class="dv" x="${cx + r * 0.62 * Math.cos(mid)}" y="${cy + r * 0.62 * Math.sin(mid) + 12}" text-anchor="middle" fill="${onColor(col)}">${show(pct[j])}</text>` : ''}
                <rect x="680" y="${48 + j * 62}" width="40" height="40" rx="10" fill="${col}"/><text class="ch-lab" x="740" y="${81 + j * 62}">${esc(it[0])}</text><text class="dv" x="1180" y="${81 + j * 62}" text-anchor="end">${show(pct[j])}</text></g>`;
              a0 = a1;
            });
          } else {
            const x0 = 80, W = 1440, y = 180, h = 150; let x = x0;
            items.forEach((it, j) => {
              const w = (pct[j] / 100) * W, col = C[j % C.length], fit = w >= 150;
              g += `<g class="dp" tabindex="0" role="button" aria-label="${esc(it[0])} ${show(pct[j])}"><rect class="ch-seg" style="--j:${j}" x="${x}" y="${y}" width="${w}" height="${h}" fill="${col}" stroke="#fff" stroke-width="4"/>
                ${fit ? `<text class="ch-lab" x="${x + w / 2}" y="${y + h / 2 + 12}" text-anchor="middle" fill="${onColor(col)}">${esc(it[0])}</text>` : `<text class="ch-lab sm" x="${x + w / 2}" y="${y + h + 50 + (j % 2) * 42}" text-anchor="middle">${esc(it[0])}</text>`}
                <text class="dv" x="${x + w / 2}" y="${y - 26}" text-anchor="middle">${show(pct[j])}</text></g>`;
              x += w;
            });
            for (let t = 0; t <= 100; t += 10) g += `<line x1="${x0 + (t / 100) * W}" x2="${x0 + (t / 100) * W}" y1="${y + h + 4}" y2="${y + h + (t % 50 ? 14 : 24)}" stroke="#8B95A1" stroke-width="3"/>`;
            g += `<text class="ch-ax" x="${x0}" y="${y + h + 140}" text-anchor="middle">0</text><text class="ch-ax" x="${x0 + W / 2}" y="${y + h + 140}" text-anchor="middle">50</text><text class="ch-ax" x="${x0 + W}" y="${y + h + 140}" text-anchor="middle">100(%)</text>`;
          }
        }
        return g;
      };
      const NAME = { bar: '막대', line: '꺾은선', pie: '원', band: '띠', pict: '그림' };
      const ICON = {
        bar: '<path d="M4 20h16"/><path d="M7 20v-6M12 20V7M17 20v-9"/>',
        line: '<path d="M4 20h16"/><path d="M5 15l4-5 4 3 6-7"/>',
        pie: '<path d="M12 3a9 9 0 1 0 9 9h-9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
        band: '<rect x="3" y="8" width="18" height="8" rx="1.5"/><path d="M10 8v8M15 8v8"/>',
        pict: '<circle cx="7" cy="8" r="2.6"/><circle cx="14" cy="8" r="2.6"/><circle cx="20" cy="8" r="1.4"/><circle cx="7" cy="16" r="2.6"/><circle cx="12.5" cy="16" r="1.4"/>',
      };
      const tabs = shown.length > 1 ? `<div class="ch-tabs" role="tablist" aria-label="그래프 종류">${shown.map((t) => `<button class="ch-tab${t === first ? ' on' : ''}" role="tab" aria-selected="${t === first}" data-t="${t}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[t]}</svg>${NAME[t]}</button>`).join('')}</div>` : '';
      const panes = shown.map((t) => { const d = dataFor(t);
        return `<div class="ch-pane" data-t="${t}"${t === first ? '' : ' hidden'}>${d.title ? `<p class="ch-cap">${esc(d.title)}</p>` : ''}<div class="ch" data-chart="${t}"><svg class="ch-svg" viewBox="0 0 1600 560">${draw(t, d)}</svg></div>
          ${d.source ? `<p class="sub ch-src">자료: ${esc(d.source)}</p>` : ''}</div>`; }).join('');
      return `${tabs}<div class="ch-panes">${panes}</div>
        <div class="tw-foot"><span></span><button class="big-btn ghost ch-all">값 모두 보기</button></div>`;
    },
    solid3d(s) {
      const kind = solidKind(s), n = clamp(int(s.sides, 4), 3, 8);
      const btns = PARTS[kind].map((p) => `<button class="pill-btn" data-part="${p[0]}" data-text="${esc(p[2])}">${esc(p[1])}</button>`).join('');
      return `<div class="split"${solChoose(s, SOLIDS3)}>
          <div class="viewer s3" data-kind="${kind}" data-n="${n}"><svg class="s3-svg" viewBox="-400 -380 800 760"></svg><p class="hint">손가락으로 돌려 보세요</p></div>
          <div class="col"><div class="s3-top"><p class="key s3-name">${esc(solidName(kind, n))}</p>${solBtn(s)}</div><div class="part-btns" data-parts="${esc(JSON.stringify(PARTS))}">${btns}</div>
            <div class="part-box" aria-live="polite"><p class="key">이름을 눌러 보세요</p><p class="sub"></p></div></div></div>`;
    },
    net_fold(s) {
      return `<div class="split"${solChoose(s, NETS)}>
          <div class="viewer nf"><svg class="nf-svg" viewBox="-420 -380 840 760"></svg><p class="hint">손가락으로 돌려 보세요</p></div>
          <div class="col"><p class="key nf-name"></p>
            <div class="slider"><button class="round-btn nf-play" aria-label="접기"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5z"/></svg></button><input type="range" min="0" max="100" step="1" value="0" aria-label="접은 정도"><span class="deg">0%</span></div>
            <p class="key nf-state" aria-live="polite">밀대를 움직여 접어 볼까요?</p>
            <div class="row nf-row"><button class="big-btn ghost nf-next">다른 전개도</button>${solBtn(s)}</div></div></div>`;
    },
    fraction_bar(s, P) {
      const A = Array.isArray(s.a) ? s.a : [3, 4], B = Array.isArray(s.b) ? s.b : [1, 4];
      const p = clamp(int(A[0], 3), 1, 99), q = clamp(int(A[1], 4), 1, 24), r = clamp(int(B[0], 1), 1, 99), sd = clamp(int(B[1], 1), 1, 24);
      const nat = sd === 1, W = Math.max(1, Math.ceil(p / q), nat ? 1 : Math.ceil(r / sd));
      const x0 = 100, BW = 1400, uw = BW / W, y = 90, h = 130, X = (v) => x0 + v * uw;
      let g = '', tips;
      for (let w = 0; w < W; w++) for (let i = 1; i < q; i++) g += `<line x1="${X(w + i / q)}" x2="${X(w + i / q)}" y1="${y}" y2="${y + h}" stroke="#B0B8C1" stroke-width="3"/>`;
      g = `<rect class="fb-sh" x="${x0}" y="${y}" width="${(p / q) * uw}" height="${h}" fill="${tint(P.point, 0.45)}"/>` + g;
      let fine = '', step2 = '', step3 = '', ans;
      const expr = `${frac(p, q)} ÷ ${nat ? r : frac(r, sd)}`;
      if (nat) {
        const k = r, part = p / q / k;
        for (let i = 1; i < k; i++) step2 += `<line x1="${X(part * i)}" x2="${X(part * i)}" y1="${y - 18}" y2="${y + h + 18}" stroke="${P.point}" stroke-width="7" stroke-linecap="round"/>`;
        for (let w = 0; w < W; w++) for (let i = 1; i < q * k; i++) if (i % k) fine += `<line x1="${X(w + i / (q * k))}" x2="${X(w + i / (q * k))}" y1="${y}" y2="${y + h}" stroke="#B0B8C1" stroke-width="2" stroke-dasharray="6 6"/>`;
        step3 = `<rect x="${x0}" y="${y}" width="${part * uw}" height="${h}" fill="${P.point}"/>`;
        ans = mixed(p, q * k);
        tips = [`${frac(p, q)}만큼 색칠했어요`, `색칠한 부분을 ${k}칸으로 똑같이 나눠요`, `1을 ${q * k}칸으로 나누면 한 칸은 그중 ${p}칸이에요`, `${expr} = ${frac(p, q * k)}${gcd(p, q * k) > 1 || p > q * k ? ' = ' + ans : ''}`];
      } else {
        const Ld = lcm(q, sd), Du = p * (Ld / q), Eu = r * (Ld / sd);
        if (Ld * W <= 72) for (let w = 0; w < W; w++) for (let i = 1; i < Ld; i++) if ((i * q) % Ld) fine += `<line x1="${X(w + i / Ld)}" x2="${X(w + i / Ld)}" y1="${y}" y2="${y + h}" stroke="#B0B8C1" stroke-width="2" stroke-dasharray="6 6"/>`;
        const C = [P.point, '#FF9F43'];
        for (let gi = 0, u = 0; u < Du - 1e-9; gi++, u += Eu) {
          const e = Math.min(u + Eu, Du), part = e - u < Eu;
          step3 += `<rect x="${X(u / Ld)}" y="${y + 10}" width="${((e - u) / Ld) * uw}" height="${h - 20}" rx="8" fill="${C[gi % 2]}" opacity=".85"/>
            <text class="fb-n" x="${X((u + e) / 2 / Ld)}" y="${y - 22}" text-anchor="middle">${part ? (e - u) + '/' + Eu : gi + 1}</text>`;
        }
        step2 = '';
        ans = mixed(Du, Eu);
        tips = [`${frac(p, q)}만큼 색칠했어요`, `1을 ${Ld}칸으로 나누면 ${frac(p, q)}는 ${Du}칸, ${frac(r, sd)}는 ${Eu}칸이에요`,
          `${Eu}칸씩 묶어 세면 ${Math.floor(Du / Eu)}묶음${Du % Eu ? ` 하고 ${frac(Du % Eu, Eu)}묶음` : ''}이에요`, `${expr} = ${Du} ÷ ${Eu} = ${ans}`];
      }
      let marks = '';
      for (let w = 0; w <= W; w++) marks += `<line x1="${X(w)}" x2="${X(w)}" y1="${y + h}" y2="${y + h + 26}" stroke="#191F28" stroke-width="4"/><text class="fb-n" x="${X(w)}" y="${y + h + 72}" text-anchor="middle">${w}</text>`;
      return `<div class="fb" data-step="1" data-tips="${esc(JSON.stringify(tips))}">
          <svg class="fb-svg" viewBox="0 0 1600 320"><g class="fb-1">${g}</g><g class="fb-fine">${fine}</g><g class="fb-2">${step2}</g><g class="fb-3">${step3}</g>
            <rect x="${x0}" y="${y}" width="${BW}" height="${h}" fill="none" stroke="#191F28" stroke-width="5" rx="4"/>${Array.from({ length: W - 1 }, (_, w) => `<line x1="${X(w + 1)}" x2="${X(w + 1)}" y1="${y}" y2="${y + h}" stroke="#191F28" stroke-width="5"/>`).join('')}${marks}</svg>
          <div class="tw-foot"><p class="key fb-tip" aria-live="polite">${tips[0]}</p><div class="row"><button class="big-btn ghost fb-back">처음</button><button class="big-btn fb-next">다음</button></div></div></div>`;
    },
    double_line(s, P) {
      const top = s.top || {}, bot = s.bottom || {}, base = Array.isArray(s.base) ? s.base : [1, 2];
      const a = num(base[0]) || 1, b = num(base[1]) || 1, T = clamp(int(s.ticks, 6), 2, 8), ask = int(s.ask, 0);
      const x0 = 260, x1 = 1540, X = (k) => x0 + ((x1 - x0) * k) / T, yt = 120, yb = 300;
      let g = `<text class="dl-name" x="20" y="${yt + 12}">${esc(String(top.name || '').slice(0, 6))}</text><text class="dl-name" x="20" y="${yb + 12}">${esc(String(bot.name || '').slice(0, 6))}</text>
        <line x1="${x0}" x2="${x1 + 30}" y1="${yt}" y2="${yt}" stroke="#191F28" stroke-width="5" stroke-linecap="round"/><line x1="${x0}" x2="${x1 + 30}" y1="${yb}" y2="${yb}" stroke="#191F28" stroke-width="5" stroke-linecap="round"/>`;
      for (let k = 0; k <= T; k++) {
        const hide = ask > 0 && k === ask;
        g += `<line x1="${X(k)}" x2="${X(k)}" y1="${yt - 18}" y2="${yt + 18}" stroke="#191F28" stroke-width="5"/><line x1="${X(k)}" x2="${X(k)}" y1="${yb - 18}" y2="${yb + 18}" stroke="#191F28" stroke-width="5"/>
          <text class="dl-v" x="${X(k)}" y="${yt - 36}" text-anchor="middle">${fmt(k * a)}</text>
          <text class="dl-v${hide ? ' dl-hide' : ''}" x="${X(k)}" y="${yb + 66}" text-anchor="middle">${fmt(k * b)}</text>${hide ? `<text class="dl-q" x="${X(k)}" y="${yb + 66}" text-anchor="middle">?</text>` : ''}`;
      }
      g += `<g class="dl-cur"><line x1="0" x2="0" y1="${yt - 10}" y2="${yb + 10}" stroke="${P.point}" stroke-width="8" stroke-dasharray="2 18" stroke-linecap="round"/><circle cx="0" cy="${yt}" r="20" fill="${P.point}"/><circle cx="0" cy="${yb}" r="20" fill="${P.point}"/></g>`;
      return `<div class="dl" data-a="${a}" data-b="${b}" data-t="${T}" data-ask="${ask}" data-tu="${esc(String(top.unit || '').slice(0, 6))}" data-bu="${esc(String(bot.unit || '').slice(0, 6))}" data-tn="${esc(String(top.name || '').slice(0, 6))}" data-bn="${esc(String(bot.name || '').slice(0, 6))}">
          <svg class="dl-svg" viewBox="0 0 1600 400">${g}</svg>
          <div class="slider"><input type="range" min="0" max="${T}" step="1" value="1" aria-label="눈금 옮기기"><span class="key dl-read" aria-live="polite"></span>${ask > 0 ? '<button class="big-btn dl-ans">정답 보기</button>' : ''}</div></div>`;
    },
  };
  function niceStep(v) { const p = Math.pow(10, Math.floor(Math.log10(v || 1))), m = v / p; return (m <= 1 ? 1 : m <= 2 ? 2 : m <= 2.5 ? 2.5 : m <= 5 ? 5 : 10) * p; }

  function render(s, L) {
    const f = R[s.tool] || (More && More.R[s.tool]) || (Plus && Plus.R[s.tool]);
    if (!f) return '';
    return `<div class="tw tw-${esc(s.tool)} rise" style="--i:2" data-nodrag data-tool="${esc(s.tool)}">${f(s, { point: L.meta.point, classSize: L.meta.classSize })}</div>`;
  }

  function css() {
    return `
/* 수업 도구 */
.tw{flex:1;min-height:0;display:flex;flex-direction:column;gap:24px}
.tw .split{min-height:0;grid-template-rows:minmax(0,1fr);align-items:stretch}
.tw .split>.col{min-height:0;justify-content:center}
.tw .split>.viewer{align-self:center;max-height:100%}
.tw-foot{display:flex;justify-content:space-between;align-items:center;gap:24px}
.tw-foot .big-btn{align-self:auto}
.tw-foot .row .big-btn{align-self:auto}
.fr{display:inline-flex;flex-direction:column;align-items:center;vertical-align:middle;line-height:1.02;margin:0 .12em;font-size:.72em}
.fr b{font-weight:400;border-bottom:4px solid currentColor;padding:0 .14em}.fr i{font-style:normal}
/* 점수판 */
.sb{flex:1;min-height:0;display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:20px}
.sb-g{min-width:0;background:var(--face);border-radius:32px;padding:18px 22px;display:flex;flex-direction:column;justify-content:center;gap:10px;border:4px solid transparent}
.sb-g.top{border-color:var(--point)}.sb-g.win{background:var(--soft);animation:pop .45s cubic-bezier(.3,1.6,.5,1)}
.sb-name{margin:0;font-family:'Do Hyeon';font-size:40px;text-align:center}
.sb-row{display:flex;align-items:center;justify-content:space-between;gap:8px}
.sb-btn{flex:none;width:76px;height:76px;border:0;border-radius:24px;background:#fff;font-family:'Do Hyeon';font-size:52px;line-height:1;color:var(--ink)}
.sb-p{background:var(--point);color:#fff}
.sb-score{margin:0;font-family:'Do Hyeon';font-size:92px;line-height:1;text-align:center;min-width:0}.sb-score small{font-size:32px;color:var(--sub);margin-left:4px}
.sb-bar{height:14px;border-radius:7px;background:#fff;overflow:hidden}.sb-bar i{display:block;height:100%;width:0;background:var(--point);border-radius:7px;transition:width .4s}
/* 타이머 */
.tm{position:relative;height:100%;max-height:600px;aspect-ratio:1/1.12;justify-self:center;display:flex;flex-direction:column;align-items:center;gap:24px}
.tm-face{position:relative;flex:1;min-height:0;aspect-ratio:1/1;max-width:100%;container-type:size}
.tm-face svg{position:absolute;inset:0;width:100%;height:100%}
.tm-num{position:absolute;inset:0;margin:0;display:flex;align-items:center;justify-content:center;font-family:'Do Hyeon';font-size:122px;font-size:min(140px,26cqw);line-height:1;white-space:nowrap;font-variant-numeric:tabular-nums}
.tm.end .tm-num{color:var(--point)}
.tm-pre .chip-btn{min-height:80px}
/* 발표자 뽑기 */
.pk-face{height:100%;max-height:560px;border-radius:40px;background:var(--soft);display:flex;align-items:center;justify-content:center}
.pk-big{margin:0;font-family:'Do Hyeon';font-size:300px;line-height:1;color:var(--point)}
.pk-big.spin{color:var(--sub)}
.pk-list{margin:0;font-family:'Do Hyeon';font-size:44px;line-height:1.4;color:var(--ink);min-height:62px}
/* 주사위·수 카드 */
.dc{flex:1;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:36px}
.dc-row{display:flex;gap:48px;justify-content:center}
.die{position:relative;width:250px;height:250px;border-radius:52px;background:#fff;border:6px solid var(--ink);display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);padding:30px;gap:10px}
.die i{border-radius:50%;background:var(--ink);opacity:0;transform:scale(.62)}.die i.on{opacity:1}
.die b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:'Do Hyeon';font-weight:400;font-size:150px}
.die.roll,.dc-card.roll{animation:shake .45s}
.dc-card{width:190px;height:260px;border-radius:32px;background:var(--point);color:#fff;display:flex;align-items:center;justify-content:center;font-family:'Do Hyeon';font-size:160px}
.dc-card b{font-weight:400}.dc-card.open{background:#fff;color:var(--ink);border:6px solid var(--point)}
.dc-sum{min-height:73px}.dc .big-btn{align-self:center}
/* 그래프 */
.ch{flex:1;min-height:0;display:flex}
.ch-svg{width:100%;height:100%}
.ch-ax{font-family:'Gowun Dodum';font-size:30px;fill:var(--sub)}
.ch-lab{font-family:'Do Hyeon';font-size:40px;fill:var(--ink)}.ch-lab.sm{font-size:32px}
.dv{font-family:'Do Hyeon';font-size:42px;fill:var(--ink);opacity:0;transition:opacity .25s}
.dp{cursor:pointer;outline:none}.dp.show .dv,.ch.all .dv{opacity:1}
.dp:focus-visible .ch-bar,.dp:focus-visible .ch-sl,.dp:focus-visible .ch-seg{stroke:var(--ink);stroke-width:6}
.ch-bar,.ch-seg{transform-box:fill-box;transform-origin:bottom}.ch-seg{transform-origin:left}
.slide.in .ch-bar{animation:chUp .8s ease-out both;animation-delay:calc(var(--j)*.08s + .35s)}
.slide.in .ch-seg{animation:chRight .6s ease-out both;animation-delay:calc(var(--j)*.12s + .35s)}
.slide.in .ch-sl{animation:fade .5s ease-out both;animation-delay:calc(var(--j)*.12s + .35s)}
.slide.in .ch-line{stroke-dasharray:1;animation:chDraw 1.2s .35s ease-out both}
@keyframes chUp{from{transform:scaleY(0)}to{transform:none}}
@keyframes chRight{from{transform:scaleX(0)}to{transform:none}}
@keyframes chDraw{from{stroke-dashoffset:1}to{stroke-dashoffset:0}}
.ch-src{font-size:28px}
.ch-tabs{display:flex;gap:16px;justify-content:center;flex-wrap:wrap}
.ch-tab{display:inline-flex;align-items:center;gap:12px;min-height:72px;padding:0 28px;border:3px solid #E5E8EB;border-radius:20px;background:#fff;color:var(--sub);font-family:'Do Hyeon';font-size:36px;cursor:pointer}
.ch-tab svg{width:40px;height:40px}
.ch-tab.on{border-color:var(--point);color:var(--point);background:var(--soft,#fff)}
.ch-panes{flex:1;min-height:0;display:flex;flex-direction:column}
.ch-pane{flex:1;min-height:0;display:flex;flex-direction:column;gap:8px}.ch-pane[hidden]{display:none}
.ch-cap{font-family:'Do Hyeon';font-size:40px;text-align:center;margin:0}
.ch-pic{transform-box:fill-box;transform-origin:center}.slide.in .ch-pic{animation:pop .4s ease-out both;animation-delay:calc(var(--j)*.1s + .35s)}
/* 입체도형·전개도 */
.s3,.nf{cursor:grab}
.nf-state.good{color:var(--ok)}.nf-state.bad{color:var(--bad)}
.tw .part-box{min-height:170px}
.tw .pill-btn{min-height:72px;font-size:36px;padding:0 28px}
.tw .part-btns{gap:14px}
.nf-name{color:var(--sub);font-size:44px}
.tw-solid3d,.tw-net_fold{position:relative}
.s3-top{display:flex;align-items:center;gap:20px;flex-wrap:wrap}
.nf-row{display:flex;gap:16px;flex-wrap:wrap;align-items:center}.nf-row .big-btn{align-self:auto}
.sol-btn{display:inline-flex;align-items:center;gap:10px;min-height:72px;padding:0 26px;border:3px solid var(--point);border-radius:22px;background:#fff;color:var(--point);font-family:'Do Hyeon';font-size:34px;cursor:pointer}
.sol-btn svg{width:36px;height:36px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}
.sol-pick{position:absolute;inset:0;z-index:6;background:#fff;border-radius:32px;display:flex;flex-direction:column;gap:24px;padding:8px 4px;overflow:auto}
.sol-pick[hidden]{display:none}
.sp-head{display:flex;align-items:center;justify-content:space-between;gap:20px}
.sp-x{width:80px;height:80px}.sp-x svg{fill:none;stroke:#fff;stroke-width:2.6;stroke-linecap:round}
.sp-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:16px}
.sp-grid .pill-btn{min-height:88px;font-size:38px;padding:0 16px}
/* 분수 막대 */
.fb{flex:1;min-height:0;display:flex;flex-direction:column;gap:24px}
.fb-svg{width:100%;flex:1;min-height:0}
.fb-n{font-family:'Do Hyeon';font-size:40px;fill:var(--ink)}
.fb-fine,.fb-2,.fb-3{opacity:0;transition:opacity .4s}
.fb[data-step="2"] .fb-fine,.fb[data-step="3"] .fb-fine,.fb[data-step="4"] .fb-fine,.fb[data-step="2"] .fb-2,.fb[data-step="3"] .fb-2,.fb[data-step="4"] .fb-2,.fb[data-step="3"] .fb-3,.fb[data-step="4"] .fb-3{opacity:1}
.fb-tip{font-size:52px}.fb .tw-foot{margin-right:0;flex-wrap:wrap}
/* 이중 수직선 */
.dl{flex:1;min-height:0;display:flex;flex-direction:column;gap:20px}
.dl-svg{width:100%;flex:1;min-height:0}
.dl-name{font-family:'Do Hyeon';font-size:48px;fill:var(--ink)}
.dl-v{font-family:'Do Hyeon';font-size:42px;fill:var(--ink)}.dl-v.on{fill:var(--point)}
.dl-hide{opacity:0}.dl.open .dl-hide{opacity:1;fill:var(--point)}.dl.open .dl-q{display:none}
.dl-q{font-family:'Do Hyeon';font-size:48px;fill:var(--point)}
.dl-cur{transition:transform .25s}
.dl-read{flex:1;font-size:52px;min-width:0}
.dl .slider input{flex:none;width:620px}.dl .slider .big-btn{align-self:auto}
.slide[data-type=tool]::after{display:none}
` + (More ? More.css() : '') + (Plus ? Plus.css() : '');
  }

  /* 입체도형·전개도 계산 (슬라이드 안과 node 시험에서 함께 써요) */
  function geo() {
  const rot = (v, yaw, pitch) => {
    const cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    const x1 = v[0] * cy + v[2] * sy, z1 = -v[0] * sy + v[2] * cy;
    return [x1, v[1] * cp - z1 * sp, v[1] * sp + z1 * cp];
  };
  const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const mean = (ps) => { const m = [0, 0, 0]; ps.forEach((p) => { m[0] += p[0]; m[1] += p[1]; m[2] += p[2]; }); return m.map((x) => x / (ps.length || 1)); };
  function solidMesh(kind, n, dims) {
    const V = [], F = []; let apex = -1, topC = null, botC = null, curved = false;
    const ring = (y, R, m, off) => { const st = V.length; for (let i = 0; i < m; i++) { const a = off + (2 * Math.PI * i) / m; V.push([R * Math.cos(a), y, R * Math.sin(a)]); } return st; };
    if (kind === 'cube' || kind === 'cuboid') {
      let d = kind === 'cube' ? [5, 5, 5] : (Array.isArray(dims) ? dims.map((v) => Math.max(0.5, +v || 1)) : [7, 4, 5]);
      const sc = 6.4 / Math.max(...d); d = d.map((v) => v * sc);
      const [a, b, c] = d;
      for (let yy = 0; yy < 2; yy++) for (let zz = 0; zz < 2; zz++) for (let xx = 0; xx < 2; xx++) V.push([(xx - 0.5) * a, (yy - 0.5) * c, (zz - 0.5) * b]);
      F.push({ p: [0, 1, 3, 2], role: 'base' }, { p: [4, 5, 7, 6], role: 'base' }, { p: [2, 3, 7, 6], role: 'side' }, { p: [0, 1, 5, 4], role: 'side' }, { p: [0, 2, 6, 4], role: 'side' }, { p: [1, 3, 7, 5], role: 'side' });
      topC = [0, c / 2, 0]; botC = [0, -c / 2, 0];
    } else if (kind === 'prism' || kind === 'cylinder') {
      curved = kind === 'cylinder'; const m = curved ? 48 : n, R = 3.3, H = 5.6, off = Math.PI / 2 + Math.PI / m;
      const b = ring(-H / 2, R, m, off), t = ring(H / 2, R, m, off);
      F.push({ p: Array.from({ length: m }, (_, i) => b + i), role: 'base' }, { p: Array.from({ length: m }, (_, i) => t + i), role: 'base' });
      for (let i = 0; i < m; i++) F.push({ p: [b + i, b + ((i + 1) % m), t + ((i + 1) % m), t + i], role: 'side' });
      topC = [0, H / 2, 0]; botC = [0, -H / 2, 0];
    } else if (kind === 'pyramid' || kind === 'cone') {
      curved = kind === 'cone'; const m = curved ? 48 : n, R = 3.6, H = 6, off = Math.PI / 2 + Math.PI / m;
      const b = ring(-H / 2, R, m, off); apex = V.length; V.push([0, H / 2, 0]);
      F.push({ p: Array.from({ length: m }, (_, i) => b + i), role: 'base' });
      for (let i = 0; i < m; i++) F.push({ p: [b + i, b + ((i + 1) % m), apex], role: 'side' });
      topC = [0, H / 2, 0]; botC = [0, -H / 2, 0];
    }
    const ctr = mean(V);
    F.forEach((f) => { const P0 = V[f.p[0]], nrm = cross(sub(V[f.p[1]], P0), sub(V[f.p[2]], P0)); if (dot(nrm, sub(mean(f.p.map((i) => V[i])), ctr)) < 0) f.p.reverse(); });
    const E = new Map();
    F.forEach((f, fi) => f.p.forEach((a, j) => { const b2 = f.p[(j + 1) % f.p.length], key = Math.min(a, b2) + '-' + Math.max(a, b2); if (!E.has(key)) E.set(key, { a, b: b2, f: [] }); E.get(key).f.push(fi); }));
    return { V, F, E: Array.from(E.values()), apex, topC, botC, curved };
  }
  const CUBE_NETS = [
    [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [0, 2]], [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [2, 2]],
    [[0, 0], [0, 1], [1, 1], [2, 1], [3, 1], [3, 2]], [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]], [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [2, 2]],
    [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [1, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [2, 2]], [[0, 0], [1, 0], [1, 1], [2, 1], [3, 1], [3, 2]],
    [[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]], [[0, 0], [1, 0], [2, 0], [2, 1], [3, 1], [4, 1]],
  ];
  const WRONG_NETS = [[[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]], [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [1, 0]]];
  function gridNet(cells) {
    const polys = cells.map(([x, y]) => [[x, y], [x + 1, y], [x + 1, y + 1], [x, y + 1]]);
    const deg = cells.map((a) => cells.filter((b) => Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) === 1).length);
    const root = deg.indexOf(Math.max(...deg)), parent = cells.map(() => -2); parent[root] = -1;
    const q = [root];
    while (q.length) { const i = q.shift(); cells.forEach((b, j) => { if (parent[j] === -2 && Math.abs(cells[i][0] - b[0]) + Math.abs(cells[i][1] - b[1]) === 1) { parent[j] = i; q.push(j); } }); }
    return { polys, parent, root, angle: polys.map(() => Math.PI / 2) };
  }
  function cuboidNet(d) {
    const [a, b, c] = d, xs = [0, a, a + b, 2 * a + b, 2 * a + 2 * b];
    const R = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
    const polys = [R(0, 0, a, c), R(a, 0, a + b, c), R(a + b, 0, 2 * a + b, c), R(2 * a + b, 0, 2 * a + 2 * b, c), R(0, c, a, c + b), R(0, -b, a, 0)];
    void xs; return { polys, parent: [-1, 0, 1, 2, 0, 0], root: 0, angle: polys.map(() => Math.PI / 2) };
  }
  function pyramidNet(n) {
    const s = 2, r = s / (2 * Math.tan(Math.PI / n)), l = n === 3 ? (s * Math.sqrt(3)) / 2 : Math.max(s, r * 1.5), Rc = s / (2 * Math.sin(Math.PI / n));
    const base = Array.from({ length: n }, (_, i) => { const t = -Math.PI / 2 + Math.PI / n + (2 * Math.PI * i) / n; return [Rc * Math.cos(t), Rc * Math.sin(t)]; });
    const polys = [base], parent = [-1], angle = [0], role = ['base'], fold = Math.PI - Math.acos(r / l);
    for (let i = 0; i < n; i++) {
      const p = base[i], q2 = base[(i + 1) % n], mx = (p[0] + q2[0]) / 2, my = (p[1] + q2[1]) / 2, len = Math.hypot(mx, my);
      polys.push([p, q2, [mx + (mx / len) * l, my + (my / len) * l]]); parent.push(0); angle.push(fold); role.push('side');
    }
    return { polys, parent, root: 0, angle, role };
  }
  /* 1.7.0: 한 변 A→B에 붙은 정다각형 (u는 변에서 다각형 안쪽으로 가는 방향) */
  function gonOn(A, B, m, u) {
    const w = Math.hypot(B[0] - A[0], B[1] - A[1]), ap = w / (2 * Math.tan(Math.PI / m));
    const c = [(A[0] + B[0]) / 2 + u[0] * ap, (A[1] + B[1]) / 2 + u[1] * ap];
    const rotA = (k, sg) => { const t = sg * (2 * Math.PI * k) / m, x = A[0] - c[0], y = A[1] - c[1]; return [c[0] + x * Math.cos(t) - y * Math.sin(t), c[1] + x * Math.sin(t) + y * Math.cos(t)]; };
    const t1 = rotA(1, 1), sg = Math.hypot(t1[0] - B[0], t1[1] - B[1]) < 1e-6 ? 1 : -1;
    return Array.from({ length: m }, (_, k) => (k === 0 ? A : k === 1 ? B : rotA(k, sg)));
  }
  /* 각기둥(n)·원기둥(curved): 옆면 띠 + 가운데 옆면 위아래에 밑면 */
  function prismNet(n, h, curved, r) {
    const w = curved ? (2 * Math.PI * (r || 1)) / n : 2, m0 = Math.floor((n - 1) / 2);
    const polys = [], parent = [], angle = [], role = [], edges = [], X = Array.from({ length: n + 1 }, (_, i) => i * w);
    const P = X.map((x) => [[x, 0], [x, h]]);
    for (let i = 0; i < n; i++) {
      polys.push([P[i][0], P[i + 1][0], P[i + 1][1], P[i][1]]); parent.push(i === m0 ? -1 : i < m0 ? i + 1 : i - 1); angle.push(i === m0 ? 0 : (2 * Math.PI) / n); role.push('side');
      edges.push(curved ? [true, i === n - 1, true, i === 0] : null);
    }
    polys.push(gonOn(P[m0][1], P[m0 + 1][1], n, [0, 1])); parent.push(m0); angle.push(Math.PI / 2); role.push('base'); edges.push(null);
    polys.push(gonOn(P[m0][0], P[m0 + 1][0], n, [0, -1])); parent.push(m0); angle.push(Math.PI / 2); role.push('base'); edges.push(null);
    return { polys, parent, root: m0, angle, role, edges, curved: !!curved };
  }
  /* 원뿔: 부채꼴을 m조각 삼각형으로, 가운데 조각 밖에 밑면(원) */
  function coneNet(m, r, L) {
    const th = (2 * Math.PI * r) / L, ph = th / m, m0 = Math.floor((m - 1) / 2), O = [0, 0];
    const B = Array.from({ length: m + 1 }, (_, k) => { const a = Math.PI / 2 - th / 2 + k * ph; return [L * Math.cos(a), L * Math.sin(a)]; });
    const sd = 2 * L * Math.sin(ph / 2), Rc = sd / (2 * Math.sin(Math.PI / m)), H = Math.sqrt(Math.max(0.01, L * L - Rc * Rc));
    const nrm = (k) => { const a = (2 * Math.PI * k) / m, b = (2 * Math.PI * (k + 1)) / m, p = [Rc * Math.cos(a), 0, Rc * Math.sin(a)], q = [Rc * Math.cos(b), 0, Rc * Math.sin(b)], t = [0, H, 0];
      let v = cross(sub(q, p), sub(t, p)); const c = mean([p, q, t]); if (dot(v, c) < 0) v = v.map((x) => -x); const l = Math.hypot(...v); return v.map((x) => x / l); };
    const n0 = nrm(0), side = Math.acos(Math.max(-1, Math.min(1, dot(n0, nrm(1))))), bot = Math.acos(Math.max(-1, Math.min(1, -n0[1])));
    const polys = [], parent = [], angle = [], role = [], edges = [];
    for (let i = 0; i < m; i++) {
      polys.push([O, B[i], B[i + 1]]); parent.push(i === m0 ? -1 : i < m0 ? i + 1 : i - 1); angle.push(i === m0 ? 0 : side); role.push('side');
      edges.push([i === 0, true, i === m - 1]);
    }
    const A = B[m0], Bq = B[m0 + 1], mx = (A[0] + Bq[0]) / 2, my = (A[1] + Bq[1]) / 2, ml = Math.hypot(mx, my);
    polys.push(gonOn(A, Bq, m, [mx / ml, my / ml])); parent.push(m0); angle.push(bot); role.push('base'); edges.push(null);
    return { polys, parent, root: m0, angle, role, edges, curved: true };
  }
  const mmul = (A, B) => A.map((r) => [0, 1, 2].map((j) => r[0] * B[0][j] + r[1] * B[1][j] + r[2] * B[2][j]));
  const mvec = (A, v) => A.map((r) => r[0] * v[0] + r[1] * v[1] + r[2] * v[2]);
  function axisRot(d, t) {
    const [x, y, z] = d, c = Math.cos(t), s = Math.sin(t), C = 1 - c;
    return [[c + x * x * C, x * y * C - z * s, x * z * C + y * s], [y * x * C + z * s, c + y * y * C, y * z * C - x * s], [z * x * C - y * s, z * y * C + x * s, c + z * z * C]];
  }
  function foldNet(net, f) {
    const P3 = net.polys.map((poly) => poly.map(([x, y]) => [x, 0, y]));
    const T = net.polys.map(() => null), I = [[1, 0, 0], [0, 1, 0], [0, 0, 1]];
    const apply = (t, p) => { const v = mvec(t.R, p); return [v[0] + t.t[0], v[1] + t.t[1], v[2] + t.t[2]]; };
    const close = (a, b) => Math.hypot(a[0] - b[0], a[2] - b[2]) < 1e-6;
    function get(i) {
      if (T[i]) return T[i];
      if (net.parent[i] < 0) return (T[i] = { R: I, t: [0, 0, 0] });
      const pi = net.parent[i], par = get(pi), shared = P3[i].filter((v) => P3[pi].some((w) => close(v, w)));
      const a = shared[0], b = shared[1], dl = sub(b, a), len = Math.hypot(...dl), d = dl.map((x) => x / len);
      const cc = mean(P3[i]);
      const test = mvec(axisRot(d, 0.3), sub(cc, a));
      const sign = test[1] >= 0 ? 1 : -1, Rh = axisRot(d, sign * f * net.angle[i]);
      const Rr = mmul(par.R, Rh), ah = mvec(Rh, a), off = mvec(par.R, sub(a, ah));
      return (T[i] = { R: Rr, t: [off[0] + par.t[0], off[1] + par.t[1], off[2] + par.t[2]] });
    }
    return P3.map((poly, i) => poly.map((p) => apply(get(i), p)));
  }
    return { rot, sub, cross, dot, mean, solidMesh, CUBE_NETS, WRONG_NETS, gridNet, cuboidNet, pyramidNet, prismNet, coneNet, foldNet };
  }

  /* ---------- 전자칠판에서 실행 (문자열로 들어감) ---------- */
  function runtime() {
    const D = window.__deck; if (!D) return;
    const L = window.LESSON, $ = (s, e) => (e || document).querySelector(s), $$ = (s, e) => Array.from((e || document).querySelectorAll(s));
    const cfg = (el) => L.slides[+el.closest('.slide').dataset.k] || {};
    const PC = L.meta.point;
    const tintC = (hex, a) => { const n = parseInt(hex.slice(1), 16), m = (c) => Math.round(255 - (255 - c) * a); return 'rgb(' + m(n >> 16) + ',' + m((n >> 8) & 255) + ',' + m(n & 255) + ')'; };
    const rnd = (n) => Math.floor(Math.random() * n);
    /* 1.8.0: 빛을 받은 면 색 (lam 0~1: 빛을 정면으로 받을수록 1) */
    const LT = (() => { const v = [-0.48, 0.68, 0.56], l = Math.hypot(...v); return v.map((x) => x / l); })();
    const rgbOf = (hex, a) => { const n = parseInt(hex.slice(1), 16), m = (c) => 255 - (255 - c) * a; return [m(n >> 16), m((n >> 8) & 255), m(n & 255)]; };
    const litC = (c, lam) => { const d = 0.66 + 0.34 * lam, w = Math.max(0, lam - 0.62) * 0.55; return 'rgb(' + c.map((x) => Math.round(Math.min(255, x * d + (255 - x * d) * w))).join(',') + ')'; };
    const nrm3 = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
    const lamOf = (n) => Math.max(0, n[0] * LT[0] + n[1] * LT[1] + n[2] * LT[2]);
    let uid = 0;

    /* 점수판 */
    $$('.tw-scoreboard').forEach((tw) => {
      const k = tw.closest('.slide').dataset.k, KEY = 'lexio-sb-' + L.id + '-' + k, cards = $$('.sb-g', tw);
      let sc = D.store.get(KEY, null); if (!Array.isArray(sc) || sc.length !== cards.length) sc = cards.map(() => 0);
      const draw = () => {
        const max = Math.max(1, ...sc), best = Math.max(...sc);
        cards.forEach((c, i) => { $('.sb-score b', c).textContent = sc[i]; $('.sb-bar i', c).style.width = (Math.max(0, sc[i]) / max) * 100 + '%'; c.classList.toggle('top', best > 0 && sc[i] === best); });
        D.store.set(KEY, sc);
      };
      cards.forEach((c, i) => {
        $('.sb-p', c).onclick = () => { sc[i]++; c.classList.remove('win'); draw(); };
        $('.sb-m', c).onclick = () => { sc[i] = Math.max(0, sc[i] - 1); draw(); };
      });
      $('.sb-reset', tw).onclick = () => { sc = sc.map(() => 0); cards.forEach((c) => c.classList.remove('win')); draw(); };
      $('.sb-win', tw).onclick = () => {
        const best = Math.max(...sc); if (best <= 0) { D.toast('아직 점수가 없어요'); return; }
        cards.forEach((c, i) => c.classList.toggle('win', sc[i] === best)); D.confetti();
      };
      draw();
    });

    /* 타이머 */
    $$('.tw-timer .tm').forEach((tm) => {
      const tw = tm.closest('.tw'); let total = +tm.dataset.sec || 300, left = total, run = false, id = 0;
      const num = $('.tm-num', tm), ring = $('.tm-ring', tm), go = $('.tm-go', tm);
      const mm = (v) => String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0');
      const draw = () => { num.textContent = mm(left); ring.style.strokeDasharray = (left / total) + ' 1'; go.textContent = run ? '멈춤' : (left === 0 ? '다시 시작' : '시작'); tm.classList.toggle('end', left === 0); };
      const stop = () => { run = false; clearInterval(id); };
      go.onclick = () => { if (run) stop(); else { if (left === 0) left = total; run = true; id = setInterval(() => { left--; if (left <= 0) { left = 0; stop(); D.confetti(); } draw(); }, 1000); } draw(); };
      $('.tm-reset', tm).onclick = () => { stop(); left = total; draw(); };
      $$('[data-sec]', tw).forEach((b) => { if (b === tm) return; b.onclick = () => { stop(); total = left = +b.dataset.sec; $$('[data-sec]', tw).forEach((x) => x !== tm && x.classList.toggle('on', x === b)); draw(); }; });
      const add = $('[data-add]', tw); if (add) add.onclick = () => { left += 30; total = Math.max(total, left); draw(); };
      draw();
    });

    /* 발표자 뽑기 */
    $$('.tw-picker').forEach((tw) => {
      const c = cfg(tw), n = Math.max(2, Math.min(40, Math.round(+c.count || +L.meta.classSize || 18))), putBack = !!c.putBack;
      let pool = [], picked = [], busy = false;
      const big = $('.pk-big', tw), list = $('.pk-list', tw), leftEl = $('.pk-left', tw);
      const reset = () => { pool = Array.from({ length: n }, (_, i) => i + 1); picked = []; big.textContent = '?'; list.textContent = ''; leftEl.textContent = n + '명 중에서 뽑아요'; };
      $('.pk-go', tw).onclick = () => {
        if (busy) return; if (!pool.length) { D.toast('모두 뽑았어요. 처음부터 눌러 주세요'); return; }
        busy = true; big.classList.add('spin'); let t = 0;
        const end = D.reduce ? 0 : 14;
        (function roll() {
          big.textContent = pool[rnd(pool.length)];
          if (t++ < end) { setTimeout(roll, 50 + t * 8); return; }
          const i = rnd(pool.length), v = pool[i]; if (!putBack) pool.splice(i, 1);
          picked.push(v); big.textContent = v; big.classList.remove('spin'); busy = false;
          list.textContent = '뽑은 번호: ' + picked.join(', ');
          leftEl.textContent = putBack ? n + '명 중에서 뽑아요 (다시 넣기)' : pool.length + '명 남았어요';
        })();
      };
      $('.pk-reset', tw).onclick = reset; reset();
    });

    /* 주사위·수 카드 */
    $$('.tw-dice').forEach((tw) => {
      const c = cfg(tw), cards = c.mode === 'cards', faces = Math.max(2, Math.min(20, Math.round(+c.faces || 6)));
      const deck = Array.isArray(c.cards) && c.cards.length ? c.cards.map((v) => String(v).slice(0, 3)) : ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
      const items = $$('.die,.dc-card', tw), sum = $('.dc-sum', tw);
      const PIP = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
      const setDie = (d, v) => { const pips = faces === 6 ? PIP[v] : null; $$('i', d).forEach((p, j) => p.classList.toggle('on', !!pips && pips.includes(j))); $('b', d).textContent = pips ? '' : v; d.setAttribute('aria-label', '주사위 ' + v); };
      if (!cards) items.forEach((d) => setDie(d, 1));
      $('.dc-go', tw).onclick = () => {
        items.forEach((it) => { it.classList.remove('roll'); void it.offsetWidth; it.classList.add('roll'); });
        if (cards) {
          const pool = deck.slice(), got = items.map(() => (pool.length ? pool.splice(rnd(pool.length), 1)[0] : deck[rnd(deck.length)]));
          items.forEach((it, i) => { $('b', it).textContent = got[i]; it.classList.add('open'); });
          sum.textContent = '';
        } else {
          const got = items.map(() => 1 + rnd(faces)); items.forEach((d, i) => setDie(d, got[i]));
          sum.textContent = items.length > 1 ? '합 ' + got.reduce((a, b) => a + b, 0) : '';
        }
      };
    });

    /* 그래프: 눌러서 값 보기 */
    $$('.tw-chart').forEach((tw) => {
      const ch = $('.ch', tw);
      $$('.dp', tw).forEach((p) => { const t = () => p.classList.toggle('show'); p.addEventListener('click', t); p.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); t(); } }); });
      const all = $('.ch-all', tw); if (all) all.onclick = () => { const on = $$('.ch', tw).every((c) => c.classList.contains('all')) ? false : true; $$('.ch', tw).forEach((c) => c.classList.toggle('all', on)); all.textContent = on ? '값 숨기기' : '값 모두 보기'; };
      $$('.ch-tab', tw).forEach((b) => b.addEventListener('click', () => {
        $$('.ch-tab', tw).forEach((x) => { const on = x === b; x.classList.toggle('on', on); x.setAttribute('aria-selected', on); });
        $$('.ch-pane', tw).forEach((p) => { const on = p.dataset.t === b.dataset.t; p.hidden = !on; if (on) { p.querySelectorAll('.ch-bar,.ch-seg,.ch-sl,.ch-line,.ch-pic').forEach((el) => { el.style.animation = 'none'; void el.getBoundingClientRect(); el.style.animation = ''; }); } });
      }));
    });

    /* 3D 그리기 공통 */
    /* 3D 그리기 공통 */
    const G = window.__toolGeo, { rot, sub, cross, dot, mean, solidMesh, CUBE_NETS, WRONG_NETS, gridNet, cuboidNet, pyramidNet, prismNet, coneNet, foldNet } = G;
    const KN = { 3: '삼각', 4: '사각', 5: '오각', 6: '육각', 7: '칠각', 8: '팔각' };
    const sName = (k, n) => ({ prism: (KN[n] || '') + '기둥', pyramid: (KN[n] || '') + '뿔', cube: '정육면체', cuboid: '직육면체', cylinder: '원기둥', cone: '원뿔', sphere: '구' })[k] || '';
    /* 1.7.0: 입체도형 바꾸기 창 */
    function solidPick(tw, cur, onPick) {
      const btn = $('.sol-btn', tw); if (!btn) return;
      let ch = []; try { ch = JSON.parse($('[data-choose]', tw).dataset.choose); } catch (e) {}
      const items = [];
      ch.forEach((k) => { if (k === 'prism' || k === 'pyramid') { const now = cur(); const ns = [3, 4, 5, 6]; if (now.k === k && ns.indexOf(now.n) < 0) ns.push(now.n); ns.forEach((n) => items.push({ k, n })); } else items.push({ k, n: 0 }); });
      btn.onclick = () => {
        let ov = $('.sol-pick', tw); if (!ov) { ov = document.createElement('div'); ov.className = 'sol-pick'; tw.appendChild(ov); }
        const now = cur();
        ov.innerHTML = '<div class="sp-head"><p class="key">어떤 입체도형으로 바꿀까요?</p><button class="round-btn sp-x" aria-label="닫기"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div><div class="sp-grid">'
          + items.map((it, i) => '<button class="pill-btn' + (it.k === now.k && (!it.n || it.n === now.n) ? ' on' : '') + '" data-i="' + i + '">' + sName(it.k, it.n) + '</button>').join('') + '</div>';
        ov.hidden = false;
        ov.onclick = (e) => { const b = e.target.closest('[data-i]'); if (b) { ov.hidden = true; onPick(items[+b.dataset.i]); } else if (e.target.closest('.sp-x')) ov.hidden = true; };
      };
    }
    function dragRotate(view, st, draw) {
      let drag = null;
      view.addEventListener('pointerdown', (e) => { if (e.target.closest('button,input')) return; view.setPointerCapture && view.setPointerCapture(e.pointerId); drag = { x: e.clientX, y: e.clientY, yaw: st.yaw, pitch: st.pitch }; st.touched = true; const h = $('.hint', view); if (h) h.style.opacity = 0; });
      view.addEventListener('pointermove', (e) => { if (!drag) return; const S = D.scale(); st.yaw = drag.yaw + (e.clientX - drag.x) / S * 0.008; st.pitch = Math.max(-1.3, Math.min(1.4, drag.pitch + (e.clientY - drag.y) / S * 0.006)); draw(); });
      const up = () => { drag = null; }; view.addEventListener('pointerup', up); view.addEventListener('pointercancel', up);
    }

    /* 입체도형 */
    $$('.tw-solid3d').forEach((tw) => {
      const view = $('.s3', tw), svg = $('.s3-svg', tw), c = cfg(tw), pb = $('.part-btns', tw);
      let kind = view.dataset.kind, n = +view.dataset.n, PRT = {}; try { PRT = JSON.parse(pb.dataset.parts); } catch (e) {}
      const box = $('.part-box', tw); let parts = {};
      const st = { yaw: -0.55, pitch: 0.34, part: null, touched: false }, K = 52;
      const C_SIDE = rgbOf(PC, 0.3), C_BASE = rgbOf(PC, 0.52), C_HI = rgbOf(PC, 0.9), HI = tintC(PC, 0.62), ID = 's3' + (++uid);
      const DEFS = `<defs><filter id="${ID}b" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter>
        <radialGradient id="${ID}g" cx="36%" cy="30%" r="75%"><stop offset="0" stop-color="#fff"/><stop offset=".45" stop-color="${tintC(PC, 0.32)}"/><stop offset="1" stop-color="${tintC(PC, 0.78)}"/></radialGradient></defs>`;
      let M = kind === 'sphere' ? null : solidMesh(kind, n, c.dims);
      const pt = (p) => (p[0] * K).toFixed(1) + ' ' + (-p[1] * K).toFixed(1);
      /* 바닥 그림자: 입체 아래 바닥에 흐린 원 (빛이 왼쪽 위에서 와요) */
      function ground(R, y) {
        if (st.pitch < 0.06) return '';
        const ring = Array.from({ length: 40 }, (_, i) => { const a = (2 * Math.PI * i) / 40; return rot([R * Math.cos(a) + 0.7, y, R * Math.sin(a) - 0.5], st.yaw, st.pitch); });
        return `<path d="M${ring.map(pt).join('L')}Z" fill="#1E2733" fill-opacity=".2" filter="url(#${ID}b)"/>`;
      }
      function draw() {
        const part = st.part; let out = DEFS;
        if (!M) { // 구
          const Rr = 5.2, ring = Array.from({ length: 72 }, (_, i) => { const a = (2 * Math.PI * i) / 72; return rot([Rr * Math.cos(a), 0, Rr * Math.sin(a)], st.yaw, st.pitch); });
          out += ground(Rr * 0.9, -Rr - 0.2);
          out += `<circle cx="0" cy="0" r="${Rr * K}" fill="url(#${ID}g)"/><circle cx="0" cy="0" r="${Rr * K}" fill="none" stroke="#1E2733" stroke-width="4.5"/>`;
          ring.forEach((p, i) => { const q = ring[(i + 1) % 72], back = p[2] + q[2] < 0; out += `<path d="M${pt(p)}L${pt(q)}" stroke="${back ? '#9AA4B0' : '#1E2733'}" stroke-width="${back ? 3 : 4}" ${back ? 'stroke-dasharray="8 10"' : ''} stroke-linecap="round"/>`; });
          if (part === 'radius') { const e = rot([Rr * Math.cos(0.5), 0, Rr * Math.sin(0.5)], st.yaw, st.pitch); out += `<path d="M0 0L${pt(e)}" stroke="${PC}" stroke-width="10" stroke-linecap="round"/><circle cx="${(e[0] * K).toFixed(1)}" cy="${(-e[1] * K).toFixed(1)}" r="12" fill="${PC}"/>`; }
          out += `<circle cx="0" cy="0" r="${part === 'center' || part === 'radius' ? 16 : 9}" fill="${part === 'center' ? PC : '#1E2733'}"/>`;
          svg.innerHTML = out; return;
        }
        const P = M.V.map((v) => rot(v, st.yaw, st.pitch));
        const NF = M.F.map((f) => nrm3(cross(sub(P[f.p[1]], P[f.p[0]]), sub(P[f.p[2]], P[f.p[0]]))));
        const front = NF.map((v) => v[2] > 0);
        const vis = (e) => e.f.some((fi) => front[fi]);
        const keep = (e) => !M.curved || M.F[e.f[0]].role !== M.F[e.f[1]].role || front[e.f[0]] !== front[e.f[1]];
        const eCol = part === 'edge' ? PC : '#1E2733';
        let miny = 0, maxr = 0; M.V.forEach((v) => { miny = Math.min(miny, v[1]); maxr = Math.max(maxr, Math.hypot(v[0], v[2])); });
        out += ground(maxr * 0.95, miny - 0.05);
        M.F.forEach((f, fi) => {
          if (!front[fi]) return;
          const hi = part === f.role, fill = litC(hi ? C_HI : (f.role === 'base' ? C_BASE : C_SIDE), lamOf(NF[fi]));
          out += `<path d="M${f.p.map((i) => pt(P[i])).join('L')}Z" fill="${fill}" stroke="${fill}" stroke-width="1.5" stroke-linejoin="round"/>`;
        });
        if (part === 'base') M.F.forEach((f, fi) => { if (f.role === 'base' && !front[fi]) out += `<path d="M${f.p.map((i) => pt(P[i])).join('L')}Z" fill="${PC}" fill-opacity=".22" stroke="${PC}" stroke-width="4" stroke-dasharray="10 10" stroke-linejoin="round"/>`; });
        /* 1.8.0: 보이지 않는 모서리는 교과서처럼 면 위에 점선으로 그려요 */
        M.E.forEach((e) => { if (!keep(e) || vis(e)) return; out += `<path d="M${pt(P[e.a])}L${pt(P[e.b])}" stroke="${part === 'edge' ? PC : '#5B6573'}" stroke-width="${part === 'edge' ? 5 : 3}" stroke-dasharray="9 11" stroke-linecap="round" opacity="${part === 'edge' ? 0.9 : 0.55}"/>`; });
        M.E.forEach((e) => { if (!keep(e) || !vis(e)) return; out += `<path d="M${pt(P[e.a])}L${pt(P[e.b])}" stroke="${eCol}" stroke-width="${part === 'edge' ? 9 : 4.5}" stroke-linecap="round"/>`; });
        if (part === 'height') {
          const a = rot(M.topC, st.yaw, st.pitch), b = rot(M.botC, st.yaw, st.pitch);
          out += `<path d="M${pt(a)}L${pt(b)}" stroke="${PC}" stroke-width="8" stroke-dasharray="4 16" stroke-linecap="round"/><circle cx="${(b[0] * K).toFixed(1)}" cy="${(-b[1] * K).toFixed(1)}" r="9" fill="${PC}"/><circle cx="${(a[0] * K).toFixed(1)}" cy="${(-a[1] * K).toFixed(1)}" r="9" fill="${PC}"/>`;
        }
        if (part === 'slant' && M.apex >= 0) {
          let bi = 0; M.V.forEach((v, i) => { if (i !== M.apex && P[i][2] > P[bi][2]) bi = i; });
          out += `<path d="M${pt(P[M.apex])}L${pt(P[bi])}" stroke="${PC}" stroke-width="10" stroke-linecap="round"/>`;
        }
        if (part === 'vertex' || part === 'apex') M.V.forEach((v, i) => {
          if (part === 'apex' && i !== M.apex) return;
          const hidden = !M.E.some((e) => (e.a === i || e.b === i) && vis(e));
          out += `<circle cx="${(P[i][0] * K).toFixed(1)}" cy="${(-P[i][1] * K).toFixed(1)}" r="${part === 'apex' ? 18 : 13}" fill="${hidden ? '#fff' : PC}" stroke="${PC}" stroke-width="5"/>`;
        });
        svg.innerHTML = out;
      }
      const COUNT = () => ({ prism: [n + 2, 3 * n, 2 * n], cube: [6, 12, 8], cuboid: [6, 12, 8], pyramid: [n + 1, 2 * n, n + 1] });
      const bindParts = () => { parts = {}; $$('.pill-btn', pb).forEach((b) => { parts[b.dataset.part] = b; }); Object.values(parts).forEach((b) => b.onclick = () => {
        const key = b.dataset.part; st.part = st.part === key ? null : key;
        Object.values(parts).forEach((x) => x.classList.toggle('on', x.dataset.part === st.part));
        const txt = b.dataset.text || '';
        if (!st.part) { $('.key', box).textContent = '이름을 눌러 보세요'; $('.sub', box).textContent = ''; }
        else if (key === 'count') { const k3 = COUNT()[kind]; $('.key', box).textContent = `면 ${k3[0]}개 · 모서리 ${k3[1]}개 · 꼭짓점 ${k3[2]}개`; $('.sub', box).textContent = '직접 세어 보고 맞는지 확인해 볼까요?'; }
        else { $('.key', box).textContent = b.textContent; $('.sub', box).textContent = txt; }
        if ((kind === 'pyramid' || kind === 'cone') && key === 'base' && st.part) st.pitch = -0.45;
        else if (st.part && st.pitch < 0.1) st.pitch = 0.34;
        draw();
      }); };
      bindParts();
      solidPick(tw, () => ({ k: kind, n }), (it) => {
        kind = it.k; if (it.n) n = it.n; view.dataset.kind = kind; view.dataset.n = n;
        M = kind === 'sphere' ? null : solidMesh(kind, n, kind === 'cuboid' ? c.dims : null);
        $('.s3-name', tw).textContent = sName(kind, n);
        pb.innerHTML = (PRT[kind] || []).map((p) => '<button class="pill-btn" data-part="' + p[0] + '" data-text="' + p[2].replace(/"/g, '&quot;') + '">' + p[1] + '</button>').join('');
        st.part = null; $('.key', box).textContent = '이름을 눌러 보세요'; $('.sub', box).textContent = '';
        bindParts(); draw(); D.refit && D.refit(true);
      });
      dragRotate(view, st, draw);
      (function idle() { if (!st.touched && tw.closest('.slide').classList.contains('on') && !D.reduce) { st.yaw += 0.004; draw(); } requestAnimationFrame(idle); })();
      draw();
    });

    /* 전개도 접기 */
    $$('.tw-net_fold').forEach((tw) => {
      const c = cfg(tw), NK = ['cube', 'cuboid', 'prism', 'pyramid', 'cylinder', 'cone'];
      let kind = NK.indexOf(c.solid) >= 0 ? c.solid : 'cube', nS = Math.max(3, Math.min(8, Math.round(+c.sides || 4)));
      const svg = $('.nf-svg', tw), view = $('.nf', tw), range = $('input', tw), pct = $('.deg', tw), state = $('.nf-state', tw), name = $('.nf-name', tw), nxb = $('.nf-next', tw);
      const list = CUBE_NETS.map((x) => ({ cells: x, ok: true })).concat(WRONG_NETS.map((x) => ({ cells: x, ok: false })));
      let ni = c.net === 'wrong' ? CUBE_NETS.length : Math.max(0, Math.min(CUBE_NETS.length - 1, Math.round(+c.net || 0)));
      const st = { yaw: 0.45, pitch: 0.8, touched: false };
      const COLS = [0.5, 0.3, 0.3, 0.3, 0.3, 0.3].map((a, i) => rgbOf(i ? ['#FF9F43', '#2EC4B6', '#8B5CF6', '#F06595', '#4DABF7'][(i - 1) % 5] : PC, i ? 0.42 : a));
      const SIDE = rgbOf(PC, 0.36), BASE = rgbOf('#FF9F43', 0.46), BACK = [222, 226, 231];
      let net, K = 100, cheered = false;
      const dimv = (i, d, lo, hi) => { const v = Array.isArray(c.dims) ? +c.dims[i] : NaN; return isFinite(v) && v > 0 ? Math.max(lo, Math.min(hi, v)) : d; };
      function build() {
        if (kind === 'cube') net = gridNet(list[ni].cells);
        else if (kind === 'cuboid') { let d = Array.isArray(c.dims) ? c.dims.map((v) => Math.max(0.5, +v || 1)) : [3, 2, 1.5]; const m = Math.max(...d); d = d.map((v) => (v / m) * 2.2); net = cuboidNet(d); }
        else if (kind === 'prism') net = prismNet(nS, nS <= 4 ? 3 : 2.6, false);
        else if (kind === 'cylinder') { const r = 1, h = c.solid === 'cylinder' ? dimv(1, 2.6, 0.6, 6) / dimv(0, 1, 0.3, 4) : 2.6; net = prismNet(32, h, true, r); }
        else if (kind === 'cone') { const r = 1, L = c.solid === 'cone' ? Math.max(1.3, dimv(1, 2.6, 0.6, 8) / dimv(0, 1, 0.3, 4)) : 2.6; net = coneNet(32, r, L); }
        else net = pyramidNet(nS);
        const flat = foldNet(net, 0).flat(), xs = flat.map((p) => p[0]), zs = flat.map((p) => p[2]);
        K = Math.min(150, 560 / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...zs) - Math.min(...zs)));
        name.textContent = kind === 'cube' ? `전개도 ${ni + 1} / ${list.length}` : sName(kind, nS) + '의 전개도';
        if (nxb) nxb.hidden = kind !== 'cube';
        cheered = false;
      }
      const P2 = (p) => (p[0] * K).toFixed(1) + ' ' + (-p[1] * K).toFixed(1);
      function draw() {
        const f = +range.value / 100; pct.textContent = range.value + '%';
        const faces = foldNet(net, f), ctr = mean(faces.flat());
        const P = faces.map((poly) => poly.map((p) => rot(sub(p, ctr), st.yaw, st.pitch)));
        const order = P.map((poly, i) => ({ i, z: mean(poly)[2] })).sort((a, b) => a.z - b.z);
        svg.innerHTML = order.map(({ i }) => {
          const poly = P[i], n0 = nrm3(cross(sub(poly[1], poly[0]), sub(poly[2], poly[0]))), up = n0[2] < 0, ed = net.edges && net.edges[i];
          const lam = lamOf(up ? n0.map((x) => -x) : n0);
          const col = net.curved ? (net.role[i] === 'base' ? BASE : SIDE) : COLS[i % COLS.length];
          /* 1.8.0: 접으면 바깥으로 오는 뒷면도 같은 색(조금 차분하게)으로 칠해 입체가 회색으로 보이지 않게 해요 */
          const fill = litC(up ? col : col.map((x, k) => Math.round(x * 0.82 + BACK[k] * 0.18)), lam);
          if (!ed) return `<path d="M${poly.map(P2).join('L')}Z" fill="${fill}" stroke="#1E2733" stroke-width="4.5" stroke-linejoin="round" stroke-linecap="round"/>`;
          let e = ''; ed.forEach((on, j) => { if (on) e += 'M' + P2(poly[j]) + 'L' + P2(poly[(j + 1) % poly.length]); });
          return `<path d="M${poly.map(P2).join('L')}Z" fill="${fill}" stroke="${fill}" stroke-width="2" stroke-linejoin="round"/>` + (e ? `<path d="${e}" fill="none" stroke="#1E2733" stroke-width="4.5" stroke-linecap="round"/>` : '');
        }).join('');
        if (f >= 0.999) {
          const cs = faces.map((poly) => mean(poly)); let overlap = false;
          cs.forEach((a, i) => cs.forEach((b, j) => { if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) < 0.05) overlap = true; }));
          state.className = 'key nf-state ' + (overlap ? 'bad' : 'good');
          state.textContent = overlap ? '겹치는 면이 있어요. 이 전개도로는 만들 수 없어요' : sName(kind, nS) + (kind === 'cube' || kind === 'cuboid' ? '가' : '이') + ' 되었어요';
          if (!overlap && !cheered) { cheered = true; D.confetti(); }
          if (overlap && !cheered) { cheered = true; D.flash(); }
        } else { state.className = 'key nf-state'; state.textContent = f > 0 ? '접는 중이에요' : '밀대를 움직여 접어 볼까요?'; cheered = false; }
      }
      solidPick(tw, () => ({ k: kind, n: nS }), (it) => { kind = it.k; if (it.n) nS = it.n; range.value = 0; build(); draw(); });
      range.addEventListener('input', draw);
      let anim = 0;
      $('.nf-play', tw).onclick = () => { cancelAnimationFrame(anim); const from = +range.value >= 100 ? 0 : +range.value, t0 = performance.now(); (function g(t) { const k = Math.min(1, (t - t0) / 2600); range.value = Math.round(from + (100 - from) * k); draw(); if (k < 1) anim = requestAnimationFrame(g); })(t0); };
      if (nxb) nxb.onclick = () => { ni = (ni + 1) % list.length; range.value = 0; build(); draw(); };
      dragRotate(view, st, draw);
      build(); draw();
    });

    /* 분수 막대 */
    $$('.tw-fraction_bar .fb').forEach((fb) => {
      const tips = JSON.parse(fb.dataset.tips || '[]'), tip = $('.fb-tip', fb), next = $('.fb-next', fb);
      const set = (n) => { fb.dataset.step = n; tip.innerHTML = tips[n - 1] || ''; next.disabled = n >= tips.length; if (n === tips.length) D.confetti(); };
      next.onclick = () => set(Math.min(tips.length, +fb.dataset.step + 1));
      $('.fb-back', fb).onclick = () => set(1);
      set(1);
    });

    /* 이중 수직선 */
    $$('.tw-double_line .dl').forEach((dl) => {
      const a = +dl.dataset.a, b = +dl.dataset.b, T = +dl.dataset.t, ask = +dl.dataset.ask, range = $('input', dl), read = $('.dl-read', dl), cur = $('.dl-cur', dl);
      const x0 = 260, x1 = 1540, X = (k) => x0 + ((x1 - x0) * k) / T, r2 = (v) => Math.round(v * 100) / 100;
      const draw = () => {
        const k = +range.value; cur.setAttribute('transform', `translate(${X(k)} 0)`);
        const hidden = k === ask && !dl.classList.contains('open');
        read.textContent = `${dl.dataset.tn} ${r2(k * a)}${dl.dataset.tu} : ${dl.dataset.bn} ${hidden ? '?' : r2(k * b)}${dl.dataset.bu}`;
        $$('.dl-v', dl).forEach((t, i) => t.classList.toggle('on', Math.floor(i / 2) === k));
      };
      range.addEventListener('input', draw);
      const ans = $('.dl-ans', dl); if (ans) ans.onclick = () => { dl.classList.add('open'); ans.disabled = true; D.confetti(); draw(); };
      draw();
    });
  }

  const runtimeMore = More ? More.runtime : function () {};
  const runtimePlus = Plus ? Plus.runtime : function () {};
  const api = { PROC, SPEC, LATER, SUBJECTS, CATALOG, LATER_LIST, toolIcon, toolName, isTool, demoSlide, recommend, render, css, runtime, runtimeMore, runtimePlus, geo, solidName };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.LexioTools = api;
})(typeof window !== 'undefined' ? window : globalThis);
