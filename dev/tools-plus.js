/* 렉시오 365 · 수업 도구 더하기 2 (v1.8.0: 음악 도구 8가지 + 판서·달의 모양·볼록 렌즈)
 * 버전 1.9.0 · 제작자: 김동규 · © 2026 김동규. All rights reserved.
 * tools.js가 이 파일의 부품(R·css·runtime·목록)을 가져다 함께 써요. runtime은 문자열로 슬라이드 안에 들어가므로 바깥 변수를 쓰지 않아요.
 * 소리는 모두 브라우저(Web Audio)로 만들어 내는 흉내 소리라 인터넷 없이도 나요.
 */
(function (root) {
  'use strict';
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const int = (v, d) => { const n = Math.round(+v); return isFinite(n) ? n : d; };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const arr = (v) => (Array.isArray(v) ? v : []);
  const str = (v, n) => String(v == null ? '' : v).slice(0, n || 40);
  const J = (o) => esc(JSON.stringify(o));
  const seg = (cls, list, on) => `<div class="seg2 ${cls}">${list.map((x, i) => `<button class="chip-btn${String(x[0]) === String(on) || (on == null && i === 0) ? ' on' : ''}" data-v="${esc(x[0])}">${esc(x[1])}</button>`).join('')}</div>`;
  const pick = (v, list, d) => (list.indexOf(v) >= 0 ? v : d);
  const SOLFA = ['도', '레', '미', '파', '솔', '라', '시'];
  const ICON_PLAY = '<svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>';
  const ICON_SPK = '<svg viewBox="0 0 24 24" width="40" height="40" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11"/></svg>';

  /* Claude에게 알려 주는 도구 목록 */
  const SPEC = [
    { tool: 'piano', name: '건반', set: 'octaves(1|2), names(solfa|hangul|letter|none 건반 위 이름), song[따라 칠 계이름 차례, 높은 음은 "도\'"], mark[색칠할 계이름]' },
    { tool: 'rhythm', name: '리듬 만들기·따라 치기', set: 'mode(make|echo), meter(2|3|4 한 마디 박 수), bpm(60~140), notes[처음 놓을 음표: q|h|dh|w|e2|s4|dq8|qr ...]' },
    { tool: 'metronome', name: '메트로놈', set: 'bpm(40~208), beats(2|3|4|6)' },
    { tool: 'janggu', name: '장구·국악 장단', set: 'jangdan(semachi|gutgeori|jajinmori|free), pattern[소박마다 "덩"|"쿵"|"덕"|"기덕"|"더러러러"|""](직접 줄 때), sub(한 박의 소박 수), bpm(40~120)' },
    { tool: 'solfege', name: '계이름 맞히기', set: 'mode(see|hear), range(1|2 옥타브), count(문제 수 5~20)' },
    { tool: 'instrument', name: '악기 소리', set: 'mode(listen|quiz), group(all|korean|western), items[악기 id: gayageum|haegeum|danso|janggu|kkwaenggwari|jing|piano|violin|flute|trumpet]' },
    { tool: 'dynamics', name: '셈여림·빠르기', set: 'mode(listen|quiz), tempo(adagio|andante|moderato|allegro)' },
    { tool: 'compose', name: '오선 작곡', set: 'meter(3|4), bars(2|4), scale(all|penta 5음 음계), notes[[계이름, 박]...](처음 놓을 가락, 높은 음은 "도\'")' },
    { tool: 'whiteboard', name: '판서', set: 'bg(plain|grid|lines|staff), title' },
    { tool: 'moon_phase', name: '달의 모양', set: 'day(1~30 음력 날짜), evening(true면 저녁 하늘 위치도)' },
    { tool: 'lens', name: '볼록 렌즈', set: 'mode(sun|object), compare(true면 평면 유리와 비교)' },
  ];
  const LIST = [
    ['piano', '건반', ['음악'], '<rect x="3.5" y="5" width="17" height="14" rx="2"/><path d="M8 5v14M12 5v14M16 5v14"/><path d="M6.5 5h3v7.5h-3zM14.5 5h3v7.5h-3z" fill="currentColor" stroke="none"/>'],
    ['rhythm', '리듬 만들기·따라 치기', ['음악'], '<ellipse cx="7" cy="17" rx="2.6" ry="2" transform="rotate(-20 7 17)" fill="currentColor"/><ellipse cx="16" cy="15" rx="2.6" ry="2" transform="rotate(-20 16 15)" fill="currentColor"/><path d="M9.4 16.3V5.5l9 -2.2v11"/>'],
    ['metronome', '메트로놈', ['음악'], '<path d="M9 3.5h6l4 17H5z"/><path d="M12 17.5 16.5 6"/><circle cx="14.6" cy="11" r="1.6" fill="currentColor"/>'],
    ['janggu', '장구·국악 장단', ['음악'], '<ellipse cx="5" cy="12" rx="2" ry="6"/><ellipse cx="19" cy="12" rx="2" ry="6"/><path d="M5 6c3.5 0 4.5 4 7 4s3.5-4 7-4M5 18c3.5 0 4.5-4 7-4s3.5 4 7 4"/>'],
    ['solfege', '계이름 맞히기', ['음악'], '<path d="M3.5 7h17M3.5 11h17M3.5 15h17"/><ellipse cx="13" cy="13" rx="2.6" ry="1.9" transform="rotate(-20 13 13)" fill="currentColor"/><path d="M15.4 12.4V4.5"/>'],
    ['instrument', '악기 소리', ['음악'], '<path d="M6 20.5c-2 0-2.5-2.5-1-3.5l9-9"/><path d="M13 5.5l2.5 2.5 3-3-2.5-2.5zM9 11l4 4"/><path d="M17.5 14.5a3 3 0 1 1 0 6"/>'],
    ['dynamics', '셈여림·빠르기', ['음악'], '<path d="M3.5 18.5h17"/><path d="M5 16.5v-2M9 16.5v-4.5M13 16.5v-7M17 16.5v-10"/>'],
    ['compose', '오선 작곡', ['음악'], '<path d="M3.5 6h17M3.5 10h17M3.5 14h17M3.5 18h17"/><ellipse cx="8" cy="16" rx="2.2" ry="1.7" fill="currentColor"/><ellipse cx="15" cy="12" rx="2.2" ry="1.7" fill="currentColor"/><path d="M10.2 15.5V8M17.2 11.5V4"/>'],
    ['whiteboard', '판서', ['공통'], '<rect x="3.5" y="4.5" width="17" height="12" rx="1.5"/><path d="M8 20.5l4-4 4 4"/><path d="M7 12.5c2-3 4 1 6-2s3 0 4-1"/>'],
    ['moon_phase', '달의 모양', ['과학'], '<path d="M15 4a8 8 0 1 0 5 13A7 7 0 0 1 15 4z"/>'],
    ['lens', '볼록 렌즈', ['과학'], '<path d="M12 3.5c2.5 3 2.5 14 0 17-2.5-3-2.5-14 0-17z"/><path d="M3.5 8h7M3.5 16h7M13.5 8l7 4-7 4"/>'],
  ];
  const CATALOG = LIST.map(([tool, name, subj]) => ({ tool, name, subj }));
  const ICONS = {}; LIST.forEach(([t, , , i]) => { ICONS[t] = i; });

  const SOLID_INST = [
    ['gayageum', '가야금', 'korean', '현악기'], ['haegeum', '해금', 'korean', '현악기'], ['danso', '단소', 'korean', '관악기'], ['janggu', '장구', 'korean', '타악기'],
    ['kkwaenggwari', '꽹과리', 'korean', '타악기'], ['jing', '징', 'korean', '타악기'], ['piano', '피아노', 'western', '건반 악기'], ['violin', '바이올린', 'western', '현악기'],
    ['flute', '플루트', 'western', '관악기'], ['trumpet', '트럼펫', 'western', '관악기'],
  ];
  /* 악기 그림 (그림자·광택이 있는 SVG, 120×120) */
  const INST_ART = {
    gayageum: `<defs><linearGradient id="gaW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D9A066"/><stop offset="1" stop-color="#9C5F2E"/></linearGradient></defs><ellipse cx="60" cy="104" rx="50" ry="6" fill="#191F28" opacity=".12"/><path d="M8 82 104 22c6-4 12 4 6 9L18 98c-8 5-16-10-10-16z" fill="url(#gaW)" stroke="#6B3E1C" stroke-width="2.5"/>${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${22 + i * 2} ${88 - i * 3.2} ${104 + i * 1.2} ${31 - i * 3.4}" stroke="#FFF6E5" stroke-width="1.6"/>`).join('')}${[0, 1, 2, 3, 4, 5].map((i) => `<path d="M${46 + i * 8} ${77 - i * 7}l-4 6 6 1z" fill="#F4E1C1" stroke="#8C5A2B" stroke-width="1.2"/>`).join('')}`,
    haegeum: `<ellipse cx="60" cy="108" rx="30" ry="5" fill="#191F28" opacity=".12"/><rect x="56" y="8" width="7" height="84" rx="3" fill="#8C5A2B"/><path d="M48 18h22" stroke="#6B3E1C" stroke-width="5" stroke-linecap="round"/><path d="M42 88h36l-4 18H46z" fill="#A86A33" stroke="#6B3E1C" stroke-width="2.5"/><ellipse cx="60" cy="88" rx="18" ry="5" fill="#C98A4B"/><path d="M58 20v66M62 20v66" stroke="#FFF6E5" stroke-width="1.4"/><path d="M20 66c20-10 60-20 90-12" stroke="#5B3A1C" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M22 70c20-10 60-20 88-12" stroke="#E9DCC5" stroke-width="1.6" fill="none"/>`,
    danso: `<ellipse cx="60" cy="110" rx="12" ry="4" fill="#191F28" opacity=".12"/><defs><linearGradient id="daW" x1="0" x2="1"><stop offset="0" stop-color="#C9A86A"/><stop offset=".45" stop-color="#F0DDA8"/><stop offset="1" stop-color="#A88648"/></linearGradient></defs><rect x="52" y="6" width="16" height="102" rx="7" fill="url(#daW)" stroke="#8A6A32" stroke-width="2"/><path d="M52 30h16M52 60h16M52 88h16" stroke="#8A6A32" stroke-width="2"/>${[40, 50, 70, 78].map((y) => `<circle cx="60" cy="${y}" r="2.8" fill="#4A3417"/>`).join('')}<path d="M54 8c2 4 10 4 12 0" stroke="#4A3417" stroke-width="2" fill="none"/>`,
    janggu: `<ellipse cx="60" cy="104" rx="52" ry="6" fill="#191F28" opacity=".12"/><path d="M16 34c16 0 28 18 44 18s28-18 44-18v50c-16 0-28-18-44-18S32 84 16 84z" fill="#C0392B" stroke="#7A1F14" stroke-width="2.5"/><path d="M24 40l12 38M36 44l12 30M48 50l12 18M72 50l-12 18M84 44l-12 30M96 40l-12 38" stroke="#F6C343" stroke-width="2"/><ellipse cx="16" cy="59" rx="9" ry="28" fill="#F7EEDC" stroke="#7A1F14" stroke-width="2.5"/><ellipse cx="104" cy="59" rx="9" ry="28" fill="#F7EEDC" stroke="#7A1F14" stroke-width="2.5"/><ellipse cx="14" cy="52" rx="3" ry="12" fill="#fff" opacity=".7"/>`,
    kkwaenggwari: `<ellipse cx="62" cy="104" rx="40" ry="6" fill="#191F28" opacity=".12"/><defs><radialGradient id="kkG" cx=".38" cy=".35" r=".7"><stop offset="0" stop-color="#FFF4C2"/><stop offset=".5" stop-color="#E2B33C"/><stop offset="1" stop-color="#A4741A"/></radialGradient></defs><circle cx="58" cy="56" r="38" fill="url(#kkG)" stroke="#8A5F12" stroke-width="2.5"/><circle cx="58" cy="56" r="28" fill="none" stroke="#B8862A" stroke-width="2"/><path d="M90 92l20 18" stroke="#6B3E1C" stroke-width="6" stroke-linecap="round"/><circle cx="88" cy="90" r="7" fill="#8C5A2B"/><path d="M30 20c-6-8 2-14 8-8" stroke="#C0392B" stroke-width="3" fill="none"/>`,
    jing: `<ellipse cx="60" cy="108" rx="42" ry="5" fill="#191F28" opacity=".12"/><defs><radialGradient id="jgG" cx=".4" cy=".38" r=".7"><stop offset="0" stop-color="#FFF1BE"/><stop offset=".55" stop-color="#D9A93A"/><stop offset="1" stop-color="#8F6414"/></radialGradient></defs><circle cx="60" cy="58" r="44" fill="url(#jgG)" stroke="#7A5410" stroke-width="2.5"/><circle cx="60" cy="58" r="34" fill="none" stroke="#A97B22" stroke-width="2"/><circle cx="60" cy="58" r="10" fill="#C99A35" opacity=".8"/><path d="M60 14V4" stroke="#C0392B" stroke-width="3"/>`,
    piano: `<ellipse cx="60" cy="108" rx="50" ry="5" fill="#191F28" opacity=".12"/><path d="M12 30c0-14 10-22 26-22h40c18 0 30 14 30 30v30H12z" fill="#1E2733"/><path d="M18 30c0-10 8-16 20-16h38" stroke="#4A5563" stroke-width="2" fill="none"/><rect x="10" y="68" width="100" height="24" rx="3" fill="#fff" stroke="#1E2733" stroke-width="3"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${20 + i * 10} 68v24" stroke="#1E2733" stroke-width="1.6"/>`).join('')}${[0, 1, 3, 4, 5, 7, 8].map((i) => `<rect x="${17 + i * 10}" y="68" width="6" height="14" fill="#1E2733"/>`).join('')}<path d="M18 92v14M102 92v14" stroke="#1E2733" stroke-width="5" stroke-linecap="round"/>`,
    violin: `<ellipse cx="60" cy="110" rx="26" ry="4" fill="#191F28" opacity=".12"/><defs><linearGradient id="vnG" x1="0" x2="1"><stop offset="0" stop-color="#8A3B12"/><stop offset=".5" stop-color="#D2752C"/><stop offset="1" stop-color="#7A3210"/></linearGradient></defs><path d="M60 44c-14 0-22 6-20 16 1 6 6 8 6 12s-8 6-8 14c0 12 10 20 22 20s22-8 22-20c0-8-8-10-8-14s5-6 6-12c2-10-6-16-20-16z" fill="url(#vnG)" stroke="#5A230A" stroke-width="2.2"/><rect x="57" y="8" width="6" height="40" rx="2" fill="#2B1A10"/><circle cx="60" cy="8" r="4" fill="#5A230A"/><path d="M50 70c2 3 2 6 0 9M70 70c-2 3-2 6 0 9" stroke="#2B1A10" stroke-width="2" fill="none"/><path d="M59 14v80M61 14v80" stroke="#F2E6D0" stroke-width="1"/><rect x="54" y="86" width="12" height="4" rx="1" fill="#2B1A10"/>`,
    flute: `<ellipse cx="60" cy="96" rx="52" ry="4" fill="#191F28" opacity=".12"/><defs><linearGradient id="flG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F7F9FB"/><stop offset=".5" stop-color="#C4CCD6"/><stop offset="1" stop-color="#8E99A6"/></linearGradient></defs><rect x="6" y="52" width="108" height="12" rx="6" fill="url(#flG)" stroke="#6B7684" stroke-width="2" transform="rotate(-14 60 58)"/>${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${40 + i * 10}" cy="${63 - i * 2.5}" r="3.4" fill="#E9EDF2" stroke="#6B7684" stroke-width="1.6"/>`).join('')}<ellipse cx="20" cy="70" rx="3" ry="2" fill="#4A5563" transform="rotate(-14 20 70)"/>`,
    trumpet: `<ellipse cx="60" cy="100" rx="50" ry="5" fill="#191F28" opacity=".12"/><defs><linearGradient id="tpG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFF0B5"/><stop offset=".5" stop-color="#E5B53A"/><stop offset="1" stop-color="#A57A12"/></linearGradient></defs><path d="M10 56h62l30-20v52L72 68H10z" fill="url(#tpG)" stroke="#8A6410" stroke-width="2.2"/><rect x="28" y="66" width="40" height="16" rx="8" fill="none" stroke="#C9971E" stroke-width="5"/>${[36, 46, 56].map((x) => `<rect x="${x}" y="40" width="6" height="18" rx="2" fill="#E5B53A" stroke="#8A6410" stroke-width="1.6"/><circle cx="${x + 3}" cy="38" r="4" fill="#F2F4F6" stroke="#8A6410" stroke-width="1.6"/>`).join('')}<rect x="4" y="57" width="8" height="10" rx="2" fill="#C9971E"/>`,
  };

  const R = {
    piano(s) {
      const oct = clamp(int(s.octaves, 2), 1, 2), names = pick(s.names === 'korean' ? 'hangul' : s.names, ['solfa', 'hangul', 'letter', 'none'], 'solfa');
      const song = arr(s.song).map((x) => str(x, 4)).filter((x) => /^(도|레|미|파|솔|라|시)'?$/.test(x)).slice(0, 40);
      const mark = arr(s.mark).map((x) => str(x, 4));
      return `<div class="pn" data-oct="${oct}" data-song="${J(song)}" data-mark="${J(mark)}">
          <div class="pn-top"><div class="pn-now"><b class="pn-big" aria-live="polite">♪</b><span class="sub pn-sub">건반을 눌러 소리를 내 보세요</span></div>
            <div class="pn-song"${song.length ? '' : ' hidden'}></div></div>
          <div class="pn-keys"></div>
          <div class="tw-foot">${seg('pn-names', [['solfa', '도레미'], ['hangul', '다라마'], ['letter', 'CDE'], ['none', '이름 끄기']], names)}
            <div class="row"><button class="chip-btn pn-rec" aria-pressed="false">녹음</button><button class="chip-btn pn-back" disabled>다시 듣기</button>${song.length ? '<button class="chip-btn pn-demo">들어 보기</button><button class="big-btn pn-follow">따라 치기</button>' : ''}</div></div></div>`;
    },
    rhythm(s) {
      const mode = pick(s.mode, ['make', 'echo'], 'make'), meter = clamp(int(s.meter, 4), 2, 4), bpm = clamp(int(s.bpm, 84), 60, 140);
      const notes = arr(s.notes).map((x) => str(x, 4)).filter((x) => /^(q|h|dh|w|e2|s4|dq8|qr)$/.test(x)).slice(0, 16);
      return `<div class="rh" data-meter="${meter}" data-notes="${J(notes)}">
          <div class="rh-head">${seg('rh-mode', [['make', '리듬 만들기'], ['echo', '듣고 따라 치기']], mode)}<div class="row rh-bpmrow"><span class="sub">빠르기</span><div class="stp rh-bpm" data-min="60" data-max="140"><button class="stp-b stp-m" aria-label="느리게">−</button><b class="stp-v">${bpm}</b><button class="stp-b stp-p" aria-label="빠르게">+</button></div></div></div>
          <div class="rh-stage"><svg class="rh-svg" viewBox="0 0 1600 300" role="img" aria-label="리듬 악보"></svg><div class="rh-count" aria-hidden="true"></div></div>
          <div class="rh-make"><div class="rh-pal"></div><div class="row"><button class="chip-btn rh-undo">되돌리기</button><button class="chip-btn rh-clear">지우기</button><button class="big-btn rh-play">${ICON_PLAY}<span>들어 보기</span></button></div></div>
          <div class="rh-echo" hidden><button class="rh-pad" aria-label="여기를 쳐요"><span>여기를 쳐요</span></button><div class="rh-side"><p class="key tw-state rh-say" aria-live="polite">문제 리듬을 먼저 들어 보세요</p><div class="row"><button class="chip-btn rh-show" aria-pressed="false">악보 보기</button><button class="chip-btn rh-new">새 리듬</button><button class="big-btn rh-listen">${ICON_SPK}<span>듣기</span></button><button class="big-btn rh-go">따라 치기</button></div></div></div></div>`;
    },
    metronome(s) {
      const bpm = clamp(int(s.bpm, 96), 40, 208), beats = pick(String(int(s.beats, 4)), ['2', '3', '4', '6'], '4');
      return `<div class="mt" data-bpm="${bpm}">
          <div class="mt-art"><svg class="mt-svg" viewBox="0 0 400 520" aria-hidden="true"></svg></div>
          <div class="mt-panel"><p class="mt-term"><b class="mt-it">Moderato</b><span class="mt-ko">보통 빠르게</span></p>
            <div class="mt-big"><button class="stp-b mt-m" aria-label="느리게">−</button><b class="mt-v" aria-live="polite">${bpm}</b><button class="stp-b mt-p" aria-label="빠르게">+</button></div>
            <p class="sub mt-unit">1분에 ${bpm}번 (♩=${bpm})</p>
            <div class="slider mt-sl"><input type="range" min="40" max="208" step="1" value="${bpm}" aria-label="빠르기"></div>
            <div class="mt-dots"></div>
            <div class="row mt-row">${seg('mt-beats', [['2', '2박'], ['3', '3박'], ['4', '4박'], ['6', '6박']], beats)}</div>
            <div class="row mt-row"><button class="chip-btn mt-tap">박에 맞춰 누르기</button><button class="big-btn mt-go">${ICON_PLAY}<span>시작</span></button></div></div></div>`;
    },
    janggu(s) {
      const jd = pick(s.jangdan, ['semachi', 'gutgeori', 'jajinmori', 'free'], 'semachi');
      const pat = arr(s.pattern).map((x) => pick(String(x), ['덩', '쿵', '덕', '기덕', '더러러러', ''], '')).slice(0, 24);
      return `<div class="jg" data-jd="${jd}" data-pat="${J(pat)}" data-sub="${clamp(int(s.sub, 3), 2, 4)}" data-bpm="${clamp(int(s.bpm, 0), 0, 120)}">
          <div class="jg-head">${seg('jg-jd', [['semachi', '세마치'], ['gutgeori', '굿거리'], ['jajinmori', '자진모리'], ['free', '직접 만들기']], jd)}<div class="row"><span class="sub">빠르기</span><div class="stp jg-bpm" data-min="40" data-max="120"><button class="stp-b stp-m" aria-label="느리게">−</button><b class="stp-v">66</b><button class="stp-b stp-p" aria-label="빠르게">+</button></div></div></div>
          <div class="jg-main"><div class="jg-art"><svg class="jg-svg" viewBox="0 0 760 360" aria-label="장구: 왼쪽 북편, 오른쪽 채편을 눌러 보세요"></svg><b class="jg-voc" aria-hidden="true"></b></div>
            <div class="jg-side"><div class="jg-hits">${[['덩', '양손'], ['쿵', '북편'], ['덕', '채편'], ['기덕', '채편 두 번'], ['더러러러', '채편 굴리기']].map(([k, n]) => `<button class="jg-hit" data-k="${k}"><b>${k}</b><span>${n}</span></button>`).join('')}</div></div></div>
          <div class="jg-grid" aria-label="장단 칸"></div>
          <div class="tw-foot"><p class="sub jg-say">칸의 구음을 보며 장단을 함께 쳐 보세요</p><div class="row"><button class="chip-btn jg-voice on" aria-pressed="true">구음 크게 보기</button><button class="big-btn jg-go">${ICON_PLAY}<span>장단 듣기</span></button></div></div></div>`;
    },
    solfege(s) {
      const mode = pick(s.mode, ['see', 'hear'], 'see');
      return `<div class="sf" data-range="${clamp(int(s.range, 1), 1, 2)}" data-count="${clamp(int(s.count, 10), 5, 20)}">
          <div class="sf-head">${seg('sf-mode', [['see', '보고 맞히기'], ['hear', '듣고 맞히기']], mode)}<div class="sf-score"><span class="sub">맞힌 수</span><b class="sf-ok">0</b><span class="sub sf-of">/ 10</span></div></div>
          <div class="sf-stage"><svg class="sf-svg" viewBox="0 0 1000 360" aria-label="오선"></svg><button class="big-btn sf-hear" hidden>${ICON_SPK}<span>다시 듣기</span></button></div>
          <div class="sf-ans">${SOLFA.map((n, i) => `<button class="sf-b" data-i="${i}">${n}</button>`).join('')}</div>
          <p class="key tw-state sf-say" aria-live="polite"></p></div>`;
    },
    instrument(s) {
      const mode = pick(s.mode, ['listen', 'quiz'], 'listen'), group = pick(s.group, ['all', 'korean', 'western'], 'all');
      let ids = arr(s.items).map((x) => str(x, 16)).filter((x) => SOLID_INST.some((i) => i[0] === x));
      if (ids.length < 3) ids = SOLID_INST.map((i) => i[0]);
      const cards = SOLID_INST.filter((i) => ids.indexOf(i[0]) >= 0).map(([id, name, g, fam]) => `<button class="is-card" data-id="${id}" data-g="${g}"><svg viewBox="0 0 120 120" aria-hidden="true">${INST_ART[id]}</svg><b>${name}</b><span class="is-tag ${g}">${g === 'korean' ? '국악기' : '서양 악기'} · ${fam}</span></button>`).join('');
      return `<div class="is" data-mode="${mode}">
          <div class="is-head">${seg('is-mode', [['listen', '눌러서 들어 보기'], ['quiz', '소리 듣고 맞히기']], mode)}${seg('is-g', [['all', '모두'], ['korean', '국악기'], ['western', '서양 악기']], group)}</div>
          <div class="is-grid">${cards}</div>
          <div class="tw-foot"><p class="key tw-state is-say" aria-live="polite">악기를 눌러 소리를 들어 보세요</p><div class="row"><span class="sub is-note">컴퓨터로 흉내 낸 소리예요</span><button class="big-btn is-play" hidden>${ICON_SPK}<span>문제 듣기</span></button></div></div></div>`;
    },
    dynamics(s) {
      const mode = pick(s.mode, ['listen', 'quiz'], 'listen'), tempo = pick(s.tempo, ['adagio', 'andante', 'moderato', 'allegro'], 'moderato');
      const DY = [['pp', '피아니시모', '매우 여리게'], ['p', '피아노', '여리게'], ['mp', '메조피아노', '조금 여리게'], ['mf', '메조포르테', '조금 세게'], ['f', '포르테', '세게'], ['ff', '포르티시모', '매우 세게'], ['cresc', '크레셴도', '점점 세게'], ['decresc', '데크레셴도', '점점 여리게']];
      return `<div class="dy" data-mode="${mode}">
          <div class="dy-head">${seg('dy-mode', [['listen', '눌러서 들어 보기'], ['quiz', '듣고 맞히기']], mode)}${seg('dy-tempo', [['adagio', '아다지오 · 느리게'], ['andante', '안단테 · 조금 느리게'], ['moderato', '모데라토 · 보통 빠르게'], ['allegro', '알레그로 · 빠르게']], tempo)}</div>
          <div class="dy-main"><div class="dy-meter"><svg class="dy-svg" viewBox="0 0 640 360" aria-hidden="true"></svg><p class="dy-now"><b class="dy-sym">mf</b><span class="dy-name">메조포르테 · 조금 세게</span></p></div>
            <div class="dy-cards">${DY.map(([k, n, m]) => `<button class="dy-c" data-k="${k}"><b class="dy-g">${k === 'cresc' ? '<svg viewBox="0 0 80 30"><path d="M76 4 4 15l72 11" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>' : k === 'decresc' ? '<svg viewBox="0 0 80 30"><path d="M4 4l72 11L4 26" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>' : k}</b><span>${n}</span><small>${m}</small></button>`).join('')}</div></div>
          <div class="tw-foot"><p class="key tw-state dy-say" aria-live="polite">기호를 눌러 가락을 들어 보세요</p><div class="row"><button class="big-btn dy-play" hidden>${ICON_SPK}<span>문제 듣기</span></button></div></div></div>`;
    },
    compose(s) {
      const meter = pick(String(int(s.meter, 4)), ['3', '4'], '4'), bars = pick(String(int(s.bars, 2)), ['2', '4'], '2'), scale = pick(s.scale, ['all', 'penta'], 'all');
      const notes = arr(s.notes).map((x) => (Array.isArray(x) ? [str(x[0], 4), +x[1]] : null)).filter((x) => x && (/^(도|레|미|파|솔|라|시)'?$/.test(x[0]) || x[0] === '쉼') && [0.5, 1, 2, 3, 4].indexOf(x[1]) >= 0).slice(0, 32);
      return `<div class="cp" data-meter="${meter}" data-bars="${bars}" data-notes="${J(notes)}">
          <div class="cp-head"><div class="cp-pal"></div>${seg('cp-scale', [['all', '모든 음'], ['penta', '5음 음계']], scale)}</div>
          <div class="cp-stage"><svg class="cp-svg" viewBox="0 0 1700 340" aria-label="오선: 줄과 칸을 눌러 음표를 놓아요"></svg></div>
          <div class="tw-foot"><p class="key tw-state cp-say" aria-live="polite">음표를 고르고 오선을 눌러 가락을 지어요</p><div class="row"><button class="chip-btn cp-name" aria-pressed="true">계이름 보기</button><button class="chip-btn cp-undo">되돌리기</button><button class="chip-btn cp-clear">지우기</button><button class="big-btn cp-play">${ICON_PLAY}<span>연주하기</span></button></div></div></div>`;
    },
    whiteboard(s) {
      const bg = pick(s.bg, ['plain', 'grid', 'lines', 'staff'], 'plain');
      const cols = ['#191F28', '#F04452', '#3182F6', '#03B26C', '#FF9F43', '#8B5CF6', '#8B5E3C'];
      return `<div class="wb" data-bg="${bg}">
          <div class="wb-bar"><div class="wb-cols">${cols.map((c, i) => `<button class="wb-c${i ? '' : ' on'}" data-c="${c}" style="--c:${c}" aria-label="펜 색 ${i + 1}"></button>`).join('')}</div>
            <div class="wb-ws">${[6, 12, 22].map((w, i) => `<button class="wb-w${i === 1 ? ' on' : ''}" data-w="${w}" aria-label="굵기 ${i + 1}"><i style="width:${w + 4}px;height:${w + 4}px"></i></button>`).join('')}<button class="wb-w wb-er" data-w="er" aria-label="지우개"><svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 19.5h11M4.8 14.7l8.6-8.6a2 2 0 0 1 2.8 0l2.7 2.7a2 2 0 0 1 0 2.8l-7.5 7.5a2 2 0 0 1-1.4.6H8.3a2 2 0 0 1-1.4-.6l-2.1-2.1a1.6 1.6 0 0 1 0-2.3z"/><path d="M9.5 10l6 6"/></svg></button></div>
            ${seg('wb-bg', [['plain', '빈 판'], ['grid', '모눈'], ['lines', '줄'], ['staff', '오선']], bg)}
            <div class="wb-ws"><button class="wb-w wb-undo" aria-label="되돌리기"><svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/></svg></button><button class="wb-w wb-clear" aria-label="모두 지우기"><svg viewBox="0 0 24 24" width="38" height="38" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"/></svg></button></div></div>
          <div class="wb-board"><canvas class="wb-cv"></canvas><p class="wb-hint">손가락이나 펜으로 써 보세요. 여러 명이 함께 써도 돼요</p></div></div>`;
    },
    moon_phase(s) {
      const day = clamp(int(s.day, 3), 1, 30);
      return `<div class="mp" data-day="${day}" data-eve="${s.evening === false ? 0 : 1}">
          <div class="mp-main"><div class="mp-orbit"><svg class="mp-osvg" viewBox="0 0 560 560" aria-hidden="true"></svg><p class="sub mp-cap">위에서 본 지구와 달 (햇빛은 오른쪽에서 와요)</p></div>
            <div class="mp-look"><svg class="mp-lsvg" viewBox="0 0 400 400" aria-hidden="true"></svg><p class="mp-name" aria-live="polite"><b class="mp-n">초승달</b><span class="mp-d">음력 3일 무렵</span></p></div>
            <div class="mp-sky"><svg class="mp-ssvg" viewBox="0 0 420 300" aria-hidden="true"></svg><p class="sub mp-scap">저녁 7시 무렵 하늘</p></div></div>
          <div class="slider mp-sl"><span class="sub">음력</span><input type="range" min="1" max="30" step="1" value="${day}" aria-label="음력 날짜"><b class="key mp-v">${day}일</b></div>
          <div class="seg2 mp-jump">${[[3, '초승달'], [7, '상현달'], [15, '보름달'], [22, '하현달'], [27, '그믐달']].map(([d, n]) => `<button class="chip-btn" data-d="${d}">${n}</button>`).join('')}<button class="chip-btn mp-play" aria-pressed="false">한 달 흐르기</button></div></div>`;
    },
    lens(s) {
      const mode = pick(s.mode, ['sun', 'object'], 'sun');
      return `<div class="ln" data-mode="${mode}" data-cmp="${s.compare === false ? 0 : 1}">
          <div class="ln-head">${seg('ln-mode', [['sun', '햇빛 모으기'], ['object', '물체 보기']], mode)}${seg('ln-kind', [['lens', '볼록 렌즈'], ['glass', '평면 유리']], 'lens')}</div>
          <div class="ln-stage"><svg class="ln-svg" viewBox="0 0 1600 560" aria-hidden="true"></svg></div>
          <div class="slider ln-sl"><span class="sub ln-a">렌즈 가까이</span><input type="range" min="0" max="100" step="1" value="30" aria-label="거리"><span class="sub ln-b">멀리</span></div>
          <p class="key tw-state ln-say" aria-live="polite"></p></div>`;
    },
  };

  /* ---------- 모양 ---------- */
  function css() {
    return `
/* 도구 더하기 2: 음악·판서·달·렌즈 (1.8.0) */
.tw .pn,.tw .rh,.tw .mt,.tw .jg,.tw .sf,.tw .is,.tw .dy,.tw .cp,.tw .wb,.tw .mp,.tw .ln{flex:1;min-height:0;display:flex;flex-direction:column;gap:20px}
.tw .sub{font-size:30px;color:var(--sub)}
.big-btn svg{flex:none}.big-btn span{white-space:nowrap}
.tw .big-btn:has(svg){display:inline-flex;align-items:center;gap:12px}
/* 건반 */
.pn-top{display:flex;align-items:center;gap:28px;min-height:96px}
.pn-now{display:flex;align-items:center;gap:16px;flex:none;width:460px}.pn-sub{flex:1;min-width:0;font-size:28px;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.pn-big{font-family:'Do Hyeon';font-weight:400;font-size:84px;line-height:1;color:var(--point);min-width:120px}
.pn-song{flex:1;min-width:0;display:flex;gap:10px;flex-wrap:wrap;align-items:center}
.pn-song i{font-style:normal;font-family:'Do Hyeon';font-size:36px;min-width:64px;height:64px;padding:0 10px;border-radius:18px;display:grid;place-items:center;background:var(--face);color:var(--sub);box-shadow:inset 0 -4px 0 rgba(25,31,40,.08)}
.pn-song i.done{background:var(--soft);color:var(--point)}
.pn-song i.next{background:var(--point);color:#fff;transform:translateY(-4px);box-shadow:0 8px 18px -6px var(--point)}
.pn-keys{flex:1;min-height:200px;position:relative;display:flex;touch-action:none;user-select:none;-webkit-user-select:none;padding:14px 14px 22px;border-radius:32px;background:linear-gradient(#2B323C,#1B2027);box-shadow:0 18px 40px -18px rgba(25,31,40,.55),inset 0 2px 0 rgba(255,255,255,.08)}
.pn-w{flex:1;position:relative;margin:0 3px;border-radius:0 0 18px 18px;background:linear-gradient(#FFFFFF 0%,#F7F8FA 80%,#E7EAEE 100%);box-shadow:inset 0 -14px 0 #DDE2E8,0 6px 0 #9AA4B0;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;padding-bottom:30px;transition:transform .06s,box-shadow .06s;cursor:pointer}
.pn-w.down,.pn-w.mark.down{transform:translateY(5px);box-shadow:inset 0 -6px 0 #DDE2E8,0 1px 0 #9AA4B0;background:linear-gradient(#FFFFFF,var(--soft))}
.pn-w.mark{background:linear-gradient(#fff 0%,var(--soft) 100%)}
.pn-w.hint{box-shadow:inset 0 -14px 0 var(--point),0 6px 0 #9AA4B0}
.pn-w b{font-family:'Do Hyeon';font-weight:400;font-size:40px;color:var(--ink);line-height:1}
.pn-w.mark b,.pn-w.hint b{color:var(--point)}
.pn-w small{font-family:'Do Hyeon';font-size:22px;color:#9AA4B0;margin-top:6px}
.pn-b{position:absolute;top:14px;height:58%;border-radius:0 0 12px 12px;background:linear-gradient(#4A5360,#1E242C 70%,#11151A);box-shadow:inset 0 -10px 0 #2A313B,0 6px 10px rgba(0,0,0,.35);z-index:2;cursor:pointer;transition:transform .06s,box-shadow .06s}
.pn-b.down{transform:translateY(4px);box-shadow:inset 0 -4px 0 #2A313B,0 2px 4px rgba(0,0,0,.35);background:linear-gradient(#5A6470,var(--point))}
.pn-b.hint{box-shadow:inset 0 -10px 0 var(--point),0 6px 10px rgba(0,0,0,.35)}
.pn-names .chip-btn{font-size:30px}
.pn-rec.on{background:#F04452;border-color:#F04452;color:#fff}
/* 리듬 */
.tw [hidden]{display:none!important}
.rh-head,.jg-head,.sf-head,.is-head,.dy-head,.cp-head,.ln-head{display:flex;align-items:center;justify-content:space-between;gap:20px;flex-wrap:wrap}
.rh-stage,.sf-stage,.cp-stage,.ln-stage{flex:1;min-height:0;position:relative;border-radius:32px;background:linear-gradient(#FFFFFF,#F8F9FB);box-shadow:0 1px 0 #fff inset,0 0 0 2px var(--line),0 18px 36px -24px rgba(25,31,40,.45);display:flex;align-items:center;justify-content:center;overflow:hidden}
.rh-svg,.sf-svg,.cp-svg,.ln-svg{width:100%;height:100%;display:block}
.rh-count{position:absolute;inset:0;display:grid;place-items:center;font-family:'Do Hyeon';font-size:200px;color:var(--point);pointer-events:none;opacity:0;text-shadow:0 10px 30px rgba(25,31,40,.15)}
.rh-count.on{opacity:1;animation:pop .3s}
.rh-make{display:flex;justify-content:space-between;align-items:center;gap:20px;flex-wrap:wrap}
.rh-pal,.cp-pal{display:flex;gap:12px;flex-wrap:wrap}
.nb{min-width:96px;height:88px;border:0;border-radius:22px;background:#fff;box-shadow:0 0 0 2px var(--line) inset,0 6px 0 #D5DAE0;display:grid;place-items:center;padding:0 12px;cursor:pointer;transition:transform .08s,box-shadow .08s}
.nb svg{height:64px;width:auto;color:var(--ink)}
.nb:active{transform:translateY(4px);box-shadow:0 0 0 2px var(--line) inset,0 2px 0 #D5DAE0}
.nb.on{background:var(--soft);box-shadow:0 0 0 4px var(--point) inset,0 6px 0 var(--point)}.nb.on svg{color:var(--point)}
.nb[disabled]{opacity:.35}
.rh-echo{display:flex;gap:24px;align-items:stretch;min-height:220px}
.rh-pad{flex:1;min-width:0;border:0;border-radius:36px;background:radial-gradient(circle at 50% 35%,#fff,var(--soft));box-shadow:0 0 0 4px var(--point) inset,0 12px 0 var(--point),0 26px 40px -20px var(--point);font-family:'Do Hyeon';font-size:56px;color:var(--point);touch-action:none;cursor:pointer;transition:transform .05s,box-shadow .05s}
.rh-pad.hit{transform:scale(.985);box-shadow:0 0 0 4px var(--point) inset,0 4px 0 var(--point)}
.rh-side{flex:1.4;min-width:0;display:flex;flex-direction:column;justify-content:space-between;gap:16px}
.rh-side .row{justify-content:flex-end}
.rh-bpmrow{gap:12px}
/* 메트로놈 */
.mt{flex-direction:row!important;align-items:stretch}
.mt-art{flex:0 0 38%;min-width:0;display:flex;align-items:center;justify-content:center;border-radius:36px;background:radial-gradient(circle at 50% 30%,#FFFFFF,#EEF1F4);box-shadow:inset 0 0 0 2px var(--line),0 18px 36px -24px rgba(25,31,40,.45)}
.mt-svg{height:100%;max-height:600px;width:auto;max-width:100%}
.mt-panel{flex:1;min-width:0;display:flex;flex-direction:column;justify-content:center;gap:18px}
.mt-term{margin:0;display:flex;align-items:baseline;gap:20px}
.mt-it{font-family:'Do Hyeon';font-weight:400;font-size:64px;color:var(--point);font-style:italic}
.mt-ko{font-size:40px;color:var(--ink)}
.mt-big{display:flex;align-items:center;gap:24px}
.mt-v{font-family:'Do Hyeon';font-weight:400;font-size:132px;line-height:1;min-width:250px;text-align:center;letter-spacing:-2px}
.mt-big .stp-b{width:96px;height:96px;font-size:60px;border-radius:26px}
.mt-unit{margin:0}
.mt-sl input{width:100%}
.mt-dots{display:flex;gap:18px;min-height:56px;align-items:center}
.mt-dots i{width:48px;height:48px;border-radius:50%;background:var(--face);box-shadow:inset 0 -4px 0 rgba(25,31,40,.1);transition:transform .08s,background .08s}
.mt-dots i.acc{width:56px;height:56px}
.mt-dots i.on{background:var(--point);transform:scale(1.18);box-shadow:0 8px 18px -6px var(--point)}
.mt-row{justify-content:flex-start}
.mt-tap.hit{background:var(--soft)}
/* 장구 */
.jg-head .row{gap:12px}
.jg-grid{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:8px;padding:10px;border-radius:26px;background:#F2EEE6;box-shadow:inset 0 0 0 2px #E3DCCE}
.jg-c{height:104px;border:0;border-radius:16px;background:#FFFDF8;box-shadow:inset 0 -4px 0 #E8E1D2;font-family:'Do Hyeon';font-size:38px;color:#5B4A35;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:0;cursor:pointer;transition:transform .08s,background .08s}
.jg-c small{font-size:20px;color:#B3A58D;font-family:'Gowun Dodum'}
.jg-c.beat{box-shadow:inset 0 -4px 0 #E8E1D2,inset 4px 0 0 #C9B99A}
.jg-c.now{background:var(--point);color:#fff;transform:translateY(-4px);box-shadow:0 10px 20px -8px var(--point)}
.jg-c.now small{color:#fff}
.jg-c:empty{color:transparent}
.jg-c[data-k=""]::before{content:'·';color:#C9B99A;font-size:44px}
.jg-c.now[data-k=""]::before{color:#fff}
.jg-main{flex:1;min-height:0;display:flex;gap:24px;align-items:stretch}
.jg-art{flex:1;min-width:0;display:flex;align-items:center;justify-content:center;border-radius:32px;background:radial-gradient(circle at 50% 40%,#FFFFFF,#F3EEE5);box-shadow:inset 0 0 0 2px #E3DCCE,0 18px 36px -24px rgba(91,74,53,.5)}
.jg-art{position:relative}.jg-voc{position:absolute;left:50%;top:46%;transform:translate(-50%,-50%);font-family:'Do Hyeon';font-weight:400;font-size:150px;line-height:1;color:var(--point);-webkit-text-stroke:14px #fff;paint-order:stroke fill;text-shadow:0 10px 24px rgba(91,74,53,.35);pointer-events:none;opacity:0;transition:opacity .15s;white-space:nowrap}.jg-voc.on{opacity:1}
.jg-svg{width:100%;height:100%;max-height:420px;touch-action:manipulation}
.jg-svg .hitz{cursor:pointer}
.jg-side{flex:0 0 520px;display:flex;flex-direction:column;justify-content:center;gap:16px}
.jg-hits{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:14px}.jg-hit{grid-column:span 2}.jg-hit:nth-child(n+4){grid-column:span 3}
.jg-hit{min-height:92px;padding:0 8px;border:0;border-radius:24px;background:#fff;box-shadow:inset 0 0 0 2px #E3DCCE,0 6px 0 #D9CDB5;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:2px;cursor:pointer;transition:transform .06s,box-shadow .06s}
.jg-hit b{font-family:'Do Hyeon';font-weight:400;font-size:44px;color:#5B4A35}
.jg-hit span{font-size:22px;color:#9C8B70;white-space:nowrap}
.jg-hit.down{transform:translateY(5px);box-shadow:inset 0 0 0 2px var(--point),0 1px 0 #D9CDB5;background:var(--soft)}
.jg-say{margin:0;min-width:0}
/* 계이름 */
.sf-score{display:flex;align-items:baseline;gap:10px}.sf-ok{font-family:'Do Hyeon';font-weight:400;font-size:64px;color:var(--point)}
.sf-hear{position:absolute;right:28px;bottom:24px}
.sf-ans{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:14px}
.sf-b{height:112px;border:0;border-radius:26px;font-family:'Do Hyeon';font-size:56px;color:#fff;cursor:pointer;box-shadow:0 8px 0 rgba(0,0,0,.18),inset 0 2px 0 rgba(255,255,255,.35);transition:transform .08s,box-shadow .08s}
.sf-b:nth-child(1){background:#F04452}.sf-b:nth-child(2){background:#FF8A3D}.sf-b:nth-child(3){background:#F2B705}.sf-b:nth-child(4){background:#03B26C}.sf-b:nth-child(5){background:#3182F6}.sf-b:nth-child(6){background:#5B5FE8}.sf-b:nth-child(7){background:#9B51E0}
.sf-b:active{transform:translateY(5px);box-shadow:0 3px 0 rgba(0,0,0,.18)}
.sf-b.ok-pick{animation:pop .35s;outline:6px solid var(--ink);outline-offset:3px}
.sf-b.bad-pick{animation:shake .4s;opacity:.45}
.sf-say{text-align:center}
/* 악기 */
.is-grid{flex:1;min-height:0;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:16px}
.is-card{min-height:0;border:0;border-radius:28px;background:linear-gradient(#FFFFFF,#F7F8FA);box-shadow:inset 0 0 0 2px var(--line),0 8px 0 #E1E5EA,0 18px 30px -22px rgba(25,31,40,.5);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:10px;cursor:pointer;transition:transform .08s,box-shadow .12s}
.is-card{display:grid;grid-template-columns:auto minmax(0,1fr);grid-template-rows:1fr 1fr;column-gap:12px;row-gap:2px;align-items:center;justify-items:start;text-align:left;padding:10px 18px 10px 12px}
.is-card svg{grid-row:1/3;height:100%;max-height:132px;min-height:72px;width:auto;aspect-ratio:1}
.is-card b{align-self:end}.is-card .is-tag{align-self:start}
.is-card b{font-family:'Do Hyeon';font-weight:400;font-size:40px;line-height:1.1}
.is-tag{font-size:20px;color:var(--sub)}
.is-tag.korean{color:#B4552B}
.is-card.play{transform:translateY(-6px);box-shadow:inset 0 0 0 4px var(--point),0 12px 0 var(--point),0 26px 40px -20px var(--point)}
.is-card.play svg{animation:wob .5s ease-in-out infinite alternate}
.is-card.ok-pick{box-shadow:inset 0 0 0 6px var(--ok),0 8px 0 var(--ok)}.is-card.bad-pick{animation:shake .4s;opacity:.5}
.is-card[hidden]{display:none}
.is.quiz .is-tag{visibility:visible}
@keyframes wob{from{transform:rotate(-3deg)}to{transform:rotate(3deg)}}
/* 셈여림 */
.dy-tempo .chip-btn{font-size:30px}
.dy-main{flex:1;min-height:0;display:flex;gap:24px}
.dy-meter{flex:0 0 40%;min-width:0;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:32px;background:linear-gradient(#FFFFFF,#F6F7F9);box-shadow:inset 0 0 0 2px var(--line),0 18px 36px -24px rgba(25,31,40,.45);padding:10px 20px}
.dy-svg{width:100%;flex:1;min-height:0}
.dy-now{margin:0;display:flex;align-items:baseline;gap:18px}
.dy-sym{font-family:'Times New Roman',serif;font-style:italic;font-weight:700;font-size:64px;color:var(--point)}
.dy-name{font-size:32px}
.dy-cards{flex:1;min-width:0;display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:14px}
.dy-c{min-height:0;border:0;border-radius:24px;background:linear-gradient(#FFFFFF,#F7F8FA);box-shadow:inset 0 0 0 2px var(--line),0 6px 0 #E1E5EA;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;cursor:pointer;transition:transform .08s,box-shadow .1s;padding:6px}
.dy-g{font-family:'Times New Roman',serif;font-style:italic;font-weight:700;font-size:58px;line-height:1;color:var(--ink);height:66px;display:flex;align-items:center}
.dy-g svg{width:96px;height:40px}
.dy-c span{font-family:'Do Hyeon';font-size:28px}.dy-c small{font-size:22px;color:var(--sub)}
.dy-c.play{transform:translateY(-5px);box-shadow:inset 0 0 0 4px var(--point),0 10px 0 var(--point)}
.dy-c.play .dy-g{color:var(--point)}
.dy-c.ok-pick{box-shadow:inset 0 0 0 6px var(--ok),0 6px 0 var(--ok)}.dy-c.bad-pick{animation:shake .4s;opacity:.5}
/* 작곡 */
.cp-pal .nb{min-width:88px;height:84px}
.cp-svg .slot{cursor:pointer}
.cp-svg .slot:hover rect{fill:var(--soft)}
/* 판서 */
.wb-bar{display:flex;align-items:center;gap:14px;flex-wrap:wrap}
.wb-cols,.wb-ws{display:flex;gap:10px;align-items:center;padding:8px;border-radius:24px;background:var(--face);box-shadow:inset 0 0 0 2px var(--line)}
.wb-c{width:60px;height:60px;border-radius:50%;border:0;background:var(--c);box-shadow:inset 0 -5px 0 rgba(0,0,0,.18),0 0 0 4px #fff;cursor:pointer;transition:transform .08s}
.wb-pc{background:var(--point);--c:var(--point)}
.wb-c.on{transform:scale(1.12);box-shadow:inset 0 -5px 0 rgba(0,0,0,.18),0 0 0 4px #fff,0 0 0 8px var(--c)}
.wb-w{width:72px;height:64px;border:0;border-radius:18px;background:#fff;display:grid;place-items:center;cursor:pointer;color:var(--ink)}
.wb-w i{display:block;border-radius:50%;background:var(--ink)}
.wb-w.on{background:var(--soft);box-shadow:inset 0 0 0 4px var(--point)}.wb-w.on i{background:var(--point)}.wb-w.on{color:var(--point)}
.wb-bg .chip-btn{font-size:30px}
.wb-board{flex:1;min-height:0;position:relative;border-radius:28px;background:#fff;box-shadow:inset 0 0 0 3px var(--line),0 18px 36px -24px rgba(25,31,40,.45);overflow:hidden;touch-action:none}
.wb-board[data-bg=grid]{background:linear-gradient(90deg,transparent 47px,#E5E8EB 47px,#E5E8EB 48px) 0 0/48px 48px,#fff linear-gradient(transparent 47px,#E5E8EB 47px,#E5E8EB 48px) 0 0/48px 48px}
.wb-board[data-bg=lines]{background:#fff repeating-linear-gradient(transparent 0 95px,#D5DAE0 95px 97px)}
.wb-board[data-bg=staff]{background:#fff repeating-linear-gradient(transparent 0 40px,#9AA4B0 40px 43px,transparent 43px 64px,#9AA4B0 64px 67px,transparent 67px 88px,#9AA4B0 88px 91px,transparent 91px 112px,#9AA4B0 112px 115px,transparent 115px 136px,#9AA4B0 136px 139px,transparent 139px 220px)}
.wb-cv{position:absolute;inset:0;width:100%;height:100%;cursor:crosshair}
.wb-hint{position:absolute;left:0;right:0;top:50%;transform:translateY(-50%);text-align:center;margin:0;font-size:40px;color:#B0B8C1;pointer-events:none;transition:opacity .3s}
.wb-board.used .wb-hint{opacity:0}
/* 달 */
.mp-main{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1.1fr) minmax(0,1fr) minmax(0,1fr);gap:20px}
.mp-orbit,.mp-look,.mp-sky{min-width:0;min-height:0;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:32px;padding:14px;gap:6px}
.mp-orbit{background:linear-gradient(270deg,rgba(255,211,107,.22),rgba(255,211,107,0) 42%),radial-gradient(circle at 50% 50%,#1D2B4A,#0E1626);box-shadow:0 18px 36px -24px rgba(14,22,38,.8)}
.mp-look{background:radial-gradient(circle at 50% 45%,#22304F,#0B1220);box-shadow:0 18px 36px -24px rgba(14,22,38,.8)}
.mp-sky{background:linear-gradient(#1E2F5C 0%,#5C5F96 55%,#F2A66B 100%);box-shadow:0 18px 36px -24px rgba(14,22,38,.8)}
.mp-osvg,.mp-lsvg,.mp-ssvg{flex:1;min-height:0;width:100%}
.mp-cap,.mp-scap{margin:0;font-size:24px!important;color:#C9D2E3!important;text-align:center}
.mp-name{margin:0;display:flex;align-items:baseline;justify-content:center;flex-wrap:wrap;gap:4px 14px;color:#fff;text-align:center}
.mp-n{font-family:'Do Hyeon';font-weight:400;font-size:52px;color:#FFE27A}
.mp-d{font-size:28px;color:#C9D2E3}
.mp-sl{display:flex;align-items:center;gap:20px}.mp-sl input{flex:1}
.mp-v{min-width:110px;font-size:44px}
.mp-jump .chip-btn{font-size:32px}
/* 렌즈 */
.ln-sl{display:flex;align-items:center;gap:20px}.ln-sl input{flex:1}
.ln-say{text-align:center}
/* 세로로 든 화면 */
#stage.tall .mt{flex-direction:column!important}#stage.tall .mt-art{flex:0 0 380px}
#stage.tall .jg-main,#stage.tall .dy-main{flex-direction:column}#stage.tall .jg-side{flex:none}#stage.tall .jg-art{flex:1 1 0;min-height:0}#stage.tall .dy-meter{flex:0 0 380px;min-height:0;overflow:hidden}#stage.tall .dy-cards{flex:1 1 0;min-height:0}
#stage.tall .is-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
#stage.tall .mp-main{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr) minmax(0,1fr)}#stage.tall .mp-orbit{grid-column:1/3}
#stage.tall .sf-ans{grid-template-columns:repeat(4,minmax(0,1fr))}
#stage.tall .rh-echo{flex-direction:column}#stage.tall .pn-now{width:auto;min-width:0}
#stage.tall .jg-grid{grid-auto-flow:row;grid-template-columns:repeat(6,minmax(0,1fr))}
@media (prefers-reduced-motion:reduce){.is-card.play svg{animation:none}}
/* ===== v1.8.0 공통 입체감: 모든 도구의 버튼·슬라이더·조절기 ===== */
.tw .big-btn{display:inline-flex;align-items:center;justify-content:center;gap:14px;background:var(--point);background:linear-gradient(180deg,color-mix(in srgb,var(--point) 84%,#fff),var(--point) 70%);box-shadow:0 7px 0 rgba(0,0,0,.22),0 16px 26px -12px rgba(25,31,40,.5);box-shadow:0 7px 0 color-mix(in srgb,var(--point) 62%,#000),0 16px 26px -12px rgba(25,31,40,.5);transition:transform .08s,box-shadow .08s;margin-bottom:7px;cursor:pointer}
.tw .big-btn svg{width:46px;height:46px;flex:none}
.tw .big-btn:active{transform:translateY(5px);box-shadow:0 2px 0 rgba(0,0,0,.22),0 6px 12px -8px rgba(25,31,40,.5);box-shadow:0 2px 0 color-mix(in srgb,var(--point) 62%,#000),0 6px 12px -8px rgba(25,31,40,.5)}
.tw .big-btn.ghost{background:linear-gradient(#fff,#F2F4F6);color:var(--ink);box-shadow:inset 0 0 0 2px var(--line),0 7px 0 #D5DAE0,0 14px 22px -14px rgba(25,31,40,.4)}
.tw .big-btn.ghost:active{box-shadow:inset 0 0 0 2px var(--line),0 2px 0 #D5DAE0}
.tw .big-btn:disabled{transform:none;box-shadow:none}
.tw .chip-btn{border:0;background:linear-gradient(#fff,#F7F8FA);box-shadow:inset 0 0 0 3px var(--line),0 6px 0 #DDE2E8,0 12px 18px -14px rgba(25,31,40,.4);transition:transform .08s,box-shadow .08s,background .15s,color .15s;margin-bottom:6px;cursor:pointer}
.tw .chip-btn:active{transform:translateY(4px);box-shadow:inset 0 0 0 3px var(--line),0 2px 0 #DDE2E8}
.tw .chip-btn.on{background:var(--soft);color:var(--point);box-shadow:inset 0 0 0 4px var(--point),0 6px 0 var(--point),0 12px 18px -12px rgba(25,31,40,.4)}
.tw .chip-btn:disabled{opacity:.4;transform:none}
.tw .stp{box-shadow:inset 0 2px 4px rgba(25,31,40,.08)}
.tw .stp-b{box-shadow:inset 0 0 0 2px var(--line),0 5px 0 #D5DAE0;transition:transform .08s,box-shadow .08s;cursor:pointer}
.tw .stp-b:active{transform:translateY(4px);box-shadow:inset 0 0 0 2px var(--line),0 1px 0 #D5DAE0}
.tw input[type=range]{-webkit-appearance:none;appearance:none;background:transparent;height:72px;min-width:0;cursor:pointer}
.tw input[type=range]:focus{outline:none}
.tw input[type=range]::-webkit-slider-runnable-track{height:18px;border-radius:9px;background:linear-gradient(90deg,var(--point) var(--p,50%),#E5E8EB var(--p,50%));box-shadow:inset 0 2px 4px rgba(25,31,40,.18)}
.tw input[type=range]::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:64px;height:64px;margin-top:-23px;border-radius:50%;background:radial-gradient(circle at 40% 35%,#fff,#F2F4F6);border:7px solid var(--point);box-shadow:0 8px 16px -4px rgba(25,31,40,.5)}
.tw input[type=range]:active::-webkit-slider-thumb{transform:scale(1.08)}
.tw input[type=range]::-moz-range-track{height:18px;border-radius:9px;background:#E5E8EB;box-shadow:inset 0 2px 4px rgba(25,31,40,.18)}
.tw input[type=range]::-moz-range-progress{height:18px;border-radius:9px;background:var(--point)}
.tw input[type=range]::-moz-range-thumb{width:52px;height:52px;border-radius:50%;background:#fff;border:7px solid var(--point);box-shadow:0 8px 16px -4px rgba(25,31,40,.5)}
.tw .tw-state.good{color:#03B26C}.tw .tw-state.bad{color:#F04452}
@media (prefers-reduced-motion:reduce){.tw .big-btn,.tw .chip-btn,.tw .stp-b{transition:none}}
`;
  }

  /* ---------- 움직임 (슬라이드 안에서 실행, 바깥 변수 없음) ---------- */
  function runtime() {
    const D = window.__deck; if (!D) return;
    const L = window.LESSON, $ = (s, e) => (e || document).querySelector(s), $$ = (s, e) => Array.from((e || document).querySelectorAll(s));
    const cfg = (el) => L.slides[+el.closest('.slide').dataset.k] || {};
    const NS = 'http://www.w3.org/2000/svg';
    const rnd = (n) => Math.floor(Math.random() * n);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const data = (el, k, d) => { try { const v = JSON.parse(el.dataset[k]); return v == null ? d : v; } catch (e) { return d; } };
    const say = (el, t, cls) => { if (!el) return; el.textContent = t; el.classList.remove('good', 'bad'); if (cls) el.classList.add(cls); };
    const shown = (el) => { const sl = el.closest('.slide'); return sl && getComputedStyle(sl).display !== 'none'; };
    const run = (sel, fn) => $$(sel).forEach((tw) => { try { fn(tw, cfg(tw)); } catch (e) { if (window.console) console.error('도구 오류', sel, e); } });
    const segOn = (wrap, fn) => { if (!wrap) return; $$('.chip-btn', wrap).forEach((b) => { b.onclick = () => { $$('.chip-btn', wrap).forEach((x) => x.classList.toggle('on', x === b)); fn(b.dataset.v, b); }; }); };
    const segVal = (wrap) => { const b = wrap && $('.chip-btn.on', wrap); return b ? b.dataset.v : null; };
    const stp = (el, fn) => {
      const v = $('.stp-v', el), a = +el.dataset.min, b = +el.dataset.max, get = () => +v.textContent;
      const set = (n) => { v.textContent = clamp(n, a, b); fn && fn(get()); };
      $('.stp-m', el).onclick = () => set(get() - (b - a > 60 ? 4 : 1));
      $('.stp-p', el).onclick = () => set(get() + (b - a > 60 ? 4 : 1));
      return { get, set: (n) => { v.textContent = clamp(n, a, b); } };
    };
    const svgEl = (tag, at, parent, text) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
    const clear = (el) => { while (el.firstChild) el.removeChild(el.firstChild); };
    const keyAct = (el, fn) => el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); fn(e); } });
    const later = (fn, ms) => setTimeout(fn, Math.max(0, ms));
    const uid = () => Math.random().toString(36).slice(2, 8);
    const playIcon = (btn, on, a, b) => { const sp = $('span', btn); if (sp) sp.textContent = on ? b : a; const sv = $('svg', btn); if (sv) sv.innerHTML = on ? '<path d="M7 5.5h3.5v13H7zM13.5 5.5H17v13h-3.5z" fill="currentColor"/>' : '<path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/>'; };

    /* 모든 도구 슬라이더: 지나온 부분을 수업 색으로 채워요 */
    const fillR = (r) => { const a = +r.min || 0, b = +r.max || 100; r.style.setProperty('--p', ((+r.value - a) / ((b - a) || 1) * 100) + '%'); };
    $$('.tw input[type=range]').forEach(fillR);
    document.addEventListener('input', (e) => { const t = e.target; if (t && t.matches && t.matches('.tw input[type=range]')) fillR(t); }, true);
    setInterval(() => $$('.slide.on .tw input[type=range]').forEach(fillR), 300);

    /* ===== 소리 (Web Audio로 만드는 흉내 소리) ===== */
    let AC = null, OUT = null, NOISE = null;
    const au = () => {
      try {
        if (!AC) {
          const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
          AC = new C(); const comp = AC.createDynamicsCompressor(); comp.threshold.value = -16; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
          OUT = AC.createGain(); OUT.gain.value = 0.9; OUT.connect(comp); comp.connect(AC.destination);
        }
        if (AC.state === 'suspended' && AC.resume) AC.resume();
        return AC;
      } catch (e) { return null; }
    };
    const mf = (m) => 440 * Math.pow(2, (m - 69) / 12);
    const noiseBuf = () => { if (!NOISE) { const n = AC.sampleRate; NOISE = AC.createBuffer(1, n, n); const d = NOISE.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; } return NOISE; };
    const bus = () => { const g = AC.createGain(); g.connect(OUT); return g; };
    const env = (g, t, a, peak, dur, rel) => { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a); g.gain.setTargetAtTime(0.0001, t + a + dur, rel || 0.08); };
    const osc = (type, f, t, end, dest) => { const o = AC.createOscillator(); o.type = type; o.frequency.setValueAtTime(f, t); o.connect(dest); o.start(t); o.stop(end); return o; };
    const noiseAt = (t, dur, dest) => { const s = AC.createBufferSource(); s.buffer = noiseBuf(); s.loop = true; s.connect(dest); s.start(t, Math.random() * 0.5); s.stop(t + dur); return s; };
    const vib = (o, t, end, rate, depth, delay) => { const l = AC.createOscillator(), g = AC.createGain(); l.frequency.value = rate; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(depth, t + (delay || 0.25)); l.connect(g); g.connect(o.frequency); l.start(t); l.stop(end); };
    const S = {
      piano(m, t, dur, vol, out) {
        const f = mf(m), g = AC.createGain(), lp = AC.createBiquadFilter(), end = t + dur + 1.6;
        lp.type = 'lowpass'; lp.frequency.setValueAtTime(Math.min(9000, f * 9), t); lp.frequency.exponentialRampToValueAtTime(Math.max(400, f * 2.2), t + 1.4); lp.Q.value = 0.4;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5 * (vol == null ? 0.6 : vol), t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.16 * (vol == null ? 0.6 : vol), t + 0.35); g.gain.setTargetAtTime(0.0001, t + Math.max(0.1, dur), 0.18);
        lp.connect(g); g.connect(out || OUT);
        osc('triangle', f, t, end, lp); const h = AC.createGain(); h.gain.value = 0.35; h.connect(lp); osc('sine', f * 2, t, end, h);
        const h3 = AC.createGain(); h3.gain.value = 0.12; h3.connect(lp); osc('sawtooth', f * 1.001, t, end, h3);
      },
      pluck(f, t, dur, vol, out, bright) {
        const sr = AC.sampleRate, N = Math.max(2, Math.round(sr / f)), len = Math.round(sr * dur), buf = AC.createBuffer(1, len, sr), d = buf.getChannelData(0), k = bright || 0.996;
        for (let i = 0; i < len; i++) d[i] = i < N ? (Math.random() * 2 - 1) * (1 - i / N * 0.3) : k * 0.5 * (d[i - N] + d[i - N + 1 < i ? i - N + 1 : i - N]);
        const s = AC.createBufferSource(), g = AC.createGain(); s.buffer = buf; g.gain.value = vol == null ? 0.7 : vol; s.connect(g); g.connect(out || OUT); s.start(t);
      },
      bow(m, t, dur, vol, out, opt) {
        opt = opt || {}; const f = mf(m), g = AC.createGain(), lp = AC.createBiquadFilter(), end = t + dur + 0.4;
        lp.type = opt.band ? 'bandpass' : 'lowpass'; lp.frequency.value = opt.cut || 2600; lp.Q.value = opt.band ? 1.4 : 0.7;
        env(g, t, opt.att || 0.09, (vol == null ? 0.5 : vol) * 0.45, dur, 0.09); lp.connect(g); g.connect(out || OUT);
        const o = osc('sawtooth', opt.from ? mf(opt.from) : f, t, end, lp); if (opt.from) o.frequency.exponentialRampToValueAtTime(f, t + 0.18);
        vib(o, t, end, opt.rate || 5.6, f * (opt.depth || 0.012), 0.22);
        const o2 = osc('sawtooth', f * 1.004, t, end, lp); vib(o2, t, end, (opt.rate || 5.6) + 0.3, f * (opt.depth || 0.012), 0.22);
      },
      wind(m, t, dur, vol, out, opt) {
        opt = opt || {}; const f = mf(m), g = AC.createGain(), end = t + dur + 0.4;
        env(g, t, opt.att || 0.07, (vol == null ? 0.5 : vol) * 0.5, dur, 0.07); g.connect(out || OUT);
        const o = osc('sine', f, t, end, g); vib(o, t, end, 5, f * (opt.depth || 0.008), 0.3);
        const h = AC.createGain(); h.gain.value = opt.reed || 0.18; h.connect(g); const o2 = osc('triangle', f * 2, t, end, h); vib(o2, t, end, 5, f * 0.016, 0.3);
        const nb = AC.createBiquadFilter(), ng = AC.createGain(); nb.type = 'bandpass'; nb.frequency.value = f * 2; nb.Q.value = 2.5; ng.gain.value = opt.breath || 0.25; nb.connect(ng); ng.connect(g); noiseAt(t, dur + 0.3, nb);
      },
      brass(m, t, dur, vol, out) {
        const f = mf(m), g = AC.createGain(), lp = AC.createBiquadFilter(), end = t + dur + 0.3;
        lp.type = 'lowpass'; lp.Q.value = 1.2; lp.frequency.setValueAtTime(f * 1.5, t); lp.frequency.exponentialRampToValueAtTime(f * 7, t + 0.08); lp.frequency.setTargetAtTime(f * 4, t + 0.1, 0.2);
        env(g, t, 0.03, (vol == null ? 0.5 : vol) * 0.4, dur, 0.06); lp.connect(g); g.connect(out || OUT);
        const o = osc('sawtooth', f, t, end, lp); vib(o, t, end, 5.2, f * 0.006, 0.35); osc('square', f * 0.998, t, end, lp);
      },
      metal(t, vol, out, base, decay) {
        const g = AC.createGain(), hp = AC.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime((vol == null ? 0.5 : vol) * 0.35, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + (decay || 0.35));
        hp.connect(g); g.connect(out || OUT);
        [1, 1.48, 1.93, 2.57, 3.11, 4.02].forEach((r) => osc('square', (base || 620) * r, t, t + (decay || 0.35) + 0.05, hp));
      },
      gong(t, vol, out) {
        const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime((vol == null ? 0.6 : vol) * 0.6, t + 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + 4.2); g.connect(out || OUT);
        [[98, 1], [98.6, 0.6], [196.4, 0.35], [262, 0.18], [334, 0.12], [451, 0.06]].forEach(([f, a]) => { const h = AC.createGain(); h.gain.value = a; h.connect(g); const o = osc('sine', f, t, t + 4.3, h); o.frequency.setValueAtTime(f * 0.97, t); o.frequency.linearRampToValueAtTime(f, t + 0.6); });
      },
      kung(t, vol, out) { /* 북편: 낮고 둥근 소리 */
        const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime((vol == null ? 0.8 : vol), t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55); g.connect(out || OUT);
        const o = osc('sine', 120, t, t + 0.6, g); o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(62, t + 0.25);
        const lp = AC.createBiquadFilter(), ng = AC.createGain(); lp.type = 'lowpass'; lp.frequency.value = 500; ng.gain.setValueAtTime(0.5, t); ng.gain.exponentialRampToValueAtTime(0.001, t + 0.08); lp.connect(ng); ng.connect(g); noiseAt(t, 0.1, lp);
      },
      deok(t, vol, out) { /* 채편: 높고 맑은 소리 */
        const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime((vol == null ? 0.7 : vol), t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16); g.connect(out || OUT);
        const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2300; bp.Q.value = 1.6; bp.connect(g); noiseAt(t, 0.18, bp);
        const tg = AC.createGain(); tg.gain.value = 0.5; tg.connect(g); const o = osc('triangle', 820, t, t + 0.14, tg); o.frequency.exponentialRampToValueAtTime(560, t + 0.1);
      },
      tock(t, vol, out, hi) { /* 나무토막(메트로놈·리듬) */
        const g = AC.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime((vol == null ? 0.6 : vol), t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09); g.connect(out || OUT);
        const o = osc('sine', hi ? 1760 : 1180, t, t + 0.1, g); o.frequency.exponentialRampToValueAtTime(hi ? 1300 : 900, t + 0.06);
        const bp = AC.createBiquadFilter(), ng = AC.createGain(); bp.type = 'bandpass'; bp.frequency.value = hi ? 3200 : 2400; bp.Q.value = 3; ng.gain.value = 0.4; bp.connect(ng); ng.connect(g); noiseAt(t, 0.03, bp);
      },
    };
    /* 장구 구음 → 소리 */
    const JG = (k, t, out, v) => {
      v = v == null ? 1 : v;
      if (k === '덩') { S.kung(t, 0.8 * v, out); S.deok(t + 0.004, 0.7 * v, out); }
      else if (k === '쿵' || k === '궁') S.kung(t, 0.85 * v, out);
      else if (k === '덕' || k === '딱') S.deok(t, 0.8 * v, out);
      else if (k === '기덕') { S.deok(t - 0.06, 0.4 * v, out); S.deok(t, 0.8 * v, out); }
      else if (k === '더러러러') { for (let i = 0; i < 5; i++) S.deok(t + i * 0.045, (0.75 - i * 0.1) * v, out); }
    };
    /* 정확한 박을 위한 예약 실행기 */
    const sched = (stepSec, onStep) => {
      let id = 0, next = 0, n = 0;
      const tick = () => { while (next < AC.currentTime + 0.12) { onStep(n, next); n++; next += stepSec(); } };
      return {
        start(delay) { if (!au()) return false; n = 0; next = AC.currentTime + (delay || 0.06); tick(); id = setInterval(tick, 25); return true; },
        stop() { clearInterval(id); id = 0; },
        on: () => !!id,
      };
    };
    const at = (t, fn) => later(fn, (t - AC.currentTime) * 1000);
    const SOLFA = ['도', '레', '미', '파', '솔', '라', '시'], WM = [0, 2, 4, 5, 7, 9, 11];
    const nameMidi = (s) => { const i = SOLFA.indexOf(String(s).replace(/'/g, '')); return i < 0 ? null : 60 + WM[i] + (/'/.test(s) ? 12 : 0); };

    /* ===== 건반 ===== */
    run('.tw-piano', (tw) => {
      const box = $('.pn', tw), keys = $('.pn-keys', tw), oct = +box.dataset.oct || 2, song = data(box, 'song', []), mark = data(box, 'mark', []);
      const big = $('.pn-big', tw), sub = $('.pn-sub', tw), songEl = $('.pn-song', tw), rec = $('.pn-rec', tw), back = $('.pn-back', tw), follow = $('.pn-follow', tw);
      const NM = { solfa: SOLFA, hangul: ['다', '라', '마', '바', '사', '가', '나'], letter: ['C', 'D', 'E', 'F', 'G', 'A', 'B'], none: ['', '', '', '', '', '', ''] };
      const whites = []; for (let o = 0; o < oct; o++) for (let i = 0; i < 7; i++) whites.push({ m: 60 + 12 * o + WM[i], i, o }); whites.push({ m: 60 + 12 * oct, i: 0, o: oct });
      const nW = whites.length;
      keys.innerHTML = '<div class="pn-in" style="position:relative;flex:1;display:flex"></div>';
      const inn = $('.pn-in', keys);
      inn.innerHTML = whites.map((w) => `<div class="pn-w${mark.indexOf(SOLFA[w.i]) >= 0 ? ' mark' : ''}" data-m="${w.m}"><b></b><small></small></div>`).join('')
        + whites.slice(0, -1).map((w, k) => ([0, 1, 3, 4, 5].indexOf(w.i) >= 0 ? `<div class="pn-b" data-m="${w.m + 1}" style="left:calc(${((k + 1) / nW) * 100}% - ${(100 / nW) * 0.3}%);width:${(100 / nW) * 0.6}%"></div>` : '')).join('');
      const label = (mode) => {
        $$('.pn-w', inn).forEach((el, k) => { const w = whites[k]; $('b', el).textContent = NM[mode][w.i] + ''; $('small', el).textContent = mode === 'solfa' && w.m === 60 ? '가온 도' : mode === 'letter' ? (w.i === 0 ? 'C' + (4 + w.o) : '') : ''; });
      };
      let mode = segVal($('.pn-names', tw)) || 'solfa'; label(mode); segOn($('.pn-names', tw), (v) => { mode = v; label(v); });
      const keyOf = (m) => $('[data-m="' + m + '"]', inn);
      const nameOf = (m) => { const pc = ((m % 12) + 12) % 12, oc = Math.floor(m / 12) - 5, wi = WM.indexOf(pc); if (wi < 0) { const lo = WM.indexOf(pc - 1); return { big: (mode === 'none' ? SOLFA : NM[mode] || SOLFA)[lo] + '♯', sub: '검은 건반' }; } return { big: (mode === 'none' ? SOLFA : NM[mode])[wi] + (oc > 0 ? '′' : ''), sub: (oc > 0 ? '높은 ' : '') + SOLFA[wi] + ' · ' + NM.hangul[wi] + ' · ' + NM.letter[wi] + (4 + oc) }; };
      let recOn = false, recT0 = 0, recNotes = [], fIdx = -1;
      const fNotes = song.map(nameMidi).filter((m) => m != null && m <= 60 + 12 * oct);
      const paintSong = () => {
        if (!songEl || !fNotes.length) return;
        songEl.innerHTML = song.slice(0, fNotes.length).map((s, i) => `<i class="${fIdx > i ? 'done' : fIdx === i ? 'next' : ''}">${s.replace(/'/g, '′')}</i>`).join('');
        $$('.hint', inn).forEach((k) => k.classList.remove('hint')); if (fIdx >= 0 && fIdx < fNotes.length) { const k = keyOf(fNotes[fIdx]); if (k) k.classList.add('hint'); }
      };
      paintSong();
      const press = (m, k) => {
        if (!au()) return; S.piano(m, AC.currentTime + 0.005, 0.45, 0.7);
        const n = nameOf(m); big.textContent = n.big; sub.textContent = n.sub;
        if (recOn) recNotes.push([m, performance.now() - recT0]);
        if (fIdx >= 0 && fIdx < fNotes.length) {
          if (m === fNotes[fIdx]) { fIdx++; if (fIdx >= fNotes.length) { paintSong(); sub.textContent = '끝까지 잘 쳤어요!'; D.confetti(); fIdx = -1; if (follow) follow.textContent = '따라 치기'; later(paintSong, 1200); return; } paintSong(); }
          else sub.textContent = '빛나는 건반을 찾아 눌러 봐요';
        }
      };
      const ptrKey = {};
      const down = (k) => { k.classList.add('down'); }, up = (k) => k && k.classList.remove('down');
      const keyAtPt = (x, y) => { const el = document.elementFromPoint(x, y); return el && el.closest('.pn-w,.pn-b') && inn.contains(el) ? el.closest('.pn-w,.pn-b') : null; };
      keys.addEventListener('pointerdown', (e) => {
        const k = keyAtPt(e.clientX, e.clientY); if (!k) return; e.preventDefault(); try { keys.setPointerCapture(e.pointerId); } catch (x) {}
        ptrKey[e.pointerId] = k; down(k); press(+k.dataset.m, k);
      });
      keys.addEventListener('pointermove', (e) => {
        if (!(e.pointerId in ptrKey)) return; const k = keyAtPt(e.clientX, e.clientY);
        if (k && k !== ptrKey[e.pointerId]) { up(ptrKey[e.pointerId]); ptrKey[e.pointerId] = k; down(k); press(+k.dataset.m, k); }
      });
      const end = (e) => { if (!(e.pointerId in ptrKey)) return; up(ptrKey[e.pointerId]); delete ptrKey[e.pointerId]; };
      keys.addEventListener('pointerup', end); keys.addEventListener('pointercancel', end); keys.addEventListener('lostpointercapture', end);
      rec.onclick = () => {
        recOn = !recOn; rec.classList.toggle('on', recOn); rec.setAttribute('aria-pressed', recOn); rec.textContent = recOn ? '녹음 멈추기' : '녹음';
        if (recOn) { recNotes = []; recT0 = performance.now(); sub.textContent = '건반을 쳐 보세요. 치는 대로 녹음돼요'; back.disabled = true; }
        else { back.disabled = !recNotes.length; sub.textContent = recNotes.length ? recNotes.length + '개의 음을 녹음했어요' : '녹음된 음이 없어요'; }
      };
      back.onclick = () => {
        if (!recNotes.length || !au()) return; const t0 = AC.currentTime + 0.1, first = recNotes[0][1];
        recNotes.forEach(([m, ms]) => { const t = t0 + (ms - first) / 1000; S.piano(m, t, 0.4, 0.7); at(t, () => { const k = keyOf(m); if (k) { down(k); later(() => up(k), 260); } const n = nameOf(m); big.textContent = n.big; }); });
      };
      if (follow) follow.onclick = () => { fIdx = 0; follow.textContent = '처음부터'; sub.textContent = '빛나는 건반을 눌러요'; paintSong(); };
      const demoB = $('.pn-demo', tw);
      if (demoB) demoB.onclick = () => {
        if (!au() || !fNotes.length) return; const t0 = AC.currentTime + 0.1, beat = 0.5;
        fNotes.forEach((m, i) => { const t = t0 + i * beat; S.piano(m, t, beat * 0.9, 0.7); at(t, () => { const k = keyOf(m); if (k) { down(k); later(() => up(k), beat * 800); } const n = nameOf(m); big.textContent = n.big; sub.textContent = '먼저 들어 보세요'; }); });
      };
    });

    /* ===== 리듬 만들기·따라 치기 ===== */
    const RH = { q: [1, [0]], h: [2, [0]], dh: [3, [0]], w: [4, [0]], e2: [1, [0, 0.5]], s4: [1, [0, 0.25, 0.5, 0.75]], dq8: [2, [0, 1.5]], qr: [1, []] };
    const RH_NAME = { q: '4분음표', h: '2분음표', dh: '점2분음표', w: '온음표', e2: '8분음표 2개', s4: '16분음표 4개', dq8: '점4분음표와 8분음표', qr: '4분쉼표' };
    /* 음표 그림: g 안에 x(시작), y(줄), bw(한 박 폭) */
    const glyph = (g, k, x, y, bw, cls) => {
      const head = (hx, hollow) => { const e = svgEl('ellipse', { cx: hx, cy: y, rx: 21, ry: 15, transform: 'rotate(-22 ' + hx + ' ' + y + ')', class: cls || '' }, g); if (hollow) { e.setAttribute('fill', '#fff'); e.setAttribute('stroke', 'currentColor'); e.setAttribute('stroke-width', 6); } else e.setAttribute('fill', 'currentColor'); return e; };
      const stem = (hx) => svgEl('rect', { x: hx + 15, y: y - 118, width: 6, height: 118, rx: 3, fill: 'currentColor' }, g);
      const dot = (hx) => svgEl('circle', { cx: hx + 42, cy: y - 4, r: 7, fill: 'currentColor' }, g);
      const beam = (x1, x2, yy) => svgEl('rect', { x: x1 + 15, y: yy, width: x2 - x1 + 6, height: 14, rx: 2, fill: 'currentColor' }, g);
      const flag = (hx) => svgEl('path', { d: `M${hx + 21} ${y - 118} c 6 24 40 34 30 74 c 4 -28 -16 -40 -30 -46 z`, fill: 'currentColor' }, g);
      if (k === 'q') { head(x); stem(x); }
      else if (k === 'h') { head(x, true); stem(x); }
      else if (k === 'dh') { head(x, true); stem(x); dot(x); }
      else if (k === 'w') { svgEl('ellipse', { cx: x + 6, cy: y, rx: 27, ry: 16, fill: '#fff', stroke: 'currentColor', 'stroke-width': 7 }, g); }
      else if (k === 'e2') { const x2 = x + bw * 0.5; head(x); stem(x); head(x2); stem(x2); beam(x, x2, y - 118); }
      else if (k === 's4') { const xs = [0, 1, 2, 3].map((i) => x + bw * 0.25 * i); xs.forEach((hx) => { head(hx); stem(hx); }); beam(xs[0], xs[3], y - 118); beam(xs[0], xs[3], y - 94); }
      else if (k === 'dq8') { const x2 = x + bw * 1.5; head(x); stem(x); dot(x); head(x2); stem(x2); flag(x2); }
      else if (k === 'qr') svgEl('path', { d: `M${x - 8} ${y - 62} l 22 26 c -12 10 -14 20 -2 34 c -16 -4 -26 6 -14 24 c -22 -14 -14 -34 2 -32 l -18 -22 c 12 -8 14 -20 10 -30 z`, fill: 'currentColor' }, g);
    };
    const palBtn = (k) => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', k === 's4' ? '-20 -140 150 170' : k === 'e2' || k === 'dq8' ? '-24 -140 120 170' : '-30 -140 90 170'); const g = svgEl('g', {}, s); glyph(g, k, 0, 0, k === 'dq8' ? 50 : k === 's4' ? 140 : 140); return s.outerHTML; };
    run('.tw-rhythm', (tw) => {
      const box = $('.rh', tw), svg = $('.rh-svg', tw), meter = +box.dataset.meter || 4, cnt = $('.rh-count', tw);
      const pal = $('.rh-pal', tw), makeEl = $('.rh-make', tw), echoEl = $('.rh-echo', tw), sayE = $('.rh-say', tw), pad = $('.rh-pad', tw), playB = $('.rh-play', tw);
      const bpmC = stp($('.rh-bpm', tw)); const spb = () => 60 / bpmC.get();
      const BARS = 2, X0 = 70, X1 = 1540, Y = 170;
      let mode = segVal($('.rh-mode', tw)) || 'make', notes = data(box, 'notes', []).filter((k) => RH[k]), echoPat = [], showEcho = false, taps = null, busy = false;
      const keysFor = () => Object.keys(RH).filter((k) => RH[k][0] <= meter);
      pal.innerHTML = keysFor().map((k) => `<button class="nb" data-k="${k}" aria-label="${RH_NAME[k]}" title="${RH_NAME[k]}">${palBtn(k)}</button>`).join('');
      const fill = (list) => list.reduce((s, k) => s + RH[k][0], 0);
      const draw = (list, bars, hide, marks) => {
        clear(svg); const bw = (X1 - X0) / bars / meter, g = svgEl('g', { style: 'color:#191F28' }, svg);
        svgEl('rect', { x: X0 - 20, y: Y - 2, width: X1 - X0 + 20, height: 4, rx: 2, fill: '#191F28' }, g);
        for (let b = 0; b <= bars; b++) svgEl('rect', { x: X0 + b * meter * bw - (b === 0 ? 20 : 0) - 3, y: Y - 60, width: b === bars ? 10 : 6, height: 120, rx: 3, fill: '#191F28' }, g);
        svgEl('text', { x: 28, y: Y - 10, 'text-anchor': 'middle', style: "font-family:'Do Hyeon';font-size:60px;fill:#191F28" }, g, meter);
        svgEl('text', { x: 28, y: Y + 50, 'text-anchor': 'middle', style: "font-family:'Do Hyeon';font-size:60px;fill:#191F28" }, g, 4);
        for (let b = 0; b < bars * meter; b++) svgEl('text', { x: X0 + b * bw + 18, y: 272, 'text-anchor': 'middle', style: "font-family:'Do Hyeon';font-size:34px;fill:#B0B8C1" }, g, (b % meter) + 1);
        let pos = 0; const heads = [];
        list.forEach((k, i) => {
          const x = X0 + pos * bw + 28, gg = svgEl('g', { class: 'rh-n', 'data-i': i }, g);
          if (hide) { svgEl('rect', { x: X0 + pos * bw + 8, y: Y - 90, width: RH[k][0] * bw - 16, height: 120, rx: 22, fill: '#F2F4F6' }, gg); svgEl('text', { x: X0 + (pos + RH[k][0] / 2) * bw, y: Y - 10, 'text-anchor': 'middle', style: "font-family:'Do Hyeon';font-size:60px;fill:#B0B8C1" }, gg, '?'); }
          else glyph(gg, k, x, Y, bw);
          RH[k][1].forEach((o) => heads.push({ b: pos + o, g: gg }));
          pos += RH[k][0];
        });
        const total = bars * meter; if (!hide && pos < total) for (let b = Math.ceil(pos); b < total; b++) svgEl('rect', { x: X0 + b * bw + 10, y: Y - 80, width: bw - 20, height: 110, rx: 22, fill: 'none', stroke: '#D5DAE0', 'stroke-width': 4, 'stroke-dasharray': '10 12' }, g);
        if (marks) marks.forEach((m) => { svgEl('circle', { cx: X0 + m.b * bw + 28, cy: 234, r: m.big ? 16 : 11, fill: m.c, opacity: m.o || 1 }, g); });
        const cur = svgEl('rect', { x: -999, y: Y - 140, width: 60, height: 190, rx: 30, fill: 'currentColor', opacity: 0.12, class: 'rh-cur', style: 'color:' + (getComputedStyle(tw).getPropertyValue('--point').trim() || '#3182F6') }, svg);
        return { bw, heads, cur };
      };
      const paletteState = () => {
        const used = fill(notes), total = BARS * meter, inBar = used % meter, left = used >= total ? 0 : meter - inBar;
        $$('.nb', pal).forEach((b) => { b.disabled = RH[b.dataset.k][0] > left; });
      };
      const refresh = () => { if (mode === 'make') { draw(notes, BARS); paletteState(); } else draw(echoPat, 1, !showEcho); };
      $$('.nb', pal).forEach((b) => { b.onclick = () => { const k = b.dataset.k; notes.push(k); refresh(); if (au()) { const t = AC.currentTime + 0.02; RH[k][1].forEach((o) => S.tock(t + o * spb(), 0.6)); } }; });
      $('.rh-undo', tw).onclick = () => { notes.pop(); refresh(); };
      $('.rh-clear', tw).onclick = () => { notes = []; refresh(); };
      const playList = (list, bars, opt) => {
        if (!au() || busy) return null; busy = true; opt = opt || {};
        const info = draw(list, bars, opt.hide), b = spb(), t0 = AC.currentTime + 0.15 + (opt.countIn ? meter * b : 0);
        if (opt.countIn) for (let i = 0; i < meter; i++) { const t = AC.currentTime + 0.15 + i * b; S.tock(t, 0.5, null, i === 0); at(t, () => { cnt.textContent = i + 1; cnt.classList.remove('on'); void cnt.offsetWidth; cnt.classList.add('on'); }); }
        at(t0, () => cnt.classList.remove('on'));
        info.heads.forEach((h) => { const t = t0 + h.b * b; S.tock(t, 0.75, null, true); at(t, () => { info.cur.setAttribute('x', 70 + h.b * info.bw - 2); h.g.style.color = L.meta.point || '#3182F6'; later(() => { h.g.style.color = ''; }, 220); }); });
        for (let i = 0; i < bars * meter; i++) S.tock(t0 + i * b, 0.12);
        const endT = t0 + bars * meter * b; at(endT, () => { busy = false; info.cur.setAttribute('x', -999); if (opt.done) opt.done(); });
        return { t0, info };
      };
      playB.onclick = () => { if (!notes.length) { say(sayE, ''); return; } playList(notes, BARS); };
      /* 따라 치기 */
      const POOL = ['q', 'q', 'q', 'h', 'e2', 'e2', 's4', 'qr', 'dq8'];
      const newPat = () => { let p = [], used = 0, guard = 0; while (used < meter && guard++ < 50) { const k = POOL[rnd(POOL.length)], len = RH[k][0]; if (used + len > meter) continue; if (k === 'qr' && (used === 0 || p.indexOf('qr') >= 0)) continue; p.push(k); used += len; } echoPat = p; showEcho = false; $('.rh-show', tw).setAttribute('aria-pressed', 'false'); $('.rh-show', tw).classList.remove('on'); refresh(); say(sayE, '문제 리듬을 먼저 들어 보세요'); };
      $('.rh-new', tw).onclick = newPat;
      $('.rh-show', tw).onclick = (e) => { showEcho = !showEcho; e.currentTarget.classList.toggle('on', showEcho); e.currentTarget.setAttribute('aria-pressed', showEcho); refresh(); };
      $('.rh-listen', tw).onclick = () => { playList(echoPat, 1, { countIn: true, hide: !showEcho }); say(sayE, '잘 듣고 박을 세어 보세요'); };
      $('.rh-go', tw).onclick = () => {
        const p = playList([], 1, { countIn: true, hide: !showEcho }); if (!p) return; say(sayE, '하나, 둘… 다음부터 쳐요!');
        taps = { t0: p.t0, list: [] }; const b = spb();
        at(p.t0 + meter * b + 0.4, () => {
          const exp = []; let pos = 0; echoPat.forEach((k) => { RH[k][1].forEach((o) => exp.push(pos + o)); pos += RH[k][0]; });
          const got = taps.list.map((t) => (t - taps.t0) / b), used = new Set(), marks = []; let ok = 0;
          exp.forEach((e) => { let best = -1, bd = 9; got.forEach((g, j) => { if (!used.has(j) && Math.abs(g - e) < bd) { bd = Math.abs(g - e); best = j; } }); if (best >= 0 && bd <= 0.22) { used.add(best); ok++; marks.push({ b: e, c: '#03B26C', big: true }); } else marks.push({ b: e, c: '#F04452', big: true }); });
          const extra = got.filter((g, j) => !used.has(j) && g > -0.3 && g < meter + 0.3);
          extra.forEach((g) => marks.push({ b: clamp(g, 0, meter), c: '#FF9F43', o: 0.8 }));
          showEcho = true; $('.rh-show', tw).classList.add('on'); draw(echoPat, 1, false, marks); taps = null;
          if (ok === exp.length && !extra.length) { say(sayE, '완벽해요! ' + exp.length + '번 모두 박에 맞게 쳤어요', 'good'); D.confetti(); }
          else say(sayE, exp.length + '번 중 ' + ok + '번을 맞게 쳤어요' + (extra.length ? ' · 더 친 것 ' + extra.length + '번' : '') + '. 초록은 맞음, 빨강은 놓친 곳이에요', ok >= exp.length - 1 ? 'good' : 'bad');
        });
      };
      const hit = (e) => {
        if (e) e.preventDefault(); if (!au()) return; S.tock(AC.currentTime + 0.003, 0.8, null, true);
        pad.classList.add('hit'); later(() => pad.classList.remove('hit'), 90); if (taps) taps.list.push(AC.currentTime);
      };
      pad.addEventListener('pointerdown', hit); keyAct(pad, () => hit());
      const setMode = (v) => { mode = v; makeEl.hidden = v !== 'make'; echoEl.hidden = v !== 'echo'; if (v === 'echo' && !echoPat.length) newPat(); refresh(); };
      segOn($('.rh-mode', tw), setMode); setMode(mode);
    });

    /* ===== 메트로놈 ===== */
    const TEMPO = [[40, 'Largo', '아주 느리게'], [60, 'Adagio', '느리게'], [76, 'Andante', '조금 느리게'], [108, 'Moderato', '보통 빠르게'], [120, 'Allegro', '빠르게'], [168, 'Presto', '매우 빠르게']];
    const tempoOf = (b) => { let r = TEMPO[0]; TEMPO.forEach((x) => { if (b >= x[0]) r = x; }); return r; };
    run('.tw-metronome', (tw) => {
      const svg = $('.mt-svg', tw), v = $('.mt-v', tw), sl = $('.mt-sl input', tw), dots = $('.mt-dots', tw), go = $('.mt-go', tw), tap = $('.mt-tap', tw);
      let bpm = +$('.mt', tw).dataset.bpm || 96, beats = +(segVal($('.mt-beats', tw)) || 4), n0 = 0, raf = 0, startT = 0;
      svg.innerHTML = `<defs><linearGradient id="mtW" x1="0" x2="1"><stop offset="0" stop-color="#7A4A26"/><stop offset=".45" stop-color="#B9773F"/><stop offset="1" stop-color="#6B3E1C"/></linearGradient><linearGradient id="mtF" x1="0" x2="1"><stop offset="0" stop-color="#F6EBDD"/><stop offset="1" stop-color="#E5D3BB"/></linearGradient><linearGradient id="mtR" x1="0" x2="1"><stop offset="0" stop-color="#A9B1BB"/><stop offset=".5" stop-color="#F3F5F7"/><stop offset="1" stop-color="#8C96A2"/></linearGradient><filter id="mtS" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="8"/></filter></defs>
        <ellipse cx="200" cy="500" rx="150" ry="14" fill="#191F28" opacity=".25" filter="url(#mtS)"/>
        <path d="M150 40h100l112 440q4 18-16 18H54q-20 0-16-18z" fill="url(#mtW)" stroke="#4A2A12" stroke-width="4" stroke-linejoin="round"/>
        <path d="M168 78h64l78 330H90z" fill="url(#mtF)" stroke="#C7AE8C" stroke-width="3" stroke-linejoin="round"/>
        <g class="mt-ticks"></g>
        <g class="mt-pend"><rect x="196" y="70" width="8" height="350" rx="4" fill="url(#mtR)"/><g class="mt-wt"><path d="M178 0h44l-6 46h-32z" fill="#2B323C" stroke="#11151A" stroke-width="3" stroke-linejoin="round"/><rect x="186" y="8" width="8" height="30" rx="4" fill="#fff" opacity=".35"/></g></g>
        <circle cx="200" cy="420" r="16" fill="#2B323C" stroke="#11151A" stroke-width="3"/><circle cx="195" cy="415" r="5" fill="#fff" opacity=".5"/>
        <path d="M54 480h292" stroke="#4A2A12" stroke-width="4"/>`;
      const ticks = $('.mt-ticks', svg); for (let i = 0; i < 9; i++) { const y = 110 + i * 34; svgEl('rect', { x: 184, y, width: 32, height: 3, rx: 1.5, fill: '#B09574' }, ticks); }
      const pend = $('.mt-pend', svg), wt = $('.mt-wt', svg);
      const place = (ang) => pend.setAttribute('transform', 'rotate(' + ang + ' 200 420)');
      const ui = () => {
        v.textContent = bpm; sl.value = bpm; const tp = tempoOf(bpm); $('.mt-it', tw).textContent = tp[1]; $('.mt-ko', tw).textContent = tp[2];
        $('.mt-unit', tw).textContent = '1분에 ' + bpm + '번 · ♩ = ' + bpm;
        wt.setAttribute('transform', 'translate(0 ' + (100 + (208 - bpm) / 168 * 220) + ')');
        dots.innerHTML = Array.from({ length: beats }, (_, i) => '<i class="' + (i === 0 ? 'acc' : '') + '"></i>').join('');
        sl.style.setProperty('--p', ((bpm - 40) / 168 * 100) + '%');
      };
      const setB = (b) => { bpm = clamp(Math.round(b), 40, 208); ui(); };
      const sc = sched(() => 60 / bpm, (n, t) => {
        S.tock(t, n % beats === 0 ? 0.9 : 0.5, null, n % beats === 0);
        at(t, () => { $$('i', dots).forEach((d, i) => d.classList.toggle('on', i === n % beats)); });
        if (n === 0) { startT = t; n0 = 0; }
      });
      const anim = () => {
        if (!sc.on()) return; if (!shown(tw)) { stop(); return; }
        const beat = 60 / bpm, ph = (AC.currentTime - startT) / beat; place(ph < 0 ? 26 : 26 * Math.cos(Math.PI * ph)); raf = requestAnimationFrame(anim);
      };
      const stop = () => { sc.stop(); cancelAnimationFrame(raf); playIcon(go, false, '시작', '멈추기'); place(0); $$('i', dots).forEach((d) => d.classList.remove('on')); };
      go.onclick = () => { if (sc.on()) { stop(); return; } if (!sc.start(0.12)) return; playIcon(go, true, '시작', '멈추기'); raf = requestAnimationFrame(anim); };
      /* 빠르기가 바뀌면 흔들림이 끊기지 않게 기준 시각을 다시 맞춰요 */
      const rebase = (nb) => { if (sc.on()) { const beat = 60 / bpm, ph = (AC.currentTime - startT) / beat; setB(nb); startT = AC.currentTime - ph * (60 / bpm); } else setB(nb); };
      $('.mt-m', tw).onclick = () => rebase(bpm - 2); $('.mt-p', tw).onclick = () => rebase(bpm + 2);
      sl.addEventListener('input', () => rebase(+sl.value));
      segOn($('.mt-beats', tw), (b) => { beats = +b; ui(); });
      let taps = [];
      tap.onclick = () => { const now = performance.now(); taps = taps.filter((t) => now - t < 2500); taps.push(now); tap.classList.add('hit'); later(() => tap.classList.remove('hit'), 120); if (au()) S.tock(AC.currentTime + 0.003, 0.5, null, true); if (taps.length >= 3) { const iv = (taps[taps.length - 1] - taps[0]) / (taps.length - 1); rebase(60000 / iv); } };
      ui(); place(0);
    });

    /* ===== 장구·국악 장단 ===== */
    const JD = {
      semachi: { sub: 3, bpm: 84, p: ['덩', '', '', '덩', '', '덕', '쿵', '', '덕'], name: '세마치장단' },
      gutgeori: { sub: 3, bpm: 66, p: ['덩', '', '기덕', '쿵', '', '더러러러', '쿵', '', '기덕', '쿵', '', '더러러러'], name: '굿거리장단' },
      jajinmori: { sub: 3, bpm: 96, p: ['덩', '', '쿵', '', '쿵', '', '덕', '', '쿵', '', '', ''], name: '자진모리장단' },
      free: { sub: 3, bpm: 72, p: ['', '', '', '', '', '', '', '', '', '', '', ''], name: '직접 만든 장단' },
    };
    const JG_CYCLE = ['', '덩', '쿵', '덕', '기덕', '더러러러'];
    run('.tw-janggu', (tw) => {
      const box = $('.jg', tw), grid = $('.jg-grid', tw), svg = $('.jg-svg', tw), sayE = $('.jg-say', tw), go = $('.jg-go', tw);
      const custom = data(box, 'pat', []), cSub = +box.dataset.sub || 3, cBpm = +box.dataset.bpm || 0;
      if (custom.length >= 4 && custom.some((x) => x)) JD.custom = { sub: cSub, bpm: cBpm || 72, p: custom, name: '이 수업의 장단' };
      const voc = $('.jg-voc', tw); let vOn = true;
      let jd = custom.length >= 4 && custom.some((x) => x) ? 'custom' : (segVal($('.jg-jd', tw)) || 'semachi'), cells = [], cur = -1;
      const bpmC = stp($('.jg-bpm', tw));
      svg.innerHTML = `<defs><linearGradient id="jgB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#E0523F"/><stop offset=".5" stop-color="#B8301F"/><stop offset="1" stop-color="#7E1C10"/></linearGradient>
        <radialGradient id="jgH" cx=".4" cy=".38" r=".7"><stop offset="0" stop-color="#FFFDF7"/><stop offset=".7" stop-color="#F1E6D0"/><stop offset="1" stop-color="#D9C7A6"/></radialGradient><filter id="jgS" x="-20%" y="-40%" width="140%" height="180%"><feGaussianBlur stdDeviation="10"/></filter></defs>
        <ellipse cx="380" cy="338" rx="320" ry="16" fill="#5B4A35" opacity=".28" filter="url(#jgS)"/>
        <g class="hitz" data-k="덩"><path d="M120 36 C 250 40 300 128 380 128 C 460 128 510 52 640 50 L 640 310 C 510 308 460 232 380 232 C 300 232 250 320 120 324 Z" fill="url(#jgB)" stroke="#5E140A" stroke-width="4" stroke-linejoin="round"/>
          <path d="M150 60 C 260 66 300 140 380 140" stroke="#fff" stroke-opacity=".25" stroke-width="10" fill="none" stroke-linecap="round"/>
          ${[0, 1, 2, 3, 4, 5, 6, 7].map((i) => { const y1 = 60 + i * 34, y2 = 74 + i * 30; return `<path d="M${136} ${y1} L ${626} ${y2}" stroke="#F6C343" stroke-width="3" opacity=".9"/>`; }).join('')}
          ${[0, 1, 2, 3, 4, 5, 6].map((i) => `<path d="M${136} ${76 + i * 34} L ${626} ${60 + i * 34}" stroke="#F6C343" stroke-width="3" opacity=".9"/>`).join('')}
          <rect x="356" y="118" width="48" height="124" rx="10" fill="#3A2614" opacity=".85"/></g>
        <g class="hitz" data-k="쿵"><ellipse cx="120" cy="180" rx="66" ry="156" fill="#7E1C10"/><ellipse class="jg-hd" cx="112" cy="180" rx="58" ry="146" fill="url(#jgH)" stroke="#5E140A" stroke-width="5"/><ellipse cx="96" cy="140" rx="14" ry="50" fill="#fff" opacity=".55"/></g>
        <g class="hitz" data-k="덕"><ellipse cx="640" cy="180" rx="58" ry="140" fill="#7E1C10"/><ellipse class="jg-hd" cx="648" cy="180" rx="50" ry="130" fill="url(#jgH)" stroke="#5E140A" stroke-width="5"/><ellipse cx="662" cy="140" rx="11" ry="44" fill="#fff" opacity=".55"/></g>
        <path d="M700 40 L 590 250" stroke="#8C6A3C" stroke-width="7" stroke-linecap="round"/><path d="M702 36 L 696 48" stroke="#5B4A35" stroke-width="9" stroke-linecap="round"/>
        <g><circle cx="40" cy="300" r="16" fill="#E9DCC5" stroke="#8C6A3C" stroke-width="4"/><path d="M52 290 L 150 230" stroke="#8C6A3C" stroke-width="7" stroke-linecap="round"/></g>
        <text x="112" y="356" text-anchor="middle" style="font-family:'Do Hyeon';font-size:30px;fill:#5B4A35">북편 · 쿵</text>
        <text x="648" y="356" text-anchor="middle" style="font-family:'Do Hyeon';font-size:30px;fill:#5B4A35">채편 · 덕</text>`;
      const heads = $$('.jg-hd', svg);
      const flashHead = (k) => {
        const on = (h) => { h.style.transition = 'none'; h.style.fill = 'var(--soft, #FFE8D6)'; h.style.transform = 'scale(.97)'; h.style.transformBox = 'fill-box'; h.style.transformOrigin = 'center'; later(() => { h.style.transition = 'fill .25s, transform .2s'; h.style.fill = ''; h.style.transform = ''; }, 70); };
        if (k === '덩' || k === '쿵') on(heads[0]); if (k !== '쿵' && k) on(heads[1]);
        const b = $('.jg-hit[data-k="' + k + '"]', tw); if (b) { b.classList.add('down'); later(() => b.classList.remove('down'), 110); }
      };
      const hit = (k) => { if (!k || !au()) return; JG(k, AC.currentTime + (k === '기덕' ? 0.07 : 0.005)); flashHead(k); };
      $$('.hitz', svg).forEach((g) => { g.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); hit(g.dataset.k); }); });
      $$('.jg-hit', tw).forEach((b) => { b.addEventListener('pointerdown', (e) => { e.preventDefault(); hit(b.dataset.k); }); keyAct(b, () => hit(b.dataset.k)); });
      const build = () => {
        const J = JD[jd]; cells = J.p.slice(); const sub = J.sub;
        grid.innerHTML = cells.map((k, i) => `<button class="jg-c${i % sub === 0 ? ' beat' : ''}" data-i="${i}" data-k="${k}" style="${k === '더러러러' ? 'font-size:28px' : ''}">${k}${i % sub === 0 ? '<small>' + (i / sub + 1) + '박</small>' : ''}</button>`).join('');
        $$('.jg-c', grid).forEach((c) => { c.onclick = () => { const i = +c.dataset.i, nk = JG_CYCLE[(JG_CYCLE.indexOf(cells[i]) + 1) % JG_CYCLE.length]; cells[i] = nk; c.dataset.k = nk; c.style.fontSize = nk === '더러러러' ? '28px' : ''; c.firstChild && c.firstChild.nodeType === 3 ? (c.firstChild.textContent = nk) : c.insertBefore(document.createTextNode(nk), c.firstChild); if (nk) hit(nk); }; });
        say(sayE, J.name + ' · ' + (cells.length / sub) + '박 · 한 박을 ' + sub + '칸으로 나눠요' + (jd === 'free' ? ' · 칸을 눌러 구음을 넣어요' : ''));
      };
      const sc = sched(() => 60 / bpmC.get() / JD[jd].sub, (n, t) => {
        const i = n % cells.length, k = cells[i]; if (k) JG(k, t + (k === '기덕' ? 0.06 : 0));
        at(t, () => { if (!shown(tw)) { stop(); return; } $$('.jg-c', grid).forEach((c, j) => c.classList.toggle('now', j === i)); if (k) { flashHead(k); if (vOn) { voc.textContent = k; voc.style.fontSize = k.length > 2 ? '104px' : '150px'; voc.classList.add('on'); } } else if (vOn && i % JD[jd].sub === 0) voc.classList.remove('on'); });
      });
      const stop = () => { sc.stop(); playIcon(go, false, '장단 듣기', '멈추기'); $$('.jg-c', grid).forEach((c) => c.classList.remove('now')); voc.classList.remove('on'); };
      const voiceB = $('.jg-voice', tw); voiceB.onclick = () => { vOn = !vOn; voiceB.setAttribute('aria-pressed', String(vOn)); voiceB.classList.toggle('on', vOn); if (!vOn) voc.classList.remove('on'); };
      go.onclick = () => { if (sc.on()) { stop(); return; } if (sc.start(0.1)) playIcon(go, true, '장단 듣기', '멈추기'); };
      const pick = (v) => { stop(); jd = v; bpmC.set(JD[v].bpm); build(); };
      segOn($('.jg-jd', tw), pick);
      if (jd === 'custom') $$('.jg-jd .chip-btn', tw).forEach((b) => b.classList.remove('on'));
      bpmC.set(JD[jd].bpm); build();
    });

    /* ===== 계이름 맞히기 ===== */
    const GCLEF = 'M 28 132 C 20 132 18 144 30 146 C 40 148 46 138 44 124 L 36 -12 C 34 -34 52 -40 54 -20 C 56 -2 34 16 20 34 C 4 54 6 92 34 98 C 58 102 68 80 60 66 C 52 52 32 52 28 66 C 26 76 34 82 42 80';
    const staff = (g, x0, x1, top, gap, clefX) => {
      for (let i = 0; i < 5; i++) svgEl('rect', { x: x0, y: top + i * gap - 1.5, width: x1 - x0, height: 3, rx: 1.5, fill: '#4E5968' }, g);
      svgEl('path', { d: GCLEF, fill: 'none', stroke: '#191F28', 'stroke-width': 7 * 24 / gap, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', transform: 'translate(' + clefX + ' ' + top + ') scale(' + gap / 24 + ')' }, g);
      svgEl('circle', { cx: 28, cy: 132, r: 6, fill: '#191F28', transform: 'translate(' + clefX + ' ' + top + ') scale(' + gap / 24 + ')' }, g);
    };
    /* d: 가온 도(C4)=0부터 센 음의 자리, yC: 가온 도의 y, st: 한 자리 높이 */
    const noteAt = (g, x, d, yC, st, opt) => {
      opt = opt || {}; const y = yC - d * st, col = opt.color || '#191F28';
      const ledgers = []; if (d <= 0) for (let k = 0; k >= d; k -= 2) ledgers.push(k); if (d >= 12) for (let k = 12; k <= d; k += 2) ledgers.push(k);
      ledgers.forEach((k) => svgEl('rect', { x: x - st * 2.3, y: yC - k * st - 1.5, width: st * 4.6, height: 3, rx: 1.5, fill: '#4E5968' }, g));
      if (opt.dur === 4) { svgEl('ellipse', { cx: x, cy: y, rx: st * 1.55, ry: st * 0.95, fill: '#fff', stroke: col, 'stroke-width': st * 0.38 }, g); return y; }
      const hollow = opt.dur === 2 || opt.dur === 3;
      svgEl('ellipse', { cx: x, cy: y, rx: st * 1.35, ry: st * 0.95, transform: 'rotate(-22 ' + x + ' ' + y + ')', fill: hollow ? '#fff' : col, stroke: col, 'stroke-width': hollow ? st * 0.34 : 0 }, g);
      const up = d < 6; svgEl('rect', { x: up ? x + st * 1.12 : x - st * 1.32, y: up ? y - st * 7 : y, width: st * 0.3, height: st * 7, rx: st * 0.15, fill: col }, g);
      if (opt.dur === 3) svgEl('circle', { cx: x + st * 2.4, cy: y - (d % 2 === 0 ? st * 0.5 : 0), r: st * 0.4, fill: col }, g);
      if (opt.dur === 0.5) svgEl('path', { d: up ? `M${x + st * 1.42} ${y - st * 7} c ${st * 0.4} ${st * 1.6} ${st * 2.6} ${st * 2.2} ${st * 2} ${st * 4.8} c ${st * 0.2} ${-st * 1.8} ${-st * 1} ${-st * 2.6} ${-st * 2} ${-st * 3}z` : `M${x - st * 1.02} ${y + st * 7} c ${st * 0.4} ${-st * 1.6} ${st * 2.6} ${-st * 2.2} ${st * 2} ${-st * 4.8} c ${st * 0.2} ${st * 1.8} ${-st * 1} ${st * 2.6} ${-st * 2} ${st * 3}z`, fill: col }, g);
      return y;
    };
    run('.tw-solfege', (tw) => {
      const box = $('.sf', tw), svg = $('.sf-svg', tw), range = +box.dataset.range || 1, total = +box.dataset.count || 10;
      const okE = $('.sf-ok', tw), ofE = $('.sf-of', tw), sayE = $('.sf-say', tw), hearB = $('.sf-hear', tw), btns = $$('.sf-b', tw);
      let mode = segVal($('.sf-mode', tw)) || 'see', qn = 0, ok = 0, d = 0, lock = false, last = -1;
      const yC = 300, st = 20, top = 100;
      const draw = (show, col) => {
        clear(svg); const g = svgEl('g', {}, svg); staff(g, 40, 960, top, 40, 70);
        if (show) noteAt(g, 600, d, yC, st, { color: col }); else { svgEl('circle', { cx: 600, cy: 180, r: 64, fill: '#F2F4F6' }, g); svgEl('text', { x: 600, y: 204, 'text-anchor': 'middle', style: "font-family:'Do Hyeon';font-size:72px;fill:#B0B8C1" }, g, '?'); }
      };
      const hear = () => { if (!au()) return; const t = AC.currentTime + 0.05; if (mode === 'hear') { S.piano(60, t, 0.5, 0.6); S.piano(60 + WM[d % 7] + (d >= 7 ? 12 : 0), t + 0.9, 0.9, 0.7); } else S.piano(60 + WM[d % 7] + (d >= 7 ? 12 : 0), t, 0.8, 0.7); };
      const next = () => {
        if (qn >= total) { draw(false); say(sayE, total + '문제 중 ' + ok + '문제를 맞혔어요!' + (ok >= total * 0.8 ? ' 대단해요!' : ' 한 번 더 해 볼까요?'), ok >= total * 0.8 ? 'good' : ''); if (ok >= total * 0.8) D.confetti(); qn = 0; ok = 0; lock = true; later(() => { lock = false; }, 600); return; }
        let nd; do { nd = rnd(range * 7 + (range === 2 ? 0 : 1)); } while (nd === last); last = nd; d = nd; lock = false;
        btns.forEach((b) => b.classList.remove('ok-pick', 'bad-pick'));
        draw(mode === 'see'); say(sayE, mode === 'see' ? (qn + 1) + '번째 · 이 음의 계이름은 무엇일까요?' : (qn + 1) + '번째 · 처음 소리는 ‘도’예요. 두 번째 소리는 무엇일까요?');
        if (mode === 'hear') later(hear, 250);
      };
      btns.forEach((b) => { b.onclick = () => {
        if (lock) return; const i = +b.dataset.i;
        if (i === d % 7) { lock = true; ok++; qn++; okE.textContent = ok; b.classList.add('ok-pick'); draw(true, '#03B26C'); if (mode === 'see') hear(); say(sayE, '정답! ' + SOLFA[d % 7] + (d >= 7 ? ' (높은 ' + SOLFA[d % 7] + ')' : '') + '예요', 'good'); D.confetti(); later(next, 1400); }
        else { b.classList.add('bad-pick'); D.flash(); if (au()) S.piano(60 + WM[i] + (d >= 7 ? 12 : 0), AC.currentTime + 0.02, 0.4, 0.5); say(sayE, '아쉬워요. ' + (mode === 'see' ? '줄과 칸을 아래에서부터 세어 봐요' : '다시 들어 볼까요?'), 'bad'); qn++; lock = true; later(() => { draw(true, '#F04452'); say(sayE, '정답은 ' + SOLFA[d % 7] + '예요'); }, 500); later(next, 1900); }
      }; });
      hearB.onclick = hear;
      const setMode = (v) => { mode = v; hearB.hidden = v !== 'hear'; qn = 0; ok = 0; okE.textContent = 0; ofE.textContent = '/ ' + total; next(); };
      segOn($('.sf-mode', tw), setMode); setMode(mode);
    });

    /* ===== 악기 소리 ===== */
    const INST = {
      gayageum: (t, o) => { [57, 60, 62, 64, 62, 57].forEach((m, i) => S.pluck(mf(m), t + i * 0.26, 1.4, 0.75, o, 0.997)); return 2.2; },
      haegeum: (t, o) => { [[69, 0.55], [72, 0.55], [74, 0.9]].reduce((s, [m, d], i, a) => { S.bow(m, t + s, d, 0.6, o, { band: true, cut: 1300, from: i ? a[i - 1][0] : null, rate: 6.2, depth: 0.018, att: 0.12 }); return s + d; }, 0); return 2.1; },
      danso: (t, o) => { [[74, 0.6], [76, 0.5], [79, 0.9], [76, 0.6]].reduce((s, [m, d]) => { S.wind(m, t + s, d, 0.7, o, { breath: 0.4, reed: 0.06, depth: 0.012 }); return s + d; }, 0); return 2.7; },
      janggu: (t, o) => { JG('덩', t, o); JG('기덕', t + 0.45, o); JG('쿵', t + 0.75, o); JG('더러러러', t + 1.05, o); JG('덩', t + 1.5, o); return 1.9; },
      kkwaenggwari: (t, o) => { [0, 0.22, 0.44, 0.55, 0.66, 1.0].forEach((d, i) => S.metal(t + d, i === 3 ? 0.35 : 0.7, o, 640, i === 5 ? 0.9 : 0.28)); return 1.9; },
      jing: (t, o) => { S.gong(t, 0.9, o); return 3.4; },
      piano: (t, o) => { [60, 64, 67, 72].forEach((m, i) => S.piano(m, t + i * 0.22, 0.5, 0.65, o)); [60, 64, 67, 72].forEach((m) => S.piano(m, t + 1.0, 1.2, 0.5, o)); return 2.4; },
      violin: (t, o) => { [[76, 0.45], [79, 0.45], [81, 0.45], [79, 1]].reduce((s, [m, d]) => { S.bow(m, t + s, d, 0.55, o, { cut: 3800, rate: 5.8, depth: 0.012 }); return s + d; }, 0); return 2.4; },
      flute: (t, o) => { [[79, 0.4], [84, 0.4], [83, 0.4], [79, 1]].reduce((s, [m, d]) => { S.wind(m, t + s, d, 0.6, o, { breath: 0.16, reed: 0.1 }); return s + d; }, 0); return 2.3; },
      trumpet: (t, o) => { [[67, 0.2], [72, 0.2], [76, 0.2], [79, 0.8]].reduce((s, [m, d]) => { S.brass(m, t + s, d, 0.7, o); return s + d + 0.03; }, 0); return 1.6; },
    };
    const INST_NAME = { gayageum: '가야금', haegeum: '해금', danso: '단소', janggu: '장구', kkwaenggwari: '꽹과리', jing: '징', piano: '피아노', violin: '바이올린', flute: '플루트', trumpet: '트럼펫' };
    const INST_ABOUT = { gayageum: '열두 줄을 손가락으로 뜯어 소리 내요', haegeum: '두 줄 사이에 활을 넣어 문질러요', danso: '세로로 부는 대나무 관악기예요', janggu: '북편과 채편을 쳐서 장단을 만들어요', kkwaenggwari: '사물놀이를 이끄는 쇠 타악기예요', jing: '깊고 길게 울리는 큰 쇠 타악기예요', piano: '건반을 누르면 해머가 줄을 쳐요', violin: '네 줄을 활로 켜는 현악기예요', flute: '옆으로 부는 금속 관악기예요', trumpet: '입술을 떨어 부는 금관 악기예요' };
    run('.tw-instrument', (tw) => {
      const box = $('.is', tw), cards = $$('.is-card', tw), sayE = $('.is-say', tw), playB = $('.is-play', tw);
      let mode = segVal($('.is-mode', tw)) || 'listen', ans = null, bus1 = null, lock = false;
      const sound = (id, card) => {
        if (!au()) return; if (bus1) { const b = bus1; b.gain.setTargetAtTime(0.0001, AC.currentTime, 0.05); later(() => { try { b.disconnect(); } catch (e) {} }, 600); }
        bus1 = bus(); const len = INST[id](AC.currentTime + 0.05, bus1);
        cards.forEach((c) => c.classList.remove('play')); if (card) { card.classList.add('play'); later(() => card.classList.remove('play'), len * 1000); }
      };
      const vis = () => cards.filter((c) => !c.hidden);
      const ask = () => { const v = vis(); if (!v.length) return; let c; do { c = v[rnd(v.length)]; } while (v.length > 1 && ans && c.dataset.id === ans); ans = c.dataset.id; lock = false; cards.forEach((x) => x.classList.remove('ok-pick', 'bad-pick')); sound(ans, null); say(sayE, '어떤 악기 소리일까요? 알맞은 악기를 눌러요'); };
      cards.forEach((c) => { c.onclick = () => {
        const id = c.dataset.id;
        if (mode === 'listen') { sound(id, c); say(sayE, INST_NAME[id] + ' · ' + INST_ABOUT[id]); return; }
        if (!ans) { say(sayE, '먼저 문제 듣기를 눌러요'); return; } if (lock) return;
        if (id === ans) { lock = true; c.classList.add('ok-pick'); sound(id, c); say(sayE, '정답이에요! ' + INST_NAME[id] + ' 소리예요', 'good'); D.confetti(); later(ask, 2600); }
        else { c.classList.add('bad-pick'); D.flash(); say(sayE, '다시 들어 볼까요? ' + INST_NAME[id] + ' 소리가 아니에요', 'bad'); }
      }; });
      playB.onclick = () => { if (ans && !lock) sound(ans, null); else ask(); };
      segOn($('.is-g', tw), (g) => { cards.forEach((c) => { c.hidden = g !== 'all' && c.dataset.g !== g; }); ans = null; });
      const g0 = segVal($('.is-g', tw)); if (g0 && g0 !== 'all') cards.forEach((c) => { c.hidden = c.dataset.g !== g0; });
      const setMode = (v) => { mode = v; box.classList.toggle('quiz', v === 'quiz'); playB.hidden = v !== 'quiz'; ans = null; cards.forEach((x) => x.classList.remove('ok-pick', 'bad-pick')); say(sayE, v === 'quiz' ? '문제 듣기를 누르고 어떤 악기인지 맞혀 봐요' : '악기를 눌러 소리를 들어 보세요'); };
      segOn($('.is-mode', tw), setMode); setMode(mode);
    });

    /* ===== 셈여림·빠르기 ===== */
    const DY = { pp: [0, '피아니시모', '매우 여리게', 0.08], p: [1, '피아노', '여리게', 0.16], mp: [2, '메조피아노', '조금 여리게', 0.28], mf: [3, '메조포르테', '조금 세게', 0.42], f: [4, '포르테', '세게', 0.66], ff: [5, '포르티시모', '매우 세게', 1], cresc: [-1, '크레셴도', '점점 세게'], decresc: [-2, '데크레셴도', '점점 여리게'] };
    const TP = { adagio: [66, '아다지오', '느리게'], andante: [84, '안단테', '조금 느리게'], moderato: [108, '모데라토', '보통 빠르게'], allegro: [144, '알레그로', '빠르게'] };
    const NABI = [[67, 1], [64, 1], [64, 2], [65, 1], [62, 1], [62, 2], [60, 1], [62, 1], [64, 1], [65, 1], [67, 1], [67, 1], [67, 2]];
    run('.tw-dynamics', (tw) => {
      const box = $('.dy', tw), svg = $('.dy-svg', tw), cards = $$('.dy-c', tw), sayE = $('.dy-say', tw), playB = $('.dy-play', tw);
      let mode = segVal($('.dy-mode', tw)) || 'listen', tempo = segVal($('.dy-tempo', tw)) || 'moderato', ans = null, bus1 = null, lock = false, tmr = [];
      const bars = [];
      for (let i = 0; i < 6; i++) { const h = 50 + i * 40, x = 40 + i * 96; bars.push(svgEl('rect', { x, y: 300 - h, width: 76, height: h, rx: 14, fill: '#E5E8EB' }, svg)); svgEl('text', { x: x + 38, y: 344, 'text-anchor': 'middle', style: "font-family:'Times New Roman',serif;font-style:italic;font-weight:700;font-size:34px;fill:#6B7684" }, svg, ['pp', 'p', 'mp', 'mf', 'f', 'ff'][i]); }
      const lvl = (v) => bars.forEach((b, i) => { b.setAttribute('fill', i <= v ? (getComputedStyle(tw).getPropertyValue('--point').trim() || '#3182F6') : '#E5E8EB'); b.style.opacity = i <= v ? 0.45 + i * 0.11 : 1; });
      const nowL = (k) => { $('.dy-sym', tw).textContent = k === 'cresc' ? 'cresc.' : k === 'decresc' ? 'decresc.' : k; $('.dy-name', tw).textContent = DY[k][1] + ' · ' + DY[k][2]; };
      const stopAll = () => { tmr.forEach(clearTimeout); tmr = []; if (bus1 && AC) { const b = bus1; b.gain.setTargetAtTime(0.0001, AC.currentTime, 0.04); later(() => { try { b.disconnect(); } catch (e) {} }, 500); bus1 = null; } };
      const perform = (k, card) => {
        if (!au()) return; stopAll(); bus1 = bus(); const beat = 60 / TP[tempo][0], hair = DY[k][0] < 0, notes = hair ? NABI : NABI.slice(0, 6), n = notes.length, t0 = AC.currentTime + 0.08;
        let s = 0; cards.forEach((c) => c.classList.remove('play')); if (card) card.classList.add('play');
        notes.forEach(([m, d], i) => {
          const r = i / (n - 1), lv = hair ? (k === 'cresc' ? r : 1 - r) : null, vol = hair ? 0.07 + lv * 0.93 : DY[k][3], show = hair ? Math.round(lv * 5) : DY[k][0];
          S.piano(m, t0 + s * beat, d * beat * 0.92, vol, bus1); tmr.push(later(() => lvl(show), (t0 + s * beat - AC.currentTime) * 1000)); s += d;
        });
        tmr.push(later(() => { if (card) card.classList.remove('play'); }, (t0 + s * beat - AC.currentTime) * 1000 + 300));
      };
      cards.forEach((c) => { c.onclick = () => {
        const k = c.dataset.k;
        if (mode === 'listen') { nowL(k); perform(k, c); say(sayE, TP[tempo][1] + '(' + TP[tempo][2] + ') 빠르기로, ' + DY[k][1] + '(' + DY[k][2] + ')로 연주해요'); return; }
        if (!ans) { say(sayE, '먼저 문제 듣기를 눌러요'); return; } if (lock) return;
        if (k === ans) { lock = true; c.classList.add('ok-pick'); nowL(k); say(sayE, '정답이에요! ' + DY[k][1] + ' · ' + DY[k][2], 'good'); D.confetti(); later(() => { lock = false; ans = null; cards.forEach((x) => x.classList.remove('ok-pick', 'bad-pick')); say(sayE, '문제 듣기를 눌러 다음 문제를 들어요'); }, 1800); }
        else { c.classList.add('bad-pick'); D.flash(); say(sayE, '다시 들어 볼까요?', 'bad'); }
      }; });
      const POOL = ['pp', 'p', 'f', 'ff', 'cresc', 'decresc'];
      playB.onclick = () => { if (!ans) { let k; do { k = POOL[rnd(POOL.length)]; } while (POOL.length > 1 && k === playB.dataset.last); ans = k; playB.dataset.last = k; cards.forEach((x) => x.classList.remove('ok-pick', 'bad-pick')); } lvl(-1); $('.dy-sym', tw).textContent = '?'; $('.dy-name', tw).textContent = '어떤 셈여림일까요?'; perform(ans, null); lvl(-1); };
      segOn($('.dy-tempo', tw), (v) => { tempo = v; say(sayE, TP[v][1] + '는 ‘' + TP[v][2] + '’라는 뜻이에요'); });
      const setMode = (v) => { mode = v; stopAll(); ans = null; playB.hidden = v !== 'quiz'; cards.forEach((x) => x.classList.remove('ok-pick', 'bad-pick', 'play')); say(sayE, v === 'quiz' ? '문제 듣기를 누르고 어떤 셈여림인지 골라요' : '기호를 눌러 가락을 들어 보세요'); if (v === 'quiz') { $('.dy-sym', tw).textContent = '?'; $('.dy-name', tw).textContent = '어떤 셈여림일까요?'; lvl(-1); } else { nowL('mf'); lvl(3); } };
      segOn($('.dy-mode', tw), setMode); setMode(mode);
      new MutationObserver(() => { if (!shown(tw)) stopAll(); }).observe(tw.closest('.slide'), { attributes: true, attributeFilter: ['class'] });
    });

    /* ===== 오선 작곡 ===== */
    const CP_DUR = [[0.5, '8분음표'], [1, '4분음표'], [2, '2분음표'], [3, '점2분음표'], [4, '온음표'], ['r', '4분쉼표']];
    const restGlyph = (g, x, dur, col) => {
      if (dur >= 4) svgEl('rect', { x: x - 20, y: 120, width: 40, height: 15, rx: 2, fill: col }, g);
      else if (dur >= 2) svgEl('rect', { x: x - 20, y: 135, width: 40, height: 15, rx: 2, fill: col }, g);
      else if (dur >= 1) svgEl('path', { d: `M${x - 6} 102 l15 20 l-13 15 l15 19 c-14 -7 -22 2 -9 17`, fill: 'none', stroke: col, 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g);
      else { svgEl('circle', { cx: x - 6, cy: 132, r: 7, fill: col }, g); svgEl('path', { d: `M${x - 6} 136 c8 4 16 0 20 -8 l-14 42`, fill: 'none', stroke: col, 'stroke-width': 6, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); }
    };
    run('.tw-compose', (tw) => {
      const box = $('.cp', tw), svg = $('.cp-svg', tw), pal = $('.cp-pal', tw), sayE = $('.cp-say', tw), nameB = $('.cp-name', tw), playB = $('.cp-play', tw);
      const meter = +box.dataset.meter || 4, bars = +box.dataset.bars || 2, CAP = meter * bars;
      const yC = 240, st = 15, X0 = 230, X1 = 1670, BW = (X1 - X0) / bars;
      let scale = segVal($('.cp-scale', tw)) || 'all', sel = 1, names = true, busy = false, ghost = null;
      let notes = data(box, 'notes', []).map(([n, b]) => (n === '쉼' ? { r: 1, b } : (() => { const m = nameMidi(n); if (m == null) return null; const i = SOLFA.indexOf(n.replace(/'/g, '')); return { d: i + (/'/.test(n) ? 7 : 0), b }; })())).filter(Boolean);
      { let s = 0; notes = notes.filter((n) => { const bi = Math.floor(s / meter + 1e-6), left = (bi + 1) * meter - s; if (n.b > left + 1e-6 || s + n.b > CAP + 1e-6) return false; s += n.b; return true; }); }
      const PENTA = [0, 1, 2, 4, 5];
      const used = () => notes.reduce((a, n) => a + n.b, 0);
      const leftInBar = () => { const s = used(); if (s >= CAP - 1e-6) return 0; return (Math.floor(s / meter + 1e-6) + 1) * meter - s; };
      const xOf = (onset, b) => { const bi = Math.min(bars - 1, Math.floor(onset / meter + 1e-6)), inBar = onset - bi * meter; return X0 + bi * BW + 34 + (inBar + Math.min(b, 1) * 0.5) * (BW - 56) / meter - (BW - 56) / meter * 0.25; };
      const midiOf = (d) => 60 + WM[d % 7] + Math.floor(d / 7) * 12;
      const nm = (d) => SOLFA[d % 7] + (d >= 7 ? '′' : '');
      const palGlyph = (k) => {
        const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 60 90'); const g = svgEl('g', {}, s);
        if (k === 'r') { svgEl('path', { d: 'M24 14 l15 20 l-13 15 l15 19 c-14 -7 -22 2 -9 17', fill: 'none', stroke: 'currentColor', 'stroke-width': 7, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, g); return s.outerHTML; }
        const hollow = k >= 2, cx = 24, cy = 70;
        if (k >= 4) { svgEl('ellipse', { cx: 30, cy: 52, rx: 18, ry: 12, fill: 'none', stroke: 'currentColor', 'stroke-width': 6 }, g); return s.outerHTML; }
        svgEl('ellipse', { cx, cy, rx: 15, ry: 11, transform: `rotate(-22 ${cx} ${cy})`, fill: hollow ? 'none' : 'currentColor', stroke: 'currentColor', 'stroke-width': hollow ? 5.5 : 0 }, g);
        svgEl('rect', { x: cx + 11, y: 8, width: 5, height: cy - 8, rx: 2.5, fill: 'currentColor' }, g);
        if (k === 3) svgEl('circle', { cx: 50, cy: 66, r: 5, fill: 'currentColor' }, g);
        if (k === 0.5) svgEl('path', { d: 'M16 8 c2 12 20 16 14 36 c2 -14 -6 -20 -14 -22z', transform: 'translate(0 0)', fill: 'currentColor' }, g);
        return s.outerHTML;
      };
      pal.innerHTML = CP_DUR.map(([k, n]) => `<button class="nb${k === 1 ? ' on' : ''}" data-k="${k}" aria-label="${n}" title="${n}">${palGlyph(k)}</button>`).join('');
      const pick = (b) => { $$('.nb', pal).forEach((x) => x.classList.toggle('on', x === b)); sel = b.dataset.k === 'r' ? 'r' : +b.dataset.k; };
      $$('.nb', pal).forEach((b) => { b.onclick = () => pick(b); });
      const draw = (hi) => {
        clear(svg); const g = svgEl('g', {}, svg);
        staff(g, 20, 1680, 90, 30, 28);
        svgEl('text', { x: 172, y: 142, 'text-anchor': 'middle', style: "font-family:'Times New Roman',serif;font-weight:700;font-size:74px;fill:#191F28" }, g, String(meter));
        svgEl('text', { x: 172, y: 202, 'text-anchor': 'middle', style: "font-family:'Times New Roman',serif;font-weight:700;font-size:74px;fill:#191F28" }, g, '4');
        for (let i = 1; i <= bars; i++) { const x = X0 + i * BW; if (i < bars) svgEl('rect', { x: x - 2, y: 88, width: 4, height: 124, fill: '#4E5968' }, g); else { svgEl('rect', { x: x - 16, y: 88, width: 4, height: 124, fill: '#4E5968' }, g); svgEl('rect', { x: x - 8, y: 88, width: 10, height: 124, fill: '#191F28' }, g); } }
        /* 빈 박 자리 */
        const s0 = used();
        for (let bt = Math.ceil(s0 - 1e-6); bt < CAP; bt++) { const bi = Math.floor(bt / meter), x = X0 + bi * BW + 34 + (bt - bi * meter + 0.25) * (BW - 56) / meter; svgEl('rect', { x: x - 3, y: 300, width: 6, height: 6, rx: 3, fill: '#D5DAE0' }, g); }
        let on = 0;
        notes.forEach((n, i) => {
          const x = xOf(on, n.b), col = i === hi ? (getComputedStyle(tw).getPropertyValue('--point').trim() || '#3182F6') : '#191F28';
          if (n.r) restGlyph(g, x, n.b, col);
          else { noteAt(g, x, n.d, yC, st, { dur: n.b, color: col }); if (names) svgEl('text', { x, y: 322, 'text-anchor': 'middle', style: `font-family:'Do Hyeon';font-size:34px;fill:${i === hi ? col : '#6B7684'}` }, g, nm(n.d)); }
          on += n.b;
        });
        if (ghost && !busy && leftInBar() > 0 && sel !== 'r') { const gg = svgEl('g', { opacity: 0.35 }, g); noteAt(gg, xOf(s0, sel), ghost.d, yC, st, { dur: sel, color: getComputedStyle(tw).getPropertyValue('--point').trim() || '#3182F6' }); }
        $$('.nb', pal).forEach((b) => { const k = b.dataset.k === 'r' ? 1 : +b.dataset.k; b.disabled = k > leftInBar() + 1e-6; });
      };
      const dOfY = (y) => {
        let d = clamp(Math.round((yC - y) / st), 0, 12);
        if (scale === 'penta' && PENTA.indexOf(d % 7) < 0) { const up = d + 1, dn = d - 1; d = (yC - y) / st > d ? (PENTA.indexOf(up % 7) >= 0 && up <= 12 ? up : dn) : (dn >= 0 && PENTA.indexOf(dn % 7) >= 0 ? dn : up); }
        return d;
      };
      const ptY = (e) => { const r = svg.getBoundingClientRect(); return (e.clientY - r.top) / r.height * 340; };
      svg.addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; const d = dOfY(ptY(e)); if (!ghost || ghost.d !== d) { ghost = { d }; draw(); } });
      svg.addEventListener('pointerleave', () => { ghost = null; draw(); });
      svg.addEventListener('pointerdown', (e) => {
        e.preventDefault(); if (busy) return;
        const left = leftInBar(), b = sel === 'r' ? 1 : sel;
        if (left <= 0) { say(sayE, '마디가 모두 찼어요. 연주해 보거나 되돌리기로 고쳐요', 'bad'); return; }
        if (b > left + 1e-6) { say(sayE, '이 마디에는 ' + left + '박만 남았어요. 더 짧은 음표를 골라요', 'bad'); return; }
        if (sel === 'r') { notes.push({ r: 1, b: 1 }); say(sayE, '쉼표를 놓았어요'); }
        else { const d = dOfY(ptY(e)); notes.push({ d, b }); if (au()) S.piano(midiOf(d), AC.currentTime + 0.01, Math.min(1, b * 0.5), 0.6); say(sayE, nm(d) + ' · ' + CP_DUR.find((x) => x[0] === b)[1] + (leftInBar() === 0 && used() >= CAP ? ' · 다 지었어요! 연주해 볼까요?' : '')); }
        draw();
      });
      $('.cp-undo', tw).onclick = () => { if (busy) return; notes.pop(); draw(); say(sayE, '하나 되돌렸어요'); };
      $('.cp-clear', tw).onclick = () => { if (busy) return; notes = []; draw(); say(sayE, '음표를 고르고 오선을 눌러 가락을 지어요'); };
      nameB.onclick = () => { names = !names; nameB.setAttribute('aria-pressed', names); nameB.classList.toggle('on', names); draw(); };
      nameB.classList.add('on');
      segOn($('.cp-scale', tw), (v) => { scale = v; say(sayE, v === 'penta' ? '5음 음계: 도·레·미·솔·라만 놓여요' : '모든 음을 놓을 수 있어요'); });
      let tmr = [];
      const stopPlay = () => { tmr.forEach(clearTimeout); tmr = []; busy = false; playIcon(playB, false, '연주하기', '멈추기'); draw(); };
      playB.onclick = () => {
        if (busy) { stopPlay(); return; } if (!notes.length) { say(sayE, '먼저 음표를 놓아요', 'bad'); return; } if (!au()) return;
        busy = true; playIcon(playB, true, '연주하기', '멈추기'); const spb = 60 / 96, t0 = AC.currentTime + 0.12; let s = 0;
        notes.forEach((n, i) => { const t = t0 + s * spb; if (!n.r) S.piano(midiOf(n.d), t, n.b * spb * 0.9, 0.6); tmr.push(later(() => draw(i), (t - AC.currentTime) * 1000)); s += n.b; });
        tmr.push(later(() => { stopPlay(); say(sayE, '멋진 가락이에요! 마음에 들지 않는 곳은 되돌려 고쳐요', 'good'); }, (t0 + s * spb - AC.currentTime) * 1000 + 200));
      };
      draw();
    });

    /* ===== 판서 ===== */
    run('.tw-whiteboard', (tw) => {
      const box = $('.wb', tw), board = $('.wb-board', tw), cv = $('.wb-cv', tw), ctx = cv.getContext('2d');
      let col = '#191F28', w = 12, er = false, strokes = [], live = {}, cw = 0, ch = 0;
      board.dataset.bg = box.dataset.bg || 'plain';
      const point = () => getComputedStyle(tw).getPropertyValue('--point').trim() || '#3182F6';
      const path = (s) => {
        const p = s.pts; if (!p.length) return;
        ctx.globalCompositeOperation = s.er ? 'destination-out' : 'source-over'; ctx.strokeStyle = s.c; ctx.fillStyle = s.c; ctx.lineWidth = s.w * 2; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        if (p.length === 1) { ctx.beginPath(); ctx.arc(p[0][0], p[0][1], s.w, 0, Math.PI * 2); ctx.fill(); return; }
        ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
        for (let i = 1; i < p.length - 1; i++) { const mx = (p[i][0] + p[i + 1][0]) / 2, my = (p[i][1] + p[i + 1][1]) / 2; ctx.quadraticCurveTo(p[i][0], p[i][1], mx, my); }
        const l = p[p.length - 1]; ctx.lineTo(l[0], l[1]); ctx.stroke();
      };
      const redraw = () => { ctx.clearRect(0, 0, cv.width, cv.height); let from = 0; strokes.forEach((s, i) => { if (s.clear) from = i + 1; }); strokes.slice(from).forEach(path); Object.values(live).forEach(path); ctx.globalCompositeOperation = 'source-over'; };
      const fit = () => {
        const nw = Math.round(cv.offsetWidth * 2), nh = Math.round(cv.offsetHeight * 2); if (!nw || !nh || (nw === cw && nh === ch)) return;
        const sx = cw ? nw / cw : 1, sy = ch ? nh / ch : 1; if (cw) strokes.forEach((s) => { if (s.pts) s.pts.forEach((q) => { q[0] *= sx; q[1] *= sy; }); });
        cw = cv.width = nw; ch = cv.height = nh; redraw();
      };
      if (window.ResizeObserver) new ResizeObserver(fit).observe(cv); new MutationObserver(() => later(fit, 30)).observe(tw.closest('.slide'), { attributes: true, attributeFilter: ['class'] });
      const pt = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * cv.width, (e.clientY - r.top) / r.height * cv.height]; };
      cv.addEventListener('pointerdown', (e) => {
        e.preventDefault(); e.stopPropagation(); fit(); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
        const sz = e.pointerType === 'pen' && e.pressure ? w * (0.6 + e.pressure * 0.8) : w;
        live[e.pointerId] = { c: col === 'point' ? point() : col, w: er ? 36 : sz, er, pts: [pt(e)] }; board.classList.add('used'); redraw();
      });
      cv.addEventListener('pointermove', (e) => { const s = live[e.pointerId]; if (!s) return; e.preventDefault(); const p = pt(e), l = s.pts[s.pts.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) < 2) return; s.pts.push(p); redraw(); });
      const end = (e) => { const s = live[e.pointerId]; if (!s) return; delete live[e.pointerId]; strokes.push(s); redraw(); };
      cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
      $$('.wb-c', tw).forEach((b) => { b.onclick = () => { $$('.wb-c', tw).forEach((x) => x.classList.toggle('on', x === b)); col = b.dataset.c; if (er) { er = false; $$('.wb-w', tw).forEach((x) => x.classList.toggle('on', x.dataset.w === String(w))); } }; });
      $$('.wb-w', tw).forEach((b) => { b.onclick = () => { $$('.wb-w', tw).forEach((x) => x.classList.toggle('on', x === b)); if (b.dataset.w === 'er') er = true; else { er = false; w = +b.dataset.w; } }; });
      segOn($('.wb-bg', tw), (v) => { board.dataset.bg = v; });
      $('.wb-undo', tw).onclick = () => { strokes.pop(); if (!strokes.length) board.classList.remove('used'); redraw(); };
      $('.wb-clear', tw).onclick = () => { if (!strokes.length || strokes[strokes.length - 1].clear) return; strokes.push({ clear: 1 }); redraw(); };
      later(fit, 60);
    });

    /* ===== 달의 모양 ===== */
    const moonPath = (cx, cy, R, day) => {
      const a = (day - 1) / 29.53 * Math.PI * 2, c = Math.cos(a), rx = Math.max(0.01, R * Math.abs(c)), wax = a <= Math.PI;
      if (day <= 1 || day >= 30) return '';
      const s1 = wax ? 1 : 0, s2 = wax ? (c > 0 ? 0 : 1) : (c > 0 ? 1 : 0);
      return `M${cx} ${cy - R} A${R} ${R} 0 0 ${s1} ${cx} ${cy + R} A${rx} ${R} 0 0 ${s2} ${cx} ${cy - R}Z`;
    };
    const moonName = (d) => d <= 1 || d >= 30 ? ['삭', '달이 보이지 않아요'] : d <= 5 ? ['초승달', '오른쪽이 가늘게 빛나요'] : d <= 9 ? ['상현달', '오른쪽 반이 빛나요'] : d <= 13 ? ['보름달이 되어 가요', '점점 차올라요'] : d <= 17 ? ['보름달', '둥글게 다 빛나요'] : d <= 21 ? ['하현달이 되어 가요', '점점 기울어요'] : d <= 24 ? ['하현달', '왼쪽 반이 빛나요'] : ['그믐달', '왼쪽이 가늘게 빛나요'];
    run('.tw-moon_phase', (tw) => {
      const box = $('.mp', tw), os = $('.mp-osvg', tw), ls = $('.mp-lsvg', tw), ss = $('.mp-ssvg', tw), sl = $('.mp-sl input', tw), vE = $('.mp-v', tw), playB = $('.mp-play', tw);
      const eve = box.dataset.eve !== '0'; if (!eve) { $('.mp-sky', tw).hidden = true; $('.mp-main', tw).style.gridTemplateColumns = 'minmax(0,1.1fr) minmax(0,1fr)'; }
      let day = +box.dataset.day || 3, tm = 0;
      const u = uid();
      const defs = (svg) => svgEl('defs', {}, svg);
      const draw = () => {
        const a = (day - 1) / 29.53 * Math.PI * 2;
        /* 위에서 본 모습 */
        clear(os); const d1 = defs(os);
        d1.innerHTML = `<radialGradient id="mpE${u}" cx=".65" cy=".4" r=".8"><stop offset="0" stop-color="#7CC4FF"/><stop offset=".6" stop-color="#2F7BD6"/><stop offset="1" stop-color="#174A8C"/></radialGradient><linearGradient id="mpS${u}" x1="1" x2="0"><stop offset="0" stop-color="#FFD36B" stop-opacity=".55"/><stop offset="1" stop-color="#FFD36B" stop-opacity="0"/></linearGradient>`;
        for (let i = 0; i < 5; i++) svgEl('path', { d: `M548 ${120 + i * 80} h-60`, stroke: '#FFD36B', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.8 }, os), svgEl('path', { d: `M498 ${110 + i * 80} l-12 10 l12 10`, fill: 'none', stroke: '#FFD36B', 'stroke-width': 5, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', opacity: 0.8 }, os);
        svgEl('circle', { cx: 270, cy: 280, r: 196, fill: 'none', stroke: '#5C6E96', 'stroke-width': 3, 'stroke-dasharray': '4 12', 'stroke-linecap': 'round' }, os);
        svgEl('circle', { cx: 270, cy: 280, r: 54, fill: `url(#mpE${u})` }, os);
        svgEl('path', { d: 'M270 226 A54 54 0 0 0 270 334Z', fill: '#0B1220', opacity: 0.55 }, os);
        svgEl('text', { x: 270, y: 292, 'text-anchor': 'middle', style: "font-family:'Do Hyeon';font-size:30px;fill:#fff" }, os, '지구');
        for (let i = 0; i < 8; i++) { const b = i / 8 * Math.PI * 2, x = 270 + 196 * Math.cos(b), y = 280 - 196 * Math.sin(b); svgEl('circle', { cx: x, cy: y, r: 14, fill: '#3A4566' }, os); svgEl('path', { d: `M${x} ${y - 14} A14 14 0 0 1 ${x} ${y + 14}Z`, fill: '#8C96B0' }, os); }
        const mx = 270 + 196 * Math.cos(a), my = 280 - 196 * Math.sin(a);
        svgEl('line', { x1: 270, y1: 280, x2: mx, y2: my, stroke: '#FFE27A', 'stroke-width': 3, 'stroke-dasharray': '2 10', 'stroke-linecap': 'round', opacity: 0.8 }, os);
        svgEl('circle', { cx: mx, cy: my, r: 32, fill: '#2A3352', stroke: '#FFE27A', 'stroke-width': 4 }, os);
        svgEl('path', { d: `M${mx} ${my - 30} A30 30 0 0 1 ${mx} ${my + 30}Z`, fill: '#FFE9A8' }, os);
        svgEl('text', { x: 548, y: 80, 'text-anchor': 'end', style: "font-family:'Do Hyeon';font-size:28px;fill:#FFD36B" }, os, '햇빛 →');
        /* 지구에서 본 달 */
        clear(ls); const d2 = defs(ls);
        d2.innerHTML = `<radialGradient id="mpM${u}" cx=".45" cy=".4" r=".7"><stop offset="0" stop-color="#FFF8D6"/><stop offset=".7" stop-color="#FFE7A0"/><stop offset="1" stop-color="#F2C96A"/></radialGradient><filter id="mpG${u}" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="9"/></filter>`;
        const k = (1 - Math.cos(a)) / 2;
        svgEl('circle', { cx: 200, cy: 200, r: 160, fill: '#FFE7A0', opacity: 0.18 * k, filter: `url(#mpG${u})` }, ls);
        svgEl('circle', { cx: 200, cy: 200, r: 150, fill: '#2A3352' }, ls);
        const p = moonPath(200, 200, 150, day); if (p) svgEl('path', { d: p, fill: `url(#mpM${u})` }, ls);
        [[150, 150, 22], [245, 120, 14], [230, 240, 26], [140, 260, 12], [280, 200, 10]].forEach(([x, y, r]) => svgEl('circle', { cx: x, cy: y, r, fill: '#000', opacity: 0.07 }, ls));
        const [n, dsc] = moonName(day); $('.mp-n', tw).textContent = n; $('.mp-d', tw).textContent = '음력 ' + day + '일 · ' + dsc;
        /* 저녁 하늘 */
        if (eve) {
          clear(ss); svgEl('circle', { cx: 396, cy: 246, r: 22, fill: '#FF9F43', opacity: 0.9 }, ss); svgEl('path', { d: 'M0 250 Q 60 236 120 246 T 240 244 T 420 242 V300 H0Z', fill: '#1C2438' }, ss);
          [['동', 46], ['남', 210], ['서', 374]].forEach(([t, x]) => svgEl('text', { x, y: 286, 'text-anchor': 'middle', style: "font-family:'Do Hyeon';font-size:28px;fill:#E6EBF5" }, ss, t));
          const e = a;
          if (day > 1 && day < 30 && e <= Math.PI * 1.02) {
            const x = 374 - (Math.min(e, Math.PI) / Math.PI) * 320, y = 236 - Math.sin(Math.min(e, Math.PI)) * 170;
            svgEl('circle', { cx: x, cy: y, r: 24, fill: '#2A3352', opacity: 0.6 }, ss); const q = moonPath(x, y, 24, day); if (q) svgEl('path', { d: q, fill: '#FFE7A0' }, ss);
            $('.mp-scap', tw).textContent = '저녁 7시 무렵 ' + (x > 300 ? '서쪽' : x > 130 ? '남쪽' : '동쪽') + ' 하늘';
          } else $('.mp-scap', tw).textContent = day <= 1 || day >= 30 ? '저녁 하늘에 달이 없어요' : '저녁에는 아직 뜨지 않았어요 · 밤늦게, 새벽에 보여요';
        }
        sl.value = day; vE.textContent = day + '일';
      };
      sl.addEventListener('input', () => { day = +sl.value; draw(); });
      $$('.mp-jump .chip-btn[data-d]', tw).forEach((b) => { b.onclick = () => { stop(); day = +b.dataset.d; draw(); }; });
      const stop = () => { clearInterval(tm); tm = 0; playB.setAttribute('aria-pressed', 'false'); playB.classList.remove('on'); };
      playB.onclick = () => { if (tm) { stop(); return; } playB.setAttribute('aria-pressed', 'true'); playB.classList.add('on'); if (day >= 29) day = 1; tm = setInterval(() => { if (!shown(tw)) { stop(); return; } day++; draw(); if (day >= 30) stop(); }, 380); };
      draw();
    });

    /* ===== 볼록 렌즈 ===== */
    run('.tw-lens', (tw) => {
      const box = $('.ln', tw), svg = $('.ln-svg', tw), sl = $('.ln-sl input', tw), sayE = $('.ln-say', tw);
      let mode = segVal($('.ln-mode', tw)) || 'sun', kind = 'lens';
      if (box.dataset.cmp === '0') $('.ln-kind', tw).hidden = true;
      const u = uid(), AX = 280;
      const lensShape = (g, x, h) => {
        if (kind === 'lens') { svgEl('path', { d: `M${x} ${AX - h} C ${x + 52} ${AX - h * 0.5} ${x + 52} ${AX + h * 0.5} ${x} ${AX + h} C ${x - 52} ${AX + h * 0.5} ${x - 52} ${AX - h * 0.5} ${x} ${AX - h}Z`, fill: `url(#lnG${u})`, stroke: '#4A90D9', 'stroke-width': 4, 'stroke-linejoin': 'round' }, g); svgEl('path', { d: `M${x - 14} ${AX - h * 0.7} C ${x - 26} ${AX - h * 0.3} ${x - 26} ${AX} ${x - 22} ${AX + h * 0.2}`, fill: 'none', stroke: '#fff', 'stroke-width': 7, 'stroke-linecap': 'round', opacity: 0.8 }, g); }
        else { svgEl('rect', { x: x - 14, y: AX - h, width: 28, height: h * 2, rx: 6, fill: `url(#lnG${u})`, stroke: '#4A90D9', 'stroke-width': 4 }, g); }
      };
      const base = () => {
        clear(svg); const d = svgEl('defs', {}, svg);
        d.innerHTML = `<linearGradient id="lnG${u}" x1="0" x2="1"><stop offset="0" stop-color="#CFE6FF" stop-opacity=".9"/><stop offset=".5" stop-color="#EAF4FF" stop-opacity=".75"/><stop offset="1" stop-color="#B7D8FB" stop-opacity=".9"/></linearGradient><radialGradient id="lnH${u}"><stop offset="0" stop-color="#FFFFFF"/><stop offset=".35" stop-color="#FFE27A"/><stop offset="1" stop-color="#FF9F43" stop-opacity="0"/></radialGradient><filter id="lnB${u}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="6"/></filter>`;
        return svgEl('g', {}, svg);
      };
      const sun = () => {
        const g = base(), LX = 560, F = 960, xs = 640 + sl.value * 9.1, H = 130, lens = kind === 'lens';
        svg.style.background = '#FFF9EC';
        svgEl('circle', { cx: 100, cy: 84, r: 54, fill: '#FFC83D' }, g);
        const half = lens ? Math.abs(H * (1 - (xs - LX) / (F - LX))) : H, spot = Math.max(5, half);
        for (let i = -3; i <= 3; i++) {
          const h = i * H / 3, y2 = lens ? AX + h * (1 - (xs - LX) / (F - LX)) : AX + h;
          svgEl('line', { x1: 110, y1: AX + h, x2: LX, y2: AX + h, stroke: '#FFB020', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
          svgEl('line', { x1: LX, y1: AX + h, x2: xs, y2: y2, stroke: '#FFB020', 'stroke-width': 5, 'stroke-linecap': 'round', opacity: 0.9 }, g);
        }
        lensShape(g, LX, 170);
        if (lens) { svgEl('line', { x1: F, y1: AX - 210, x2: F, y2: AX + 210, stroke: '#B0B8C1', 'stroke-width': 3, 'stroke-dasharray': '6 10', 'stroke-linecap': 'round' }, g); svgEl('text', { x: F + 40, y: AX + 262, 'text-anchor': 'middle', style: "font-family:'Do Hyeon';font-size:30px;fill:#6B7684" }, g, '빛이 모이는 곳'); }
        /* 종이 */
        svgEl('path', { d: `M${xs} ${AX - 230} l26 14 v440 l-26 -14Z`, fill: '#FFFFFF', stroke: '#C9CED6', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
        const hot = H / spot, glow = Math.min(1, 0.25 + hot / 10);
        svgEl('ellipse', { cx: xs + 13, cy: AX + 7, rx: 10 + Math.min(40, hot * 2), ry: spot + 10, fill: `url(#lnH${u})`, opacity: glow, filter: `url(#lnB${u})` }, g);
        svgEl('ellipse', { cx: xs + 13, cy: AX + 7, rx: 8, ry: spot, fill: '#FFE27A', opacity: Math.min(1, 0.35 + hot / 12) }, g);
        /* 온도계 */
        const T = Math.round(Math.min(90, 22 + (hot - 1) * 3.2)), th = 300 * (T - 10) / 90;
        svgEl('rect', { x: 1500, y: 120, width: 34, height: 320, rx: 17, fill: '#fff', stroke: '#D5DAE0', 'stroke-width': 4 }, g);
        svgEl('rect', { x: 1508, y: 430 - th, width: 18, height: th, rx: 9, fill: T > 60 ? '#F04452' : T > 35 ? '#FF9F43' : '#3182F6' }, g);
        svgEl('circle', { cx: 1517, cy: 454, r: 30, fill: T > 60 ? '#F04452' : T > 35 ? '#FF9F43' : '#3182F6' }, g);
        svgEl('text', { x: 1517, y: 100, 'text-anchor': 'middle', style: "font-family:'Do Hyeon';font-size:34px;fill:#191F28" }, g, T + '°C');
        if (lens && T > 70) for (let i = 0; i < 3; i++) svgEl('path', { d: `M${xs + 8 + i * 10} ${AX - spot - 20} c -14 -20 14 -30 0 -54`, fill: 'none', stroke: '#9AA4B0', 'stroke-width': 4, 'stroke-linecap': 'round', opacity: 0.7 }, g);
        say(sayE, !lens ? '평면 유리는 햇빛을 모으지 못해요. 밝기와 온도가 그대로예요' : spot <= 12 ? '빛이 한 점에 모였어요! 가장 밝고 뜨거워요' : xs < F ? '종이를 조금 더 멀리 해 보세요. 빛이 점점 모여요' : '너무 멀어요. 빛이 다시 퍼져서 덜 뜨거워요', !lens ? '' : spot <= 12 ? 'good' : '');
      };
      const obj = () => {
        const g = base(), LX = 800, f = 250, u0 = 60 + sl.value * 6.4, ox = LX - u0, h = 100, lens = kind === 'lens';
        svg.style.background = '#F7FBFF';
        svgEl('line', { x1: 20, y1: AX, x2: 1580, y2: AX, stroke: '#B0B8C1', 'stroke-width': 3 }, g);
        lensShape(g, LX, 220);
        const arrow = (x, top, col, dash, op) => { const gg = svgEl('g', { opacity: op == null ? 1 : op }, g); svgEl('line', { x1: x, y1: AX, x2: x, y2: top, stroke: col, 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-dasharray': dash || '' }, gg); const dir = top < AX ? 1 : -1; svgEl('path', { d: `M${x - 22} ${top + 30 * dir} L${x} ${top} L${x + 22} ${top + 30 * dir}`, fill: 'none', stroke: col, 'stroke-width': 10, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, gg); };
        if (lens) [LX - f, LX + f].forEach((x) => { svgEl('circle', { cx: x, cy: AX, r: 9, fill: '#6B7684' }, g); svgEl('text', { x, y: AX + 46, 'text-anchor': 'middle', style: "font-family:'Do Hyeon';font-size:30px;fill:#6B7684" }, g, '초점'); });
        arrow(ox, AX - h, '#03B26C');
        svgEl('text', { x: ox, y: AX + (lens && Math.abs(ox - (LX - f)) < 80 ? 86 : 46), 'text-anchor': 'middle', style: "font-family:'Do Hyeon';font-size:30px;fill:#03B26C" }, g, '물체');
        if (!lens) { say(sayE, '평면 유리로 보면 물체가 크기 그대로 보여요'); return; }
        const ray = (x1, y1, x2, y2, dash, op) => svgEl('line', { x1, y1, x2, y2, stroke: '#FF9F43', 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-dasharray': dash || '', opacity: op == null ? 0.95 : op }, g);
        const top = AX - h;
        if (Math.abs(u0 - f) < 8) { ray(ox, top, LX, top); ray(LX, top, 1580, top + (1580 - LX) * h / f); ray(ox, top, 1580, top + (1580 - ox) * (AX - top) / (LX - ox)); say(sayE, '물체가 초점에 있으면 빛이 나란히 나가서 상이 생기지 않아요'); return; }
        const v = u0 * f / (u0 - f), m = v / u0;
        if (v < 0) { /* 허상: 돋보기 */
          const ix = LX + v, ih = Math.min(240, h * -m), it = AX - ih;
          ray(ox, top, LX, top); ray(LX, top, 1500, top + (1500 - LX) * h / f); ray(LX, top, ix, it, '8 12', 0.6);
          ray(ox, top, LX, AX); const sl2 = (AX - top) / (LX - ox); ray(LX, AX, 1500, AX + (1500 - LX) * sl2); ray(LX, AX, ix, it, '8 12', 0.6);
          if (ix > 30) arrow(ix, it, '#3182F6', '14 12', 0.75);
          if (ix > 30) svgEl('text', { x: ix, y: Math.max(40, it - 20), 'text-anchor': 'middle', style: "font-family:'Do Hyeon';font-size:30px;fill:#3182F6" }, g, '보이는 모습');
          svgEl('path', { d: 'M1500 250 c 30 -24 60 -24 80 0 c -20 24 -50 24 -80 0Z', fill: '#fff', stroke: '#191F28', 'stroke-width': 4 }, g); svgEl('circle', { cx: 1540, cy: 250, r: 10, fill: '#191F28' }, g);
          say(sayE, ix > 30 ? '초점보다 가까우면 크고 바로 선 모습으로 보여요. 돋보기가 이렇게 쓰여요 (' + (-m).toFixed(1) + '배)' : '초점에 아주 가까워서 보이는 모습이 너무 커졌어요. 물체를 렌즈 쪽으로 옮겨 보세요', ix > 30 ? 'good' : '');
        } else { /* 실상: 거꾸로 */
          const ix = LX + v, ih = h * m, show = ix < 1560 && ih < 240;
          ray(ox, top, LX, top); ray(LX, top, Math.min(1580, ix), top + Math.min(1580 - LX, v) * h / f);
          const k2 = (AX - top) / (LX - ox); ray(ox, top, Math.min(1580, ix), top + (Math.min(1580, ix) - ox) * k2);
          if (show) { arrow(ix, AX + ih, '#3182F6'); svgEl('text', { x: ix, y: Math.min(540, AX + ih + 40), 'text-anchor': 'middle', style: "font-family:'Do Hyeon';font-size:30px;fill:#3182F6" }, g, '맺힌 모습'); }
          say(sayE, !show ? '상이 아주 멀리, 크게 생겨요. 물체를 조금 더 멀리 해 보세요' : '초점보다 멀면 거꾸로 선 모습이 맺혀요 · ' + (m >= 1 ? '물체보다 커요' : '물체보다 작아요'));
        }
      };
      const draw = () => (mode === 'sun' ? sun() : obj());
      sl.addEventListener('input', draw);
      segOn($('.ln-mode', tw), (v) => { mode = v; sl.value = v === 'sun' ? 30 : 10; $('.ln-a', tw).textContent = v === 'sun' ? '종이 가까이' : '물체 가까이'; $('.ln-b', tw).textContent = '멀리'; draw(); });
      segOn($('.ln-kind', tw), (v) => { kind = v; draw(); });
      if (mode === 'object') sl.value = 10;
      $('.ln-a', tw).textContent = mode === 'sun' ? '종이 가까이' : '물체 가까이';
      draw();
    });
  }

  /* ---------- 써 보기 기본 설정 ---------- */
  function demo(id, meta) {
    const t = meta ? [meta.subject, meta.unit, meta.lessonTitle, meta.goal].join(' ') : '';
    const D = {
      piano: { octaves: 2, names: 'solfa', song: ['솔', '미', '미', '파', '레', '레', '도', '레', '미', '파', '솔', '솔', '솔'], title: '건반으로 ‘나비야’를 쳐 볼까요?', hl: '나비야' },
      rhythm: { mode: 'make', meter: 4, bpm: 84, notes: ['q', 'q', 'e2', 'q'], title: '어떤 리듬을 만들어 볼까요?', hl: '어떤 리듬' },
      metronome: { bpm: 96, beats: 4, title: '빠르기는 어떻게 나타낼까요?', hl: '어떻게' },
      janggu: { jangdan: /굿거리/.test(t) ? 'gutgeori' : /자진모리/.test(t) ? 'jajinmori' : 'semachi', title: '장단에 맞춰 장구를 쳐 볼까요?', hl: '장단' },
      solfege: { mode: 'see', range: 1, count: 10, title: '이 음의 계이름은 무엇일까요?', hl: '무엇' },
      instrument: { mode: /국악기/.test(t) ? 'listen' : 'quiz', group: /국악/.test(t) ? 'korean' : 'all', title: '어떤 악기 소리일까요?', hl: '어떤 악기' },
      dynamics: { mode: 'listen', tempo: 'moderato', title: '셈여림이 바뀌면 느낌이 어떻게 달라질까요?', hl: '어떻게' },
      compose: { meter: 4, bars: 2, scale: /5음|오음|국악/.test(t) ? 'penta' : 'all', notes: [['도', 1], ['미', 1], ['솔', 2]], title: '나만의 가락을 지어 볼까요?', hl: '나만의 가락' },
      whiteboard: { bg: /수학|계산|도형/.test(t) ? 'grid' : /음악/.test(t) ? 'staff' : 'plain', title: '함께 써 보며 생각해 볼까요?', hl: '함께' },
      moon_phase: { day: 3, evening: true, title: '날마다 달의 모양은 어떻게 바뀔까요?', hl: '어떻게' },
      lens: { mode: /돋보기|물체|확대/.test(t) ? 'object' : 'sun', compare: true, title: '볼록 렌즈로 햇빛을 모으면 어떻게 될까요?', hl: '어떻게' },
    };
    if (D.lens.mode === 'object') { D.lens.title = '볼록 렌즈로 보면 물체가 어떻게 보일까요?'; D.lens.hl = '어떻게'; }
    return D[id] || null;
  }
  /* 차시에 맞는 추천 (음악·달·렌즈) */
  function recommend(meta) {
    const t = meta ? [meta.subject, /수학|과학/.test(meta.subject || '') ? meta.unit : '', meta.lessonTitle, meta.goal].join(' ') : '', out = []; // 1.9.1: 사회·국어 등은 단원 이름이 넓어서(예: '세계의 자연환경') 차시 이름·목표·활동으로만 골라요
    const add = (id) => { if (out.indexOf(id) < 0) out.push(id); };
    const music = /음악/.test(meta && meta.subject || '') || /노래|가락|악기|장단|리듬|박자|계이름|음계|셈여림|빠르기|작곡|합주/.test(t);
    if (music) {
      [[/장단|국악|세마치|굿거리|자진모리|장구|사물놀이/, ['janggu', 'instrument']], [/악기|음색|관현악|합주/, ['instrument']], [/셈여림|세기|강약|빠르기|빠르게|느리게/, ['dynamics', 'metronome']],
        [/작곡|가락 짓|가락을 만들|창작|바꾸어 부르/, ['compose', 'piano']], [/리듬|박자|음표|쉼표|마디/, ['rhythm', 'metronome']], [/계이름|음계|음이름|오선|높낮이/, ['solfege', 'piano']], [/노래|가락|부르|연주|반주/, ['piano', 'rhythm']]]
        .forEach(([re, ids]) => { if (re.test(t)) ids.forEach(add); });
      if (!out.length) { add('piano'); add('rhythm'); }
    }
    if (/달의 모양|달 모양|달의 위상|초승달|보름달|상현|하현/.test(t)) add('moon_phase');
    if (/렌즈|돋보기|굴절|햇빛을 모|빛의 진행/.test(t)) add('lens');
    return out.slice(0, 3);
  }

  const api = { SPEC, CATALOG, ICONS, R, css, runtime, demo, recommend };
  root.LexioToolsPlus = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
