/* 렉시오 365 · 수업 도구 더하기 (v1.4.0에서 늘린 36가지)
 * 버전 1.9.0 · 제작자: 김동규 · © 2026 김동규. All rights reserved.
 * tools.js가 이 파일의 부품(R·css·runtime·목록)을 가져다 함께 써요. runtime은 문자열로 슬라이드 안에 들어가므로 바깥 변수를 쓰지 않아요.
 * 세계지도 자료: geo-data.js (자연 지구 Natural Earth, 공공 저작물)
 */
(function (root) {
  'use strict';
  const GEO = () => root.LexioGeo || (typeof require === 'function' ? require('./geo-data.js') : null);
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const int = (v, d) => { const n = Math.round(+v); return isFinite(n) ? n : d; };
  const num = (v, d) => { const n = +v; return isFinite(n) ? n : (d == null ? 0 : d); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const fmt = (v) => { const r = Math.round(v * 100) / 100; const [i, f] = String(Math.abs(r)).split('.'); return (r < 0 ? '-' : '') + i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (f ? '.' + f : ''); };
  const arr = (v) => (Array.isArray(v) ? v : []);
  const str = (v, n) => String(v == null ? '' : v).slice(0, n || 40);
  const J = (o) => esc(JSON.stringify(o));
  const pal = (p) => [p, '#FF9F43', '#2EC4B6', '#8B5CF6', '#F06595', '#FFD43B', '#4DABF7', '#A9B4BE'];
  function tint(hex, a) { const n = parseInt(hex.slice(1), 16), m = (c) => Math.round(255 - (255 - c) * a); return '#' + [n >> 16, (n >> 8) & 255, n & 255].map((c) => m(c).toString(16).padStart(2, '0')).join(''); }
  const shuffleBy = (list, seed) => { const a = list.slice(); let s = seed || 7; for (let i = a.length - 1; i > 0; i--) { s = (s * 9301 + 49297) % 233280; const j = Math.floor((s / 233280) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } if (a.length > 1 && a.every((x, i) => x === list[i])) a.push(a.shift()); return a; };
  const foot = (left, right) => `<div class="tw-foot">${left || '<span></span>'}<div class="row">${right || ''}</div></div>`;
  const state = (t) => `<p class="key tw-state" aria-live="polite">${t || ''}</p>`;
  const btn = (cls, t, ghost) => `<button class="big-btn${ghost ? ' ghost' : ''} ${cls}">${t}</button>`;
  const seg = (cls, list, on) => `<div class="seg2 ${cls}">${list.map((x, i) => `<button class="chip-btn${i === (on || 0) ? ' on' : ''}" data-v="${esc(x[0])}">${esc(x[1])}</button>`).join('')}</div>`;
  const step = (cls, name, v, a, b) => `<div class="stp ${cls}" data-min="${a}" data-max="${b}"><span class="stp-n">${esc(name)}</span><button class="stp-b stp-m" aria-label="${esc(name)} 줄이기">−</button><b class="stp-v">${v}</b><button class="stp-b stp-p" aria-label="${esc(name)} 늘리기">+</button></div>`;

  /* 지도 자리 (geo-data.js와 같은 자연 지구 도법, 동경 150° 가운데) */
  function neProj(lon, lat) {
    const R = Math.PI / 180, l = lon * R, p = lat * R, p2 = p * p, p4 = p2 * p2;
    return [l * (0.8707 - 0.131979 * p2 + p4 * (-0.013791 + p4 * (0.003971 * p2 - 0.001529 * p4))), p * (1.007226 + p2 * (0.015085 + p4 * (-0.044475 + 0.028874 * p2 - 0.005916 * p4)))];
  }
  function mapXY(lon, lat) {
    const G = GEO(); let lo = lon - G.L0; if (lo < -180) lo += 360; if (lo > 180) lo -= 360;
    const q = neProj(lo, clamp(lat, -58, 84)); return [Math.round(q[0] * G.K + G.W / 2), Math.round((G.TOP - q[1]) * G.K)];
  }
  const NAMEFIX = { 한국: '대한민국', 남한: '대한민국', 우리나라: '대한민국', 호주: '오스트레일리아', 터키: '튀르키예', 대만: '타이완', 남아공: '남아프리카 공화국', 영국: '영국', 미국: '미국' };
  function findCountry(name) {
    const G = GEO(); if (!G) return null; const n = NAMEFIX[String(name).trim()] || String(name).trim();
    return G.countries.find((c) => c.ko === n || c.id === n) || G.countries.find((c) => c.ko.replace(/\s/g, '') === n.replace(/\s/g, '')) || null;
  }
  /* 장소: "나라 이름" 또는 [이름, 경도, 위도] → {name, x, y, id} */
  function place(p) {
    if (Array.isArray(p) && p.length >= 3) { const [x, y] = mapXY(num(p[1]), num(p[2])); return { name: str(p[0], 16), x, y, id: '' }; }
    const c = findCountry(p); return c ? { name: c.ko, x: c.x, y: c.y, id: c.id } : null;
  }
  const CONT_LAB = [['아시아', 90, 47], ['유럽', 22, 54], ['아프리카', 18, 6], ['북아메리카', -102, 44], ['남아메리카', -60, -14], ['오세아니아', 134, -24]];
  const OCEAN_LAB = [['태평양', -170, 8], ['대서양', -42, 22], ['인도양', 78, -22], ['북극해', 30, 80]];

  /* Claude에게 알려 주는 설정 (tools.js SPEC에 이어 붙여요) */
  const SPEC = [
    { tool: 'cubes', name: '쌓기나무', set: 'heights[[층수...]...](위에서 본 칸마다 쌓은 개수, 앞줄이 마지막 배열), ask(count|views|build)' },
    { tool: 'ratio_bar', name: '비율 띠', set: 'total(전체 양), ratio[2~3개 수], names[항목 이름], unit' },
    { tool: 'circle_unroll', name: '원 굴리기·펼치기', set: 'mode(roll|cut), d(지름), unit, pieces(8|16|32)' },
    { tool: 'volume_box', name: '부피 상자', set: 'mode(volume|surface 처음 보일 것), dims[가로,세로,높이](1~8), unit(cm|m), switch(false면 부피·겉넓이 바꾸기 숨김)' },
    { tool: 'number_cards', name: '수 카드 놀이판', set: 'cards[숫자 4~6개], shape(frac_div|nat_frac|dec_div|mul2), goal(max|min)' },
    { tool: 'indicator_lab', name: '지시약 실험', set: 'solutions[이름...](식초,레몬즙,사이다,묽은 염산,유리 세정제,비눗물,석회수,묽은 수산화 나트륨 용액,빨랫비누 물,설탕물,소금물,증류수), indicator(litmus|btb|phenol|cabbage)' },
    { tool: 'motion_race', name: '물체의 빠르기', set: 'racers[[이름, 초속 m]...최대 3], distance(m)' },
    { tool: 'plant_flow', name: '식물 속 물의 이동', set: 'show(root|stem|leaf|all), flower(true면 꽃)' },
    { tool: 'earth_orbit', name: '지구의 자전과 공전', set: 'mode(spin|orbit), season(spring|summer|autumn|winter)' },
    { tool: 'sun_angle', name: '태양 고도와 그림자', set: 'season(summer|equinox|winter), tilt(true|false), mode(day|altitude)' },
    { tool: 'burn_lab', name: '연소 조건 실험', set: 'jars[작은|큰] , focus(burn|extinguish)' },
    { tool: 'circuit', name: '전기 회로', set: 'mode(bulb|magnet), bulbs(1~3), cells(1~3), link(series|parallel)' },
    { tool: 'world_map', name: '세계지도 찾기', set: 'mode(find|name|explore), places["나라 이름" 또는 [이름,경도,위도]...], continents(true면 대륙·대양 이름), image(지도서 지도 그림 주소, 있으면 pins[[이름,가로%,세로%]])' },
    { tool: 'choropleth', name: '지도 위 값 비교', set: 'items[["나라 이름", 값]...최대 12], unit, compare("대한민국"), source' },
    { tool: 'globe', name: '지구본', set: 'places["나라 이름"...], lines(true면 위선·경선), start("나라 이름")' },
    { tool: 'climate_chart', name: '기후 그래프', set: 'cities[{name, temp[12], rain[12]}...최대 3], source' },
    { tool: 'timeline', name: '연표', set: 'events[[사건, 연도, 설명]...최대 6]' },
    { tool: 'election', name: '모의 선거', set: 'candidates[[이름, 공약]...최대 4], secret(true면 개표 전까지 가리기)' },
    { tool: 'market', name: '시장 놀이', set: 'items[[물건, 시작 가격, 수량]...최대 3], unit(원)' },
    { tool: 'dokdo_map', name: '독도 지도', set: 'ask(near|distance|free)' },
    { tool: 'order_cards', name: '순서 카드', set: 'items[맞는 순서의 문장...3~6], parts[처음,가운데,끝 같은 묶음 이름]' },
    { tool: 'debate_scale', name: '토론 저울', set: 'topic(논제), reasons[[근거, "pro"|"con"]...최대 8]' },
    { tool: 'character_map', name: '인물 관계도', set: 'people[이름...최대 6], links[[이름1, 이름2, 관계, hide(true면 가림)]...]' },
    { tool: 'flip_cards', name: '뒤집기 카드', set: 'mode(flip|match), pairs[[앞, 뒤]...최대 8]' },
    { tool: 'story_arc', name: '이야기 흐름', set: 'events[발단부터 결말 순서의 사건 5개], stages[단계 이름 5개]' },
    { tool: 'chart_build', name: '그래프 만들기', set: 'chart(bar|line|band|pie 처음 그릴 그래프), items[[이름, 값]...최대 6], unit, step(막대·꺾은선 눈금 한 칸 값), switch(false면 그래프 바꾸기 숨김)' },
    { tool: 'pyramid', name: '인구 피라미드', set: 'groups[연령대 이름...아래부터], countries[{name, male[%...], female[%...]}...최대 2], source' },
    { tool: 'venn', name: '벤 다이어그램', set: 'a(왼쪽 이름), b(오른쪽 이름), cards[[특징, "a"|"b"|"both"]...최대 8]' },
    { tool: 'mindmap', name: '생각 그물', set: 'center, branches[{name, items[...], blank[비워 둘 낱말]}...최대 5]' },
    { tool: 'label_image', name: '그림 이름표', set: 'figure(plant|flower|cone|cylinder|prism|pyramid|sphere|circle|digest|breath), image+spots[[이름,가로%,세로%]](그림을 줄 때)' },
    { tool: 'cause_effect', name: '원인과 결과', set: 'problem, cards[[내용, "cause"|"effect"|"solution"]...최대 9]' },
    { tool: 'vote', name: '투표', set: 'question, options[2~5], hide(true면 공개 전까지 결과 가리기)' },
    { tool: 'wheel', name: '돌림판', set: 'items[칸 이름 2~12], remove(true면 나온 칸 빼기)' },
    { tool: 'idea_board', name: '생각 모으기', set: 'question, columns[묶음 이름 2~4], notes[처음 붙일 쪽지]' },
    { tool: 'groups', name: '모둠 나누기', set: 'count(학생 수), size(모둠 수 2~8)' },
    { tool: 'beat', name: '박자 맞추기', set: 'bpm(40~180), beats(박 수 2~6), sub(한 박을 나누는 수 1~4), pattern[칸마다 0|1|2(센 소리)], name(장단·리듬 이름)' },
  ];
  const LIST = [
    ['cubes', '쌓기나무', ['수학'], '<path d="M4 15.5 8 13.5l4 2v4l-4 2-4-2z"/><path d="M12 15.5l4-2 4 2v4l-4 2-4-2zM8 9.5l4-2 4 2v4l-4 2-4-2z"/>'],
    ['ratio_bar', '비율 띠', ['수학'], '<rect x="3.5" y="8.5" width="17" height="7" rx="1.5"/><path d="M10.5 8.5v7"/><path d="M3.5 8.5h7v7h-7" fill="currentColor" opacity=".25" stroke="none"/>'],
    ['circle_unroll', '원 굴리기·펼치기', ['수학'], '<circle cx="8" cy="10" r="4.5"/><path d="M3.5 19.5h17M8 10l3.2-3.2"/><path d="M15 16.5l1.5-3 1.5 3 1.5-3"/>'],
    ['volume_box', '부피 상자', ['수학'], '<path d="M4 8.5 12 4.5l8 4v8l-8 4-8-4z"/><path d="M4 8.5l8 4 8-4M12 12.5v8M8 6.5l8 4M8 14.5l8-4"/>'],
    ['number_cards', '수 카드 놀이판', ['수학'], '<rect x="3.5" y="5" width="7" height="10" rx="1.5"/><rect x="13.5" y="9" width="7" height="10" rx="1.5"/><path d="M7 8.5v3.5M17 12.5v3.5M15.3 14.2h3.4"/>'],
    ['indicator_lab', '지시약 실험', ['과학'], '<path d="M9 3.5h6M10 3.5v14a2 2 0 0 0 4 0v-14"/><path d="M10 12h4"/><path d="M18.5 6.5c0 1-1 2-1 3a1 1 0 0 0 2 0c0-1-1-2-1-3z"/>'],
    ['motion_race', '물체의 빠르기', ['과학'], '<path d="M3.5 18.5h17M3.5 13h10M3.5 7.5h14"/><circle cx="16.5" cy="13" r="1.8"/><circle cx="19" cy="7.5" r="1.5"/>'],
    ['plant_flow', '식물 속 물의 이동', ['과학'], '<path d="M12 20.5V9M12 13c-3 0-5-2-5.5-5 3 0 5 2 5.5 5zM12 10.5c2.5 0 4.5-1.5 5-4.5-3 0-4.5 1.5-5 4.5z"/><path d="M12 20.5l-3 1.5M12 20.5l3 1.5"/>'],
    ['earth_orbit', '지구의 자전과 공전', ['과학'], '<circle cx="12" cy="12" r="2.6"/><ellipse cx="12" cy="12" rx="9" ry="5"/><circle cx="20.2" cy="10" r="1.4" fill="currentColor" stroke="none"/>'],
    ['sun_angle', '태양 고도와 그림자', ['과학'], '<circle cx="17" cy="6.5" r="2.5"/><path d="M8 19.5v-8M3.5 19.5h17"/><path d="M8 19.5H3.8" stroke-width="2.6"/><path d="M15.2 8.3 8 11.5"/>'],
    ['burn_lab', '연소 조건 실험', ['과학'], '<path d="M12 4c1.8 2.2 3 3.7 3 5.5a3 3 0 0 1-6 0C9 8 10 7 12 4z"/><path d="M10.5 13h3v7h-3z"/><path d="M6.5 20.5v-10a5.5 5.5 0 0 1 11 0v10"/>'],
    ['circuit', '전기 회로', ['과학'], '<path d="M5 9.5V5h14v14H5v-5"/><path d="M3 9.5h4M4 12h2"/><circle cx="12" cy="5" r="2.2"/><path d="M15 19l2-2"/>'],
    ['world_map', '세계지도 찾기', ['사회'], '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.5 3.5 5.5 3.5 8.5s-1 6-3.5 8.5M12 3.5C9.5 6 8.5 9 8.5 12s1 6 3.5 8.5"/>'],
    ['choropleth', '지도 위 값 비교', ['사회'], '<path d="M3.5 6.5 9 4.5l6 2 5.5-2v13l-5.5 2-6-2-5.5 2z"/><circle cx="9" cy="11" r="2.4"/><circle cx="15.5" cy="12.5" r="1.4"/>'],
    ['globe', '지구본', ['사회'], '<circle cx="12" cy="11" r="7"/><path d="M5 11h14M12 4c2 2 3 4.5 3 7s-1 5-3 7M12 4c-2 2-3 4.5-3 7s1 5 3 7"/><path d="M8.5 21h7"/>'],
    ['climate_chart', '기후 그래프', ['사회', '과학'], '<path d="M3.5 20.5h17"/><path d="M6 20.5v-4M10 20.5v-6M14 20.5v-9M18 20.5v-5"/><path d="M5 10l4-3 4 2 6-5"/>'],
    ['timeline', '연표', ['사회'], '<path d="M3.5 12h17"/><circle cx="7" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="17" cy="12" r="1.6"/><path d="M7 10.4V6.5M12 13.6v4M17 10.4V6.5"/>'],
    ['election', '모의 선거', ['사회'], '<path d="M4.5 12.5h15v8h-15z"/><path d="M8.5 12.5l1-8h5l1 8"/><path d="M10.5 8.5l1.2 1.2 2-2.4"/>'],
    ['market', '시장 놀이', ['사회'], '<path d="M4 9.5h16l-1 10.5H5z"/><path d="M8.5 9.5a3.5 3.5 0 0 1 7 0"/><path d="M12 13v4M10.5 14.5h3"/>'],
    ['dokdo_map', '독도 지도', ['사회'], '<path d="M5 18.5c1.5-2 2.5-3 4.5-3.5"/><path d="M14 9.5c.8-1 2-1.4 2.6-.6s-.2 1.9-1.4 2.2-1.6-.6-1.2-1.6zM18.5 13l.6-1 .6 1z"/><path d="M14.8 10 19 12.6" stroke-dasharray="1.2 1.6"/>'],
    ['order_cards', '순서 카드', ['국어'], '<rect x="4" y="3.5" width="16" height="4.5" rx="1.2"/><rect x="4" y="10" width="16" height="4.5" rx="1.2"/><rect x="4" y="16.5" width="16" height="4.5" rx="1.2"/>'],
    ['debate_scale', '토론 저울', ['국어'], '<path d="M12 4v16M8 20.5h8M4.5 8.5h15"/><path d="M4.5 8.5 2.5 14h4zM19.5 8.5l-2 5.5h4z"/>'],
    ['character_map', '인물 관계도', ['국어'], '<circle cx="6.5" cy="7" r="2.5"/><circle cx="17.5" cy="7" r="2.5"/><circle cx="12" cy="17" r="2.5"/><path d="M9 7h6M8 9l2.6 5.6M16 9l-2.6 5.6"/>'],
    ['flip_cards', '뒤집기 카드', ['국어', '공통'], '<rect x="3.5" y="5" width="9" height="13" rx="1.6"/><path d="M15 5.5h4a1.5 1.5 0 0 1 1.5 1.5v10a1.5 1.5 0 0 1-1.5 1.5h-4"/><path d="M8 9.5v4"/>'],
    ['story_arc', '이야기 흐름', ['국어'], '<path d="M3.5 18c3 0 4-3 6-7s3-6 4.5-6 2.5 4 3 7 1.5 4 3.5 4"/><circle cx="14" cy="5" r="1.3" fill="currentColor" stroke="none"/>'],
    ['chart_build', '그래프 만들기', ['수학', '과학'], '<path d="M3.5 20.5h17"/><path d="M7 20.5v-6M12 20.5v-10M17 20.5v-4"/><path d="m15.5 7 1.5-1.5L18.5 7M17 5.5v6"/>'],
    ['pyramid', '인구 피라미드', ['사회'], '<path d="M12 3.5v17"/><path d="M12 6.5H9.5M12 9.5H8M12 12.5H6.5M12 15.5H5M12 18.5H4M12 6.5h2.5M12 9.5H16M12 12.5h5.5M12 15.5H19M12 18.5H20"/>'],
    ['venn', '벤 다이어그램', ['공통'], '<circle cx="9" cy="12" r="6"/><circle cx="15" cy="12" r="6"/>'],
    ['mindmap', '생각 그물', ['사회', '공통'], '<circle cx="12" cy="12" r="3"/><circle cx="4.5" cy="5.5" r="1.8"/><circle cx="19.5" cy="5.5" r="1.8"/><circle cx="4.5" cy="18.5" r="1.8"/><circle cx="19.5" cy="18.5" r="1.8"/><path d="m6 7 3.8 3M18 7l-3.8 3M6 17l3.8-3M18 17l-3.8-3"/>'],
    ['label_image', '그림 이름표', ['과학', '수학', '공통'], '<path d="M4 4.5h11l5 5v10H4z"/><path d="M8 9.5h4M8 13.5h8M8 17h5"/>'],
    ['cause_effect', '원인과 결과', ['사회', '공통'], '<rect x="3" y="9" width="6" height="6" rx="1.4"/><rect x="15" y="9" width="6" height="6" rx="1.4"/><path d="M9 12h5.5M12.5 10l2 2-2 2"/>'],
    ['vote', '투표', ['공통'], '<path d="M4.5 20.5h15"/><rect x="5.5" y="12" width="3.5" height="8.5" rx=".8"/><rect x="10.3" y="6" width="3.5" height="14.5" rx=".8"/><rect x="15.1" y="9.5" width="3.5" height="11" rx=".8"/>'],
    ['wheel', '돌림판', ['공통'], '<circle cx="12" cy="13" r="7.5"/><path d="M12 13V5.5M12 13l6.5 3.7M12 13l-6.5 3.7"/><path d="m10.5 2.5 1.5 2.5 1.5-2.5z"/>'],
    ['idea_board', '생각 모으기', ['공통'], '<rect x="3.5" y="4" width="7.5" height="7.5" rx="1"/><rect x="13" y="4" width="7.5" height="7.5" rx="1"/><rect x="8" y="13" width="7.5" height="7.5" rx="1"/>'],
    ['groups', '모둠 나누기', ['공통'], '<circle cx="7" cy="8" r="2.2"/><circle cx="17" cy="8" r="2.2"/><circle cx="7" cy="16.5" r="2.2"/><circle cx="17" cy="16.5" r="2.2"/><path d="M12 3.5v17M3.5 12.3h17"/>'],
    ['beat', '박자 맞추기', ['음악', '공통'], '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>'],
  ];
  const CATALOG = LIST.map(([tool, name, subj]) => ({ tool, name, subj }));
  const ICONS = {}; LIST.forEach(([t, , , i]) => { ICONS[t] = i; });
  ICONS.음악 = '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>';

  /* ---------- 그리기 (앱과 node 시험에서 실행) ---------- */
  const tray = (cards, cls) => `<div class="tray ${cls || ''}">${cards.map((c, i) => `<div class="card" tabindex="0" role="button" data-id="${c.id != null ? esc(c.id) : i}">${esc(c.t)}</div>`).join('')}</div>`;
  const R = {
    cubes(s) {
      return `<div class="split cb-split">
          <div class="viewer cb-view"><svg class="cb-iso" viewBox="-520 -460 1040 800"></svg></div>
          <div class="col">${seg('cb-seg', [['top', '위에서 본 모양'], ['front', '앞'], ['side', '오른쪽 옆']])}
            <svg class="cb-plan" viewBox="0 0 640 380"></svg>
            <div class="row"><button class="big-btn cb-count">몇 개일까요?</button><button class="big-btn ghost cb-reset">처음 모양</button></div>
            ${state('위에서 본 모양의 칸을 누르면 쌓기나무를 더할 수 있어요')}</div></div>`;
    },
    ratio_bar(s) {
      const r = arr(s.ratio).slice(0, 3).map((v) => clamp(int(v, 1), 1, 20));
      const terms = (r.length >= 2 ? r : [3, 2]).map((v, i) => step('rb-t', str(arr(s.names)[i] || ['가', '나', '다'][i], 8), v, 1, 20)).join('');
      return `<div class="rb"><svg class="rb-svg" viewBox="0 0 1600 300"></svg>
          <div class="tw-foot"><div class="row">${terms}</div><div class="row"><button class="big-btn rb-show">얼마씩일까요?</button></div></div>${state('')}</div>`;
    },
    circle_unroll(s) {
      const cut = s.mode === 'cut';
      return `<div class="cu" data-mode="${cut ? 'cut' : 'roll'}">${seg('cu-seg', [['roll', '굴려 보기'], ['cut', '잘라 붙이기']], cut ? 1 : 0)}
          <svg class="cu-svg" viewBox="0 0 1600 470"></svg>
          <div class="slider"><button class="round-btn cu-play" aria-label="움직이기"><svg viewBox="0 0 24 24" width="40" height="40"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg></button><input type="range" min="0" max="100" value="0" aria-label="움직인 정도">
          ${seg('cu-n', [['8', '8조각'], ['16', '16조각'], ['32', '32조각']], 1)}</div>${state('')}</div>`;
    },
    volume_box(s) {
      const d = arr(s.dims).length === 3 ? s.dims.map((v) => clamp(int(v, 2), 1, 8)) : [4, 3, 2], sf = s.mode === 'surface';
      return `<div class="split vb-split${sf ? ' surf' : ''}" data-mode="${sf ? 'surface' : 'volume'}">
          <div class="viewer"><svg class="vb-iso" viewBox="-520 -460 1040 800"></svg><svg class="vb-net" viewBox="0 0 1040 800"></svg></div>
          <div class="col">${s.switch === false ? '' : seg('vb-seg', [['volume', '부피'], ['surface', '겉넓이']], sf ? 1 : 0)}<div class="vb-stp">${step('vb-a', '가로', d[0], 1, 8)}${step('vb-b', '세로', d[1], 1, 8)}${step('vb-c', '높이', d[2], 1, 8)}</div>
            <div class="slider vb-sl"><button class="round-btn vb-play" aria-label="한 층씩 쌓기"><svg viewBox="0 0 24 24" width="40" height="40"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg></button><input type="range" min="0" max="${d[2]}" value="${d[2]}" aria-label="쌓은 층수"></div>
            <p class="body vb-txt" aria-live="polite"></p></div></div>`;
    },
    number_cards(s) {
      const cards = arr(s.cards).map((v) => clamp(int(v, 0), 0, 9)).slice(0, 6);
      const shape = ['frac_div', 'nat_frac', 'nat_div', 'dec_div', 'dec_div2'].includes(s.shape) ? s.shape : 'frac_div';
      const slot = (i) => `<div class="nc-slot" tabindex="0" role="button" data-slot="${i}" aria-label="${i + 1}번째 칸"></div>`;
      const fr = (a, b) => `<span class="nc-fr">${slot(a)}<i></i>${slot(b)}</span>`;
      const ex = { frac_div: `${fr(0, 1)}<b>÷</b>${fr(2, 3)}`, nat_frac: `${fr(0, 1)}<b>÷</b>${slot(2)}`, nat_div: `${slot(0)}<b>÷</b>${slot(1)}`,
        dec_div: `${slot(0)}<b class="dot">.</b>${slot(1)}<b>÷</b>${slot(2)}`, dec_div2: `${slot(0)}<b class="dot">.</b>${slot(1)}<b>÷</b>${slot(2)}<b class="dot">.</b>${slot(3)}` }[shape];
      const list = cards.length >= 2 ? cards : [2, 3, 5, 7];
      return `<div class="nc" data-shape="${shape}">
          <div class="nc-cards">${list.map((v, i) => `<div class="card nc-card" tabindex="0" role="button" data-id="c${i}" data-v="${v}">${v}</div>`).join('')}</div>
          <div class="nc-ex">${ex}<b>=</b><span class="nc-out">?</span></div>
          <div class="tw-foot"><p class="key nc-say" aria-live="polite">카드를 끌어서 빈칸에 넣어 볼까요?</p><div class="row"><button class="big-btn ghost nc-clear">다시</button><button class="big-btn nc-best">${s.goal === 'min' ? '가장 작은 값은?' : '가장 큰 값은?'}</button></div></div></div>`;
    },
    indicator_lab(s) {
      const sol = arr(s.solutions).slice(0, 6).map((x) => (Array.isArray(x) ? str(x[0], 14) : str(x, 14))).filter(Boolean);
      const list = sol.length ? sol : ['식초', '레몬즙', '사이다', '유리 세정제', '비눗물', '석회수'];
      const ind = ['litmus', 'btb', 'phenol', 'cabbage'].indexOf(s.indicator);
      return `<div class="il">${seg('il-seg', [['litmus', '리트머스 종이'], ['btb', 'BTB 용액'], ['phenol', '페놀프탈레인 용액'], ['cabbage', '붉은 양배추 지시약']], Math.max(0, ind))}
          <div class="il-tubes">${list.map((n, i) => `<div class="il-tube" tabindex="0" role="button" data-i="${i}" aria-label="${esc(n)}"><div class="il-strips"><i class="lb"></i><i class="lr"></i></div><div class="il-glass"><div class="il-liq"></div></div><p class="il-name">${esc(n)}</p><p class="il-kind"></p></div>`).join('')}</div>
          <div class="tw-foot"><p class="key il-say" aria-live="polite">시험관을 눌러 지시약을 넣어 볼까요?</p><div class="row"><button class="big-btn ghost il-acid">산성 용액 넣기</button><button class="big-btn ghost il-base">염기성 용액 넣기</button><button class="big-btn il-sort">분류해 볼까요?</button></div></div></div>`;
    },
    motion_race(s) {
      const rs = arr(s.racers).filter(Array.isArray).slice(0, 3);
      const list = rs.length ? rs : [['달리는 사람', 5], ['자전거', 8], ['자동차', 15]];
      return `<div class="mr"><div class="mr-lanes">${list.map((r, i) => `<div class="mr-lane"><span class="mr-name">${esc(str(r[0], 8))}</span><div class="mr-track"><i class="mr-dot" style="--c:${pal('#3182F6')[i]}"></i></div><span class="mr-time" aria-live="polite"></span></div>`).join('')}</div>
          <svg class="mr-g" viewBox="0 0 1600 260"></svg>
          <div class="tw-foot"><p class="key mr-say" aria-live="polite"></p><div class="row"><button class="big-btn ghost mr-reset">다시</button><button class="big-btn mr-go">출발</button></div></div></div>`;
    },
    plant_flow(s) {
      const flower = s.flower !== false;
      const parts = [['root', '뿌리'], ['stem', '줄기'], ['leaf', '잎']].concat(flower ? [['flower', '꽃']] : []);
      return `<div class="split pf-split"><div class="viewer pf-view" style="background:#fff"><svg class="pf-svg" viewBox="0 0 700 720">
          <rect x="0" y="470" width="700" height="250" fill="#EAD9C3"/><path d="M0 470H700" stroke="#C8B08F" stroke-width="6"/>
          <g class="pf-part" data-p="root" tabindex="0" role="button" aria-label="뿌리"><path d="M350 470v120M350 520l-70 60M350 540l80 70M350 590l-40 70M280 580l-50 30M430 610l40 50M350 590l30 60" stroke="#B9895B" stroke-width="12" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>
          <g class="pf-part" data-p="stem" tabindex="0" role="button" aria-label="줄기"><path d="M350 470V${flower ? 150 : 120}" stroke="#2F9E44" stroke-width="22" stroke-linecap="round"/></g>
          <g class="pf-part" data-p="leaf" tabindex="0" role="button" aria-label="잎"><path d="M350 360c-60-60-170-60-230-10 70 40 170 50 230 10z" fill="#51CF66" stroke="#2F9E44" stroke-width="6" stroke-linejoin="round"/><path d="M350 270c60-60 170-60 230-10-70 40-170 50-230 10z" fill="#51CF66" stroke="#2F9E44" stroke-width="6" stroke-linejoin="round"/><path d="M350 360 140 350M350 270 560 260" stroke="#2F9E44" stroke-width="4" stroke-linecap="round"/></g>
          ${flower ? `<g class="pf-part" data-p="flower" tabindex="0" role="button" aria-label="꽃">${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="350" cy="92" rx="28" ry="52" transform="rotate(${a} 350 140)" fill="#FFA8C5" stroke="#F06595" stroke-width="5"/>`).join('')}<circle cx="350" cy="140" r="26" fill="#FFD43B" stroke="#F59F00" stroke-width="5"/></g>` : ''}
          <g class="pf-water"></g><g class="pf-vapor"></g></svg></div>
        <div class="col"><div class="row">${parts.map((p) => `<button class="pill-btn" data-p="${p[0]}">${p[1]}</button>`).join('')}</div>
          <div class="part-box" aria-live="polite"><p class="key pf-k">부분을 눌러 보세요</p><p class="sub pf-t"></p></div>
          <div class="row"><button class="big-btn pf-go">물 따라가기</button><button class="big-btn ghost pf-cut">줄기 자른 면</button></div></div></div>`;
    },
    earth_orbit(s) {
      const orbit = s.mode === 'orbit';
      return `<div class="eo" data-mode="${orbit ? 'orbit' : 'spin'}">${seg('eo-seg', [['spin', '자전'], ['orbit', '공전']], orbit ? 1 : 0)}
          <svg class="eo-svg" viewBox="0 0 1600 480"></svg>
          <div class="slider"><button class="round-btn eo-play" aria-label="움직이기"><svg viewBox="0 0 24 24" width="40" height="40"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg></button><input type="range" min="0" max="360" value="0" aria-label="움직인 정도"><span class="key eo-read" aria-live="polite"></span></div></div>`;
    },
    sun_angle(s) {
      const si = ['summer', 'equinox', 'winter'].indexOf(s.season);
      return `<div class="sa">${'<div class="tw-foot">' + seg('sa-season', [['summer', '여름(하지)'], ['equinox', '봄·가을'], ['winter', '겨울(동지)']], si < 0 ? 1 : si) + `<button class="chip-btn sa-tilt${s.tilt === false ? ' on' : ''}">자전축이 기울어지지 않았다면?</button></div>`}
          <div class="sa-row"><svg class="sa-scene" viewBox="0 0 800 420"></svg><svg class="sa-graph" viewBox="0 0 800 420"></svg></div>
          <div class="slider"><span class="key sa-time"></span><input type="range" min="300" max="1140" step="5" value="750" aria-label="시각"><span class="key sa-read" aria-live="polite"></span></div></div>`;
    },
    burn_lab() {
      return `<div class="split bl-split"><div class="viewer bl-view" style="background:#fff"><svg class="bl-svg" viewBox="0 0 700 620"></svg></div>
        <div class="col">${seg('bl-jar', [['none', '덮지 않기'], ['small', '작은 병'], ['big', '큰 병']])}
          <div class="row bl-cond"><button class="chip-btn on" data-c="fuel">탈 물질</button><button class="chip-btn on" data-c="o2">산소</button><button class="chip-btn on" data-c="heat">발화점 이상의 온도</button></div>
          <div class="row"><button class="big-btn ghost bl-water">물 뿌리기</button><button class="big-btn ghost bl-wick">심지 자르기</button><button class="big-btn bl-light">불 붙이기</button></div>
          ${state('')}</div></div>`;
    },
    circuit(s) {
      const mag = s.mode === 'magnet';
      return `<div class="ci" data-mode="${mag ? 'magnet' : 'bulb'}">${seg('ci-seg', [['bulb', '전구 연결'], ['magnet', '전자석']], mag ? 1 : 0)}
          <div class="split ci-split"><div class="viewer ci-view" style="background:#fff"><svg class="ci-svg" viewBox="0 0 900 560"></svg></div>
          <div class="col ci-ctl">${step('ci-cells', '전지', clamp(int(s.cells, 1), 1, 3), 1, 3)}${step('ci-bulbs', '전구', clamp(int(s.bulbs, 2), 1, 3), 1, 3)}
            <div class="row ci-link">${seg('ci-lk', [['series', '전구 직렬'], ['parallel', '전구 병렬']], s.link === 'parallel' ? 1 : 0)}</div>
            <div class="row"><button class="big-btn ci-sw">스위치 닫기</button><button class="big-btn ghost ci-flip">전지 방향 바꾸기</button></div>
            ${state('')}</div></div></div>`;
    },
  };
  function worldSvg(cls, extra) {
    const G = GEO(); if (!G) return '<p class="sub">지도 자료가 없어요</p>';
    const ps = G.countries.map((c) => `<path class="wm-c" data-id="${c.id}" data-ko="${esc(c.ko)}" data-x="${c.x}" data-y="${c.y}" d="${c.d}"/>`).join('');
    return `<svg class="${cls}" viewBox="0 0 ${G.W} ${G.H}"><rect class="wm-sea" x="0" y="0" width="${G.W}" height="${G.H}" rx="24"/><g class="wm-land">${ps}</g>${extra || ''}</svg>`;
  }
  function contLabels(on) {
    if (!on) return '';
    return `<g class="wm-lab">${CONT_LAB.map((c) => { const [x, y] = mapXY(c[1], c[2]); return `<text class="wm-cont" x="${x}" y="${y}" text-anchor="middle">${c[0]}</text>`; }).join('')}${OCEAN_LAB.map((c) => { const [x, y] = mapXY(c[1], c[2]); return `<text class="wm-ocean" x="${x}" y="${y}" text-anchor="middle">${c[0]}</text>`; }).join('')}</g>`;
  }
  Object.assign(R, {
    world_map(s) {
      const mode = ['find', 'name', 'explore'].includes(s.mode) ? s.mode : 'find';
      const pl = arr(s.places).map(place).filter(Boolean).slice(0, 12);
      const places = pl.length ? pl : ['대한민국', '중국', '일본', '미국', '브라질', '이집트', '오스트레일리아', '프랑스'].map(place).filter(Boolean);
      if (s.image) {
        const pins = arr(s.pins).filter(Array.isArray).slice(0, 16).map((p, i) => `<button class="wm-ipin" style="left:${clamp(num(p[1]), 0, 100)}%;top:${clamp(num(p[2]), 0, 100)}%" data-i="${i}" aria-label="${i + 1}번 장소"><span>${i + 1}</span><b>${esc(str(p[0], 14))}</b></button>`).join('');
        return `<div class="wm wm-img" data-mode="name"><div class="wm-box"><img src="${esc(s.image)}" alt="지도"/>${pins}</div>
          <div class="tw-foot"><p class="key wm-say" aria-live="polite">번호를 누르면 이름이 보여요</p><div class="row"><button class="big-btn ghost wm-all">모두 보기</button></div></div></div>`;
      }
      const pins = mode === 'name' ? `<g class="wm-pins">${places.map((p, i) => `<g class="wm-pin" tabindex="0" role="button" data-i="${i}" transform="translate(${p.x} ${p.y})" aria-label="${i + 1}번 장소"><circle r="22"/><text y="9" text-anchor="middle">${i + 1}</text><text class="wm-pn" y="-34" text-anchor="middle">${esc(p.name)}</text></g>`).join('')}</g>` : '';
      return `<div class="wm" data-mode="${mode}" data-places="${J(places.map((p) => [p.name, p.id, p.x, p.y]))}">
          <div class="wm-box">${worldSvg('wm-svg', contLabels(s.continents !== false) + pins + '<g class="wm-tag"></g>')}</div>
          <div class="tw-foot"><p class="key wm-say" aria-live="polite"></p><div class="row">${mode === 'find' ? '<button class="big-btn ghost wm-skip">정답 보기</button><button class="big-btn wm-next">다음 나라</button>' : mode === 'name' ? '<button class="big-btn ghost wm-all">모두 보기</button>' : ''}</div></div></div>`;
    },
    choropleth(s) {
      let items = arr(s.items).filter(Array.isArray).map((x) => ({ p: place(x[0]), v: Math.max(0, num(x[1])) })).filter((x) => x.p).slice(0, 12);
      if (!items.length) items = [['인도', 14.3], ['중국', 14.1], ['미국', 3.4], ['인도네시아', 2.8], ['파키스탄', 2.4], ['나이지리아', 2.2], ['브라질', 2.2], ['대한민국', 0.52]].map((x) => ({ p: place(x[0]), v: x[1] })).filter((x) => x.p);
      const unit = s.items ? str(s.unit, 8) : '억 명', max = Math.max(...items.map((x) => x.v)) || 1, cmp = s.compare ? (place(s.compare) || {}).name : '대한민국';
      const sorted = items.slice().sort((a, b) => b.v - a.v);
      const dots = sorted.map((x, i) => `<g class="cp-dot${x.p.name === cmp ? ' me' : ''}" tabindex="0" role="button" data-i="${i}" transform="translate(${x.p.x} ${x.p.y})" aria-label="${esc(x.p.name)} ${fmt(x.v)}${esc(unit)}"><circle r="${Math.max(9, 70 * Math.sqrt(x.v / max)).toFixed(1)}"/><text class="cp-t" y="-8" text-anchor="middle">${esc(x.p.name)}</text><text class="cp-v" y="34" text-anchor="middle">${fmt(x.v)}${esc(unit)}</text></g>`).join('');
      const src = s.items ? s.source : '국제 연합(UN) 세계 인구 전망 2024, 2023년 값을 반올림';
      return `<div class="cp"><div class="wm-box">${worldSvg('wm-svg cp-svg', `<g class="cp-dots">${dots}</g>`)}</div>
          <div class="tw-foot">${src ? `<p class="sub cp-src">자료: ${esc(str(src, 60))}</p>` : '<span></span>'}<div class="row"><button class="big-btn ghost cp-all">값 모두 보기</button><button class="big-btn cp-rank">순위 보기</button></div></div>
          <ol class="cp-list">${sorted.map((x) => `<li><b>${esc(x.p.name)}</b><span>${fmt(x.v)}${esc(unit)}</span></li>`).join('')}</ol></div>`;
    },
    globe(s) {
      const G = GEO(); const pl = arr(s.places).map((n) => findCountry(n)).filter(Boolean).slice(0, 10);
      const list = (pl.length ? pl : ['대한민국', '미국', '브라질', '이집트', '오스트레일리아'].map(findCountry).filter(Boolean)).map((c) => [c.ko, c.lon, c.lat]);
      const st = findCountry(s.start || '대한민국') || { lon: 127.5, lat: 36 };
      return `<div class="split gl-split"><div class="viewer gl-view"><svg class="gl-svg" viewBox="-330 -330 660 660"></svg><p class="hint">손가락으로 지구본을 돌려 보세요</p>
          <script type="application/json" class="gl-land">${G ? JSON.stringify(G.land) : '[]'}</script></div>
        <div class="col"><div class="row gl-places" data-places="${J(list)}" data-start="${J([st.lon, st.lat])}">${list.map((p, i) => `<button class="pill-btn" data-i="${i}">${esc(p[0])}</button>`).join('')}</div>
          <div class="part-box" aria-live="polite"><p class="key gl-k">나라 이름을 눌러 보세요</p><p class="sub gl-t"></p></div>
          <div class="row"><button class="chip-btn on gl-lines">위선·경선</button><button class="big-btn ghost gl-home">처음 자리</button></div></div></div>`;
    },
    climate_chart(s) {
      const cs = arr(s.cities).filter((c) => c && arr(c.temp).length === 12 && arr(c.rain).length === 12).slice(0, 3);
      const list = cs.length ? cs : [
        { name: '서울', temp: [-2.0, 0.6, 5.8, 12.2, 17.6, 22.1, 24.9, 25.7, 21.2, 14.8, 7.2, 0.4], rain: [16.8, 28.2, 36.9, 72.9, 103.6, 129.5, 414.4, 348.2, 141.5, 52.2, 51.1, 22.6] },
        { name: '싱가포르', temp: [26.5, 27.1, 27.6, 28.0, 28.3, 28.3, 27.9, 27.9, 27.6, 27.6, 27.0, 26.5], rain: [243, 159, 186, 179, 172, 162, 158, 176, 169, 193, 256, 288] }];
      const src = cs.length ? s.source : '서울은 기상청 1991~2020년 평년값, 싱가포르는 대략적인 평년값';
      return `<div class="cc" data-cities="${J(list.map((c) => ({ name: str(c.name, 10), temp: c.temp.map((v) => num(v)), rain: c.rain.map((v) => Math.max(0, num(v))) })))}">
          ${seg('cc-seg', list.map((c, i) => [String(i), str(c.name, 10)]))}
          <svg class="cc-svg" viewBox="0 0 1600 470"></svg>
          <div class="tw-foot">${src ? `<p class="sub cc-src">자료: ${esc(str(src, 60))}</p>` : '<span></span>'}<p class="key cc-read" aria-live="polite">달을 누르면 값이 보여요</p></div></div>`;
    },
    timeline(s) {
      let ev = arr(s.events).filter(Array.isArray).map((e) => [str(e[0], 18), int(e[1], 0), str(e[2], 80)]).slice(0, 6);
      if (ev.length < 2) ev = [['4·19 혁명', 1960, '학생과 시민들이 3·15 부정 선거에 맞서 일어났어요'], ['5·18 민주화 운동', 1980, '광주의 시민과 학생들이 민주주의를 지키려고 계엄군에 맞섰어요'], ['6월 민주 항쟁', 1987, '시민들의 요구로 대통령을 국민이 직접 뽑게 되었어요'], ['지방 자치제 전면 실시', 1995, '지역 주민이 지방 의회 의원과 단체장을 모두 직접 뽑게 되었어요']];
      const yr = (y) => (y < 0 ? '기원전 ' + -y : y) + '년';
      const slots = ev.slice().sort((a, b) => a[1] - b[1]);
      const cards = shuffleBy(ev.map((e, i) => ({ id: i, t: e[0] })), 11);
      return `<div class="tl" data-ev="${J(ev)}"><div class="tl-line">${slots.map((e) => `<div class="tl-slot zone" tabindex="0" role="button" data-y="${e[1]}"><p class="tl-y">${esc(yr(e[1]))}</p><div class="tl-drop"></div></div>`).join('')}</div>
          ${tray(cards, 'tl-tray')}
          <div class="tw-foot"><p class="key tl-say" aria-live="polite">사건 카드를 알맞은 해에 놓아 볼까요?</p><div class="row"><button class="big-btn ghost tl-reset">다시</button><button class="big-btn tl-check">확인하기</button></div></div></div>`;
    },
    election(s) {
      let cs = arr(s.candidates).filter(Array.isArray).map((c) => [str(c[0], 8), str(c[1], 40)]).slice(0, 4);
      if (cs.length < 2) cs = [['기호 1번', '쉬는 시간에 운동장 놀이 기구를 함께 정리해요'], ['기호 2번', '학급 문고에 읽고 싶은 책을 추천받아 채워요'], ['기호 3번', '한 달에 한 번 학급 회의로 규칙을 고쳐요']];
      return `<div class="el" data-secret="${s.secret === false ? 0 : 1}">
          <div class="el-cands">${cs.map((c, i) => `<button class="el-c" data-i="${i}"><b>${esc(c[0])}</b><span>${esc(c[1])}</span><i class="el-bar"><em></em></i><strong class="el-n"></strong></button>`).join('')}</div>
          <div class="row el-rules">${[['보통 선거', '일정한 나이가 되면 누구나 투표할 수 있어요'], ['평등 선거', '누구나 한 사람이 한 표씩 똑같이 투표해요'], ['직접 선거', '다른 사람이 대신하지 않고 자신이 직접 투표해요'], ['비밀 선거', '누구에게 투표했는지 다른 사람이 알 수 없게 해요']].map((r) => `<button class="chip-btn el-rule" data-t="${esc(r[1])}">${r[0]}</button>`).join('')}</div>
          <div class="tw-foot"><p class="key el-say" aria-live="polite">한 사람이 한 번씩 후보를 눌러 투표해요</p><div class="row"><button class="big-btn ghost el-reset">다시</button><button class="big-btn el-count">개표하기</button></div></div></div>`;
    },
    market(s) {
      let it = arr(s.items).filter(Array.isArray).map((x) => [str(x[0], 8), Math.max(10, int(x[1], 1000))]).slice(0, 3);
      if (!it.length) it = [['딸기 한 상자', 12000]];
      return `<div class="mk" data-items="${J(it)}" data-unit="${esc(str(s.unit || '원', 4))}">${it.length > 1 ? seg('mk-seg', it.map((x, i) => [String(i), x[0]])) : `<p class="key">${esc(it[0][0])}</p>`}
          <div class="mk-row"><div class="mk-side"><p class="sub">사려는 사람</p><p class="mk-n mk-d">●●●●●</p><div class="row"><button class="chip-btn mk-dm">줄어요</button><button class="chip-btn mk-dp">늘어요</button></div></div>
            <div class="mk-mid"><p class="sub">가격</p><p class="mk-price"></p><p class="key mk-arrow" aria-live="polite"></p></div>
            <div class="mk-side"><p class="sub">팔려는 물건의 양</p><p class="mk-n mk-s">●●●●●</p><div class="row"><button class="chip-btn mk-sm">줄어요</button><button class="chip-btn mk-sp">늘어요</button></div></div></div>
          <svg class="mk-g" viewBox="0 0 1600 200"></svg>
          <div class="tw-foot"><p class="sub mk-note">가격이 정해지는 원리를 보여 주는 예시예요</p><button class="big-btn ghost mk-reset">처음으로</button></div></div>`;
    },
    dokdo_map(s) {
      const G = GEO(), W = 1000, H = 640, lon0 = 127.6, lon1 = 134.6, lat0 = 34.2, lat1 = 38.8, kx = W / (lon1 - lon0), ky = kx / Math.cos((36.5 * Math.PI) / 180);
      const P = (lo, la) => [Math.round((lo - lon0) * kx), Math.round((lat1 - la) * ky)];
      const land = G ? G.east.map((r) => 'M' + r.map((p, i) => P(p[0] / 100, p[1] / 100).join(' ')).join('L') + 'Z').join('') : '';
      const spots = [['울릉도', 130.86, 37.5], ['독도', 131.87, 37.24], ['오키 섬', 133.3, 36.25], ['죽변', 129.42, 37.06]];
      const hgt = Math.round((lat1 - lat0) * ky);
      return `<div class="split dk-split"><div class="viewer dk-view"><svg class="dk-svg" viewBox="0 0 ${W} ${hgt}"><rect width="${W}" height="${hgt}" class="dk-sea"/><path class="dk-land" d="${land}"/>
          <text class="dk-lab" x="${P(128.3, 36.2)[0]}" y="${P(128.3, 36.2)[1]}">대한민국</text><text class="dk-lab" x="${P(132.6, 35)[0]}" y="${P(132.6, 35)[1]}">일본</text><text class="dk-sea-t" x="${P(130.6, 38.3)[0]}" y="${P(130.6, 38.3)[1]}">동해</text>
          <g class="dk-line"></g>${spots.map((p, i) => { const [x, y] = P(p[1], p[2]); return `<g class="dk-spot${p[0] === '독도' ? ' me' : ''}" tabindex="0" role="button" data-i="${i}" data-lon="${p[1]}" data-lat="${p[2]}" transform="translate(${x} ${y})" aria-label="${p[0]}"><circle r="${p[0] === '독도' ? 16 : 13}"/><text y="-26" text-anchor="middle">${p[0]}</text></g>`; }).join('')}</svg></div>
        <div class="col"><p class="key dk-k" aria-live="polite">두 곳을 차례로 눌러 거리를 재 볼까요?</p><p class="sub dk-t"></p>
          <div class="row"><button class="big-btn dk-near">독도에서 가장 가까운 섬은?</button><button class="big-btn ghost dk-clear">다시</button></div>
          <p class="sub dk-src">거리: 독도는 울릉도에서 87.4km, 일본 오키 섬에서 157.5km 떨어져 있어요</p></div></div>`;
    },
  });
  Object.assign(R, {
    order_cards(s) {
      let it = arr(s.items).map((x) => str(x, 70)).filter(Boolean).slice(0, 6);
      if (it.length < 3) it = ['주장을 정해요', '주장에 알맞은 근거를 모아요', '근거를 뒷받침하는 자료를 찾아요', '읽는 사람을 생각하며 글을 써요'];
      const order = shuffleBy(it.map((t, i) => i), 5);
      return `<div class="oc" data-n="${it.length}"><ol class="oc-list">${order.map((i) => `<li class="oc-item card" tabindex="0" role="button" data-id="${i}"><span class="oc-no"></span><span class="oc-t">${esc(it[i])}</span></li>`).join('')}</ol>
          <p class="body oc-para" aria-live="polite"></p>
          <div class="tw-foot"><p class="key oc-say" aria-live="polite">카드를 끌거나 두 카드를 차례로 눌러 자리를 바꿔요</p><div class="row"><button class="big-btn ghost oc-reset">섞기</button><button class="big-btn oc-check">확인하기</button></div></div></div>`;
    },
    debate_scale(s) {
      // 1.9.3: '찬성'·'반대'로 와도 제자리를 찾아요. 어느 쪽인지 모르는 근거는 빼요
      const sd = (v) => { const t = String(v == null ? '' : v).toLowerCase(); return /con|반대|against|no/.test(t) ? 'con' : /pro|찬성|for|yes/.test(t) ? 'pro' : ''; };
      let rs = arr(s.reasons).filter(Array.isArray).map((r) => ({ t: str(r[0], 40), side: sd(r[1]) })).filter((r) => r.t && r.side).slice(0, 8).map((r, i) => Object.assign(r, { id: i }));
      return `<div class="ds" data-sides="${J(rs.map((r) => r.side))}"><p class="key ds-topic">${esc(str(s.topic || s.title || '어떻게 생각하나요?', 50))}</p>
          <div class="ds-row"><div class="ds-pan zone" tabindex="0" role="button" data-side="pro"><p class="ds-h">찬성</p><div class="ds-drop"></div></div>
            <svg class="ds-svg" viewBox="0 0 400 300"><path d="M200 60V270M140 280h120" stroke="#191F28" stroke-width="10" stroke-linecap="round"/><g class="ds-beam"><path d="M40 60H360" stroke="#191F28" stroke-width="12" stroke-linecap="round"/><circle cx="40" cy="60" r="16" fill="var(--point)"/><circle cx="360" cy="60" r="16" fill="#8B95A1"/></g><circle cx="200" cy="60" r="14" fill="#191F28"/></svg>
            <div class="ds-pan zone" tabindex="0" role="button" data-side="con"><p class="ds-h">반대</p><div class="ds-drop"></div></div></div>
          ${tray(shuffleBy(rs, 3), 'ds-tray')}
          <div class="tw-foot"><div class="row ds-add"><input class="ds-in" maxlength="40" placeholder="새 근거 쓰기" aria-label="새 근거"><button class="chip-btn ds-addp">찬성에 더하기</button><button class="chip-btn ds-addc">반대에 더하기</button></div><button class="big-btn ds-check">확인하기</button></div></div>`;
    },
    character_map(s) {
      let ps = arr(s.people).map((x) => str(x, 8)).filter(Boolean).slice(0, 6);
      let ls = arr(s.links).filter(Array.isArray).map((l) => [str(l[0], 8), str(l[1], 8), str(l[2], 14), !!l[3]]);
      if (ps.length < 2) { ps = ['흥부', '놀부', '제비']; ls = [['흥부', '놀부', '형제', false], ['흥부', '제비', '다리를 고쳐 줌', true], ['제비', '흥부', '박씨를 줌', true], ['놀부', '제비', '다리를 부러뜨림', true]]; }
      ls = ls.filter((l) => ps.includes(l[0]) && ps.includes(l[1])).slice(0, 10);
      return `<div class="cm" data-people="${J(ps)}" data-links="${J(ls)}"><svg class="cm-svg" viewBox="0 0 1600 520"></svg>
          <div class="tw-foot"><p class="key cm-say" aria-live="polite">가려진 관계를 눌러 확인해요. 인물을 끌어 옮길 수 있어요</p>
            <div class="row"><input class="ds-in cm-in" maxlength="14" placeholder="두 인물을 누르고 관계 쓰기" aria-label="새 관계"><button class="chip-btn cm-add">잇기</button><button class="big-btn ghost cm-all">모두 보기</button></div></div></div>`;
    },
    flip_cards(s) {
      let pr = arr(s.pairs).filter(Array.isArray).map((p) => [str(p[0], 24), str(p[1], 40)]).slice(0, 8);
      if (pr.length < 2) pr = [['비유하는 표현', '어떤 대상을 다른 대상에 빗대어 나타내는 표현'], ['직유법', '~처럼, ~같이를 써서 빗대는 방법'], ['은유법', '~은 ~이다처럼 직접 빗대는 방법'], ['의인법', '사람이 아닌 것을 사람처럼 나타내는 방법']];
      const match = s.mode === 'match';
      const cards = match ? shuffleBy(pr.flatMap((p, i) => [{ k: i, t: p[0], f: 1 }, { k: i, t: p[1], f: 0 }]), 9) : pr.map((p, i) => ({ k: i, t: p[0], b: p[1] }));
      return `<div class="fc" data-mode="${match ? 'match' : 'flip'}" style="--cols:${match ? Math.min(4, Math.ceil(cards.length / 2)) : Math.min(4, cards.length)}">
          <div class="fc-grid">${cards.map((c, i) => `<button class="fc-card" data-k="${c.k}" data-i="${i}" aria-label="${match ? '카드 ' + (i + 1) : esc(c.t)}"><span class="fc-in"><span class="fc-f">${match ? '?' : esc(c.t)}</span><span class="fc-b">${esc(match ? c.t : c.b)}</span></span></button>`).join('')}</div>
          <div class="tw-foot"><p class="key fc-say" aria-live="polite">${match ? '같은 짝을 찾아볼까요?' : '카드를 눌러 뒤집어 보세요'}</p><div class="row"><button class="big-btn ghost fc-reset">${match ? '새로 섞기' : '모두 덮기'}</button></div></div></div>`;
    },
    story_arc(s) {
      let ev = arr(s.events).map((x) => str(x, 40)).filter(Boolean).slice(0, 5);
      const stages = arr(s.stages).length === ev.length && ev.length ? s.stages.map((x) => str(x, 6)) : ['발단', '전개', '위기', '절정', '결말'];
      if (ev.length < 3) ev = ['흥부네 가족이 가난하게 살아요', '흥부가 다친 제비 다리를 고쳐 줘요', '놀부가 일부러 제비 다리를 부러뜨려요', '놀부의 박에서 도깨비가 나와요', '놀부가 잘못을 뉘우쳐요'];
      const st = stages.slice(0, ev.length), n = st.length;
      const cards = shuffleBy(ev.map((t, i) => ({ id: i, t })), 4);
      return `<div class="sa2" data-n="${n}"><div class="sa2-top"><svg class="sa2-svg" viewBox="0 0 1600 300" preserveAspectRatio="none"><path d="M40 270 C 400 260, 560 180, 760 120 S 1040 10, 1120 30 S 1400 250, 1560 260" fill="none" stroke="var(--soft2)" stroke-width="16" stroke-linecap="round"/></svg>
          <div class="sa2-slots">${st.map((x, i) => `<div class="sa2-slot zone" tabindex="0" role="button" data-i="${i}" style="--i:${i}"><p class="sa2-h">${esc(x)}</p><div class="sa2-drop"></div></div>`).join('')}</div></div>
          ${tray(cards, 'sa2-tray')}
          <div class="tw-foot"><p class="key sa2-say" aria-live="polite">사건 카드를 이야기 흐름에 맞게 놓아 볼까요?</p><div class="row"><button class="big-btn ghost sa2-reset">다시</button><button class="big-btn sa2-check">확인하기</button></div></div></div>`;
    },
    chart_build(s) {
      let it = arr(s.items).filter(Array.isArray).map((x) => [str(x[0], 8), Math.max(0, num(x[1]))]).slice(0, 6);
      if (it.length < 2) it = [['봄', 6], ['여름', 9], ['가을', 5], ['겨울', 3]];
      const max = Math.max(...it.map((x) => x[1])), stp = num(s.step) > 0 ? num(s.step) : (max > 20 ? Math.ceil(max / 10) : 1);
      const MODES = ['bar', 'line', 'band', 'pie'], md = MODES.includes(s.chart) ? s.chart : 'bar', U = esc(str(s.unit || '명', 6));
      const HINT = { bar: '막대 끝을 위아래로 끌어 표의 값만큼 올려 볼까요?', line: '점을 위아래로 끌어 표의 값에 찍어 볼까요?', band: '백분율을 구해 띠를 나누는 선을 끌어 볼까요?', pie: '백분율을 구해 원을 나누는 선을 끌어 볼까요?' };
      const tot = it.reduce((a, x) => a + x[1], 0);
      return `<div class="cb2${md === 'band' || md === 'pie' ? ' ratio' : ''}" data-items="${J(it)}" data-step="${stp}" data-unit="${U}" data-mode="${md}">
          ${s.switch === false ? '' : seg('cb2-seg', [['bar', '막대그래프'], ['line', '꺾은선그래프'], ['band', '띠그래프'], ['pie', '원그래프']], MODES.indexOf(md))}<div class="cb2-tbl">${it.map((x) => `<span><b>${esc(x[0])}</b>${fmt(x[1])}${U}</span>`).join('')}<span class="cb2-sum"><b>합계</b>${fmt(tot)}${U}</span></div>
          <svg class="cb2-svg" viewBox="0 0 1600 420"></svg>
          <div class="tw-foot"><p class="key cb2-say" aria-live="polite">${HINT[md]}</p><div class="row"><button class="big-btn ghost cb2-reset">다시</button><button class="big-btn cb2-check">확인하기</button></div></div></div>`;
    },
    pyramid(s) {
      let cs = arr(s.countries).filter((c) => c && arr(c.male).length && arr(c.male).length === arr(c.female).length).slice(0, 2);
      let groups = arr(s.groups).map((g) => str(g, 8));
      const demo = !cs.length;
      if (demo) {
        groups = ['0~9세', '10~19세', '20~29세', '30~39세', '40~49세', '50~59세', '60~69세', '70~79세', '80세 이상'];
        cs = [{ name: '가 나라', male: [13, 11, 9, 7, 5, 3, 1.5, 0.4, 0.1], female: [12.5, 10.5, 9, 7, 5, 3.2, 1.9, 0.6, 0.3] },
          { name: '나 나라', male: [3.5, 4, 5, 6, 7, 8, 7.5, 5.5, 3], female: [3.3, 3.8, 4.7, 5.8, 6.9, 8.1, 7.8, 6.3, 3.8] }];
      }
      const n = cs[0].male.length; if (groups.length !== n) groups = Array.from({ length: n }, (_, i) => String(i + 1));
      return `<div class="py" data-c="${J(cs.map((c) => ({ name: str(c.name, 10), male: c.male.map((v) => Math.max(0, num(v))), female: c.female.map((v) => Math.max(0, num(v))) })))}" data-g="${J(groups)}">
          ${seg('py-seg', cs.map((c, i) => [String(i), str(c.name, 10)]))}<svg class="py-svg" viewBox="0 0 1600 470"></svg>
          <div class="tw-foot"><p class="sub py-src">${demo ? '모양을 비교하려고 만든 예시 자료예요' : s.source ? '자료: ' + esc(str(s.source, 60)) : ''}</p><p class="key py-read" aria-live="polite">줄을 누르면 값이 보여요</p></div></div>`;
    },
    venn(s) {
      const a = str(s.a || '가', 8), b = str(s.b || '나', 8);
      // 1.9.3: 'a'·'b'·'both' 말고 이름(가·나)이나 '둘 다'로 와도 제자리를 찾아요. 모르는 카드는 빼요
      const vk = (v) => { const t = String(v == null ? '' : v).replace(/\s/g, '').toLowerCase(); if (['a', 'b', 'both'].includes(t)) return t; if (/둘|both|공통|모두|겹|같은/.test(t)) return 'both'; if (t && t === a.replace(/\s/g, '').toLowerCase()) return 'a'; if (t && t === b.replace(/\s/g, '').toLowerCase()) return 'b'; if (t === '0' || t === 'left' || t === '왼쪽') return 'a'; if (t === '1' || t === 'right' || t === '오른쪽') return 'b'; return ''; };
      let cs = arr(s.cards).filter(Array.isArray).map((c) => ({ t: str(c[0], 20), k: vk(c[1]) })).filter((c) => c.t && c.k).slice(0, 8).map((c, i) => Object.assign(c, { id: i }));
      return `<div class="vn" data-k="${J(cs.map((c) => c.k))}"><div class="vn-box"><svg class="vn-svg" viewBox="0 0 1200 440" aria-hidden="true"><circle cx="460" cy="220" r="210" class="vn-a"/><circle cx="740" cy="220" r="210" class="vn-b"/></svg>
          <p class="vn-h vn-ha">${esc(a)}</p><p class="vn-h vn-hb">${esc(b)}</p>
          <div class="vn-z zone" tabindex="0" role="button" data-z="a" aria-label="${esc(a)}만"></div><div class="vn-z zone" tabindex="0" role="button" data-z="both" aria-label="둘 다"></div><div class="vn-z zone" tabindex="0" role="button" data-z="b" aria-label="${esc(b)}만"></div></div>
          ${tray(shuffleBy(cs, 6), 'vn-tray')}
          <div class="tw-foot"><p class="key vn-say" aria-live="polite">특징 카드를 알맞은 곳에 놓아 볼까요?</p><div class="row"><button class="big-btn ghost vn-reset">다시</button><button class="big-btn vn-check">확인하기</button></div></div></div>`;
    },
    mindmap(s) {
      let br = arr(s.branches).filter((b) => b && b.name).map((b) => ({ name: str(b.name, 10), items: arr(b.items).map((x) => str(x, 12)).slice(0, 4), blank: arr(b.blank).map((x) => str(x, 12)) })).slice(0, 5);
      const words = []; br.forEach((b) => b.items.forEach((t) => { if (b.blank.includes(t)) words.push(t); }));
      const center = str(s.center || '', 10);
      return `<div class="mm" data-br="${J(br)}" data-center="${esc(center)}"><div class="mm-box"><svg class="mm-svg" viewBox="0 0 1600 500"></svg><div class="mm-nodes"></div></div>
          ${words.length ? tray(shuffleBy(words.map((t, i) => ({ id: i, t })), 8), 'mm-tray') : ''}
          <div class="tw-foot"><p class="key mm-say" aria-live="polite">${words.length ? '빈칸에 알맞은 낱말을 넣어 볼까요?' : '가지를 눌러 펼쳐 보세요'}</p><div class="row"><button class="big-btn ghost mm-open">모두 펼치기</button>${words.length ? '<button class="big-btn mm-check">확인하기</button>' : ''}</div></div></div>`;
    },
  });
  const FIG = {
    plant: { spots: [['꽃', 50, 13], ['잎', 72, 40], ['줄기', 50, 58], ['뿌리', 50, 88]], svg: '<path d="M300 560h400" stroke="#8B6B4A" stroke-width="10" stroke-linecap="round"/><path d="M500 560c-10 30-40 40-70 52M500 560c10 30 40 40 70 52M500 560v50" stroke="#A9773F" stroke-width="10" fill="none" stroke-linecap="round"/><path d="M500 560V130" stroke="#2F9E44" stroke-width="16" stroke-linecap="round"/><path d="M500 300c90-10 160-60 190-130-90 0-170 50-190 130zM500 380c-90-10-150-60-180-120 90 0 160 50 180 120z" fill="#51CF66" stroke="#2F9E44" stroke-width="6" stroke-linejoin="round"/><circle cx="500" cy="88" r="34" fill="#FFD43B"/><g fill="#FF8787">' + [0, 60, 120, 180, 240, 300].map((a) => `<ellipse cx="${500 + 52 * Math.cos(a * Math.PI / 180)}" cy="${88 + 52 * Math.sin(a * Math.PI / 180)}" rx="30" ry="22" transform="rotate(${a} ${500 + 52 * Math.cos(a * Math.PI / 180)} ${88 + 52 * Math.sin(a * Math.PI / 180)})"/>`).join('') + '</g><circle cx="500" cy="88" r="30" fill="#FFD43B"/>' },
    flower: { spots: [['암술', 50, 30], ['수술', 63, 26], ['꽃잎', 80, 44], ['꽃받침', 50, 70]], svg: '<path d="M500 600V420" stroke="#2F9E44" stroke-width="16" stroke-linecap="round"/><path d="M500 430c-70 0-120-30-140-70 60-10 110 10 140 70zM500 430c70 0 120-30 140-70-60-10-110 10-140 70z" fill="#69DB7C" stroke="#2F9E44" stroke-width="6" stroke-linejoin="round"/><path d="M500 420c-150-10-300-110-320-200 120-40 260 40 320 200zM500 420c150-10 300-110 320-200-120-40-260 40-320 200z" fill="#FFA8A8" stroke="#F06595" stroke-width="6" stroke-linejoin="round"/><path d="M500 200v200" stroke="#94D82D" stroke-width="22" stroke-linecap="round"/><circle cx="500" cy="190" r="22" fill="#94D82D"/><path d="M560 400c10-90 40-140 80-170M440 400c-10-90-40-140-80-170M590 400c20-60 50-100 90-110" stroke="#495057" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="640" cy="225" r="16" fill="#FAB005"/><circle cx="360" cy="225" r="16" fill="#FAB005"/><circle cx="680" cy="288" r="16" fill="#FAB005"/>' },
    cone: { spots: [['꼭짓점', 50, 7], ['모선', 35, 48], ['높이', 53, 55], ['밑면', 70, 86]], svg: '<ellipse cx="500" cy="520" rx="240" ry="70" fill="var(--soft)" stroke="#191F28" stroke-width="7"/><path d="M260 520 500 60 740 520" fill="none" stroke="#191F28" stroke-width="7" stroke-linejoin="round"/><path d="M500 60V520M500 520h240" stroke="var(--point)" stroke-width="6" stroke-dasharray="16 14" stroke-linecap="round"/><path d="M480 520v-20h20" fill="none" stroke="var(--point)" stroke-width="5"/><circle cx="500" cy="60" r="12" fill="#191F28"/>' },
    cylinder: { spots: [['밑면', 50, 14], ['옆면', 32, 52], ['높이', 72, 52], ['밑면', 50, 90]], svg: '<path d="M280 110v400M720 110v400" stroke="#191F28" stroke-width="7"/><path d="M280 510c0 40 100 70 220 70s220-30 220-70" fill="none" stroke="#191F28" stroke-width="7"/><path d="M280 510c0-40 100-70 220-70s220 30 220 70" fill="none" stroke="#191F28" stroke-width="5" stroke-dasharray="14 12"/><ellipse cx="500" cy="110" rx="220" ry="70" fill="var(--soft)" stroke="#191F28" stroke-width="7"/><path d="M760 110v400" stroke="var(--point)" stroke-width="6" stroke-linecap="round"/><path d="M745 110h30M745 510h30" stroke="var(--point)" stroke-width="6" stroke-linecap="round"/>' },
    prism: { spots: [['밑면', 46, 16], ['옆면', 38, 60], ['모서리', 82, 54], ['꼭짓점', 25, 89]], svg: '<path d="M260 160 500 70 740 160 500 250z" fill="var(--soft)" stroke="#191F28" stroke-width="7" stroke-linejoin="round"/><path d="M260 160v360l240 90 240-90V160M500 250v360" fill="none" stroke="#191F28" stroke-width="7" stroke-linejoin="round"/><path d="M260 520 500 430 740 520M500 70v360" fill="none" stroke="#191F28" stroke-width="5" stroke-dasharray="14 12"/><circle cx="260" cy="520" r="12" fill="var(--point)"/><path d="M740 160v360" stroke="var(--point)" stroke-width="9" stroke-linecap="round"/>' },
    circle: { spots: [['원의 중심', 50, 50], ['반지름', 63, 37], ['지름', 37, 64], ['원주', 85, 20]], svg: '<circle cx="500" cy="310" r="250" fill="var(--soft)" stroke="#191F28" stroke-width="7"/><path d="M500 310 677 133" stroke="var(--point)" stroke-width="7" stroke-linecap="round"/><path d="M323 487 677 133" stroke="#3182F6" stroke-width="7" stroke-linecap="round" opacity=".55"/><circle cx="500" cy="310" r="12" fill="#191F28"/>' },
    pyramid: { spots: [['각뿔의 꼭짓점', 53, 13], ['옆면', 57.5, 34], ['높이', 53, 51], ['밑면', 56, 77]], svg: '<path d="M525 80 370 500 590 500z" fill="var(--soft)" opacity=".75"/><path d="M525 80 590 500 680 420z" fill="var(--soft)" opacity=".4"/><path d="M370 500 460 420 680 420M525 80 460 420" fill="none" stroke="#191F28" stroke-width="5" stroke-dasharray="14 12" stroke-linecap="round"/><path d="M525 80V460" stroke="var(--point)" stroke-width="6" stroke-dasharray="16 14" stroke-linecap="round"/><path d="M525 438h22v22" fill="none" stroke="var(--point)" stroke-width="4" stroke-linejoin="round"/><path d="M370 500 590 500 680 420 525 80 370 500M525 80 590 500" fill="none" stroke="#191F28" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/><circle cx="525" cy="80" r="12" fill="var(--point)"/>' },
    sphere: { spots: [['구의 중심', 50, 50], ['구의 반지름', 60, 50]], svg: '<circle cx="500" cy="310" r="190" fill="var(--soft)" stroke="#191F28" stroke-width="7"/><path d="M310 310c0 32 85 58 190 58s190-26 190-58" fill="none" stroke="#191F28" stroke-width="5" stroke-linecap="round"/><path d="M310 310c0-32 85-58 190-58s190 26 190 58" fill="none" stroke="#191F28" stroke-width="4" stroke-dasharray="14 12" stroke-linecap="round"/><path d="M500 310H690" stroke="var(--point)" stroke-width="7" stroke-linecap="round"/><circle cx="500" cy="310" r="12" fill="#191F28"/>' },
    digest: { spots: [['입', 50, 13], ['식도', 52, 30], ['간', 41, 46], ['위', 60, 46], ['작은창자', 50, 71], ['큰창자', 63, 75], ['항문', 50, 95]], svg: '<path d="M320 600V230c0-50 40-80 90-80h180c50 0 90 30 90 80v370" fill="#FFF4EC" stroke="#E5D3C5" stroke-width="5" stroke-linejoin="round"/><circle cx="500" cy="70" r="58" fill="#FFF4EC" stroke="#191F28" stroke-width="6"/><path d="M482 82q18 10 36 0" fill="none" stroke="#E8590C" stroke-width="6" stroke-linecap="round"/><path d="M500 92C504 160 520 210 545 255" fill="none" stroke="#F783AC" stroke-width="18" stroke-linecap="round"/><path d="M372 262c40-22 110-26 150-6 10 28-12 58-62 62-44 4-82-20-88-56z" fill="#B5651D" stroke="#7F4310" stroke-width="5" stroke-linejoin="round"/><path d="M545 250c40-10 82 6 88 44 6 40-26 70-66 64-20-3-30-14-38-28" fill="#F59FB0" stroke="#D6336C" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/><path d="M420 540V378c0-14 10-22 24-22h112c14 0 24 8 24 22v162c0 12-10 20-22 22h-38" fill="none" stroke="#E8A87C" stroke-width="30" stroke-linejoin="round" stroke-linecap="round"/><path d="M455 400h90M545 400c18 0 18 30 0 30h-90c-18 0-18 30 0 30h90c18 0 18 30 0 30h-90c-18 0-18 30 0 30h70" fill="none" stroke="#F4C095" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><path d="M500 562v22" stroke="#E8A87C" stroke-width="16" stroke-linecap="round"/><circle cx="500" cy="590" r="9" fill="#191F28"/>' },
    breath: { spots: [['코', 50, 13], ['기관', 50, 36], ['기관지', 42, 55], ['폐', 68, 63]], svg: '<path d="M320 600V230c0-50 40-80 90-80h180c50 0 90 30 90 80v370" fill="#FFF4EC" stroke="#E5D3C5" stroke-width="5" stroke-linejoin="round"/><circle cx="500" cy="70" r="58" fill="#FFF4EC" stroke="#191F28" stroke-width="6"/><path d="M500 60v26c-8 6-16 6-22 2M500 86c8 6 16 6 22 2" fill="none" stroke="#191F28" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M470 260c-60-10-110 30-120 110-10 90 0 160 40 170 40 10 80-20 90-60z" fill="#F4A6B5" stroke="#C2255C" stroke-width="5" stroke-linejoin="round"/><path d="M530 260c60-10 110 30 120 110 10 90 0 160-40 170-40 10-80-20-90-60z" fill="#F4A6B5" stroke="#C2255C" stroke-width="5" stroke-linejoin="round"/><path d="M500 140v170M500 310c-20 20-50 30-80 40M500 310c20 20 50 30 80 40M440 340c-10 30-20 60-40 80M560 340c10 30 20 60 40 80" fill="none" stroke="#868E96" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><path d="M488 170h24M488 200h24M488 230h24M488 260h24" stroke="#F8F9FA" stroke-width="4" stroke-linecap="round"/>' },
  };
  Object.assign(R, {
    label_image(s) {
      let fig = FIG[s.figure] ? s.figure : 'plant', spots, pic;
      if (s.image && arr(s.spots).length) { spots = arr(s.spots).filter(Array.isArray).slice(0, 8).map((p) => [str(p[0], 12), clamp(num(p[1]), 0, 100), clamp(num(p[2]), 0, 100)]); pic = `<img class="li-img" src="${esc(s.image)}" alt="">`; }
      else { spots = FIG[fig].spots; pic = `<svg class="li-svg" viewBox="0 0 1000 620" aria-hidden="true">${FIG[fig].svg}</svg>`; }
      return `<div class="li"><div class="li-box">${pic}${spots.map((p, i) => `<div class="li-spot zone ${p[1] > 50 ? 'R' : 'L'}" tabindex="0" role="button" data-name="${esc(p[0])}" style="left:${p[1]}%;top:${p[2]}%" aria-label="${i + 1}번 자리"><span class="li-n">${i + 1}</span><span class="li-ln"></span><span class="li-drop"></span></div>`).join('')}</div>
          ${tray(shuffleBy(spots.map((p) => ({ id: p[0], t: p[0] })), 12), 'li-tray')}
          <div class="tw-foot"><p class="key li-say" aria-live="polite">이름표를 알맞은 자리에 붙여 볼까요?</p><div class="row"><button class="big-btn ghost li-reset">다시</button><button class="big-btn li-all">정답 보기</button></div></div></div>`;
    },
    cause_effect(s) {
      // 1.9.3: '원인'·'결과'·'해결'처럼 우리말로 와도 제자리를 찾아요. 모르는 카드는 빼요
      const ck = (v) => { const t = String(v == null ? '' : v).toLowerCase(); return /cause|원인|까닭|이유/.test(t) ? 'cause' : /effect|결과|영향|문제점/.test(t) ? 'effect' : /solution|해결|방안|대책|노력/.test(t) ? 'solution' : ''; };
      let cs = arr(s.cards).filter(Array.isArray).map((c) => ({ t: str(c[0], 30), k: ck(c[1]) })).filter((c) => c.t && c.k).slice(0, 9).map((c, i) => Object.assign(c, { id: i }));
      const col = (k, h) => `<div class="ce-col zone" tabindex="0" role="button" data-k="${k}"><p class="ce-h">${h}</p><div class="ce-drop"></div></div>`;
      return `<div class="ce" data-k="${J(cs.map((c) => c.k))}"><p class="key ce-prob">${esc(str(s.problem || '', 30))}</p>
          <div class="ce-cols">${col('cause', '원인')}<span class="ce-arr" aria-hidden="true">→</span>${col('effect', '결과(영향)')}<span class="ce-arr" aria-hidden="true">→</span>${col('solution', '해결 방안')}</div>
          ${tray(shuffleBy(cs, 13), 'ce-tray')}
          <div class="tw-foot"><p class="key ce-say" aria-live="polite">카드를 알맞은 칸으로 옮겨 볼까요?</p><div class="row"><button class="big-btn ghost ce-reset">다시</button><button class="big-btn ce-check">확인하기</button></div></div></div>`;
    },
    vote(s, o) {
      let op = arr(s.options).map((x) => str(x, 28)).filter(Boolean).slice(0, 5);
      if (op.length < 2) op = ['찬성', '반대', '잘 모르겠어요'];
      const P = pal(o.point);
      return `<div class="vt" data-hide="${s.hide ? 1 : 0}"><p class="key vt-q">${esc(str(s.question || '어떻게 생각하나요?', 80))}</p>
          <div class="vt-list">${op.map((t, i) => `<div class="vt-row" data-i="${i}" style="--c:${P[i]}"><button class="round-btn vt-m" aria-label="${esc(t)} 한 표 빼기">−</button><button class="vt-name" aria-label="${esc(t)}에 한 표">${esc(t)}</button><div class="vt-bar"><i></i></div><strong class="vt-n">0</strong><button class="round-btn vt-p" aria-label="${esc(t)}에 한 표">+</button></div>`).join('')}</div>
          <div class="tw-foot"><p class="key vt-say" aria-live="polite">이름이나 +를 눌러 한 표씩 더해요</p><div class="row"><button class="big-btn ghost vt-reset">처음부터</button><button class="big-btn vt-show">${s.hide ? '결과 공개' : '가리기'}</button></div></div></div>`;
    },
    wheel(s, o) {
      let it = arr(s.items).map((x) => str(x, 12)).filter(Boolean).slice(0, 12);
      if (it.length < 2) it = ['1모둠', '2모둠', '3모둠', '4모둠', '5모둠', '6모둠'];
      return `<div class="wh" data-items="${J(it)}" data-remove="${s.remove ? 1 : 0}" style="--p:${o.point}"><div class="wh-box"><svg class="wh-svg" viewBox="-320 -320 640 640"><g class="wh-g"></g><circle r="40" fill="#fff" stroke="#191F28" stroke-width="6"/></svg><svg class="wh-ptr" viewBox="0 0 60 70" aria-hidden="true"><path d="M30 66 6 8h48z" fill="#191F28" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg></div>
          <div class="wh-side"><p class="wh-out" aria-live="polite">?</p><button class="big-btn wh-spin">돌리기</button><button class="chip-btn wh-rm${s.remove ? ' on' : ''}" aria-pressed="${s.remove ? 'true' : 'false'}">나온 칸 빼기</button><button class="big-btn ghost wh-reset">처음 칸으로</button></div></div>`;
    },
    idea_board(s) {
      let cols = arr(s.columns).map((x) => str(x, 10)).filter(Boolean).slice(0, 4);
      if (cols.length < 2) cols = ['좋은 점', '아쉬운 점', '더 알고 싶은 점'];
      const notes = arr(s.notes).map((x) => (Array.isArray(x) ? [str(x[0], 40), clamp(int(x[1], 0), 0, cols.length - 1)] : [str(x, 40), 0])).filter((n) => n[0]).slice(0, 12);
      return `<div class="ib" data-cols="${J(cols)}" data-notes="${J(notes)}"><p class="key ib-q">${esc(str(s.question || '오늘 배운 것을 써 볼까요?', 50))}</p>
          <div class="ib-cols" style="--n:${cols.length}">${cols.map((c, i) => `<div class="ib-col zone" tabindex="0" role="button" data-c="${i}"><p class="ib-h">${esc(c)}</p><div class="ib-drop"></div></div>`).join('')}</div>
          <div class="tw-foot"><div class="row ib-add"><input class="ds-in ib-in" maxlength="40" placeholder="생각을 써요" aria-label="쪽지 내용">${seg('ib-to', cols.map((c, i) => [String(i), c]))}<button class="big-btn ib-put">붙이기</button></div><button class="big-btn ghost ib-clear">모두 지우기</button></div></div>`;
    },
    groups(s, o) {
      const n = clamp(int(s.count, o.classSize || 18), 2, 40), k = clamp(int(s.size, 4), 2, 8);
      return `<div class="gr">${'<div class="row gr-ctl">' + step('gr-n', '학생 수', n, 2, 40) + step('gr-k', '모둠 수', k, 2, 8) + '<button class="big-btn gr-go">모둠 나누기</button></div>'}<div class="gr-grid" aria-live="polite"></div>
          <p class="sub gr-say">번호를 섞어서 모둠을 나눠요. 다시 누르면 새로 섞어요</p></div>`;
    },
    beat(s) {
      const b = clamp(int(s.beats, 4), 2, 6), sub = clamp(int(s.sub, 2), 1, 4), n = b * sub;
      let pt = arr(s.pattern).map((v) => clamp(int(v, 0), 0, 2)).slice(0, n);
      if (pt.length !== n) pt = Array.from({ length: n }, (_, i) => (i === 0 ? 2 : i % sub === 0 ? 1 : 0));
      return `<div class="bt" data-sub="${sub}" data-n="${n}"><p class="key bt-name">${esc(str(s.name || '박자 만들기', 20))}</p>
          <div class="bt-grid" style="--n:${n};--sub:${sub}">${pt.map((v, i) => `<button class="bt-c v${v}${i % sub === 0 ? ' head' : ''}" data-i="${i}" data-v="${v}" aria-label="${Math.floor(i / sub) + 1}박 ${i % sub + 1}번째: ${['쉼', '약', '강'][v]}"><span>${i % sub === 0 ? Math.floor(i / sub) + 1 : ''}</span></button>`).join('')}</div>
          <div class="slider bt-sl"><span class="sub">느리게</span><input type="range" class="bt-bpm" min="40" max="180" step="2" value="${clamp(int(s.bpm, 80), 40, 180)}" aria-label="빠르기"><span class="sub">빠르게</span><b class="key bt-v">${clamp(int(s.bpm, 80), 40, 180)}</b></div>
          <div class="tw-foot"><p class="sub bt-say">칸을 누르면 쉼 → 약 → 강으로 바뀌어요</p><div class="row"><button class="chip-btn bt-mute" aria-pressed="false">소리 없이</button><button class="big-btn bt-play">시작</button></div></div></div>`;
    },
  });

  /* ---------- 모양 ---------- */
  function css() {
    return `
/* 더한 도구 공통 */
.seg2{display:flex;flex-wrap:wrap;gap:12px}
.seg2 .chip-btn{min-height:72px;font-size:34px;padding:0 24px}
.chip-btn.on{background:var(--point);color:#fff;border-color:var(--point)}
.stp{display:inline-flex;align-items:center;gap:10px;background:var(--face);border-radius:24px;padding:8px 10px 8px 22px}
.stp-n{font-family:'Do Hyeon';font-size:34px;color:var(--sub)}
.stp-b{width:64px;height:64px;border:0;border-radius:18px;background:#fff;font-family:'Do Hyeon';font-size:44px;line-height:1;color:var(--ink)}
.stp-v{min-width:56px;text-align:center;font-family:'Do Hyeon';font-weight:400;font-size:48px}
.tw .key.tw-state{margin:0;min-height:60px;font-size:44px}
.tw .good,.tw-state.good{color:var(--ok)}.tw .bad,.tw-state.bad{color:var(--bad)}
.tray{display:flex;flex-wrap:wrap;gap:14px;justify-content:center;min-height:84px;padding:12px;border-radius:28px;background:var(--face)}
.card{display:inline-flex;align-items:center;justify-content:center;min-height:72px;padding:10px 24px;border-radius:20px;background:#fff;border:4px solid var(--line);font-family:'Do Hyeon';font-size:36px;line-height:1.15;color:var(--ink);cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;text-align:center}
.card:focus-visible,.zone:focus-visible,[role=button]:focus-visible{outline:6px solid var(--ink);outline-offset:3px}
.card.pick{border-color:var(--point);background:var(--soft);transform:translateY(-4px)}
.card.dragging{position:relative;z-index:50;pointer-events:none;box-shadow:0 18px 40px rgba(0,0,0,.18)}
.card.ok{border-color:var(--ok);background:#E8F3FF}.card.no{border-color:var(--bad);background:#FFEEF0;animation:shake .45s}
.zone{border:4px dashed var(--line);border-radius:28px;background:#fff;transition:border-color .2s,background .2s}
.zone.over{border-color:var(--point);background:var(--soft)}
.tw svg text{font-family:'Do Hyeon'}
.tw .sv{font-family:'Do Hyeon';font-size:40px;fill:var(--ink)}.tw .sv.s{font-size:32px;fill:var(--sub)}.tw .sv.p{fill:var(--point)}
/* 쌓기나무 */
.cb-split{flex:1}.cb-view{display:flex}.cb-iso{width:100%;height:100%}
.cb-plan{width:100%;flex:1;min-height:0}
.cb-cell{cursor:pointer}.cb-cell rect{fill:#fff;stroke:var(--ink);stroke-width:4}.cb-cell.on rect{fill:var(--soft)}
.cb-cell text{font-size:52px;fill:var(--ink)}
/* 비율 띠 */
.rb{flex:1;min-height:0;display:flex;flex-direction:column;gap:20px}.rb-svg{width:100%;flex:1;min-height:0}
/* 원 */
.cu,.eo,.sa,.cc,.mk,.py{flex:1;min-height:0;display:flex;flex-direction:column;gap:18px}
.cu-svg,.eo-svg,.cc-svg{width:100%;flex:1;min-height:0}
.slider input[type=range]{accent-color:var(--point)}
/* 부피 */
.vb-split{flex:1}.vb-iso,.vb-net{width:100%;height:100%}.vb-net{display:none}.vb-split.surf .vb-net{display:block}.vb-split.surf .vb-iso,.vb-split.surf .vb-sl{display:none}.vb-split .col{gap:22px}.vb-stp{display:flex;flex-direction:column;gap:14px;align-items:flex-start}
.vb-txt{margin:0;font-family:'Do Hyeon';font-size:52px}
/* 수 카드 */
.nc{flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:40px}
.nc-cards{display:flex;gap:22px;justify-content:center;min-height:150px}
.nc-card{width:120px;height:150px;font-size:88px;border-radius:26px;padding:0}
.nc-card.used{opacity:.25;pointer-events:none}
.nc-ex{display:flex;align-items:center;justify-content:center;gap:24px;font-family:'Do Hyeon';font-size:96px}
.nc-ex b{font-weight:400}.nc-ex b.dot{margin:0 -14px}
.nc-slot{width:120px;height:150px;border:5px dashed var(--line);border-radius:26px;display:flex;align-items:center;justify-content:center;font-size:88px;background:#fff}
.nc-slot.full{border-style:solid;border-color:var(--point)}.nc-slot.over{background:var(--soft);border-color:var(--point)}
.nc-fr{display:inline-flex;flex-direction:column;align-items:center;gap:8px}.nc-fr .nc-slot{width:104px;height:110px;font-size:72px}
.nc-fr i{display:block;width:130px;height:7px;border-radius:4px;background:var(--ink)}
.nc-out{min-width:200px;color:var(--point);font-size:88px}
/* 지시약 */
.il{flex:1;min-height:0;display:flex;flex-direction:column;gap:18px}
.il-tubes{flex:1;min-height:0;display:flex;justify-content:space-around;align-items:flex-end;gap:16px}
.il-tube{flex:1;max-width:220px;display:flex;flex-direction:column;align-items:center;gap:10px;cursor:pointer;border-radius:24px;padding:10px 0}
.il-tube.sel{background:var(--face)}
.il-glass{width:88px;height:260px;border:6px solid #ADB5BD;border-top:0;border-radius:0 0 44px 44px;position:relative;overflow:hidden;background:#fff}
.il-liq{position:absolute;left:0;right:0;bottom:0;height:62%;background:#E9ECEF;transition:background .6s}
.il-strips{display:flex;gap:12px;height:90px;align-items:flex-end}.il-strips i{width:34px;height:84px;border-radius:6px;transition:background .6s}
.il-strips .lb{background:#6CA0DC}.il-strips .lr{background:#E8737A}
.il[data-ind=litmus] .il-liq{background:#EEF2F5}.il:not([data-ind=litmus]) .il-strips{visibility:hidden}
.il-name{margin:0;font-family:'Do Hyeon';font-size:36px;text-align:center}.il-kind{margin:0;min-height:42px;font-family:'Do Hyeon';font-size:34px;color:var(--point)}
/* 빠르기 */
.mr{flex:1;min-height:0;display:flex;flex-direction:column;gap:14px}
.mr-lanes{display:flex;flex-direction:column;gap:14px}
.mr-lane{display:grid;grid-template-columns:220px 1fr 200px;align-items:center;gap:18px}
.mr-name{font-family:'Do Hyeon';font-size:40px}.mr-time{font-family:'Do Hyeon';font-size:38px;color:var(--sub)}
.mr-track{position:relative;height:66px;border-radius:33px;background:var(--face);border-right:8px solid var(--ink)}
.mr-dot{position:absolute;left:0;top:7px;width:52px;height:52px;border-radius:50%;background:var(--c);transform:translateX(0)}
.mr-g{width:100%;flex:1;min-height:0}
/* 식물 */
.pf-split{flex:1}.pf-svg{width:100%;height:100%}.pf-part{cursor:pointer;transition:opacity .3s}.pf-part.dim{opacity:.35}
.pf-split .pill-btn.on{background:var(--point);color:#fff}
/* 지구 */
.eo-read{min-width:420px;font-size:44px}
/* 태양 고도 */
.sa-row{flex:1;min-height:0;display:grid;grid-template-columns:1fr 1fr;gap:28px}.sa-row svg{width:100%;height:100%;background:var(--face);border-radius:32px}
.sa-time{min-width:190px;font-size:52px}.sa-read{min-width:520px;font-size:40px}
.sa .tw-foot{flex-wrap:wrap}
/* 연소 */
.bl-split{flex:1}.bl-svg{width:100%;height:100%}.bl-cond .chip-btn{font-size:32px}
.bl-flame{transform-origin:350px 330px;animation:sway 1.2s ease-in-out infinite}
/* 회로 */
.ci{flex:1;min-height:0;display:flex;flex-direction:column;gap:16px}.ci-split{flex:1}.ci-svg{width:100%;height:100%}
.ci-ctl{gap:20px}.ci[data-mode=magnet] .ci-bulbs,.ci[data-mode=magnet] .ci-link{display:none}
.ci-bulb{cursor:pointer}
/* 세계지도 */
.wm,.cp{flex:1;min-height:0;display:flex;flex-direction:column;gap:16px}
.wm-box{position:relative;flex:1;min-height:0;display:flex;justify-content:center}
.wm-svg{width:100%;height:100%;touch-action:manipulation}
.wm-sea{fill:#E7F1FB}.wm-c{fill:#F3EEE3;stroke:#B9AE9A;stroke-width:1.2;stroke-linejoin:round;transition:fill .25s}
.wm[data-mode=find] .wm-c,.wm[data-mode=explore] .wm-c{cursor:pointer}
.wm-c.hit{fill:var(--point)}.wm-c.miss{fill:#FFC9CF}.wm-c.ans{fill:#8CE99A}.wm-c.me{fill:var(--soft2)}
.wm-cont{font-size:40px;fill:#6B7684;opacity:.75;pointer-events:none}.wm-ocean{font-size:34px;fill:#5B8FC9;pointer-events:none;letter-spacing:6px}
.wm-pin{cursor:pointer}.wm-pin circle{fill:var(--point);stroke:#fff;stroke-width:5}.wm-pin text{font-size:30px;fill:#fff}
.wm-pin .wm-pn{fill:var(--ink);font-size:36px;paint-order:stroke;stroke:#fff;stroke-width:8px;opacity:0;transition:opacity .25s}.wm-pin.open .wm-pn,.wm.all .wm-pn{opacity:1}
.wm-tag text{font-size:38px;fill:var(--ink);paint-order:stroke;stroke:#fff;stroke-width:9px;pointer-events:none}
.wm-tag circle{fill:var(--ink)}
.wm-img .wm-box img{max-width:100%;max-height:100%;object-fit:contain;border-radius:24px}
.wm-ipin{position:absolute;transform:translate(-50%,-50%);border:0;background:none;padding:0;display:flex;flex-direction:column;align-items:center}
.wm-ipin span{width:56px;height:56px;border-radius:50%;background:var(--point);color:#fff;border:5px solid #fff;font-family:'Do Hyeon';font-size:30px;display:flex;align-items:center;justify-content:center}
.wm-ipin b{font-family:'Do Hyeon';font-weight:400;font-size:34px;background:#fff;border-radius:12px;padding:2px 12px;opacity:0;transition:opacity .25s}.wm-ipin.open b,.wm.all .wm-ipin b{opacity:1}
/* 값 비교 */
.cp-dot{cursor:pointer}.cp-dot circle{fill:var(--point);fill-opacity:.55;stroke:var(--point);stroke-width:4}.cp-dot.me circle{fill:#3182F6;stroke:#3182F6}
.cp-t,.cp-v{font-size:30px;fill:var(--ink);paint-order:stroke;stroke:#fff;stroke-width:8px;opacity:0;transition:opacity .25s;pointer-events:none}
.cp-dot.open text,.cp.all .cp-dot text{opacity:1}
.cp-list{display:none;margin:0;padding:0 0 0 1.4em;columns:2;column-gap:60px;font-size:36px;font-family:'Do Hyeon'}.cp.rank .cp-list{display:block}.cp.rank .wm-box{display:none}
.cp-list li{display:flex;justify-content:space-between;gap:20px;break-inside:avoid;padding:6px 0;border-bottom:2px solid var(--line)}.cp-list b{font-weight:400}
/* 지구본 */
.gl-split{flex:1}.gl-view{display:flex;flex-direction:column;align-items:center;padding:20px 0 16px}.gl-svg{flex:1;min-height:0;width:100%;cursor:grab}.viewer.gl-view .hint{position:static;flex:none;margin-top:10px}
.gl-sea{fill:#D0E6FA}.gl-land{fill:#F3EEE3;stroke:#B9AE9A;stroke-width:1.4}.gl-grid{fill:none;stroke:#7BA7D9;stroke-width:1.2;opacity:.6}
.gl-eq{stroke:var(--point);stroke-width:3;opacity:.9}.gl-pt circle{fill:var(--point);stroke:#fff;stroke-width:4}.gl-pt text{font-size:28px;fill:var(--ink);paint-order:stroke;stroke:#fff;stroke-width:7px}
.gl-split .pill-btn.on{background:var(--point);color:#fff}
/* 기후 */
.cc-bar{fill:#74C0FC}.cc-line{fill:none;stroke:#F03E3E;stroke-width:6;stroke-linejoin:round;stroke-linecap:round}.cc-pt{fill:#F03E3E}
.cc-m{cursor:pointer}.cc-m.on rect.cc-hit{fill:var(--soft)}
/* 연표 */
.tl{flex:1;min-height:0;display:flex;flex-direction:column;gap:22px}
.tl-line{position:relative;flex:1;min-height:0;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:18px;padding-top:12px}
.tl-line::before{content:'';position:absolute;left:0;right:0;top:56px;height:8px;border-radius:4px;background:var(--ink)}
.tl-slot{position:relative;display:flex;flex-direction:column;align-items:center;gap:30px;padding:0 10px 14px;border-color:transparent;background:none}
.tl-y{margin:0;padding:6px 20px;border-radius:20px;background:var(--point);color:#fff;font-family:'Do Hyeon';font-size:40px;position:relative;z-index:1}
.tl-drop{width:100%;flex:1;min-height:110px;border:4px dashed var(--line);border-radius:24px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;padding:8px}
.tl-slot.over .tl-drop{border-color:var(--point);background:var(--soft)}
.tl-drop .card{width:100%}.tl-desc{margin:0;font-size:28px;line-height:1.3;color:var(--sub);text-align:center}
/* 선거 */
.el{flex:1;min-height:0;display:flex;flex-direction:column;gap:22px}
.el-cands{flex:1;min-height:0;display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:22px}
.el-c{border:4px solid var(--line);border-radius:32px;background:#fff;padding:24px;display:flex;flex-direction:column;gap:12px;text-align:left;font:inherit;color:var(--ink)}
.el-c b{font-family:'Do Hyeon';font-weight:400;font-size:48px;color:var(--point)}.el-c span{font-size:34px;line-height:1.35;flex:1}
.el-c.vote{animation:pop .35s cubic-bezier(.3,1.6,.5,1);border-color:var(--point)}
.el-bar{display:block;height:20px;border-radius:10px;background:var(--face);overflow:hidden;visibility:hidden}.el-bar em{display:block;height:100%;width:0;background:var(--point);transition:width .8s}
.el-n{font-family:'Do Hyeon';font-weight:400;font-size:56px;min-height:64px}.el.open .el-bar{visibility:visible}.el-c.win{background:var(--soft);border-color:var(--point)}
.el-rules .chip-btn{font-size:32px}
/* 시장 */
.mk-row{flex:0 0 auto;display:grid;grid-template-columns:1fr 1.1fr 1fr;gap:28px;align-items:center}
.mk-side,.mk-mid{background:var(--face);border-radius:32px;padding:20px 24px;display:flex;flex-direction:column;align-items:center;gap:8px;text-align:center}
.mk-side .sub,.mk-mid .sub{margin:0}.mk-n{margin:0;font-size:40px;letter-spacing:4px;color:var(--point);min-height:52px;line-height:1.2;word-break:break-all}
.mk-price{margin:0;font-family:'Do Hyeon';font-size:92px;line-height:1}.mk-arrow{margin:0;min-height:60px}
.mk-g{width:100%;flex:1 1 150px;min-height:110px;max-height:190px}
/* 독도 */
.dk-split{flex:1}.dk-view{display:flex}.dk-svg{width:100%;height:100%}
.dk-sea{fill:#E7F1FB}.dk-land{fill:#F3EEE3;stroke:#B9AE9A;stroke-width:2;stroke-linejoin:round}
.dk-lab{font-size:44px;fill:#6B7684}.dk-sea-t{font-size:48px;fill:#5B8FC9;letter-spacing:10px}
.dk-spot{cursor:pointer}.dk-spot circle{fill:#fff;stroke:var(--ink);stroke-width:5}.dk-spot.me circle{fill:var(--point);stroke:#fff}
.dk-spot text{font-size:38px;fill:var(--ink);paint-order:stroke;stroke:#fff;stroke-width:9px}.dk-spot.sel circle{fill:var(--point);stroke:var(--ink)}
.dk-line path{stroke:var(--point);stroke-width:5;stroke-dasharray:14 10;fill:none;stroke-linecap:round}.dk-line text{font-size:36px;fill:var(--point);paint-order:stroke;stroke:#fff;stroke-width:9px}
.dk-k{margin:0;font-size:56px}.dk-src{font-size:28px}
/* 순서 카드 */
.oc{flex:1;min-height:0;display:flex;flex-direction:column;gap:18px}
.oc-list{flex:1;min-height:0;margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:14px;justify-content:center}
.oc-item{justify-content:flex-start;gap:24px;font-size:40px;min-height:80px;text-align:left}
.oc-no{flex:none;width:56px;height:56px;border-radius:16px;background:var(--face);display:flex;align-items:center;justify-content:center;font-size:34px}
.oc-item.ok .oc-no{background:var(--ok);color:#fff}.oc-para{margin:0;min-height:0;font-size:38px;line-height:1.5}
/* 토론 저울 */
.ds{flex:1;min-height:0;display:flex;flex-direction:column;gap:16px}.ds-topic{margin:0;text-align:center}
.ds-row{flex:1;min-height:0;display:grid;grid-template-columns:1fr 360px 1fr;gap:22px;align-items:stretch}
.ds-pan{display:flex;flex-direction:column;gap:10px;padding:16px;overflow:hidden}.ds-h{margin:0;font-family:'Do Hyeon';font-size:44px;text-align:center}
.ds-pan[data-side=pro] .ds-h{color:var(--point)}.ds-drop{display:flex;flex-direction:column;gap:10px}.ds-drop .card{font-size:30px;min-height:60px}
.ds-svg{width:100%;height:100%}.ds-beam{transform-origin:200px 60px;transition:transform .6s cubic-bezier(.3,1.4,.5,1)}
.ds-in{flex:1;min-width:280px;height:76px;border:4px solid var(--line);border-radius:20px;padding:0 22px;font-family:'Gowun Dodum';font-size:34px;color:var(--ink);background:#fff}
.ds-in:focus{outline:none;border-color:var(--point)}.ds-add{flex:1;flex-wrap:nowrap}
/* 인물 관계도 */
.cm{flex:1;min-height:0;display:flex;flex-direction:column;gap:16px}.cm-svg{flex:1;min-height:0;width:100%;touch-action:none}
.cm-node{cursor:grab}.cm-node circle{fill:#fff;stroke:var(--point);stroke-width:7}.cm-node.sel circle{fill:var(--soft)}.cm-node text{font-size:44px;fill:var(--ink)}
.cm-link line{stroke:var(--ink);stroke-width:5}.cm-lab{cursor:pointer}.cm-lab rect{fill:#fff;stroke:var(--line);stroke-width:3}.cm-lab text{font-size:32px;fill:var(--ink)}
.cm-lab.hid rect{fill:var(--face);stroke:var(--point);stroke-dasharray:8 6}.cm-lab.hid text{fill:var(--point)}
/* 뒤집기 카드 */
.fc{flex:1;min-height:0;display:flex;flex-direction:column;gap:16px}
.fc-grid{flex:1;min-height:0;display:grid;grid-template-columns:repeat(var(--cols),minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:18px}
.fc-card{border:0;padding:0;background:none;perspective:1400px;min-height:0;font:inherit}
.fc-in{position:relative;display:block;width:100%;height:100%;transition:transform .5s;transform-style:preserve-3d}
.fc-card.open .fc-in,.fc-card.done .fc-in{transform:rotateY(180deg)}
.fc-f,.fc-b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;padding:14px 18px;border-radius:28px;backface-visibility:hidden;-webkit-backface-visibility:hidden;text-align:center;line-height:1.25}
.fc-f{background:var(--point);color:#fff;font-family:'Do Hyeon';font-size:46px}
.fc-b{background:#fff;border:5px solid var(--point);color:var(--ink);font-size:32px;transform:rotateY(180deg)}
.fc[data-mode=match] .fc-f{font-size:80px}.fc[data-mode=match] .fc-b{font-family:'Do Hyeon';font-size:36px}
.fc-card.done .fc-b{border-color:var(--ok);background:#E8F3FF}
/* 이야기 흐름 */
.sa2{flex:1;min-height:0;display:flex;flex-direction:column;gap:16px}
.sa2-top{position:relative;flex:1;min-height:0}.sa2-svg{position:absolute;inset:0;width:100%;height:100%}
.sa2-slots{position:relative;height:100%;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px;align-items:end}
.sa2-slot{display:flex;flex-direction:column;gap:8px;padding:10px 12px;min-height:124px;background:rgba(255,255,255,.92)}
.sa2-slot:nth-child(2){margin-bottom:45px}.sa2-slot:nth-child(3){margin-bottom:90px}.sa2-slot:nth-child(4){margin-bottom:125px}.sa2-slot:nth-child(5){margin-bottom:25px}
.sa2-top{min-height:270px}
#stage.tall .sa2{justify-content:center}#stage.tall .sa2-top{flex:0 0 auto;height:520px}#stage.tall .sa2-slot{min-height:150px}#stage.tall .sa2-h{font-size:44px}
.sa2-h{margin:0;font-family:'Do Hyeon';font-size:40px;color:var(--point);text-align:center}.sa2-drop .card{width:100%;font-size:28px;min-height:64px}
/* 그래프 만들기 */
.cb2{flex:1;min-height:0;display:flex;flex-direction:column;gap:14px}
.cb2-tbl{display:flex;flex-wrap:wrap;gap:12px}.cb2-tbl span{background:var(--face);border-radius:18px;padding:8px 20px;font-size:32px}.cb2-tbl b{font-family:'Do Hyeon';font-weight:400;margin-right:12px}
.cb2-svg{flex:1;min-height:0;width:100%;touch-action:none}.cb2-bar{cursor:ns-resize}.cb2-bar .b{fill:var(--point)}.cb2-bar.ok .b{fill:var(--ok)}.cb2-bar.no .b{fill:var(--bad)}.cb2-seg{align-self:flex-start}
.cb2-h{fill:transparent}.cb2-k{cursor:grab;outline:none}.cb2-k:focus-visible circle{stroke:var(--point)}.cb2:not(.ratio) .cb2-sum{display:none}.cb2-sum{background:transparent!important;border:3px solid var(--face)}
/* 피라미드 */
.py-svg{width:100%;flex:1;min-height:0}.py-r{cursor:pointer}.py-r:hover .py-m,.py-r.on .py-m{fill:#1B64DA}.py-r:hover .py-f,.py-r.on .py-f{fill:#E8590C}
.py-m{fill:#4DABF7;transition:width .6s,x .6s}.py-f{fill:#FF8787;transition:width .6s}
/* 벤 */
.vn{flex:1;min-height:0;display:flex;flex-direction:column;gap:16px}
.vn-box{position:relative;flex:1;min-height:0;display:grid;grid-template-columns:1.05fr .9fr 1.05fr;gap:10px;padding:0 4%}
.vn-svg{position:absolute;inset:0;width:100%;height:100%}.vn-a{fill:var(--point);fill-opacity:.12;stroke:var(--point);stroke-width:6}.vn-b{fill:#3182F6;fill-opacity:.12;stroke:#3182F6;stroke-width:6}
.vn-h{position:absolute;top:0;margin:0;font-family:'Do Hyeon';font-size:44px}.vn-ha{left:12%;color:var(--point)}.vn-hb{right:12%;color:#3182F6}
.vn-z{position:relative;border:0;background:transparent;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:8px;padding:56px 12px 12px;border-radius:40px}
.vn-z.over{background:rgba(0,0,0,.04)}.vn-z .card{font-size:28px;min-height:56px;padding:6px 16px}
/* 생각 그물 */
.mm{flex:1;min-height:0;display:flex;flex-direction:column;gap:14px}.mm-box{position:relative;flex:1;min-height:0}
.mm-svg{position:absolute;inset:0;width:100%;height:100%}.mm-svg line{stroke:var(--line);stroke-width:6}
.mm-nodes{position:absolute;inset:0}
.mm-n{position:absolute;transform:translate(-50%,-50%);border-radius:22px;padding:8px 22px;font-family:'Do Hyeon';font-size:34px;background:#fff;border:4px solid var(--line);white-space:nowrap;transition:opacity .35s}
.mm-n.c{background:var(--point);color:#fff;border-color:var(--point);font-size:48px;padding:14px 30px}
.mm-n.b{background:var(--soft);border-color:var(--point);font-size:40px;cursor:pointer}
.mm-n.i.hide{opacity:0;pointer-events:none}.mm-n.blank{min-width:150px;min-height:60px;border-style:dashed;color:transparent}
.mm-n.blank.over{border-color:var(--point);background:var(--soft)}.mm-n.blank.fill{color:var(--ink);border-style:solid}
/* 그림 이름표 */
.li{flex:1;min-height:0;display:flex;flex-direction:column;gap:14px}
.li-box{position:relative;flex:1;min-height:0;aspect-ratio:1000/620;max-width:100%;align-self:center}
.li-svg,.li-img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain}
.li-spot{position:absolute;transform:translate(-22px,-50%);display:flex;align-items:center}
.li-spot.zone{border:0;background:none;border-radius:0}
.li-spot.L{flex-direction:row-reverse;transform:translate(calc(-100% + 22px),-50%)}
.li-n{flex:none;width:44px;height:44px;border-radius:50%;border:4px solid #fff;background:var(--ink);color:#fff;font-family:'Do Hyeon';font-size:26px;display:flex;align-items:center;justify-content:center}
.li-ln{flex:none;width:56px;height:4px;background:var(--ink);opacity:.5}
.li-drop{min-width:160px;min-height:62px;padding:3px;display:flex;align-items:center;justify-content:center;border:4px dashed var(--line);border-radius:20px;background:rgba(255,255,255,.96);transition:border-color .2s,background .2s}
.li-spot.over .li-drop{border-color:var(--point);background:var(--soft)}
.li-drop .card{font-size:30px;min-height:52px;padding:4px 14px}
/* 원인과 결과 */
.ce{flex:1;min-height:0;display:flex;flex-direction:column;gap:14px}.ce-prob{margin:0;text-align:center;color:var(--point)}
.ce-cols{flex:1;min-height:0;display:grid;grid-template-columns:1fr auto 1fr auto 1fr;gap:12px;align-items:stretch}
.ce-col{display:flex;flex-direction:column;gap:10px;padding:14px;overflow:hidden}.ce-h{margin:0;font-family:'Do Hyeon';font-size:42px;text-align:center}
.ce-arr{align-self:center;font-family:'Do Hyeon';font-size:60px;color:var(--sub)}.ce-drop{display:flex;flex-direction:column;gap:10px}.ce-drop .card{font-size:30px;min-height:60px}
/* 투표 */
.vt{flex:1;min-height:0;display:flex;flex-direction:column;gap:14px}.vt-q{margin:0;font-size:46px;line-height:1.25;text-wrap:balance}
.vt-list{flex:1 1 auto;min-height:0;display:flex;flex-direction:column;justify-content:safe center;gap:12px;overflow:auto}
.vt-row{display:grid;grid-template-columns:76px minmax(0,1.35fr) minmax(0,1fr) 96px 76px;gap:16px;align-items:center}
.vt-name{min-width:0;min-height:76px;padding:8px 20px;border:0;border-radius:22px;background:var(--face);font-family:'Do Hyeon';font-size:36px;line-height:1.15;color:var(--ink);text-align:center;word-break:keep-all;overflow-wrap:anywhere}
.vt-m,.vt-p{width:76px;height:76px;border-radius:24px;padding:0;font-family:'Do Hyeon';font-size:64px;font-weight:400;line-height:1}
#stage.tall .vt-row{grid-template-columns:104px minmax(0,1fr) 88px 104px;grid-template-areas:'m n c p' 'b b b b';row-gap:8px}
#stage.tall .vt-m{grid-area:m}#stage.tall .vt-name{grid-area:n}#stage.tall .vt-bar{grid-area:b;height:24px}#stage.tall .vt-n{grid-area:c}#stage.tall .vt-p{grid-area:p}#stage.tall .vt-m,#stage.tall .vt-p{width:104px;height:104px;font-size:80px}#stage.tall .vt-name{font-size:48px;min-height:104px}#stage.tall .vt-q{font-size:54px}
.vt-bar{height:56px;border-radius:28px;background:var(--face);overflow:hidden}.vt-bar i{display:block;height:100%;width:0;background:var(--c);border-radius:28px;transition:width .4s}
.vt-n{font-family:'Do Hyeon';font-weight:400;font-size:60px;text-align:center}.vt.hid .vt-bar i,.vt.hid .vt-n{visibility:hidden}
/* 세로 화면(좁은 무대) 맞춤 (1.5.6) */
#stage.tall .wh{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) auto;gap:20px}
#stage.tall .wh-box{max-height:none;max-width:100%}#stage.tall .wh-side{flex-direction:row;flex-wrap:wrap;justify-content:center;gap:14px}#stage.tall .wh-out{flex:1 1 100%;font-size:80px;min-height:90px}#stage.tall .wh-side .big-btn,#stage.tall .wh-side .chip-btn{align-self:auto}
#stage.tall .ds-row{grid-template-columns:minmax(0,1fr) minmax(0,1fr);grid-template-rows:minmax(0,1fr) 260px}#stage.tall .ds-row>:nth-child(2){grid-column:1/-1;grid-row:2}
#stage.tall .tw-foot{flex-wrap:wrap}#stage.tall .ib-add,#stage.tall .ds-add{flex-wrap:wrap}#stage.tall .ib-add .ds-in,#stage.tall .ds-add .ds-in{min-width:0;flex:1 1 100%}
#stage.tall .sb{grid-template-columns:repeat(2,minmax(0,1fr))}#stage.tall .sb-score{font-size:72px}
/* 돌림판 */
.wh{flex:1;min-height:0;display:grid;grid-template-columns:1fr 520px;gap:40px;align-items:center}
.wh-box{position:relative;height:100%;max-height:640px;aspect-ratio:1;justify-self:center}.wh-svg{width:100%;height:100%}
.wh-ptr{position:absolute;left:50%;top:-6px;width:60px;height:70px;transform:translateX(-50%)}
.wh-g text{font-size:34px;fill:#fff;paint-order:stroke;stroke:rgba(0,0,0,.25);stroke-width:4px}
.wh-side{display:flex;flex-direction:column;gap:22px;align-items:stretch}.wh-side .big-btn{align-self:stretch}
.wh-out{margin:0;font-family:'Do Hyeon';font-size:110px;line-height:1.05;text-align:center;color:var(--p);min-height:120px}
/* 생각 모으기 */
.ib{flex:1;min-height:0;display:flex;flex-direction:column;gap:14px}.ib-q{margin:0}
.ib-cols{flex:1;min-height:0;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:16px}
.ib-col{display:flex;flex-direction:column;gap:10px;padding:14px;overflow:auto}.ib-h{margin:0;font-family:'Do Hyeon';font-size:40px;text-align:center}
.ib-drop{display:flex;flex-wrap:wrap;gap:10px;align-content:flex-start}
.ib-note{position:relative;min-height:64px;font-size:30px;background:#FFF3BF;border-color:#FFE066;padding:8px 52px 8px 18px}
.ib-x{position:absolute;right:4px;top:50%;transform:translateY(-50%);width:44px;height:44px;border:0;border-radius:12px;background:transparent;font-size:30px;color:var(--sub)}
.ib .seg2 .chip-btn{min-height:64px;font-size:28px;padding:0 16px}.ib-add{flex-wrap:nowrap}
/* 모둠 */
.gr{flex:1;min-height:0;display:flex;flex-direction:column;gap:18px}.gr-ctl{align-items:center}
.gr-grid{flex:1;min-height:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:18px;align-content:center}
.gr-g{background:var(--face);border-radius:28px;padding:16px 20px;animation:pop .35s cubic-bezier(.3,1.6,.5,1) both}
.gr-g p{margin:0 0 8px;font-family:'Do Hyeon';font-size:38px;color:var(--point)}.gr-g div{display:flex;flex-wrap:wrap;gap:10px}
.gr-g span{min-width:70px;height:70px;border-radius:20px;background:#fff;font-family:'Do Hyeon';font-size:40px;display:flex;align-items:center;justify-content:center}
/* 박자 */
.bt{flex:1;min-height:0;display:flex;flex-direction:column;gap:18px}.bt-name{margin:0}
.bt-grid{flex:1;min-height:0;display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:10px;align-items:center}
.bt-c{height:100%;max-height:240px;border:4px solid var(--line);border-radius:24px;background:#fff;display:flex;align-items:flex-start;justify-content:center;padding-top:10px;font-family:'Do Hyeon';font-size:36px;color:var(--sub);position:relative}
.bt-c.head{border-color:#ADB5BD}.bt-c::after{content:'';position:absolute;left:50%;top:55%;width:40%;aspect-ratio:1;border-radius:50%;transform:translate(-50%,-50%);background:transparent}
.bt-c.v1::after{background:var(--point);opacity:.45;width:32%}.bt-c.v2::after{background:var(--point);width:52%}
.bt-c.now{border-color:var(--ink);background:var(--soft)}.bt-c.now.v2{animation:pop .2s}
.bt-v{min-width:110px;font-size:52px}
`;
  }

  /* ---------- 움직임 (슬라이드 안에서 실행, 바깥 변수 없음) ---------- */
  function runtime() {
    const D = window.__deck; if (!D) return;
    const L = window.LESSON, $ = (s, e) => (e || document).querySelector(s), $$ = (s, e) => Array.from((e || document).querySelectorAll(s));
    const cfg = (el) => L.slides[+el.closest('.slide').dataset.k] || {};
    const PC = (L.meta && L.meta.point) || '#3182F6';
    const PAL = [PC, '#FF9F43', '#2EC4B6', '#8B5CF6', '#F06595', '#FFD43B', '#4DABF7', '#A9B4BE', '#20C997', '#FA5252', '#5C7CFA', '#FAB005'];
    const NS = 'http://www.w3.org/2000/svg';
    const rnd = (n) => Math.floor(Math.random() * n);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const shuf = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const data = (el, k, d) => { try { const v = JSON.parse(el.dataset[k]); return v == null ? d : v; } catch (e) { return d; } };
    const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
    const f2 = (v) => { const r = Math.round(v * 100) / 100; return String(r).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
    const tintC = (hex, a) => { const n = parseInt(hex.slice(1), 16), m = (c) => Math.round(255 - (255 - c) * a); return 'rgb(' + m(n >> 16) + ',' + m((n >> 8) & 255) + ',' + m(n & 255) + ')'; };
    const shade = (hex, a) => { const n = parseInt(hex.slice(1), 16), m = (c) => Math.round(c * a); return 'rgb(' + m(n >> 16) + ',' + m((n >> 8) & 255) + ',' + m(n & 255) + ')'; };
    const say = (el, t, cls) => { if (!el) return; el.textContent = t; el.classList.remove('good', 'bad'); if (cls) el.classList.add(cls); };
    const shown = (el) => { const sl = el.closest('.slide'); return sl && getComputedStyle(sl).display !== 'none'; };
    const run = (sel, fn) => $$(sel).forEach((tw) => { try { fn(tw, cfg(tw)); } catch (e) { if (window.console) console.error('도구 오류', sel, e); } });
    const segOn = (wrap, fn) => { if (!wrap) return; $$('.chip-btn', wrap).forEach((b) => { b.onclick = () => { $$('.chip-btn', wrap).forEach((x) => x.classList.toggle('on', x === b)); fn(b.dataset.v, b); }; }); };
    const segVal = (wrap) => { const b = wrap && $('.chip-btn.on', wrap); return b ? b.dataset.v : null; };
    const stp = (el, fn) => {
      const v = $('.stp-v', el), a = +el.dataset.min, b = +el.dataset.max, get = () => +v.textContent;
      $('.stp-m', el).onclick = () => { if (get() > a) { v.textContent = get() - 1; fn && fn(get()); } };
      $('.stp-p', el).onclick = () => { if (get() < b) { v.textContent = get() + 1; fn && fn(get()); } };
      return get;
    };
    const svgEl = (tag, at, parent, text) => { const e = document.createElementNS(NS, tag); for (const k in at) e.setAttribute(k, at[k]); if (text != null) e.textContent = text; if (parent) parent.appendChild(e); return e; };
    const clear = (el) => { while (el.firstChild) el.removeChild(el.firstChild); };
    const keyAct = (el, fn) => el.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); fn(e); } });
    /* 움직이는 막대(range)와 재생 단추 */
    const player = (btn, input, ms, onTick) => {
      let id = 0;
      const icon = (on) => { btn.innerHTML = on ? '<svg viewBox="0 0 24 24" width="40" height="40"><path d="M7 5.5h3.5v13H7zM13.5 5.5H17v13h-3.5z" fill="currentColor"/></svg>' : '<svg viewBox="0 0 24 24" width="40" height="40"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg>'; };
      const stop = () => { cancelAnimationFrame(id); id = 0; icon(false); };
      btn.onclick = () => {
        if (id) { stop(); return; }
        const a = +input.min, b = +input.max; if (+input.value >= b) input.value = a;
        if (D.reduce) { input.value = b; onTick(b); return; }
        const start = performance.now(), v0 = +input.value; icon(true);
        const go = (t) => { if (!shown(btn)) { stop(); return; } const v = Math.min(b, v0 + ((t - start) / ms) * (b - a)); input.value = v; onTick(v); if (v < b) id = requestAnimationFrame(go); else stop(); };
        id = requestAnimationFrame(go);
      };
      input.addEventListener('input', () => { stop(); onTick(+input.value); });
      return stop;
    };
    /* 끌어 놓기와 눌러 옮기기 */
    function dnd(root, itemSel, zoneSel, drop) {
      let pick = null;
      const setPick = (it) => { if (pick) pick.classList.remove('pick'); pick = it; if (it) it.classList.add('pick'); };
      const zoneAt = (x, y) => { const el = document.elementFromPoint(x, y); const z = el && el.closest(zoneSel); return z && root.contains(z) ? z : null; };
      const itemAt = (x, y) => { const el = document.elementFromPoint(x, y); const z = el && el.closest(itemSel); return z && root.contains(z) ? z : null; };
      const off = () => $$('.over', root).forEach((z) => z.classList.remove('over'));
      const tap = (it) => {
        if (!pick) { setPick(it); return; }
        if (pick === it) { setPick(null); return; }
        const z = it.closest(zoneSel); const p = pick; setPick(null); if (z) drop(p, z, it);
      };
      root.addEventListener('pointerdown', (e) => {
        const it = e.target.closest(itemSel); if (!it || !root.contains(it) || e.target.closest('button,input') && e.target.closest('button,input') !== it) return;
        if (e.button > 0) return;
        e.preventDefault(); try { it.setPointerCapture(e.pointerId); } catch (x) {}
        const sx = e.clientX, sy = e.clientY, S = D.scale() || 1; let moved = false;
        const mv = (ev) => {
          const dx = (ev.clientX - sx) / S, dy = (ev.clientY - sy) / S;
          if (!moved && Math.hypot(dx, dy) < 12) return;
          moved = true; it.classList.add('dragging'); it.style.transform = 'translate(' + dx + 'px,' + dy + 'px)';
          off(); const z = zoneAt(ev.clientX, ev.clientY); if (z) z.classList.add('over');
        };
        const up = (ev) => {
          it.removeEventListener('pointermove', mv); it.removeEventListener('pointerup', up); it.removeEventListener('pointercancel', up);
          const z = moved ? zoneAt(ev.clientX, ev.clientY) : null, o = moved ? itemAt(ev.clientX, ev.clientY) : null;
          it.classList.remove('dragging'); it.style.transform = ''; off();
          if (!moved) { if (ev.type === 'pointerup') tap(it); return; }
          setPick(null); if (z) drop(it, z, o && o !== it ? o : null);
        };
        it.addEventListener('pointermove', mv); it.addEventListener('pointerup', up); it.addEventListener('pointercancel', up);
      });
      root.addEventListener('click', (e) => {
        if (!pick || e.target.closest(itemSel)) return;
        const z = e.target.closest(zoneSel); if (z && root.contains(z)) { const p = pick; setPick(null); drop(p, z, null); }
      });
      root.addEventListener('keydown', (e) => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const it = e.target.closest(itemSel), z = e.target.closest(zoneSel);
        if (it && root.contains(it)) { e.preventDefault(); e.stopPropagation(); tap(it); }
        else if (z && pick && root.contains(z)) { e.preventDefault(); e.stopPropagation(); const p = pick; setPick(null); drop(p, z, null); }
      });
      return { clear: () => setPick(null) };
    }
    const into = (z, sel) => (z.matches(sel) ? z : $(sel, z) || z);
    /* 쌓기나무 입체 그림 (쌓기나무·부피 상자) */
    function iso(svg, H, color, opt) {
      opt = opt || {}; clear(svg);
      const a = 70, P = (r, c, z) => [(c - r) * 0.866 * a, (c + r) * 0.5 * a - z * a];
      const cubes = []; H.forEach((row, r) => row.forEach((h, c) => { for (let z = 0; z < h; z++) cubes.push([r, c, z]); }));
      cubes.sort((p, q) => (p[0] + p[1]) - (q[0] + q[1]) || p[2] - q[2] || p[0] - q[0]);
      let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
      cubes.forEach(([r, c, z]) => [[r, c, z + 1], [r + 1, c + 1, z], [r + 1, c, z], [r, c + 1, z]].forEach((q) => { const p = P(...q); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }));
      if (!cubes.length) { svgEl('text', { x: 0, y: 0, 'text-anchor': 'middle', class: 'sv s' }, svg, '쌓기나무가 없어요'); return; }
      const k = Math.min(1.5, 940 / (x1 - x0 + 1), 700 / (y1 - y0 + 1));
      const g = svgEl('g', { transform: 'translate(' + (-(x0 + x1) / 2 * k) + ' ' + (-60 - (y0 + y1) / 2 * k) + ') scale(' + k + ')' }, svg);
      const pts = (l) => l.map((q) => P(...q).join(',')).join(' ');
      const top = tintC(color, 0.35), front = color, right = shade(color, 0.72);
      cubes.forEach(([r, c, z]) => {
        const cg = svgEl('g', { 'stroke-linejoin': 'round', stroke: '#191F28', 'stroke-width': 3 / k + 1 }, g);
        svgEl('polygon', { points: pts([[r, c, z + 1], [r, c + 1, z + 1], [r + 1, c + 1, z + 1], [r + 1, c, z + 1]]), fill: top }, cg);
        svgEl('polygon', { points: pts([[r + 1, c, z], [r + 1, c + 1, z], [r + 1, c + 1, z + 1], [r + 1, c, z + 1]]), fill: front }, cg);
        svgEl('polygon', { points: pts([[r, c + 1, z], [r + 1, c + 1, z], [r + 1, c + 1, z + 1], [r, c + 1, z + 1]]), fill: right }, cg);
      });
      if (opt.labels) {
        const R = H.length, C = H[0].length, Z = opt.labels[2];
        const t = (q, txt) => { const p = P(...q); svgEl('text', { x: p[0], y: p[1], 'text-anchor': 'middle', class: 'sv p', 'font-size': 40 / k + 10 }, g, txt); };
        t([R + 0.9, C / 2, 0], opt.labels[0]); t([R / 2, C + 1.1, 0], opt.labels[1]); t([R + 0.6, -0.9, Z / 2], opt.labels[3] || '');
      }
    }

    /* 쌓기나무 */
    run('.tw-cubes', (tw, s) => {
      let base = Array.isArray(s.heights) && s.heights.length && Array.isArray(s.heights[0]) ? s.heights.slice(0, 4).map((r) => r.slice(0, 4).map((v) => clamp(Math.round(+v) || 0, 0, 5))) : [[3, 2, 1], [2, 1, 0], [1, 1, 1]];
      const C = Math.max(...base.map((r) => r.length)); base = base.map((r) => r.concat(Array(C - r.length).fill(0)));
      let H = base.map((r) => r.slice()), mode = 'top';
      const isoS = $('.cb-iso', tw), plan = $('.cb-plan', tw), st = $('.tw-state', tw);
      const total = () => H.reduce((a, r) => a + r.reduce((x, y) => x + y, 0), 0);
      const draw = () => {
        iso(isoS, H, PC); clear(plan);
        const R = H.length, Cn = H[0].length;
        if (mode === 'top') {
          const sz = Math.min(110, 320 / R, 600 / Cn), ox = (640 - sz * Cn) / 2, oy = (340 - sz * R) / 2;
          H.forEach((row, r) => row.forEach((h, c) => {
            const g = svgEl('g', { class: 'cb-cell' + (h ? ' on' : ''), tabindex: 0, role: 'button', 'aria-label': (r + 1) + '줄 ' + (c + 1) + '번째 칸 ' + h + '개' }, plan);
            svgEl('rect', { x: ox + c * sz, y: oy + r * sz, width: sz, height: sz }, g);
            if (h) svgEl('text', { x: ox + c * sz + sz / 2, y: oy + r * sz + sz / 2 + 18, 'text-anchor': 'middle' }, g, h);
            const act = () => { H[r][c] = (H[r][c] + 1) % 6; draw(); say(st, '위에서 본 모양의 수를 바꾸면 쌓기나무가 달라져요'); };
            g.addEventListener('click', act); keyAct(g, act);
          }));
          svgEl('text', { x: 320, y: 372, 'text-anchor': 'middle', class: 'sv s' }, plan, '앞');
        } else {
          const cols = mode === 'front' ? H[0].map((_, c) => Math.max(...H.map((row) => row[c]))) : H.map((row) => Math.max(...row)).reverse();
          const mx = Math.max(1, ...cols), sz = Math.min(90, 320 / mx, 600 / cols.length), ox = (640 - sz * cols.length) / 2, by = 350;
          cols.forEach((h, i) => { for (let z = 0; z < h; z++) svgEl('rect', { x: ox + i * sz, y: by - (z + 1) * sz, width: sz, height: sz, fill: tintC(PC, 0.45), stroke: '#191F28', 'stroke-width': 4 }, plan); });
          svgEl('path', { d: 'M' + (ox - 20) + ' ' + by + 'H' + (ox + sz * cols.length + 20), stroke: '#191F28', 'stroke-width': 5 }, plan);
          if (mode === 'side') svgEl('text', { x: ox - 10, y: by + 30, 'text-anchor': 'start', class: 'sv s' }, plan, '← 앞');
        }
      };
      segOn($('.cb-seg', tw), (v) => { mode = v; draw(); say(st, v === 'top' ? '위에서 본 모양의 칸을 누르면 쌓기나무를 더할 수 있어요' : v === 'front' ? '앞에서 보면 칸마다 가장 높은 층이 보여요' : '오른쪽 옆에서 보면 줄마다 가장 높은 층이 보여요'); });
      $('.cb-count', tw).onclick = () => { say(st, '쌓기나무는 모두 ' + total() + '개예요', 'good'); D.confetti(); };
      $('.cb-reset', tw).onclick = () => { H = base.map((r) => r.slice()); draw(); say(st, ''); };
      draw();
    });

    /* 비율 띠 */
    run('.tw-ratio_bar', (tw, s) => {
      const total = Math.max(1, +s.total || 50), unit = s.unit || '개', names = $$('.rb-t .stp-n', tw).map((n) => n.textContent);
      const svg = $('.rb-svg', tw), st = $('.tw-state', tw); let open = false;
      const terms = $$('.rb-t', tw).map((el) => stp(el, () => { open = false; draw(); }));
      const draw = () => {
        clear(svg); const t = terms.map((g) => g()), sum = t.reduce((a, b) => a + b, 0), W = 1480, x0 = 60, u = W / sum; let x = x0;
        t.forEach((n, i) => {
          for (let j = 0; j < n; j++) svgEl('rect', { x: x + j * u + 3, y: 90, width: u - 6, height: 110, rx: 14, fill: i === 0 ? PC : PAL[i] }, svg);
          svgEl('text', { x: x + (n * u) / 2, y: 70, 'text-anchor': 'middle', class: 'sv' }, svg, names[i] + ' ' + n + '칸');
          if (open) svgEl('text', { x: x + (n * u) / 2, y: 262, 'text-anchor': 'middle', class: 'sv p' }, svg, f2((total * n) / sum) + unit);
          x += n * u;
        });
        svgEl('path', { d: 'M60 222v14h1480v-14', fill: 'none', stroke: '#8B95A1', 'stroke-width': 4 }, svg);
        if (!open) svgEl('text', { x: 800, y: 280, 'text-anchor': 'middle', class: 'sv s' }, svg, '전체 ' + f2(total) + unit);
        say(st, names.slice(0, t.length).join(' : ') + ' = ' + t.join(' : ') + (open ? '  →  ' + t.map((n, i) => names[i] + ' ' + f2(total) + '×' + n + '/' + sum + ' = ' + f2((total * n) / sum)).join(', ') : ''));
      };
      $('.rb-show', tw).onclick = () => { open = true; draw(); D.confetti(); };
      draw();
    });

    /* 원 굴리기·펼치기 */
    run('.tw-circle_unroll', (tw, s) => {
      const d = Math.max(1, +s.d || 10), unit = s.unit || 'cm', box = $('.cu', tw), svg = $('.cu-svg', tw), st = $('.tw-state', tw), input = $('input[type=range]', tw);
      let mode = box.dataset.mode, N = 16;
      const fmtd = (v) => f2(Math.round(v * 100) / 100);
      const drawRoll = (t) => {
        const R = 100, L = 2 * Math.PI * R, x0 = 120, by = 400, cx = x0 + t * L, ang = (t * 360);
        svgEl('path', { d: 'M60 ' + by + 'H1560', stroke: '#191F28', 'stroke-width': 5 }, svg);
        svgEl('path', { d: 'M' + x0 + ' ' + by + 'H' + cx, stroke: PC, 'stroke-width': 14, 'stroke-linecap': 'round' }, svg);
        for (let i = 1; i <= 3; i++) if (t * L >= i * 2 * R) { svgEl('path', { d: 'M' + (x0 + (i - 1) * 2 * R) + ' 426h' + (2 * R - 6), stroke: '#3182F6', 'stroke-width': 10, 'stroke-linecap': 'round' }, svg); svgEl('text', { x: x0 + (i - 0.5) * 2 * R, y: 466, 'text-anchor': 'middle', class: 'sv s' }, svg, '지름 ' + i); }
        const g = svgEl('g', { transform: 'translate(' + cx + ' ' + (by - R) + ') rotate(' + ang + ')' }, svg);
        svgEl('circle', { r: R, fill: tintC(PC, 0.18), stroke: '#191F28', 'stroke-width': 6 }, g);
        svgEl('path', { d: 'M' + -R + ' 0H' + R, stroke: '#3182F6', 'stroke-width': 6 }, g);
        svgEl('circle', { cx: 0, cy: R, r: 12, fill: PC }, g);
        svgEl('text', { x: 1540, y: 120, 'text-anchor': 'end', class: 'sv' }, svg, '지름 ' + fmtd(d) + unit);
        if (t >= 1) { svgEl('text', { x: 1540, y: 180, 'text-anchor': 'end', class: 'sv p' }, svg, '원주 = ' + fmtd(d) + ' × 3.14 = ' + fmtd(d * 3.14) + unit); say(st, '원주는 지름의 약 3.14배예요. 이 값을 원주율이라고 해요', 'good'); }
        else say(st, '원이 한 바퀴 구르면 굴러간 거리가 원주예요');
      };
      const drawCut = (t) => {
        const r = 160, cx = 300, cy = 240, th = (2 * Math.PI) / N, w = (Math.PI * r) / (N / 2), bx = 760, by = 400;
        const sec = (k) => { const a = th / 2; return 'M0 0L' + (r * Math.cos(Math.PI / 2 - a)) + ' ' + (r * Math.sin(Math.PI / 2 - a)) + 'A' + r + ' ' + r + ' 0 0 1 ' + (r * Math.cos(Math.PI / 2 + a)) + ' ' + (r * Math.sin(Math.PI / 2 + a)) + 'Z'; };
        const e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        for (let i = 0; i < N; i++) {
          const r0 = ((i + 0.5) * th * 180) / Math.PI - 90, up = i % 2 === 0, k = up ? i / 2 : (i - 1) / 2;
          const fx = up ? bx + k * w + w / 2 : bx + (k + 1) * w, fy = up ? by - r : by, fr = up ? 0 : 180;
          let rr = fr; while (rr - r0 > 180) rr -= 360; while (r0 - rr > 180) rr += 360;
          const x = cx + (fx - cx) * e, y = cy + (fy - cy) * e, rot = r0 + (rr - r0) * e;
          svgEl('path', { d: sec(i), transform: 'translate(' + x + ' ' + y + ') rotate(' + rot + ')', fill: up ? PC : tintC(PC, 0.45), stroke: '#fff', 'stroke-width': 2, 'stroke-linejoin': 'round' }, svg);
        }
        if (t >= 1) {
          svgEl('path', { d: 'M' + bx + ' ' + (by + 26) + 'h' + (N / 2) * w, stroke: '#191F28', 'stroke-width': 4 }, svg);
          svgEl('text', { x: bx + (N / 4) * w, y: by + 66, 'text-anchor': 'middle', class: 'sv' }, svg, '원주의 1/2 = 반지름 × 3.14');
          svgEl('path', { d: 'M' + (bx - 26) + ' ' + by + 'v' + -r, stroke: '#191F28', 'stroke-width': 4 }, svg);
          svgEl('text', { x: bx - 40, y: by - r / 2 + 14, 'text-anchor': 'end', class: 'sv' }, svg, '반지름');
          say(st, '원의 넓이 = 반지름 × 반지름 × 3.14 = ' + fmtd(d / 2) + ' × ' + fmtd(d / 2) + ' × 3.14 = ' + fmtd((d / 2) * (d / 2) * 3.14) + unit + '²', 'good');
        } else say(st, '원을 잘게 잘라 번갈아 붙이면 어떤 모양에 가까워질까요?');
      };
      const draw = (v) => { clear(svg); const t = clamp(v / 100, 0, 1); if (mode === 'roll') drawRoll(t); else drawCut(t); };
      const stop = player($('.cu-play', tw), input, 3200, draw);
      segOn($('.cu-seg', tw), (v) => { stop(); mode = v; box.dataset.mode = v; input.value = 0; $('.cu-n', tw).style.visibility = v === 'cut' ? 'visible' : 'hidden'; draw(0); });
      segOn($('.cu-n', tw), (v) => { N = +v; draw(+input.value); });
      $('.cu-n', tw).style.visibility = mode === 'cut' ? 'visible' : 'hidden';
      if (s.pieces && [8, 16, 32].includes(+s.pieces)) { N = +s.pieces; $$('.cu-n .chip-btn', tw).forEach((b) => b.classList.toggle('on', +b.dataset.v === N)); }
      draw(0);
    });

    /* 부피 상자 */
    run('.tw-volume_box', (tw, s) => {
      const unit = s.unit === 'm' ? 'm' : 'cm', svg = $('.vb-iso', tw), net = $('.vb-net', tw), txt = $('.vb-txt', tw), input = $('.vb-sl input[type=range]', tw), wrap = $('.vb-split', tw);
      const ga = stp($('.vb-a', tw), () => reset()), gb = stp($('.vb-b', tw), () => reset()), gc = stp($('.vb-c', tw), () => reset());
      let mode = wrap.dataset.mode === 'surface' ? 'surface' : 'volume';
      const draw = (v) => {
        const a = ga(), b = gb(), c = gc(), n = Math.round(v), H = Array.from({ length: b }, () => Array(a).fill(n));
        iso(svg, H, PC, { labels: ['가로 ' + a + unit, '세로 ' + b + unit, n, n >= c ? '높이 ' + c + unit : ''] });
        txt.innerHTML = n < c ? '한 층에 ' + a + ' × ' + b + ' = ' + (a * b) + '개<br>' + n + '층이면 ' + (a * b * n) + '개' : '부피 = ' + a + ' × ' + b + ' × ' + c + ' = <span style="color:var(--point)">' + (a * b * c) + unit + '³</span>';
      };
      /* 겉넓이: 전개도로 여섯 면의 넓이를 보여 줘요 */
      const drawNet = () => {
        const a = ga(), b = gb(), c = gc(), W = a + 2 * b, Hh = 2 * b + 2 * c, k = Math.min(980 / W, 740 / Hh), ox = (1040 - W * k) / 2, oy = (800 - Hh * k) / 2;
        const C3 = [tintC(PC, 0.4), tintC('#FF9F43', 0.45), tintC('#2EC4B6', 0.45)];
        clear(net);
        const face = (x, y, w, h, col, area) => {
          const X = ox + x * k, Yy = oy + y * k;
          svgEl('rect', { x: X, y: Yy, width: w * k, height: h * k, fill: col, stroke: '#191F28', 'stroke-width': 4, 'stroke-linejoin': 'round' }, net);
          for (let i = 1; i < w; i++) svgEl('path', { d: 'M' + (X + i * k) + ' ' + Yy + 'v' + h * k, stroke: 'rgba(25,31,40,.18)', 'stroke-width': 2 }, net);
          for (let j = 1; j < h; j++) svgEl('path', { d: 'M' + X + ' ' + (Yy + j * k) + 'h' + w * k, stroke: 'rgba(25,31,40,.18)', 'stroke-width': 2 }, net);
          const fs = Math.min(40, w * k * 0.34, h * k * 0.6);
          if (fs >= 18) svgEl('text', { x: X + (w * k) / 2, y: Yy + (h * k) / 2 + fs * 0.35, 'text-anchor': 'middle', class: 'sv', 'font-size': fs }, net, w + '×' + h);
        };
        face(b, 0, a, b, C3[0]); face(0, b, b, c, C3[2]); face(b, b, a, c, C3[1]); face(b + a, b, b, c, C3[2]); face(b, b + c, a, b, C3[0]); face(b, 2 * b + c, a, c, C3[1]);
        const S = 2 * (a * b + b * c + a * c);
        txt.innerHTML = '겉넓이 = (' + (a * b) + ' + ' + (b * c) + ' + ' + (a * c) + ') × 2<br>= <span style="color:var(--point)">' + S + unit + '²</span>';
      };
      const reset = () => { stop(); input.max = gc(); input.value = gc(); if (mode === 'surface') drawNet(); else draw(gc()); };
      const stop = player($('.vb-play', tw), input, 2400, (v) => draw(Math.floor(v + 0.001)));
      segOn($('.vb-seg', tw), (v) => { mode = v === 'surface' ? 'surface' : 'volume'; wrap.classList.toggle('surf', mode === 'surface'); reset(); });
      reset();
    });

    /* 수 카드 놀이판 */
    run('.tw-number_cards', (tw, s) => {
      const box = $('.nc', tw), shape = box.dataset.shape, slots = $$('.nc-slot', tw), cards = $$('.nc-card', tw), out = $('.nc-out', tw), sayEl = $('.nc-say', tw);
      const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
      const fr = (n, d) => { if (!d) return null; const g = gcd(n, d) || 1; return [n / g, d / g]; };
      const calc = (v) => {
        if (shape === 'frac_div') return v[1] && v[2] && v[3] ? fr(v[0] * v[3], v[1] * v[2]) : null;
        if (shape === 'nat_frac') return v[1] && v[2] ? fr(v[0], v[1] * v[2]) : null;
        if (shape === 'nat_div') return v[1] ? fr(v[0], v[1]) : null;
        if (shape === 'dec_div') return v[2] ? fr(v[0] * 10 + v[1], 10 * v[2]) : null;
        if (shape === 'dec_div2') return v[2] * 10 + v[3] ? fr(v[0] * 10 + v[1], v[2] * 10 + v[3]) : null;
      };
      const isDec = shape === 'dec_div' || shape === 'dec_div2';
      const show = (q) => {
        if (!q) return '?';
        const [n, d] = q;
        if (isDec) { const x = n / d, r = Math.round(x * 1000) / 1000; return (Math.abs(x - r) > 1e-9 ? '약 ' : '') + r; }
        if (d === 1) return String(n);
        const w = Math.floor(n / d), m = n % d;
        return (w ? w : '') + '<span class="fr"><b>' + m + '</b><i>' + d + '</i></span>';
      };
      const vals = () => slots.map((sl) => (sl.dataset.v === undefined || sl.dataset.v === '' ? null : +sl.dataset.v));
      const upd = () => {
        const v = vals(); cards.forEach((c) => c.classList.toggle('used', slots.some((sl) => sl.dataset.from === c.dataset.id)));
        slots.forEach((sl) => { sl.textContent = sl.dataset.v != null && sl.dataset.v !== '' ? sl.dataset.v : ''; sl.classList.toggle('full', sl.dataset.v != null && sl.dataset.v !== ''); });
        if (v.some((x) => x === null)) { out.textContent = '?'; return; }
        const q = calc(v); out.innerHTML = q ? show(q) : '?'; say(sayEl, q ? '계산 결과가 나왔어요. 더 크게(작게) 만들 수 있을까요?' : '0으로는 나눌 수 없어요', q ? '' : 'bad');
      };
      const put = (card, sl) => { slots.forEach((x) => { if (x.dataset.from === card.dataset.id) { x.dataset.v = ''; x.dataset.from = ''; } }); sl.dataset.v = card.dataset.v; sl.dataset.from = card.dataset.id; upd(); };
      dnd(tw, '.nc-card', '.nc-slot', (it, z) => put(it, z));
      slots.forEach((sl) => sl.addEventListener('click', () => { if (sl.dataset.v !== '' && sl.dataset.v != null && !$('.nc-card.pick', tw)) { sl.dataset.v = ''; sl.dataset.from = ''; upd(); } }));
      $('.nc-clear', tw).onclick = () => { slots.forEach((x) => { x.dataset.v = ''; x.dataset.from = ''; }); upd(); say(sayEl, '카드를 끌어서 빈칸에 넣어 볼까요?'); };
      $('.nc-best', tw).onclick = () => {
        const goal = s.goal === 'min' ? -1 : 1, n = slots.length; let best = null, bestP = null;
        const perm = (used, cur) => {
          if (cur.length === n) { const q = calc(cur.map((i) => +cards[i].dataset.v)); if (q) { const x = q[0] / q[1]; if (best === null || goal * x > goal * best) { best = x; bestP = cur.slice(); } } return; }
          cards.forEach((c, i) => { if (!used[i]) { used[i] = 1; cur.push(i); perm(used, cur); cur.pop(); used[i] = 0; } });
        };
        perm([], []);
        if (!bestP) return;
        slots.forEach((sl, i) => { sl.dataset.v = cards[bestP[i]].dataset.v; sl.dataset.from = cards[bestP[i]].dataset.id; }); upd();
        say(sayEl, (goal > 0 ? '가장 큰 값' : '가장 작은 값') + '이에요. 왜 이렇게 놓았을까요?', 'good'); D.confetti();
      };
      upd();
    });

    /* 지시약 실험 */
    run('.tw-indicator_lab', (tw, s) => {
      const box = $('.il', tw), tubes = $$('.il-tube', tw), st = $('.il-say', tw);
      const PH = [['묽은 염산', 1], ['염산', 1], ['레몬', 2], ['식초', 3], ['사이다', 4], ['탄산수', 5], ['우유', 6.6], ['비눗물', 9], ['치약', 9], ['유리 세정제', 10], ['빨랫비누', 10], ['베이킹', 8.5], ['석회수', 12], ['수산화 나트륨', 13], ['하수구', 13]];
      const phOf = (n) => { const m = PH.find((p) => n.includes(p[0])); return m ? m[1] : 7; };
      const ph = tubes.map((t) => phOf($('.il-name', t).textContent)), base = ph.slice(), tested = tubes.map(() => false);
      let ind = segVal($('.il-seg', tw)) || 'litmus', sel = -1;
      const kind = (p) => (p < 6.5 ? '산성' : p > 7.5 ? '염기성' : '중성');
      const col = (p) => {
        if (ind === 'btb') return p < 6.5 ? ['#FCC419', '노란색'] : p > 7.5 ? ['#339AF0', '파란색'] : ['#51CF66', '초록색'];
        if (ind === 'phenol') return p >= 8.5 ? ['#E64980', '붉은색'] : ['#F1F3F5', '색이 변하지 않아요'];
        if (ind === 'cabbage') return p <= 2 ? ['#E03131', '붉은색'] : p <= 4 ? ['#F06595', '분홍색'] : p < 6.5 ? ['#AE3EC9', '붉은 보라색'] : p <= 7.5 ? ['#7048E8', '보라색'] : p <= 9.5 ? ['#4263EB', '푸른색'] : p <= 11.5 ? ['#37B24D', '초록색'] : ['#FAB005', '노란색'];
        return null;
      };
      const paint = (i) => {
        const t = tubes[i], p = ph[i], liq = $('.il-liq', t), lb = $('.lb', t), lr = $('.lr', t);
        if (ind === 'litmus') { liq.style.background = ''; lb.style.background = tested[i] && p < 6.5 ? '#E8737A' : ''; lr.style.background = tested[i] && p > 7.5 ? '#6CA0DC' : ''; }
        else liq.style.background = tested[i] ? col(p)[0] : '';
      };
      const msg = (i) => {
        const n = $('.il-name', tubes[i]).textContent, p = ph[i];
        if (ind === 'litmus') return n + ': ' + (p < 6.5 ? '푸른색 리트머스 종이가 붉은색으로 변했어요' : p > 7.5 ? '붉은색 리트머스 종이가 푸른색으로 변했어요' : '두 리트머스 종이 모두 색이 변하지 않았어요');
        const c = col(p)[1]; return n + ': ' + (c.endsWith('요') ? c : c + '으로 변했어요').replace('색으로', '색으로');
      };
      const all = () => tubes.forEach((t, i) => paint(i));
      tubes.forEach((t, i) => {
        const act = () => { sel = i; tested[i] = true; tubes.forEach((x) => x.classList.toggle('sel', x === t)); paint(i); say(st, msg(i)); };
        t.addEventListener('click', act); keyAct(t, act);
      });
      box.dataset.ind = ind;
      segOn($('.il-seg', tw), (v) => { ind = v; box.dataset.ind = v; tested.fill(false); ph.forEach((_, i) => { ph[i] = base[i]; }); $$('.il-kind', tw).forEach((k) => { k.textContent = ''; }); all(); say(st, '시험관을 눌러 ' + { litmus: '리트머스 종이를 대어', btb: 'BTB 용액을 넣어', phenol: '페놀프탈레인 용액을 넣어', cabbage: '붉은 양배추 지시약을 넣어' }[v] + ' 볼까요?'); });
      const add = (d) => {
        if (sel < 0) { say(st, '먼저 시험관을 하나 눌러 고르세요', 'bad'); return; }
        const before = kind(ph[sel]); ph[sel] = clamp(ph[sel] + d, 1, 13); tested[sel] = true; paint(sel);
        const after = kind(ph[sel]), n = $('.il-name', tubes[sel]).textContent;
        say(st, d < 0 ? (before === '염기성' ? n + '에 산성 용액을 넣으니 염기성이 약해져요' : n + '의 산성이 더 강해져요') : (before === '산성' ? n + '에 염기성 용액을 넣으니 산성이 약해져요' : n + '의 염기성이 더 강해져요'));
        if (before !== after) $('.il-kind', tubes[sel]).textContent = after;
      };
      $('.il-acid', tw).onclick = () => add(-1.5);
      $('.il-base', tw).onclick = () => add(1.5);
      $('.il-sort', tw).onclick = () => { tubes.forEach((t, i) => { tested[i] = true; $('.il-kind', t).textContent = kind(ph[i]); }); all(); const c = { 산성: 0, 중성: 0, 염기성: 0 }; ph.forEach((p) => c[kind(p)]++); say(st, '산성 ' + c.산성 + '개 · 중성 ' + c.중성 + '개 · 염기성 ' + c.염기성 + '개로 나눌 수 있어요', 'good'); };
    });

    /* 물체의 빠르기 */
    run('.tw-motion_race', (tw, s) => {
      const rs = (Array.isArray(s.racers) && s.racers.filter(Array.isArray).length ? s.racers.filter(Array.isArray) : [['달리는 사람', 5], ['자전거', 8], ['자동차', 15]]).slice(0, 3).map((r) => [String(r[0]), Math.max(0.1, +r[1] || 1)]);
      const d = Math.max(1, +s.distance || 100), times = rs.map((r) => d / r[1]), maxT = Math.max(...times);
      const fast = maxT > 10 ? maxT / 8 : 1, dots = $$('.mr-dot', tw), lab = $$('.mr-time', tw), g = $('.mr-g', tw), st = $('.mr-say', tw);
      let id = 0, t0 = 0;
      const axes = () => {
        clear(g);
        svgEl('path', { d: 'M120 20V220H1560', fill: 'none', stroke: '#191F28', 'stroke-width': 4 }, g);
        svgEl('text', { x: 110, y: 40, 'text-anchor': 'end', class: 'sv s' }, g, d + 'm');
        svgEl('text', { x: 1560, y: 256, 'text-anchor': 'end', class: 'sv s' }, g, f2(maxT) + '초');
        svgEl('text', { x: 130, y: 256, class: 'sv s' }, g, '걸린 시간 →');
      };
      const line = (i, t) => { const tt = Math.min(t, times[i]); svgEl('path', { d: 'M120 220L' + (120 + (tt / maxT) * 1440) + ' ' + (220 - (tt / times[i]) * 200), stroke: PAL[i], 'stroke-width': 7, 'stroke-linecap': 'round' }, g); };
      const draw = (t) => {
        axes();
        rs.forEach((r, i) => {
          const f = Math.min(1, t / times[i]), w = dots[i].parentNode.clientWidth - 52;
          dots[i].style.transform = 'translateX(' + f * w + 'px)'; lab[i].textContent = f >= 1 ? f2(times[i]) + '초' : f2(t) + '초'; line(i, t);
        });
      };
      const reset = () => { cancelAnimationFrame(id); id = 0; draw(0); lab.forEach((l) => { l.textContent = ''; }); say(st, d + 'm를 누가 가장 빨리 갈까요?' + (fast > 1 ? ' (실제보다 빠르게 보여 줘요)' : '')); };
      const end = () => {
        const best = times.indexOf(Math.min(...times));
        say(st, '같은 거리를 가장 짧은 시간에 간 ' + rs[best][0] + '이(가) 가장 빨라요. 속력 = 거리 ÷ 시간 = ' + d + ' ÷ ' + f2(times[best]) + ' = 초속 ' + f2(rs[best][1]) + 'm', 'good'); D.confetti();
      };
      $('.mr-go', tw).onclick = () => {
        if (id) return;
        if (D.reduce) { draw(maxT); end(); return; }
        t0 = performance.now();
        const go = (now) => { if (!shown(tw)) { id = 0; return; } const t = ((now - t0) / 1000) * fast; draw(Math.min(t, maxT)); if (t < maxT) id = requestAnimationFrame(go); else { id = 0; end(); } };
        id = requestAnimationFrame(go);
      };
      $('.mr-reset', tw).onclick = reset;
      reset();
    });

    /* 식물 속 물의 이동 */
    run('.tw-plant_flow', (tw, s) => {
      const svg = $('.pf-svg', tw), wat = $('.pf-water', tw), vap = $('.pf-vapor', tw), k = $('.pf-k', tw), t = $('.pf-t', tw), hasFlower = !!$('[data-p=flower]', tw);
      const INFO = { root: ['뿌리', '흙 속의 물을 흡수해요. 식물이 쓰러지지 않게 지지하고, 양분을 저장하기도 해요.'], stem: ['줄기', '뿌리에서 흡수한 물이 이동하는 통로예요. 식물을 지지하고 양분을 저장하기도 해요.'], leaf: ['잎', '햇빛을 받아 양분을 만들어요(광합성). 물은 수증기가 되어 잎의 기공으로 빠져나가요(증산 작용).'], flower: ['꽃', '꽃가루받이를 거쳐 씨를 만들어 자손을 퍼뜨려요.'] };
      const pick = (p) => { $$('.pf-part', tw).forEach((g) => g.classList.toggle('dim', g.dataset.p !== p)); $$('.pill-btn', tw).forEach((b) => b.classList.toggle('on', b.dataset.p === p)); k.textContent = INFO[p][0]; t.textContent = INFO[p][1]; };
      $$('.pf-part', tw).forEach((g) => { g.addEventListener('click', () => pick(g.dataset.p)); keyAct(g, () => pick(g.dataset.p)); });
      $$('.pill-btn[data-p]', tw).forEach((b) => { b.onclick = () => pick(b.dataset.p); });
      const top = hasFlower ? 150 : 120;
      const paths = [[[350, 640], [350, 470], [350, 360], [150, 350]], [[290, 600], [350, 520], [350, 270], [560, 262]], [[420, 640], [350, 540], [350, top]]];
      const at = (pts, f) => { const seg = []; let L = 0; for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); L += l; } let x = f * L; for (let i = 0; i < seg.length; i++) { if (x <= seg[i]) { const q = x / seg[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * q, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * q]; } x -= seg[i]; } return pts[pts.length - 1]; };
      let id = 0;
      $('.pf-go', tw).onclick = () => {
        cancelAnimationFrame(id); $$('.pf-part', tw).forEach((g) => g.classList.remove('dim'));
        k.textContent = '물은 어떻게 이동할까요?'; t.textContent = '뿌리에서 흡수한 물은 줄기를 거쳐 잎까지 이동하고, 잎에서 수증기가 되어 빠져나가요.';
        const dur = 6000, t0 = performance.now();
        const fr = (now) => {
          if (!shown(tw)) return;
          const e = (now - t0) / dur; clear(wat); clear(vap);
          paths.forEach((p, j) => { for (let i = 0; i < 6; i++) { const f = (e * 1.6 + i / 6 + j * 0.05) % 1; const q = at(p, f); svgEl('circle', { cx: q[0], cy: q[1], r: 9, fill: '#339AF0', opacity: 0.9 }, wat); } });
          [[150, 350], [560, 262], [220, 330], [480, 250]].forEach((q, i) => { for (let m = 0; m < 3; m++) { const f = (e * 2 + m / 3 + i * 0.13) % 1; svgEl('circle', { cx: q[0] + Math.sin(f * 6 + i) * 10, cy: q[1] - 20 - f * 110, r: 7 + f * 6, fill: '#A5D8FF', opacity: 1 - f }, vap); } });
          if (e < 1) id = requestAnimationFrame(fr); else { id = 0; clear(wat); clear(vap); }
        };
        if (D.reduce) { paths.forEach((p) => [0.2, 0.5, 0.8].forEach((f) => { const q = at(p, f); svgEl('circle', { cx: q[0], cy: q[1], r: 9, fill: '#339AF0' }, wat); })); return; }
        id = requestAnimationFrame(fr);
      };
      let cut = null;
      $('.pf-cut', tw).onclick = () => {
        if (cut) { cut.remove(); cut = null; return; }
        cut = svgEl('g', { class: 'pf-cutg' }, svg);
        svgEl('rect', { x: 430, y: 470, width: 260, height: 240, rx: 28, fill: '#fff', stroke: '#191F28', 'stroke-width': 4 }, cut);
        svgEl('circle', { cx: 560, cy: 570, r: 80, fill: '#D3F9D8', stroke: '#2F9E44', 'stroke-width': 6 }, cut);
        for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; svgEl('circle', { cx: 560 + 52 * Math.cos(a), cy: 570 + 52 * Math.sin(a), r: 11, fill: '#E03131' }, cut); }
        svgEl('text', { x: 560, y: 690, 'text-anchor': 'middle', class: 'sv s', 'font-size': 26 }, cut, '줄기를 가로로 자른 면');
        k.textContent = '붉은 색소 물에 꽂아 둔 줄기를 잘라 보면?'; t.textContent = '붉게 물든 부분이 물이 이동하는 통로예요. 이 통로는 뿌리, 줄기, 잎으로 이어져 있어요.';
      };
    });

    /* 지구의 자전과 공전 */
    run('.tw-earth_orbit', (tw, s) => {
      const box = $('.eo', tw), svg = $('.eo-svg', tw), input = $('input[type=range]', tw), rd = $('.eo-read', tw);
      let mode = box.dataset.mode;
      const SEA = [['봄', '사자자리'], ['여름', '백조자리·거문고자리'], ['가을', '페가수스자리'], ['겨울', '오리온자리']];
      const earth = (cx, cy, r, sunX, sunY) => {
        const a = Math.atan2(sunY - cy, sunX - cx);
        svgEl('circle', { cx, cy, r, fill: '#1C3D6E' }, svg);
        const p1 = [cx + r * Math.cos(a - Math.PI / 2), cy + r * Math.sin(a - Math.PI / 2)], p2 = [cx + r * Math.cos(a + Math.PI / 2), cy + r * Math.sin(a + Math.PI / 2)];
        svgEl('path', { d: 'M' + p2[0] + ' ' + p2[1] + 'A' + r + ' ' + r + ' 0 0 1 ' + p1[0] + ' ' + p1[1] + 'Z', fill: '#4DABF7' }, svg);
        svgEl('circle', { cx, cy, r, fill: 'none', stroke: '#191F28', 'stroke-width': 5 }, svg);
      };
      const draw = (v) => {
        clear(svg);
        if (mode === 'spin') {
          const cx = 900, cy = 240, r = 170;
          for (let i = 0; i < 5; i++) svgEl('path', { d: 'M90 ' + (90 + i * 75) + 'h360', stroke: '#FAB005', 'stroke-width': 8, 'stroke-linecap': 'round' }, svg);
          svgEl('text', { x: 90, y: 56, class: 'sv' }, svg, '태양 빛');
          earth(cx, cy, r, 0, cy);
          svgEl('circle', { cx, cy, r: 12, fill: '#fff' }, svg);
          const ph = 90 + v, rad = (ph * Math.PI) / 180, mx = cx + r * Math.cos(rad), my = cy - r * Math.sin(rad);
          svgEl('circle', { cx: mx, cy: my, r: 18, fill: PC, stroke: '#fff', 'stroke-width': 5 }, svg);
          svgEl('path', { d: 'M' + (cx + 215) + ' ' + (cy - 70) + 'A225 225 0 0 0 ' + (cx + 70) + ' ' + (cy - 215), fill: 'none', stroke: '#8B95A1', 'stroke-width': 6, 'stroke-linecap': 'round' }, svg);
          svgEl('path', { d: 'M' + (cx + 70) + ' ' + (cy - 215) + 'l30 -14M' + (cx + 70) + ' ' + (cy - 215) + 'l24 22', stroke: '#8B95A1', 'stroke-width': 6, 'stroke-linecap': 'round' }, svg);
          svgEl('text', { x: 1150, y: 120, class: 'sv s' }, svg, '북극 위에서 본 지구');
          svgEl('text', { x: 1150, y: 170, class: 'sv s' }, svg, '서쪽에서 동쪽으로 하루에 한 바퀴');
          const deg = ((ph % 360) + 360) % 360, day = deg > 90 && deg < 270;
          let h = (12 + (deg - 180) / 15 + 24) % 24; h = Math.round(h);
          rd.textContent = '우리나라: 약 ' + (h < 12 ? '오전 ' + (h === 0 ? 12 : h) : '오후 ' + (h === 12 ? 12 : h - 12)) + '시 · ' + (day ? '낮' : '밤');
        } else {
          const cx = 800, cy = 240, rx = 500, ry = 160;
          svgEl('ellipse', { cx, cy, rx, ry, fill: 'none', stroke: '#CED4DA', 'stroke-width': 4, 'stroke-dasharray': '12 10' }, svg);
          const qi = Math.round((((v % 360) + 360) % 360) / 90) % 4;
          [[0, cx + rx + 110, cy + 12], [1, cx, 34], [2, cx - rx - 110, cy + 12], [3, cx, 470]].forEach(([i, x, y]) => svgEl('text', { x, y, 'text-anchor': 'middle', class: 'sv' + (i === qi ? ' p' : ' s'), 'font-size': i === qi ? 40 : 30 }, svg, SEA[i][1]));
          svgEl('circle', { cx, cy, r: 62, fill: '#FFD43B', stroke: '#F59F00', 'stroke-width': 6 }, svg);
          svgEl('text', { x: cx, y: cy + 12, 'text-anchor': 'middle', class: 'sv', 'font-size': 32 }, svg, '태양');
          const a = (v * Math.PI) / 180, ex = cx + rx * Math.cos(a), ey = cy - ry * Math.sin(a);
          earth(ex, ey, 46, cx, cy);
          svgEl('path', { d: 'M' + ex + ' ' + ey + 'L' + (ex + Math.cos(a) * 110) + ' ' + (ey - Math.sin(a) * 50), stroke: '#8B95A1', 'stroke-width': 4, 'stroke-dasharray': '8 8' }, svg);
          rd.textContent = SEA[qi][0] + ': 한밤에 ' + SEA[qi][1] + '가 잘 보여요';
        }
      };
      const stop = player($('.eo-play', tw), input, 7000, draw);
      segOn($('.eo-seg', tw), (v) => { stop(); mode = v; box.dataset.mode = v; input.value = 0; draw(0); });
      const si = ['spring', 'summer', 'autumn', 'winter'].indexOf(s.season);
      if (mode === 'orbit' && si > 0) input.value = si * 90;
      draw(+input.value);
    });

    /* 태양 고도와 그림자 */
    run('.tw-sun_angle', (tw, s) => {
      const sc = $('.sa-scene', tw), gr = $('.sa-graph', tw), input = $('input[type=range]', tw), tm = $('.sa-time', tw), rd = $('.sa-read', tw), tilt = $('.sa-tilt', tw);
      let season = segVal($('.sa-season', tw)) || 'equinox';
      const LAT = 37.5 * Math.PI / 180;
      const dec = () => (tilt.classList.contains('on') ? 0 : { summer: 23.5, equinox: 0, winter: -23.5 }[season]) * Math.PI / 180;
      const alt = (m) => { const H = (15 * (m / 60 - 12.5) * Math.PI) / 180, d = dec(); return (Math.asin(Math.sin(LAT) * Math.sin(d) + Math.cos(LAT) * Math.cos(d) * Math.cos(H)) * 180) / Math.PI; };
      const temp = (m) => { const h = m / 60; return Math.max(0, Math.sin((Math.PI * (h - 6)) / 17)); };
      const draw = () => {
        const m = +input.value, a = alt(m), hh = Math.floor(m / 60), mm = Math.round(m % 60);
        tm.textContent = (hh < 12 ? '오전 ' + hh : '오후 ' + (hh === 12 ? 12 : hh - 12)) + '시' + (mm ? ' ' + mm + '분' : '');
        clear(sc); clear(gr);
        svgEl('rect', { x: 0, y: 360, width: 800, height: 60, fill: '#EAD9C3' }, sc);
        svgEl('path', { d: 'M0 360H800', stroke: '#C8B08F', 'stroke-width': 5 }, sc);
        const sx = 60 + ((m - 300) / 840) * 680, sy = 360 - (Math.max(a, -8) / 80) * 320;
        if (a > 0) {
          const L = Math.min(380, 120 / Math.tan((a * Math.PI) / 180)), dir = sx < 400 ? 1 : -1;
          svgEl('path', { d: 'M400 362h' + dir * L, stroke: '#495057', 'stroke-width': 14, 'stroke-linecap': 'round', opacity: 0.55 }, sc);
          svgEl('path', { d: 'M' + sx + ' ' + sy + 'L400 240', stroke: '#FAB005', 'stroke-width': 3, 'stroke-dasharray': '10 8' }, sc);
        }
        svgEl('path', { d: 'M400 360V240', stroke: '#191F28', 'stroke-width': 10, 'stroke-linecap': 'round' }, sc);
        if (sy < 400) svgEl('circle', { cx: sx, cy: Math.min(sy, 380), r: 30, fill: '#FFD43B', stroke: '#F59F00', 'stroke-width': 5 }, sc);
        const X = (mm2) => 60 + ((mm2 - 300) / 840) * 700, Y = (f) => 360 - f * 300;
        svgEl('path', { d: 'M60 40V360H760', fill: 'none', stroke: '#191F28', 'stroke-width': 3 }, gr);
        const pa = [], ps = [], pt = [];
        for (let x = 300; x <= 1140; x += 10) { const aa = alt(x); pa.push(X(x) + ' ' + Y(Math.max(0, aa) / 80)); if (aa > 3) ps.push(X(x) + ' ' + Y(Math.min(1, 1 / Math.tan((aa * Math.PI) / 180) / 4))); pt.push(X(x) + ' ' + Y(0.08 + temp(x) * 0.62 + (season === 'summer' && !tilt.classList.contains('on') ? 0.2 : season === 'winter' && !tilt.classList.contains('on') ? -0.05 : 0.08))); }
        svgEl('path', { d: 'M' + pa.join('L'), fill: 'none', stroke: PC, 'stroke-width': 6, 'stroke-linejoin': 'round' }, gr);
        if (ps.length) svgEl('path', { d: 'M' + ps.join('L'), fill: 'none', stroke: '#868E96', 'stroke-width': 5, 'stroke-linejoin': 'round' }, gr);
        svgEl('path', { d: 'M' + pt.join('L'), fill: 'none', stroke: '#F03E3E', 'stroke-width': 5, 'stroke-dasharray': '12 9', 'stroke-linejoin': 'round' }, gr);
        svgEl('path', { d: 'M' + X(m) + ' 40V360', stroke: '#191F28', 'stroke-width': 3, 'stroke-dasharray': '6 6' }, gr);
        [['태양 고도', PC, 70], ['그림자 길이', '#868E96', 110], ['기온(예시)', '#F03E3E', 150]].forEach(([t, c, y]) => { svgEl('rect', { x: 520, y: y - 22, width: 30, height: 10, rx: 5, fill: c }, gr); svgEl('text', { x: 560, y: y - 10, class: 'sv s', 'font-size': 26 }, gr, t); });
        svgEl('text', { x: 60, y: 400, class: 'sv s', 'font-size': 24 }, gr, '오전 5시');
        svgEl('text', { x: 760, y: 400, 'text-anchor': 'end', class: 'sv s', 'font-size': 24 }, gr, '오후 7시');
        rd.textContent = a > 0 ? '태양 고도 약 ' + Math.round(a) + '° · 그림자 ' + (a > 2 ? '막대의 약 ' + f2(Math.round((1 / Math.tan((a * Math.PI) / 180)) * 10) / 10) + '배' : '아주 길어요') : '해가 지평선 아래에 있어요';
      };
      input.addEventListener('input', draw);
      segOn($('.sa-season', tw), (v) => { season = v; draw(); });
      tilt.onclick = () => { tilt.classList.toggle('on'); draw(); rd.textContent = tilt.classList.contains('on') ? '자전축이 기울어지지 않으면 계절이 바뀌어도 태양 고도가 같아요' : rd.textContent; };
      if (s.tilt === false) tilt.classList.add('on');
      draw();
    });

    /* 연소 조건 실험 */
    run('.tw-burn_lab', (tw, s) => {
      const svg = $('.bl-svg', tw), st = $('.tw-state', tw), chips = {}; $$('.bl-cond .chip-btn', tw).forEach((b) => { chips[b.dataset.c] = b; });
      let jar = 'none', o2 = 1, fire = false, wet = false, cutWick = false, id = 0, tStart = 0;
      const JT = { small: 3, big: 7 };
      const setChip = (k, on) => chips[k].classList.toggle('on', on);
      const draw = () => {
        clear(svg);
        svgEl('rect', { x: 40, y: 560, width: 620, height: 30, rx: 10, fill: '#E9D8C3' }, svg);
        svgEl('rect', { x: 318, y: 380, width: 64, height: 180, rx: 10, fill: '#FFF3BF', stroke: '#E0B84F', 'stroke-width': 5 }, svg);
        if (!cutWick) svgEl('path', { d: 'M350 380v-30', stroke: '#495057', 'stroke-width': 7, 'stroke-linecap': 'round' }, svg);
        if (wet) svgEl('path', { d: 'M310 390c20 10 60 10 80 0', stroke: '#74C0FC', 'stroke-width': 8, fill: 'none', 'stroke-linecap': 'round' }, svg);
        if (fire) {
          const k = 0.35 + 0.65 * Math.max(0, Math.min(1, (o2 - 0.15) / 0.85));
          const g = svgEl('g', { transform: 'translate(350 350) scale(' + k + ') translate(-350 -350)' }, svg);
          const f = svgEl('g', { class: 'bl-flame' }, g);
          svgEl('path', { d: 'M350 250c30 40 46 66 46 92a46 46 0 0 1-92 0c0-26 16-52 46-92z', fill: '#FF922B' }, f);
          svgEl('path', { d: 'M350 296c14 18 22 32 22 46a22 22 0 0 1-44 0c0-14 8-28 22-46z', fill: '#FFE066' }, f);
        } else if (tStart) svgEl('path', { d: 'M350 340c-10-30 14-40 0-70', stroke: '#ADB5BD', 'stroke-width': 6, fill: 'none', 'stroke-linecap': 'round', opacity: 0.8 }, svg);
        if (jar !== 'none') {
          const big = jar === 'big', x0 = big ? 170 : 240, x1 = big ? 530 : 460, y0 = big ? 70 : 190;
          svgEl('path', { d: 'M' + x0 + ' 560V' + (y0 + 40) + 'Q' + x0 + ' ' + y0 + ' ' + (x0 + 40) + ' ' + y0 + 'H' + (x1 - 40) + 'Q' + x1 + ' ' + y0 + ' ' + x1 + ' ' + (y0 + 40) + 'V560', fill: 'rgba(165,216,255,.18)', stroke: '#91A7BF', 'stroke-width': 6, 'stroke-linejoin': 'round' }, svg);
        }
        svgEl('text', { x: 40, y: 50, class: 'sv s', 'font-size': 30 }, svg, '산소');
        svgEl('rect', { x: 110, y: 28, width: 200, height: 28, rx: 14, fill: '#F1F3F5' }, svg);
        svgEl('rect', { x: 110, y: 28, width: Math.max(0, 200 * o2), height: 28, rx: 14, fill: '#4DABF7' }, svg);
      };
      const out = (t) => { fire = false; cancelAnimationFrame(id); id = 0; draw(); say(st, t); };
      const loop = (now) => {
        if (!shown(tw)) { id = 0; return; }
        if (jar !== 'none') { o2 = Math.max(0, 1 - (now - tStart) / 1000 / JT[jar] * 0.85); if (o2 <= 0.15) { setChip('o2', false); out((jar === 'small' ? '작은' : '큰') + ' 병: 약 ' + JT[jar] + '초 만에 꺼졌어요. 산소가 부족해졌기 때문이에요 (실제보다 빠르게 보여 줘요)'); return; } }
        draw(); id = requestAnimationFrame(loop);
      };
      const start = () => { tStart = performance.now(); cancelAnimationFrame(id); if (D.reduce && jar !== 'none') { o2 = 0.15; setChip('o2', false); out('병을 덮으면 산소가 부족해 촛불이 꺼져요. 큰 병일수록 오래 타요'); return; } id = requestAnimationFrame(loop); };
      $('.bl-light', tw).onclick = () => {
        if (cutWick || wet) { cutWick = false; wet = false; }
        setChip('fuel', true); setChip('heat', true);
        if (jar !== 'none' && o2 <= 0.2) { draw(); say(st, '병 속에 산소가 부족해서 불이 붙지 않아요. 병을 치워 볼까요?', 'bad'); return; }
        fire = true; o2 = jar === 'none' ? 1 : o2; setChip('o2', true); draw(); start();
        say(st, jar === 'none' ? '탈 물질, 산소, 발화점 이상의 온도가 모두 있어서 불이 타요' : '병을 덮은 채로 타고 있어요. 언제 꺼질까요?');
      };
      segOn($('.bl-jar', tw), (v) => {
        jar = v; o2 = 1; setChip('o2', true);
        if (fire) { start(); say(st, v === 'none' ? '병을 치웠어요. 산소가 충분해요' : (v === 'small' ? '작은' : '큰') + ' 병을 덮었어요. 언제 꺼질까요?'); }
        else { draw(); say(st, v === 'none' ? '병을 치웠어요. 꺼진 촛불은 저절로 다시 켜지지 않아요' : '병을 덮었어요. 불을 붙여 볼까요?'); }
      });
      $('.bl-water', tw).onclick = () => { wet = true; setChip('heat', false); if (fire) out('물을 뿌리면 온도가 발화점 아래로 내려가 불이 꺼져요'); else { draw(); say(st, '불이 붙어 있지 않아요'); } };
      $('.bl-wick', tw).onclick = () => { cutWick = true; setChip('fuel', false); if (fire) out('심지를 자르면 탈 물질이 없어져 불이 꺼져요'); else { draw(); say(st, '심지를 잘랐어요'); } };
      Object.keys(chips).forEach((k) => { chips[k].onclick = () => {
        const on = !chips[k].classList.contains('on');
        if (on) { say(st, k === 'heat' ? '불 붙이기를 눌러 온도를 높여요' : k === 'o2' ? '병을 치우면 산소가 들어와요' : '불 붙이기를 누르면 새 심지로 바꿔요'); return; }
        setChip(k, false);
        if (k === 'o2') o2 = 0.1;
        if (fire) out({ fuel: '탈 물질이 없으면 불이 꺼져요', o2: '산소가 없으면 불이 꺼져요', heat: '온도가 발화점보다 낮아지면 불이 꺼져요' }[k]); else { draw(); }
      }; });
      draw(); say(st, '불이 타려면 무엇이 필요할까요? 불을 붙여 볼까요?');
    });

    /* 전기 회로 */
    run('.tw-circuit', (tw, s) => {
      const box = $('.ci', tw), svg = $('.ci-svg', tw), st = $('.tw-state', tw), sw = $('.ci-sw', tw);
      let mode = box.dataset.mode, link = segVal($('.ci-lk', tw)) || 'series', closed = false, flip = 1, out = [];
      const gc = stp($('.ci-cells', tw), () => draw()), gb = stp($('.ci-bulbs', tw), () => { out = []; draw(); });
      const wire = (d) => svgEl('path', { d, fill: 'none', stroke: '#495057', 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, svg);
      const cells = (n) => {
        const h = 96, y0 = 290 - (n * h) / 2;
        wire('M150 120V' + y0); wire('M150 ' + (y0 + n * h) + 'V460');
        for (let i = 0; i < n; i++) {
          const y = y0 + i * h, plusUp = flip > 0;
          svgEl('rect', { x: 118, y: y + 8, width: 64, height: h - 16, rx: 12, fill: '#FFD43B', stroke: '#191F28', 'stroke-width': 4 }, svg);
          svgEl('rect', { x: 140, y: plusUp ? y + 2 : y + h - 10, width: 20, height: 8, rx: 3, fill: '#191F28' }, svg);
          svgEl('text', { x: 150, y: y + h / 2 + 12, 'text-anchor': 'middle', class: 'sv', 'font-size': 32 }, svg, plusUp ? '+' : '−');
        }
      };
      const swDraw = () => {
        wire('M150 120H360'); wire('M470 120H750');
        svgEl('circle', { cx: 360, cy: 120, r: 9, fill: '#191F28' }, svg); svgEl('circle', { cx: 470, cy: 120, r: 9, fill: '#191F28' }, svg);
        svgEl('path', { d: closed ? 'M360 120H470' : 'M360 120L455 62', stroke: PC, 'stroke-width': 9, 'stroke-linecap': 'round' }, svg);
        svgEl('text', { x: 415, y: 175, 'text-anchor': 'middle', class: 'sv s', 'font-size': 28 }, svg, closed ? '스위치 닫힘' : '스위치 열림');
      };
      const bulb = (x, y, i, b) => {
        const g = svgEl('g', { class: 'ci-bulb', tabindex: 0, role: 'button', 'aria-label': (i + 1) + '번 전구 ' + (out[i] ? '끼우기' : '빼기'), transform: 'translate(' + x + ' ' + y + ')' }, svg);
        svgEl('rect', { x: -48, y: -60, width: 96, height: 130, fill: '#fff', opacity: 0 }, g);
        if (out[i]) { svgEl('circle', { r: 30, fill: '#fff', stroke: '#ADB5BD', 'stroke-width': 4, 'stroke-dasharray': '8 6' }, g); svgEl('text', { y: 10, 'text-anchor': 'middle', class: 'sv s', 'font-size': 24 }, g, '빠짐'); }
        else {
          if (b > 0) svgEl('circle', { r: 36 + 22 * Math.min(b, 2.5), fill: '#FFE066', opacity: Math.min(0.75, 0.25 + 0.3 * b) }, g);
          svgEl('circle', { r: 32, fill: b > 0 ? '#FFF3BF' : '#fff', stroke: '#191F28', 'stroke-width': 4 }, g);
          svgEl('path', { d: 'M-10 6l5-14 5 10 5-10 5 14', fill: 'none', stroke: b > 0 ? '#F08C00' : '#868E96', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g);
          svgEl('rect', { x: -16, y: 30, width: 32, height: 24, rx: 4, fill: '#ADB5BD', stroke: '#191F28', 'stroke-width': 3 }, g);
        }
        const act = () => { out[i] = !out[i]; draw(); }; g.addEventListener('click', act); keyAct(g, act);
      };
      const draw = () => {
        clear(svg); mode = box.dataset.mode; const V = gc(); cells(V); swDraw();
        if (mode === 'bulb') {
          const n = gb(); out = out.slice(0, n);
          if (link === 'series') {
            wire('M750 120V460H150');
            const anyOut = out.some(Boolean), b = closed && !anyOut ? (V / n) * (V / n) : 0;
            for (let i = 0; i < n; i++) bulb(750, 160 + ((i + 0.5) * 300) / n, i, b);
            say(st, !closed ? '스위치를 닫아 볼까요?' : anyOut ? '직렬연결에서는 전구 하나를 빼면 나머지 전구도 모두 꺼져요' : n > 1 ? '전구 ' + n + '개를 한 줄로 연결하면 전구 1개일 때보다 어두워요' : '전구에 불이 켜졌어요. 전지를 늘리면 어떻게 될까요?');
          } else {
            const xs = [750, 610, 470].slice(0, n);
            wire('M750 120V460H150');
            xs.forEach((x, i) => { if (i) wire('M' + x + ' 120V460'); bulb(x, 290, i, closed && !out[i] ? V * V : 0); });
            const on = out.filter((o, i) => i < n && !o).length;
            say(st, !closed ? '스위치를 닫아 볼까요?' : out.some(Boolean) && on ? '병렬연결에서는 전구 하나를 빼도 나머지 전구는 켜져 있어요' : n > 1 ? '전구를 여러 줄로 나누어 연결하면 전구 1개일 때와 밝기가 비슷해요' : '전구에 불이 켜졌어요');
          }
          if (closed && V > 1) st.textContent += ' · 전지 ' + V + '개';
        } else {
          wire('M750 120V250'); wire('M750 350V460H150');
          svgEl('rect', { x: 420, y: 282, width: 300, height: 36, rx: 8, fill: '#ADB5BD', stroke: '#191F28', 'stroke-width': 4 }, svg);
          let d = 'M750 250'; for (let x = 690; x >= 450; x -= 30) d += 'L' + (x + 15) + ' 270L' + x + ' 330'; d += 'L450 350H750';
          svgEl('path', { d, fill: 'none', stroke: '#E8590C', 'stroke-width': 6, 'stroke-linejoin': 'round' }, svg);
          const k = closed ? 3 * V : 0;
          for (let i = 0; i < k; i++) { const x = 440 + (i % 9) * 30, y = 340 + Math.floor(i / 9) * 46; svgEl('rect', { x, y, width: 18, height: 40, rx: 9, fill: 'none', stroke: '#868E96', 'stroke-width': 4 }, svg); }
          const cx = 830, cy = 300; svgEl('circle', { cx, cy, r: 52, fill: '#fff', stroke: '#191F28', 'stroke-width': 4 }, svg);
          const ang = closed ? (flip > 0 ? 180 : 0) : -90, r = (ang * Math.PI) / 180;
          svgEl('path', { d: 'M' + cx + ' ' + cy + 'L' + (cx + 40 * Math.cos(r)) + ' ' + (cy + 40 * Math.sin(r)), stroke: '#E03131', 'stroke-width': 10, 'stroke-linecap': 'round' }, svg);
          svgEl('path', { d: 'M' + cx + ' ' + cy + 'L' + (cx - 40 * Math.cos(r)) + ' ' + (cy - 40 * Math.sin(r)), stroke: '#868E96', 'stroke-width': 10, 'stroke-linecap': 'round' }, svg);
          svgEl('text', { x: cx, y: cy + 92, 'text-anchor': 'middle', class: 'sv s', 'font-size': 26 }, svg, '나침반');
          say(st, closed ? '전지 ' + V + '개: 클립 ' + k + '개가 붙었어요. 전류가 흐를 때만 자석이 돼요' : '스위치를 닫으면 어떻게 될까요?');
        }
      };
      sw.onclick = () => { closed = !closed; sw.textContent = closed ? '스위치 열기' : '스위치 닫기'; draw(); };
      $('.ci-flip', tw).onclick = () => { flip = -flip; draw(); if (closed) say(st, mode === 'magnet' ? '전지 방향을 바꾸면 전자석의 극이 바뀌어 나침반 바늘이 반대로 돌아요' : '전구는 전지 방향을 바꿔도 켜져요'); };
      segOn($('.ci-seg', tw), (v) => { box.dataset.mode = v; draw(); });
      segOn($('.ci-lk', tw), (v) => { link = v; out = []; draw(); });
      draw();
    });

    /* 카드 놓기 공통: 한 칸에 하나(single)면 자리 바꾸기 */
    const putCard = (it, z, dropSel, single) => {
      const tgt = z.classList.contains('tray') ? z : into(z, dropSel);
      if (single && !tgt.classList.contains('tray')) { const old = $('.card', tgt); if (old && old !== it) it.parentNode.insertBefore(old, it); }
      tgt.appendChild(it); $$('.card', z.closest('.tw') || document).forEach((c) => c.classList.remove('ok', 'no'));
    };
    const homeAll = (tw, traySel) => { const tr = $(traySel, tw); $$('.card', tw).forEach((c) => { c.classList.remove('ok', 'no', 'pick'); if (!tr.contains(c)) tr.appendChild(c); }); };
    const josa = (w, a, b) => { const c = (w || '').charCodeAt((w || '').length - 1); return w + (c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28 ? a : b); };

    /* 세계 지도 */
    run('.tw-world_map', (tw, s) => {
      const box = $('.wm', tw), st = $('.wm-say', tw), mode = box.dataset.mode;
      if (box.classList.contains('wm-img')) {
        $$('.wm-ipin', tw).forEach((p) => { p.onclick = () => { p.classList.toggle('open'); say(st, p.classList.contains('open') ? $('b', p).textContent : '번호를 누르면 이름이 보여요'); }; });
        const all = $('.wm-all', tw); all.onclick = () => { box.classList.toggle('all'); all.textContent = box.classList.contains('all') ? '모두 가리기' : '모두 보기'; };
        return;
      }
      const svg = $('.wm-svg', tw), tag = $('.wm-tag', tw), places = data(box, 'places', []);
      const cs = $$('.wm-c', tw), byId = (id) => cs.filter((c) => c.dataset.id === id);
      const mark = (x, y, t) => { clear(tag); svgEl('circle', { cx: x, cy: y, r: 9 }, tag); svgEl('text', { x, y: y - 22, 'text-anchor': 'middle' }, tag, t); };
      if (mode === 'name') {
        $$('.wm-pin', tw).forEach((p) => { const act = () => { p.classList.toggle('open'); const pl = places[+p.dataset.i]; say(st, p.classList.contains('open') ? (+p.dataset.i + 1) + '번은 ' + josa(pl[0], '이에요', '예요') : ''); }; p.addEventListener('click', act); keyAct(p, act); });
        const all = $('.wm-all', tw); all.onclick = () => { box.classList.toggle('all'); all.textContent = box.classList.contains('all') ? '모두 가리기' : '모두 보기'; };
        say(st, '번호를 눌러 어느 나라인지 확인해요');
        return;
      }
      if (mode === 'explore') {
        svg.addEventListener('click', (e) => { const c = e.target.closest('.wm-c'); if (!c) return; cs.forEach((x) => x.classList.remove('me')); byId(c.dataset.id).forEach((x) => x.classList.add('me')); mark(+c.dataset.x, +c.dataset.y, c.dataset.ko); say(st, c.dataset.ko); });
        say(st, '나라를 눌러 이름을 확인해요');
        return;
      }
      let order = shuf(places), k = 0, score = 0, done = false, tries = 0;
      const reset = () => { cs.forEach((x) => x.classList.remove('hit', 'miss', 'ans', 'me')); clear(tag); };
      const ask = () => { reset(); done = false; tries = 0; if (k >= order.length) { say(st, '모두 끝! ' + order.length + '나라 중 ' + score + '나라를 바로 찾았어요', 'good'); if (score === order.length) D.confetti(); $('.wm-next', tw).textContent = '처음부터'; return; } say(st, josa(order[k][0], '을', '를') + ' 찾아 눌러 볼까요? (' + (k + 1) + ' / ' + order.length + ')'); $('.wm-next', tw).textContent = '다음 나라'; };
      const show = (cls) => { const p = order[k]; byId(p[1]).forEach((x) => x.classList.add(cls)); mark(p[2], p[3], p[0]); done = true; };
      const vb = (svg.getAttribute('viewBox') || '0 0 1600 700').split(' ').map(Number);
      const near = (e) => { const r = svg.getBoundingClientRect(); if (!r.width || !r.height) return false; const sc = Math.min(r.width / vb[2], r.height / vb[3]); const x = (e.clientX - r.left - (r.width - vb[2] * sc) / 2) / sc, y = (e.clientY - r.top - (r.height - vb[3] * sc) / 2) / sc; return Math.hypot(x - order[k][2], y - order[k][3]) < 34; };
      svg.addEventListener('click', (e) => {
        if (done || k >= order.length) return;
        const c = e.target.closest('.wm-c'), close = near(e); /* 작은 나라는 둘레를 눌러도 맞게 */
        if (!c && !close) return;
        if (close || (order[k][1] && c.dataset.id === order[k][1])) { if (!tries) score++; show('hit'); say(st, '맞아요! 여기가 ' + josa(order[k][0], '이에요', '예요'), 'good'); D.confetti(); }
        else { tries++; cs.forEach((x) => x.classList.remove('miss')); byId(c.dataset.id).forEach((x) => x.classList.add('miss')); mark(+c.dataset.x, +c.dataset.y, c.dataset.ko); say(st, '여기는 ' + josa(c.dataset.ko, '이에요', '예요') + '. 다시 찾아볼까요?', 'bad'); }
      });
      $('.wm-skip', tw).onclick = () => { if (k >= order.length) return; cs.forEach((x) => x.classList.remove('miss')); show('ans'); say(st, josa(order[k][0], '은', '는') + ' 여기에 있어요'); };
      $('.wm-next', tw).onclick = () => { if (k >= order.length) { order = shuf(places); k = 0; score = 0; } else k++; ask(); };
      ask();
    });

    /* 자료를 나타낸 지도(원 크기) */
    run('.tw-choropleth', (tw) => {
      const box = $('.cp', tw);
      $$('.cp-dot', tw).forEach((d) => { const act = () => d.classList.toggle('open'); d.addEventListener('click', act); keyAct(d, act); });
      const all = $('.cp-all', tw), rk = $('.cp-rank', tw);
      all.onclick = () => { box.classList.toggle('all'); all.textContent = box.classList.contains('all') ? '값 가리기' : '값 모두 보기'; };
      rk.onclick = () => { box.classList.toggle('rank'); rk.textContent = box.classList.contains('rank') ? '지도 보기' : '순위 보기'; all.hidden = box.classList.contains('rank'); };
    });

    /* 지구본 */
    run('.tw-globe', (tw) => {
      const svg = $('.gl-svg', tw), wrap = $('.gl-places', tw), places = data(wrap, 'places', []), start = data(wrap, 'start', [127.5, 36]);
      let land = []; try { land = JSON.parse($('.gl-land', tw).textContent || '[]'); } catch (e) { land = []; }
      const Rr = 300, rad = Math.PI / 180; let l0 = start[0], p0 = start[1], grid = true, pt = null, anim = 0;
      const proj = (lo, la) => {
        const l = (lo - l0) * rad, f = la * rad, f0 = p0 * rad, c = Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l);
        let x = Rr * Math.cos(f) * Math.sin(l), y = -Rr * (Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(l));
        if (c < 0) { const m = Math.hypot(x, y) || 1; x = (x / m) * Rr; y = (y / m) * Rr; }
        return [x, y, c >= 0];
      };
      const line = (pts) => { let d = '', pen = false; pts.forEach(([lo, la]) => { const q = proj(lo, la); if (q[2]) { d += (pen ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); pen = true; } else pen = false; }); return d; };
      const draw = () => {
        clear(svg);
        svgEl('circle', { r: Rr, class: 'gl-sea' }, svg);
        let d = '';
        land.forEach((r) => { let vis = false, s2 = ''; for (let i = 0; i < r.length; i += 2) { const q = proj(r[i] / 10, r[i + 1] / 10); if (q[2]) vis = true; s2 += (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1); } if (vis) d += s2 + 'Z'; });
        svgEl('path', { d, class: 'gl-land' }, svg);
        if (grid) {
          let g = ''; for (let lo = -180; lo < 180; lo += 30) { const pts = []; for (let la = -90; la <= 90; la += 3) pts.push([lo, la]); g += line(pts); }
          for (let la = -60; la <= 60; la += 30) { if (!la) continue; const pts = []; for (let lo = -180; lo <= 180; lo += 3) pts.push([lo, la]); g += line(pts); }
          svgEl('path', { d: g, class: 'gl-grid' }, svg);
          const eq = []; for (let lo = -180; lo <= 180; lo += 3) eq.push([lo, 0]); svgEl('path', { d: line(eq), class: 'gl-grid gl-eq' }, svg);
        }
        if (pt) { const q = proj(pt[1], pt[2]); if (q[2]) { const g = svgEl('g', { class: 'gl-pt', transform: 'translate(' + q[0].toFixed(1) + ' ' + q[1].toFixed(1) + ')' }, svg); svgEl('circle', { r: 12 }, g); svgEl('text', { y: -22, 'text-anchor': 'middle' }, g, pt[0]); } }
        svgEl('circle', { r: Rr, fill: 'none', stroke: '#191F28', 'stroke-width': 4 }, svg);
      };
      const go = (lo, la) => {
        cancelAnimationFrame(anim); const a0 = l0, b0 = p0; let dl = ((lo - a0 + 540) % 360) - 180; const t0 = performance.now();
        if (D.reduce) { l0 = lo; p0 = la; draw(); return; }
        const fr = (t) => { const e = Math.min(1, (t - t0) / 800), k = e < 0.5 ? 2 * e * e : 1 - Math.pow(-2 * e + 2, 2) / 2; l0 = a0 + dl * k; p0 = b0 + (la - b0) * k; draw(); if (e < 1) anim = requestAnimationFrame(fr); };
        anim = requestAnimationFrame(fr);
      };
      svg.addEventListener('pointerdown', (e) => {
        cancelAnimationFrame(anim); try { svg.setPointerCapture(e.pointerId); } catch (x) {}
        let x0 = e.clientX, y0 = e.clientY; const r = svg.getBoundingClientRect(), spx = Math.min(r.width, r.height) / 660 || 1;
        const mv = (ev) => { const k = 180 / Math.PI / Rr / spx; l0 -= (ev.clientX - x0) * k; p0 = clamp(p0 + (ev.clientY - y0) * k, -85, 85); x0 = ev.clientX; y0 = ev.clientY; draw(); };
        const up = () => { svg.removeEventListener('pointermove', mv); svg.removeEventListener('pointerup', up); svg.removeEventListener('pointercancel', up); };
        svg.addEventListener('pointermove', mv); svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
      });
      const deg = (v, p, n) => (Math.abs(v) < 0.5 ? (p === '북위' ? '적도 부근' : '본초 자오선 부근') : (v > 0 ? p : n) + ' 약 ' + Math.round(Math.abs(v)) + '°');
      $$('.pill-btn', wrap).forEach((b) => { b.onclick = () => {
        const p = places[+b.dataset.i]; $$('.pill-btn', wrap).forEach((x) => x.classList.toggle('on', x === b)); pt = p; go(p[1], p[2]);
        $('.gl-k', tw).textContent = p[0];
        $('.gl-t', tw).textContent = deg(p[2], '북위', '남위') + ', ' + deg(p[1], '동경', '서경') + ' · ' + (p[2] >= 0 ? '북반구' : '남반구') + '에 있어요';
      }; });
      const gb = $('.gl-lines', tw); gb.onclick = () => { grid = !grid; gb.classList.toggle('on', grid); draw(); };
      $('.gl-home', tw).onclick = () => { pt = null; $$('.pill-btn', wrap).forEach((x) => x.classList.remove('on')); $('.gl-k', tw).textContent = '나라 이름을 눌러 보세요'; $('.gl-t', tw).textContent = ''; go(start[0], start[1]); };
      draw();
    });

    /* 기후 그래프 */
    run('.tw-climate_chart', (tw) => {
      const box = $('.cc', tw), svg = $('.cc-svg', tw), rd = $('.cc-read', tw), cities = data(box, 'cities', []);
      if (!cities.length) return;
      const rMax = Math.max(100, Math.ceil(Math.max(...cities.flatMap((c) => c.rain)) / 100) * 100);
      const tAll = cities.flatMap((c) => c.temp), tMin = Math.min(-10, Math.floor(Math.min(...tAll) / 10) * 10), tMax = Math.max(30, Math.ceil(Math.max(...tAll) / 10) * 10);
      const X0 = 150, X1 = 1450, Y0 = 400, Y1 = 30, w = (X1 - X0) / 12;
      let ci = 0, mi = -1;
      const yr = (v) => Y0 - (v / rMax) * (Y0 - Y1), yt = (v) => Y0 - ((v - tMin) / (tMax - tMin)) * (Y0 - Y1);
      const draw = () => {
        clear(svg); const c = cities[ci];
        for (let i = 0; i <= 4; i++) { const y = Y0 - (i / 4) * (Y0 - Y1); svgEl('path', { d: 'M' + X0 + ' ' + y + 'H' + X1, stroke: '#E5E8EB', 'stroke-width': 2 }, svg); svgEl('text', { x: X0 - 14, y: y + 10, 'text-anchor': 'end', class: 'sv s', 'font-size': 26, fill: '#1C7ED6' }, svg, Math.round((rMax * i) / 4)); svgEl('text', { x: X1 + 14, y: y + 10, class: 'sv s', 'font-size': 26, fill: '#F03E3E' }, svg, Math.round(tMin + ((tMax - tMin) * i) / 4)); }
        svgEl('text', { x: X0 - 14, y: 22, 'text-anchor': 'end', class: 'sv s', 'font-size': 24, fill: '#1C7ED6' }, svg, '강수량(mm)');
        svgEl('text', { x: X1 + 14, y: 22, class: 'sv s', 'font-size': 24, fill: '#F03E3E' }, svg, '기온(℃)');
        const pts = [];
        c.rain.forEach((r, i) => {
          const g = svgEl('g', { class: 'cc-m' + (i === mi ? ' on' : ''), tabindex: 0, role: 'button', 'aria-label': (i + 1) + '월' }, svg);
          svgEl('rect', { class: 'cc-hit', x: X0 + i * w + 4, y: Y1, width: w - 8, height: Y0 - Y1 + 50, rx: 14, fill: 'transparent' }, g);
          svgEl('rect', { class: 'cc-bar', x: X0 + i * w + w * 0.22, y: yr(r), width: w * 0.56, height: Y0 - yr(r), rx: 6 }, g);
          svgEl('text', { x: X0 + i * w + w / 2, y: Y0 + 40, 'text-anchor': 'middle', class: 'sv s', 'font-size': 28 }, g, (i + 1) + '월');
          const act = () => { mi = i; draw(); rd.textContent = c.name + ' ' + (i + 1) + '월: 기온 ' + c.temp[i] + '℃ · 강수량 ' + c.rain[i] + 'mm'; };
          g.addEventListener('click', act); keyAct(g, act);
          pts.push([X0 + i * w + w / 2, yt(c.temp[i])]);
        });
        svgEl('path', { class: 'cc-line', d: 'M' + pts.map((p) => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join('L') }, svg);
        pts.forEach((p) => svgEl('circle', { class: 'cc-pt', cx: p[0], cy: p[1], r: 9 }, svg));
      };
      segOn($('.cc-seg', tw), (v) => { ci = +v; if (mi >= 0) { const c = cities[ci]; rd.textContent = c.name + ' ' + (mi + 1) + '월: 기온 ' + c.temp[mi] + '℃ · 강수량 ' + c.rain[mi] + 'mm'; } draw(); });
      draw();
    });

    /* 연표 */
    run('.tw-timeline', (tw) => {
      const box = $('.tl', tw), ev = data(box, 'ev', []), st = $('.tl-say', tw);
      const clearDesc = () => $$('.tl-desc', tw).forEach((p) => p.remove());
      dnd(box, '.card', '.tl-slot, .tl-tray', (it, z) => { clearDesc(); putCard(it, z, '.tl-drop', true); });
      $('.tl-check', tw).onclick = () => {
        clearDesc(); let ok = 0, put = 0;
        $$('.tl-slot', tw).forEach((sl) => { const c = $('.card', sl); if (!c) return; put++; const e = ev[+c.dataset.id], good = e && e[1] === +sl.dataset.y; c.classList.toggle('ok', good); c.classList.toggle('no', !good); if (good) { ok++; if (e[2]) { const p = document.createElement('p'); p.className = 'tl-desc'; p.textContent = e[2]; $('.tl-drop', sl).appendChild(p); } } });
        if (put < ev.length) say(st, '아직 놓지 않은 카드가 있어요', 'bad');
        else if (ok === ev.length) { say(st, '모두 맞았어요! 시간 순서대로 잘 놓았어요', 'good'); D.confetti(); }
        else say(st, ev.length + '개 중 ' + ok + '개가 맞았어요. 빨간 카드를 옮겨 볼까요?', 'bad');
      };
      $('.tl-reset', tw).onclick = () => { clearDesc(); homeAll(tw, '.tl-tray'); say(st, '사건 카드를 알맞은 해에 놓아 볼까요?'); };
    });

    /* 모의 선거 */
    run('.tw-election', (tw) => {
      const box = $('.el', tw), st = $('.el-say', tw), cs = $$('.el-c', tw), secret = box.dataset.secret === '1';
      let votes = cs.map(() => 0), total = 0, opened = false;
      const show = () => { const mx = Math.max(1, ...votes); cs.forEach((c, i) => { $('.el-bar em', c).style.width = (votes[i] / mx) * 100 + '%'; $('.el-n', c).textContent = votes[i] + '표'; }); };
      cs.forEach((c, i) => { c.onclick = () => {
        if (opened) { say(st, '개표가 끝났어요. 다시 하려면 ‘다시’를 눌러요'); return; }
        votes[i]++; total++; c.classList.remove('vote'); void c.offsetWidth; c.classList.add('vote');
        if (secret) say(st, total + '번째 투표가 끝났어요. 누구에게 투표했는지는 비밀이에요'); else { show(); box.classList.add('open'); say(st, '지금까지 ' + total + '표'); }
      }; });
      $('.el-count', tw).onclick = () => {
        if (!total) { say(st, '아직 아무도 투표하지 않았어요', 'bad'); return; }
        opened = true; box.classList.add('open'); show();
        const mx = Math.max(...votes), w = votes.map((v, i) => (v === mx ? i : -1)).filter((i) => i >= 0);
        cs.forEach((c, i) => c.classList.toggle('win', w.includes(i)));
        if (w.length > 1) say(st, '전체 ' + total + '표 · ' + w.map((i) => $('b', cs[i]).textContent).join(', ') + '이(가) ' + mx + '표로 같아요. 다시 투표해 볼까요?');
        else { say(st, '전체 ' + total + '표 중 ' + mx + '표를 받은 ' + $('b', cs[w[0]]).textContent + '이(가) 뽑혔어요', 'good'); D.confetti(); }
      };
      $('.el-reset', tw).onclick = () => { votes = cs.map(() => 0); total = 0; opened = false; box.classList.toggle('open', false); cs.forEach((c) => { c.classList.remove('win', 'vote'); $('.el-bar em', c).style.width = '0'; $('.el-n', c).textContent = ''; }); say(st, '한 사람이 한 번씩 후보를 눌러 투표해요'); };
      $$('.el-rule', tw).forEach((r) => { r.onclick = () => { $$('.el-rule', tw).forEach((x) => x.classList.toggle('on', x === r)); say(st, r.textContent + ': ' + r.dataset.t); }; });
    });

    /* 시장 가격 */
    run('.tw-market', (tw) => {
      const box = $('.mk', tw), items = data(box, 'items', [['물건', 1000]]), unit = box.dataset.unit || '원', g = $('.mk-g', tw);
      let ii = 0, dd = 10, ss = 10, hist = [], prev = 0;
      const price = () => { const p = items[ii][1] * Math.sqrt(dd / ss), r = p >= 10000 ? 500 : p >= 1000 ? 100 : 10; return Math.max(r, Math.round(p / r) * r); };
      const dots = (n) => '●'.repeat(n / 2);
      const draw = (why) => {
        const p = price(); $('.mk-d', tw).textContent = dots(dd); $('.mk-s', tw).textContent = dots(ss); $('.mk-price', tw).textContent = f2(p) + unit;
        const a = $('.mk-arrow', tw);
        a.textContent = why ? (p > prev ? '가격이 올라요 ▲' : p < prev ? '가격이 내려요 ▼' : '가격이 그대로예요') : '처음 가격';
        a.style.color = p > prev && why ? '#F04452' : p < prev && why ? '#3182F6' : '';
        hist.push(p); if (hist.length > 12) hist.shift(); prev = p;
        clear(g); const mx = Math.max(...hist) * 1.15, mn = Math.min(...hist) * 0.85, X = (i) => 80 + (i / 11) * 1440, Y = (v) => 180 - ((v - mn) / (mx - mn || 1)) * 160;
        svgEl('path', { d: 'M80 180H1520', stroke: '#E5E8EB', 'stroke-width': 3 }, g);
        svgEl('path', { d: 'M' + hist.map((v, i) => X(i).toFixed(1) + ' ' + Y(v).toFixed(1)).join('L'), fill: 'none', stroke: PC, 'stroke-width': 6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, g);
        hist.forEach((v, i) => svgEl('circle', { cx: X(i), cy: Y(v), r: 8, fill: PC }, g));
        svgEl('text', { x: 80, y: 30, class: 'sv s', 'font-size': 26 }, g, '가격의 변화');
      };
      const adj = (k, d, word) => () => {
        if (k === 'd') { if (dd + d < 2 || dd + d > 20) return; dd += d; } else { if (ss + d < 2 || ss + d > 20) return; ss += d; }
        draw(true); $('.mk-note', tw).textContent = word;
      };
      $('.mk-dp', tw).onclick = adj('d', 2, '사려는 사람이 늘면 가격이 오르는 경향이 있어요');
      $('.mk-dm', tw).onclick = adj('d', -2, '사려는 사람이 줄면 가격이 내리는 경향이 있어요');
      $('.mk-sp', tw).onclick = adj('s', 2, '팔려는 물건이 늘면 가격이 내리는 경향이 있어요');
      $('.mk-sm', tw).onclick = adj('s', -2, '팔려는 물건이 줄면 가격이 오르는 경향이 있어요');
      const reset = () => { dd = 10; ss = 10; hist = []; prev = 0; draw(false); $('.mk-note', tw).textContent = '가격이 정해지는 원리를 보여 주는 예시예요'; };
      segOn($('.mk-seg', tw), (v) => { ii = +v; reset(); });
      $('.mk-reset', tw).onclick = reset;
      reset();
    });

    /* 독도 거리 재기 */
    run('.tw-dokdo_map', (tw) => {
      const spots = $$('.dk-spot', tw), lg = $('.dk-line', tw), k = $('.dk-k', tw), t = $('.dk-t', tw);
      const name = (sp) => sp.getAttribute('aria-label');
      const OFF = { '울릉도|독도': 87.4, '죽변|울릉도': 130.3, '죽변|독도': 216.8, '오키 섬|독도': 157.5 };
      const xy = (sp) => { const m = /translate\(([-\d.]+) ([-\d.]+)\)/.exec(sp.getAttribute('transform')); return [+m[1], +m[2]]; };
      const hav = (a, b) => { const r = Math.PI / 180, la1 = +a.dataset.lat * r, la2 = +b.dataset.lat * r, dl = (+b.dataset.lon - +a.dataset.lon) * r, h = Math.sin((la2 - la1) / 2) ** 2 + Math.cos(la1) * Math.cos(la2) * Math.sin(dl / 2) ** 2; return 2 * 6371 * Math.asin(Math.sqrt(h)); };
      const dist = (a, b) => { const n1 = name(a), n2 = name(b), o = OFF[n1 + '|' + n2] || OFF[n2 + '|' + n1]; return o ? [o, true] : [Math.round(hav(a, b) * 10) / 10, false]; };
      let first = null;
      const line = (a, b) => {
        clear(lg); const p = xy(a), q = xy(b), [d, off] = dist(a, b);
        svgEl('path', { d: 'M' + p[0] + ' ' + p[1] + 'L' + q[0] + ' ' + q[1] }, lg);
        svgEl('text', { x: (p[0] + q[0]) / 2, y: (p[1] + q[1]) / 2 - 18, 'text-anchor': 'middle' }, lg, (off ? '' : '약 ') + f2(d) + 'km');
        k.textContent = name(a) + ' ↔ ' + name(b) + ': ' + (off ? '' : '약 ') + f2(d) + 'km'; return d;
      };
      spots.forEach((sp) => { const act = () => {
        if (!first || first === sp) { spots.forEach((x) => x.classList.remove('sel')); clear(lg); first = sp; sp.classList.add('sel'); k.textContent = name(sp) + '에서 어디까지 잴까요?'; t.textContent = ''; return; }
        sp.classList.add('sel'); line(first, sp); t.textContent = ''; first = null;
      }; sp.addEventListener('click', act); keyAct(sp, act); });
      $('.dk-near', tw).onclick = () => {
        const dk = spots.find((x) => name(x) === '독도'); if (!dk) return;
        let best = null, bd = 1e9; spots.forEach((x) => { if (x === dk) return; const d = dist(dk, x)[0]; if (d < bd) { bd = d; best = x; } });
        spots.forEach((x) => x.classList.toggle('sel', x === dk || x === best)); line(dk, best); first = null;
        t.textContent = '독도에서 가장 가까운 섬은 ' + (((c) => c >= 0xac00 && c <= 0xd7a3 && (c - 0xac00) % 28)(name(best).charCodeAt(name(best).length - 1)) ? name(best) + '이에요' : name(best) + '예요') + '. 맑은 날에는 울릉도에서 독도가 보여요';
      };
      $('.dk-clear', tw).onclick = () => { first = null; spots.forEach((x) => x.classList.remove('sel')); clear(lg); k.textContent = '두 곳을 차례로 눌러 거리를 재 볼까요?'; t.textContent = ''; };
    });

    /* 순서 맞추기 */
    run('.tw-order_cards', (tw) => {
      const list = $('.oc-list', tw), st = $('.oc-say', tw), para = $('.oc-para', tw);
      const nums = () => $$('.oc-item', tw).forEach((li, i) => { $('.oc-no', li).textContent = i + 1; });
      dnd(list, '.oc-item', '.oc-item', (it, z, over) => {
        const o = over || z; if (!o || o === it) return;
        const items = $$('.oc-item', list), a = items.indexOf(it), b = items.indexOf(o);
        if (a < b) o.after(it); else o.before(it);
        $$('.oc-item', list).forEach((x) => x.classList.remove('ok', 'no')); para.textContent = ''; nums();
      });
      $('.oc-check', tw).onclick = () => {
        const items = $$('.oc-item', list); let ok = 0;
        items.forEach((li, i) => { const g = +li.dataset.id === i; li.classList.toggle('ok', g); li.classList.toggle('no', !g); if (g) ok++; });
        if (ok === items.length) { say(st, '순서가 모두 맞았어요!', 'good'); para.textContent = items.map((li) => $('.oc-t', li).textContent.replace(/[.!?]?$/, '.')).join(' '); D.confetti(); }
        else { say(st, items.length + '개 중 ' + ok + '개가 제자리에 있어요. 빨간 카드를 옮겨 볼까요?', 'bad'); para.textContent = ''; }
      };
      $('.oc-reset', tw).onclick = () => { shuf($$('.oc-item', list)).forEach((li) => { li.classList.remove('ok', 'no'); list.appendChild(li); }); para.textContent = ''; nums(); say(st, '카드를 끌거나 두 카드를 차례로 눌러 자리를 바꿔요'); };
      nums();
    });

    /* 찬반 저울 */
    run('.tw-debate_scale', (tw) => {
      const box = $('.ds', tw), sides = data(box, 'sides', []), beam = $('.ds-beam', tw), inp = $('.ds-in', tw);
      let nid = 1000;
      const tilt = () => { const p = $$('[data-side=pro] .card', tw).length, c = $$('[data-side=con] .card', tw).length; beam.style.transform = 'rotate(' + clamp((c - p) * 5, -18, 18) + 'deg)'; };
      dnd(box, '.card', '.ds-pan, .ds-tray', (it, z) => { putCard(it, z, '.ds-drop', false); tilt(); });
      const add = (side) => {
        const v = inp.value.trim(); if (!v) { inp.focus(); return; }
        const c = document.createElement('div'); c.className = 'card'; c.tabIndex = 0; c.setAttribute('role', 'button'); c.dataset.id = 'n' + nid++; c.dataset.side = side; c.textContent = v.slice(0, 40);
        $('.ds-pan[data-side=' + side + '] .ds-drop', tw).appendChild(c); inp.value = ''; tilt();
      };
      inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') add('pro'); });
      $('.ds-addp', tw).onclick = () => add('pro');
      $('.ds-addc', tw).onclick = () => add('con');
      $('.ds-check', tw).onclick = () => {
        let ok = 0, all = 0;
        $$('.ds-pan', tw).forEach((pan) => $$('.card', pan).forEach((c) => { const want = c.dataset.side || sides[+c.dataset.id]; all++; const g = want === pan.dataset.side; c.classList.toggle('ok', g); c.classList.toggle('no', !g); if (g) ok++; }));
        const left = $$('.ds-tray .card', tw).length, p = $$('[data-side=pro] .card', tw).length, c = $$('[data-side=con] .card', tw).length;
        const msg = left ? '아직 놓지 않은 근거가 ' + left + '개 있어요' : all === ok ? '근거를 모두 알맞게 나눴어요. 찬성 ' + p + '개, 반대 ' + c + '개예요' : all + '개 중 ' + ok + '개가 알맞아요';
        $('.ds-topic', tw).textContent = msg; if (!left && all === ok) D.confetti();
        setTimeout(() => { $('.ds-topic', tw).textContent = cfg(tw).topic ? String(cfg(tw).topic).slice(0, 50) : '학교에서 휴대 전화를 쓰게 해야 할까요?'; }, 4500);
      };
      tilt();
    });

    /* 인물 관계도 */
    run('.tw-character_map', (tw) => {
      const box = $('.cm', tw), svg = $('.cm-svg', tw), st = $('.cm-say', tw), ppl = data(box, 'people', []);
      let links = data(box, 'links', []).map((l) => ({ a: l[0], b: l[1], t: l[2], hid: !!l[3] }));
      const n = ppl.length, pos = {};
      ppl.forEach((p, i) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; pos[p] = [800 + 560 * Math.cos(a) * (n === 2 ? 1 : 0.9), 260 + 190 * Math.sin(a)]; });
      if (n === 2) { pos[ppl[0]] = [400, 260]; pos[ppl[1]] = [1200, 260]; }
      let sel = [];
      const draw = () => {
        clear(svg);
        const pairs = {};
        links.forEach((l, i) => {
          const p = pos[l.a], q = pos[l.b]; if (!p || !q) return;
          const key = [l.a, l.b].sort().join('|'), k = (pairs[key] = (pairs[key] || 0) + 1) - 1, dir = l.a < l.b ? 1 : -1;
          const nx = -(q[1] - p[1]), ny = q[0] - p[0], m = Math.hypot(nx, ny) || 1, off = k * 60 * dir;
          const g = svgEl('g', { class: 'cm-link' }, svg);
          svgEl('line', { x1: p[0], y1: p[1], x2: q[0], y2: q[1] }, g);
          const ang = Math.atan2(q[1] - p[1], q[0] - p[0]), ax = q[0] - 78 * Math.cos(ang), ay = q[1] - 78 * Math.sin(ang);
          svgEl('path', { d: 'M' + ax + ' ' + ay + 'l' + (-24 * Math.cos(ang - 0.45)) + ' ' + (-24 * Math.sin(ang - 0.45)) + 'M' + ax + ' ' + ay + 'l' + (-24 * Math.cos(ang + 0.45)) + ' ' + (-24 * Math.sin(ang + 0.45)), stroke: '#191F28', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
          const cx = (p[0] + q[0]) / 2 + (nx / m) * off, cy = (p[1] + q[1]) / 2 + (ny / m) * off;
          const lb = svgEl('g', { class: 'cm-lab' + (l.hid ? ' hid' : ''), tabindex: 0, role: 'button', transform: 'translate(' + cx + ' ' + cy + ')' }, svg);
          const txt = l.hid ? '?' : l.t, w = Math.max(80, txt.length * 32 + 36);
          svgEl('rect', { x: -w / 2, y: -28, width: w, height: 56, rx: 16 }, lb); svgEl('text', { y: 11, 'text-anchor': 'middle' }, lb, txt);
          const act = () => { l.hid = !l.hid; draw(); say(st, l.hid ? '가렸어요' : l.a + ' → ' + l.b + ': ' + l.t); };
          lb.addEventListener('click', act); keyAct(lb, act);
        });
        ppl.forEach((p) => {
          const g = svgEl('g', { class: 'cm-node' + (sel.includes(p) ? ' sel' : ''), tabindex: 0, role: 'button', 'aria-label': p, transform: 'translate(' + pos[p][0] + ' ' + pos[p][1] + ')' }, svg);
          svgEl('circle', { r: 70 }, g); svgEl('text', { y: 15, 'text-anchor': 'middle' }, g, p);
          g.addEventListener('pointerdown', (e) => {
            e.preventDefault(); try { g.setPointerCapture(e.pointerId); } catch (x) {}
            const r = svg.getBoundingClientRect(), k = 1600 / r.width, x0 = e.clientX, y0 = e.clientY, o = pos[p].slice(); let moved = false;
            const mv = (ev) => { const dx = (ev.clientX - x0) * k, dy = (ev.clientY - y0) * k; if (!moved && Math.hypot(dx, dy) < 10) return; moved = true; pos[p] = [clamp(o[0] + dx, 80, 1520), clamp(o[1] + dy, 80, 440)]; g.setAttribute('transform', 'translate(' + pos[p][0] + ' ' + pos[p][1] + ')'); };
            const up = () => { g.removeEventListener('pointermove', mv); g.removeEventListener('pointerup', up); g.removeEventListener('pointercancel', up); if (moved) draw(); else pick(p); };
            g.addEventListener('pointermove', mv); g.addEventListener('pointerup', up); g.addEventListener('pointercancel', up);
          });
          keyAct(g, () => pick(p));
        });
      };
      const pick = (p) => { if (sel.includes(p)) sel = sel.filter((x) => x !== p); else { sel.push(p); if (sel.length > 2) sel.shift(); } draw(); say(st, sel.length === 2 ? sel[0] + ' → ' + sel[1] + ': 관계를 쓰고 ‘잇기’를 눌러요' : sel.length ? sel[0] + '에서 누구에게 이을까요?' : '가려진 관계를 눌러 확인해요'); };
      const inp = $('.cm-in', tw); inp.addEventListener('keydown', (e) => e.stopPropagation());
      $('.cm-add', tw).onclick = () => {
        const v = inp.value.trim(); if (sel.length < 2) { say(st, '먼저 인물 두 명을 차례로 눌러요', 'bad'); return; } if (!v) { inp.focus(); return; }
        links.push({ a: sel[0], b: sel[1], t: v.slice(0, 14), hid: false }); sel = []; inp.value = ''; draw(); say(st, '관계를 이었어요', 'good');
      };
      const all = $('.cm-all', tw);
      links.forEach((l) => { l.hid0 = l.hid; });
      all.onclick = () => { const any = links.some((l) => l.hid); links.forEach((l) => { l.hid = any ? false : l.hid0; }); all.textContent = any ? '다시 가리기' : '모두 보기'; draw(); };
      draw();
    });

    /* 뒤집기 카드 */
    run('.tw-flip_cards', (tw) => {
      const box = $('.fc', tw), st = $('.fc-say', tw), match = box.dataset.mode === 'match', grid = $('.fc-grid', tw);
      let open = [], tries = 0, busy = false;
      const cards = () => $$('.fc-card', tw);
      const bind = () => cards().forEach((c) => { c.onclick = () => {
        if (!match) { c.classList.toggle('open'); return; }
        if (busy || c.classList.contains('done') || c.classList.contains('open')) return;
        c.classList.add('open'); open.push(c);
        if (open.length < 2) return;
        tries++; const [a, b] = open; open = [];
        if (a.dataset.k === b.dataset.k) { a.classList.add('done'); b.classList.add('done'); a.classList.remove('open'); b.classList.remove('open');
          const left = cards().filter((x) => !x.classList.contains('done')).length;
          if (!left) { say(st, '모든 짝을 찾았어요! ' + tries + '번 만에 찾았어요', 'good'); D.confetti(); } else say(st, '짝을 찾았어요!', 'good');
        } else { busy = true; say(st, '짝이 아니에요. 잘 기억해 두세요', 'bad'); setTimeout(() => { a.classList.remove('open'); b.classList.remove('open'); busy = false; }, 1100); }
      }; });
      $('.fc-reset', tw).onclick = () => {
        open = []; tries = 0; busy = false;
        if (match) { shuf(cards()).forEach((c) => { c.classList.remove('open', 'done'); grid.appendChild(c); }); say(st, '같은 짝을 찾아볼까요?'); }
        else { cards().forEach((c) => c.classList.remove('open')); say(st, '카드를 눌러 뒤집어 보세요'); }
      };
      bind();
    });

    /* 이야기 구조 */
    run('.tw-story_arc', (tw) => {
      const box = $('.sa2', tw), st = $('.sa2-say', tw), n = +box.dataset.n;
      dnd(box, '.card', '.sa2-slot, .sa2-tray', (it, z) => putCard(it, z, '.sa2-drop', true));
      $('.sa2-check', tw).onclick = () => {
        let ok = 0, put = 0;
        $$('.sa2-slot', tw).forEach((sl) => { const c = $('.card', sl); if (!c) return; put++; const g = +c.dataset.id === +sl.dataset.i; c.classList.toggle('ok', g); c.classList.toggle('no', !g); if (g) ok++; });
        if (put < n) say(st, '아직 놓지 않은 카드가 있어요', 'bad');
        else if (ok === n) { say(st, '이야기의 흐름에 맞게 모두 놓았어요!', 'good'); D.confetti(); }
        else say(st, n + '개 중 ' + ok + '개가 맞았어요. 사건이 일어난 차례를 다시 생각해 볼까요?', 'bad');
      };
      $('.sa2-reset', tw).onclick = () => { homeAll(tw, '.sa2-tray'); say(st, '사건 카드를 이야기 흐름에 맞게 놓아 볼까요?'); };
    });

    /* 그래프 그리기: 막대·꺾은선·띠·원 */
    run('.tw-chart_build', (tw) => {
      const box = $('.cb2', tw), svg = $('.cb2-svg', tw), st = $('.cb2-say', tw), it = data(box, 'items', []), step = +box.dataset.step || 1, unit = box.dataset.unit || '';
      const mxv = Math.max(...it.map((x) => x[1])), top = Math.max(step * 2, Math.ceil((mxv * 1.2) / step) * step), X0 = 160, X1 = 1540, Y0 = 360, Y1 = 30;
      const ticks = Math.min(10, Math.round(top / step)), tickV = top / ticks, n = it.length;
      let val = it.map(() => 0), marks = it.map(() => ''), mode = ['line', 'band', 'pie'].indexOf(box.dataset.mode) >= 0 ? box.dataset.mode : 'bar';
      const HINT = { bar: '막대 끝을 위아래로 끌어 표의 값만큼 올려 볼까요?', line: '점을 위아래로 끌어 표의 값에 찍어 볼까요?', band: '백분율을 구해 띠를 나누는 선을 끌어 볼까요?', pie: '백분율을 구해 원을 나누는 선을 끌어 볼까요?' };
      const ratio = () => mode === 'band' || mode === 'pie';
      /* 비율그래프: 백분율(합이 100이 되게 반올림)과 나누는 선 */
      const tot = it.reduce((a, x) => a + x[1], 0) || 1, ex = it.map((x) => (x[1] / tot) * 100), pct = ex.map((p) => Math.floor(p));
      ex.map((p, i) => [p - pct[i], i]).sort((a, b) => b[0] - a[0]).slice(0, 100 - pct.reduce((a, b) => a + b, 0)).forEach((x) => { pct[x[1]]++; });
      const pq = pct.every((p) => p % 5 === 0) ? 5 : 1;
      let cut = [];
      const resetCut = () => { cut = it.slice(1).map((_, k) => Math.round(((k + 1) * 100) / n / pq) * pq); };
      resetCut();
      const width = (i) => (i === n - 1 ? 100 : cut[i]) - (i ? cut[i - 1] : 0);
      const lum = (c) => { const m = /^#?([0-9a-f]{6})$/i.exec(String(c)); if (!m) return 0.3; const v = parseInt(m[1], 16), f = (x) => { x /= 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4); }; return 0.2126 * f(v >> 16) + 0.7152 * f((v >> 8) & 255) + 0.0722 * f(v & 255); };
      const onC = (c) => (lum(c) > 0.45 ? '#191F28' : '#FFFFFF');
      const Y = (v) => Y0 - (v / top) * (Y0 - Y1), w = (X1 - X0) / n;
      const drawBL = () => {
        for (let i = 0; i <= ticks; i++) { const v = tickV * i, y = Y(v); svgEl('path', { d: 'M' + X0 + ' ' + y + 'H' + X1, stroke: '#E5E8EB', 'stroke-width': 2 }, svg); svgEl('text', { x: X0 - 14, y: y + 9, 'text-anchor': 'end', class: 'sv s', 'font-size': 26 }, svg, f2(v)); }
        svgEl('text', { x: X0 - 14, y: 18, 'text-anchor': 'end', class: 'sv s', 'font-size': 22 }, svg, '(' + unit + ')');
        svgEl('path', { d: 'M' + X0 + ' ' + Y1 + 'V' + Y0 + 'H' + X1, fill: 'none', stroke: '#191F28', 'stroke-width': 4 }, svg);
        if (mode === 'line') svgEl('path', { d: it.map((x, i) => (i ? 'L' : 'M') + (X0 + i * w + w / 2) + ' ' + Y(val[i])).join(''), fill: 'none', stroke: 'var(--point)', 'stroke-width': 7, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, svg);
        it.forEach((x, i) => {
          const cx = X0 + i * w + w / 2, bw = Math.min(150, w * 0.55);
          const g = svgEl('g', { class: 'cb2-bar' + (marks[i] ? ' ' + marks[i] : ''), tabindex: 0, role: 'slider', 'aria-label': x[0], 'aria-valuenow': val[i], 'data-i': i }, svg);
          if (mode === 'line') {
            svgEl('rect', { class: 'cb2-h', x: cx - w / 2 + 6, y: Y1 - 10, width: w - 12, height: Y0 - Y1 + 10 }, g);
            svgEl('circle', { class: 'b', cx, cy: Y(val[i]), r: 18, stroke: '#fff', 'stroke-width': 5 }, g);
          } else {
            svgEl('rect', { class: 'b', x: cx - bw / 2, y: Y(val[i]), width: bw, height: Y0 - Y(val[i]), rx: 6 }, g);
            svgEl('rect', { class: 'cb2-h', x: cx - w / 2 + 6, y: Y1 - 10, width: w - 12, height: Y0 - Y1 + 10 }, g);
            svgEl('rect', { x: cx - bw / 2 - 6, y: Y(val[i]) - 10, width: bw + 12, height: 20, rx: 10, fill: '#191F28', opacity: 0.85 }, g);
          }
          svgEl('text', { x: cx, y: Y0 + 44, 'text-anchor': 'middle', class: 'sv', 'font-size': 32 }, g, x[0]);
          if (val[i]) svgEl('text', { x: cx, y: Y(val[i]) - (mode === 'line' ? 32 : 22), 'text-anchor': 'middle', class: 'sv s', 'font-size': 28 }, g, f2(val[i]));
        });
      };
      /* 띠그래프 */
      const BX = 100, BW = 1400, BY = 110, BH = 150;
      const handle = (k, path, kx, ky) => {
        const g = svgEl('g', { class: 'cb2-k', tabindex: 0, role: 'slider', 'aria-label': (k + 1) + '번째 나누는 선', 'aria-valuenow': cut[k], 'data-k': k }, svg);
        svgEl('path', { d: path, stroke: 'transparent', 'stroke-width': 56, 'stroke-linecap': 'round' }, g);
        svgEl('path', { d: path, stroke: '#191F28', 'stroke-width': 5, 'stroke-linecap': 'round' }, g);
        svgEl('circle', { cx: kx, cy: ky, r: 22, fill: '#191F28', stroke: '#fff', 'stroke-width': 5 }, g);
      };
      const drawBand = () => {
        let x = BX; const low = [];
        it.forEach((it2, i) => {
          const ww = (width(i) / 100) * BW, col = PAL[i % PAL.length], tc = onC(col);
          svgEl('rect', { x, y: BY, width: ww, height: BH, fill: col }, svg);
          if (marks[i] === 'no') svgEl('rect', { x: x + 4, y: BY + 4, width: Math.max(0, ww - 8), height: BH - 8, fill: 'none', stroke: '#F04452', 'stroke-width': 8 }, svg);
          if (ww >= 130) { svgEl('text', { x: x + ww / 2, y: BY + 66, 'text-anchor': 'middle', class: 'sv', 'font-size': 32, style: 'fill:' + tc }, svg, it2[0]); svgEl('text', { x: x + ww / 2, y: BY + 112, 'text-anchor': 'middle', class: 'sv s', 'font-size': 30, style: 'fill:' + tc }, svg, width(i) + '%'); }
          else { if (ww >= 56) svgEl('text', { x: x + ww / 2, y: BY + 88, 'text-anchor': 'middle', class: 'sv s', 'font-size': 26, style: 'fill:' + tc }, svg, width(i) + '%'); low.push([x + ww / 2, it2[0]]); }
          x += ww;
        });
        svgEl('rect', { x: BX, y: BY, width: BW, height: BH, fill: 'none', stroke: '#191F28', 'stroke-width': 4 }, svg);
        for (let t = 0; t <= 100; t++) { const tx = BX + (t / 100) * BW, L = t % 10 ? (t % 5 ? 10 : 18) : 26; svgEl('path', { d: 'M' + tx + ' ' + (BY + BH) + 'v' + L, stroke: t % 5 ? '#B0B8C1' : '#4E5968', 'stroke-width': t % 10 ? 2 : 3 }, svg); if (!(t % 10)) svgEl('text', { x: tx, y: BY + BH + 56, 'text-anchor': 'middle', class: 'sv s', 'font-size': 24 }, svg, t === 100 ? '100(%)' : String(t)); }
        low.forEach((p, j) => svgEl('text', { x: p[0], y: BY + BH + 98 + (j % 2) * 34, 'text-anchor': 'middle', class: 'sv s', 'font-size': 26 }, svg, p[1]));
        cut.forEach((c, k) => { const hx = BX + (c / 100) * BW; handle(k, 'M' + hx + ' ' + (BY - 30) + 'V' + (BY + BH), hx, BY - 34); });
      };
      /* 원그래프 */
      const PX = 470, PY = 212, PR = 155, rad = (p) => ((p * 3.6 - 90) * Math.PI) / 180, pt = (p, r) => [PX + r * Math.cos(rad(p)), PY + r * Math.sin(rad(p))];
      const drawPie = () => {
        let a = 0;
        it.forEach((it2, i) => {
          const p = width(i), b = a + p, col = PAL[i % PAL.length], A = pt(a, PR), B = pt(b, PR);
          const d = p >= 99.99 ? 'M' + PX + ' ' + (PY - PR) + 'A' + PR + ' ' + PR + ' 0 1 1 ' + (PX - 0.01) + ' ' + (PY - PR) + 'Z' : 'M' + PX + ' ' + PY + 'L' + A[0] + ' ' + A[1] + 'A' + PR + ' ' + PR + ' 0 ' + (p > 50 ? 1 : 0) + ' 1 ' + B[0] + ' ' + B[1] + 'Z';
          if (p > 0) { svgEl('path', { d, fill: col }, svg); if (marks[i] === 'no') svgEl('path', { d, fill: 'none', stroke: '#F04452', 'stroke-width': 8, 'stroke-linejoin': 'round' }, svg); }
          if (p >= 7) { const m = pt((a + b) / 2, PR * 0.62); svgEl('text', { x: m[0], y: m[1] + 10, 'text-anchor': 'middle', class: 'sv s', 'font-size': 28, style: 'fill:' + onC(col) }, svg, p + '%'); }
          const ly = 46 + i * 60;
          svgEl('rect', { x: 860, y: ly - 30, width: 40, height: 40, rx: 10, fill: col }, svg);
          svgEl('text', { x: 920, y: ly + 2, class: 'sv', 'font-size': 32 }, svg, it2[0]);
          svgEl('text', { x: 1260, y: ly + 2, 'text-anchor': 'end', class: 'sv s', 'font-size': 30, style: 'fill:' + (marks[i] === 'no' ? '#F04452' : marks[i] === 'ok' ? '#03B26C' : '#4E5968') }, svg, p + '%');
          a = b;
        });
        svgEl('circle', { cx: PX, cy: PY, r: PR, fill: 'none', stroke: '#191F28', 'stroke-width': 4 }, svg);
        for (let t = 0; t < 100; t++) { const L = t % 10 ? (t % 5 ? 9 : 16) : 22, A = pt(t, PR), B = pt(t, PR + L); svgEl('path', { d: 'M' + A[0] + ' ' + A[1] + 'L' + B[0] + ' ' + B[1], stroke: t % 5 ? '#B0B8C1' : '#4E5968', 'stroke-width': t % 10 ? 2 : 3 }, svg); if (!(t % 10)) { const T = pt(t, PR + 40); svgEl('text', { x: T[0], y: T[1] + 8, 'text-anchor': 'middle', class: 'sv s', 'font-size': 22 }, svg, String(t)); } }
        const Z = pt(0, PR); svgEl('path', { d: 'M' + PX + ' ' + PY + 'L' + Z[0] + ' ' + Z[1], stroke: '#191F28', 'stroke-width': 4 }, svg);
        cut.forEach((c, k) => { const E = pt(c, PR), K = pt(c, PR - 34); handle(k, 'M' + PX + ' ' + PY + 'L' + E[0] + ' ' + E[1], K[0], K[1]); });
      };
      const draw = () => { clear(svg); if (mode === 'band') drawBand(); else if (mode === 'pie') drawPie(); else drawBL(); };
      const setV = (i, v) => { val[i] = clamp(Math.round(v / step) * step, 0, top); marks = it.map(() => ''); draw(); };
      const setC = (k, v) => {
        const lo = k ? cut[k - 1] : 0, hi = k < cut.length - 1 ? cut[k + 1] : 100;
        if (mode === 'pie') { if (v < lo && lo - v > 50) v = 100; if (v > hi && v - hi > 50) v = 0; }
        cut[k] = clamp(Math.round(v / pq) * pq, lo, hi); marks = it.map(() => ''); draw();
      };
      const pos = (ev) => { const r = svg.getBoundingClientRect(), sc = Math.min(r.width / 1600, r.height / 420), ox = (r.width - 1600 * sc) / 2, oy = (r.height - 420 * sc) / 2; return [(ev.clientX - r.left - ox) / sc, (ev.clientY - r.top - oy) / sc]; };
      const pv = (ev) => { const p = pos(ev); if (mode === 'band') return ((p[0] - BX) / BW) * 100; const ang = (Math.atan2(p[1] - PY, p[0] - PX) * 180) / Math.PI; return (((ang + 90) % 360) + 360) % 360 / 3.6; };
      svg.addEventListener('pointerdown', (e) => {
        const g = e.target.closest('.cb2-bar, .cb2-k'); if (!g) return; e.preventDefault();
        try { svg.setPointerCapture(e.pointerId); } catch (x) {}
        let mv;
        if (g.classList.contains('cb2-k')) { const k = +g.dataset.k; mv = (ev) => setC(k, pv(ev)); }
        else { const i = +g.dataset.i; mv = (ev) => setV(i, (Y0 - pos(ev)[1]) / (Y0 - Y1) * top); mv(e); }
        const up = () => { svg.removeEventListener('pointermove', mv); svg.removeEventListener('pointerup', up); svg.removeEventListener('pointercancel', up); };
        svg.addEventListener('pointermove', mv); svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
      });
      svg.addEventListener('keydown', (e) => {
        const k = e.target.closest('.cb2-k');
        if (k) { const d = e.key === 'ArrowRight' || e.key === 'ArrowUp' ? pq : e.key === 'ArrowLeft' || e.key === 'ArrowDown' ? -pq : 0; if (!d) return; e.preventDefault(); e.stopPropagation(); const j = +k.dataset.k; setC(j, cut[j] + d); const nk = $('.cb2-k[data-k="' + j + '"]', svg); nk && nk.focus(); return; }
        const g = e.target.closest('.cb2-bar'); if (!g) return; const i = +g.dataset.i;
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { e.preventDefault(); e.stopPropagation(); setV(i, val[i] + (e.key === 'ArrowUp' ? step : -step)); const nb = $('.cb2-bar[data-i="' + i + '"]', svg); nb && nb.focus(); }
      });
      $('.cb2-check', tw).onclick = () => {
        let ok = 0;
        if (ratio()) {
          marks = it.map((x, i) => { const g = width(i) === pct[i]; if (g) ok++; return g ? 'ok' : 'no'; }); draw();
          if (ok === n) { say(st, '백분율에 맞게 모두 나눴어요! ' + it.map((x, i) => x[0] + ' ' + pct[i] + '%').join(', '), 'good'); D.confetti(); } else say(st, n + '칸 중 ' + ok + '칸이 맞아요. 빨간 칸의 백분율을 다시 구해 볼까요?', 'bad');
          return;
        }
        marks = it.map((x, i) => { const g = Math.abs(val[i] - x[1]) < step / 2 + 1e-9; if (g) ok++; return g ? 'ok' : 'no'; }); draw();
        const what = mode === 'line' ? '점' : '막대';
        if (ok === n) { say(st, '표의 값과 ' + what + (mode === 'line' ? '이' : '가') + ' 모두 같아요!', 'good'); D.confetti(); } else say(st, n + '개 중 ' + ok + '개가 맞아요. 빨간 ' + what + '을 다시 맞춰 볼까요?', 'bad');
      };
      $('.cb2-reset', tw).onclick = () => { val = it.map(() => 0); resetCut(); marks = it.map(() => ''); draw(); say(st, HINT[mode]); };
      $$('.cb2-seg button', tw).forEach((b) => b.addEventListener('click', () => { mode = HINT[b.dataset.v] ? b.dataset.v : 'bar'; $$('.cb2-seg button', tw).forEach((x) => x.classList.toggle('on', x === b)); box.classList.toggle('ratio', ratio()); marks = it.map(() => ''); draw(); say(st, HINT[mode]); }));
      draw();
    });

    /* 인구 피라미드 */
    run('.tw-pyramid', (tw) => {
      const box = $('.py', tw), svg = $('.py-svg', tw), rd = $('.py-read', tw), cs = data(box, 'c', []), gs = data(box, 'g', []);
      if (!cs.length) return;
      const mx = Math.max(...cs.flatMap((c) => c.male.concat(c.female))) || 1, n = gs.length, C = 800, half = 560, H = 400 / n;
      let ci = 0, on = -1;
      const draw = () => {
        clear(svg); const c = cs[ci];
        svgEl('text', { x: C - 120, y: 32, 'text-anchor': 'end', class: 'sv', 'font-size': 32, fill: '#1B64DA' }, svg, '남자');
        svgEl('text', { x: C + 120, y: 32, class: 'sv', 'font-size': 32, fill: '#E8590C' }, svg, '여자');
        for (let i = 0; i < n; i++) {
          const y = 450 - (i + 1) * H, m = (c.male[i] / mx) * half, f = (c.female[i] / mx) * half;
          const g = svgEl('g', { class: 'py-r' + (i === on ? ' on' : ''), tabindex: 0, role: 'button', 'aria-label': gs[i] }, svg);
          svgEl('rect', { x: C - 90 - half, y, width: half * 2 + 180, height: H, fill: 'transparent' }, g);
          svgEl('rect', { class: 'py-m', x: C - 90 - m, y: y + 3, width: m, height: H - 6, rx: 4 }, g);
          svgEl('rect', { class: 'py-f', x: C + 90, y: y + 3, width: f, height: H - 6, rx: 4 }, g);
          svgEl('text', { x: C, y: y + H / 2 + 9, 'text-anchor': 'middle', class: 'sv s', 'font-size': Math.min(26, H * 0.62) }, g, gs[i]);
          const act = () => { on = i; draw(); rd.textContent = c.name + ' ' + gs[i] + ': 남자 ' + c.male[i] + '% · 여자 ' + c.female[i] + '%'; };
          g.addEventListener('click', act); keyAct(g, act);
        }
      };
      segOn($('.py-seg', tw), (v) => { ci = +v; const c = cs[ci], young = c.male[0] + c.female[0], old = c.male[n - 1] + c.female[n - 1]; rd.textContent = on >= 0 ? c.name + ' ' + gs[on] + ': 남자 ' + c.male[on] + '% · 여자 ' + c.female[on] + '%' : (young > old * 3 ? '아래가 넓은 모양이에요. 어린 사람이 많아요' : old > young ? '위쪽이 넓은 모양이에요. 나이 든 사람이 많아요' : '줄을 누르면 값이 보여요'); draw(); });
      draw();
    });

    /* 벤다이어그램 */
    run('.tw-venn', (tw) => {
      const box = $('.vn', tw), ks = data(box, 'k', []), st = $('.vn-say', tw);
      dnd(box, '.card', '.vn-z, .vn-tray', (it, z) => putCard(it, z, '.vn-z', false));
      $('.vn-check', tw).onclick = () => {
        let ok = 0, put = 0;
        $$('.vn-z', tw).forEach((z) => $$('.card', z).forEach((c) => { put++; const g = ks[+c.dataset.id] === z.dataset.z; c.classList.toggle('ok', g); c.classList.toggle('no', !g); if (g) ok++; }));
        if (put < ks.length) say(st, '아직 놓지 않은 카드가 있어요', 'bad');
        else if (ok === ks.length) { say(st, '모두 알맞게 나눴어요! 겹친 곳은 둘 다 가진 특징이에요', 'good'); D.confetti(); }
        else say(st, ks.length + '개 중 ' + ok + '개가 맞았어요', 'bad');
      };
      $('.vn-reset', tw).onclick = () => { homeAll(tw, '.vn-tray'); say(st, '특징 카드를 알맞은 곳에 놓아 볼까요?'); };
    });

    /* 생각 그물(마인드맵) */
    run('.tw-mindmap', (tw) => {
      const box = $('.mm', tw), svg = $('.mm-svg', tw), nodes = $('.mm-nodes', tw), st = $('.mm-say', tw), br = data(box, 'br', []), center = box.dataset.center || '';
      svg.setAttribute('preserveAspectRatio', 'none');
      const node = (cls, t, x, y) => { const d = document.createElement('div'); d.className = 'mm-n ' + cls; d.textContent = t; d.style.left = (x / 16) + '%'; d.style.top = (y / 5) + '%'; nodes.appendChild(d); return d; };
      const ln = (a, b) => svgEl('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], 'vector-effect': 'non-scaling-stroke' }, svg);
      const C = [800, 250], n = br.length, kids = [];
      node('c', center, C[0], C[1]);
      br.forEach((b, i) => {
        const a = -Math.PI / 2 + (i / n) * Math.PI * 2 + (n % 2 ? 0 : Math.PI / n), bx = C[0] + 430 * Math.cos(a), by = C[1] + 150 * Math.sin(a), B = [bx, by];
        ln(C, B); const bn = node('b', b.name, bx, by); bn.tabIndex = 0; bn.setAttribute('role', 'button');
        const mine = [];
        b.items.forEach((t, j) => {
          const m = b.items.length, spread = 0.9, aa = a + (m > 1 ? (j / (m - 1) - 0.5) * spread : 0), ix = clamp(bx + 270 * Math.cos(aa), 110, 1490), iy = clamp(by + 125 * Math.sin(aa), 34, 466);
          const l = ln(B, [ix, iy]); const blank = b.blank.includes(t), d = node('i hide' + (blank ? ' blank zone' : ''), t, ix, iy);
          if (blank) { d.dataset.w = t; d.textContent = ''; d.tabIndex = 0; d.setAttribute('role', 'button'); }
          l.style.opacity = 0; mine.push([d, l]);
        });
        kids.push(mine);
        const tog = () => { const hid = mine.some(([d]) => d.classList.contains('hide')); mine.forEach(([d, l]) => { d.classList.toggle('hide', !hid); l.style.opacity = hid ? 1 : 0; }); };
        bn.addEventListener('click', tog); keyAct(bn, tog);
      });
      const openAll = () => kids.forEach((m) => m.forEach(([d, l]) => { d.classList.remove('hide'); l.style.opacity = 1; }));
      $('.mm-open', tw).onclick = openAll;
      if ($('.mm-tray', tw)) {
        openAll(); // 빈칸이 있으면 처음부터 펼쳐 둠 (1.5.6)
        dnd(box, '.card', '.mm-n.blank, .mm-tray', (it, z) => {
          if (z.classList.contains('tray')) { z.appendChild(it); return; }
          const old = $('.card', z); if (old && old !== it) it.parentNode.insertBefore(old, it);
          z.textContent = ''; z.appendChild(it); z.classList.add('fill'); $$('.mm-n.blank', tw).forEach((x) => { if (!$('.card', x)) x.classList.remove('fill'); });
          $$('.card', tw).forEach((c) => c.classList.remove('ok', 'no'));
        });
        $('.mm-check', tw).onclick = () => {
          openAll(); const bl = $$('.mm-n.blank', tw); let ok = 0, put = 0;
          bl.forEach((z) => { const c = $('.card', z); if (!c) return; put++; const g = c.textContent === z.dataset.w; c.classList.toggle('ok', g); c.classList.toggle('no', !g); if (g) ok++; });
          if (put < bl.length) say(st, '아직 빈칸이 남아 있어요', 'bad'); else if (ok === bl.length) { say(st, '빈칸을 모두 알맞게 채웠어요!', 'good'); D.confetti(); } else say(st, bl.length + '개 중 ' + ok + '개가 맞았어요', 'bad');
        };
      }
    });

    /* 이름표 붙이기 */
    run('.tw-label_image', (tw) => {
      const box = $('.li', tw), st = $('.li-say', tw), spots = $$('.li-spot', tw);
      const check = () => {
        let ok = 0; spots.forEach((sp) => { const c = $('.card', sp); if (!c) return; const g = c.dataset.id === sp.dataset.name; c.classList.toggle('ok', g); c.classList.toggle('no', !g); if (g) ok++; });
        if (ok === spots.length) { say(st, '이름표를 모두 바르게 붙였어요!', 'good'); D.confetti(); }
      };
      dnd(box, '.card', '.li-spot, .li-tray', (it, z) => {
        putCard(it, z, '.li-drop', true); check();
        if (!z.classList.contains('tray') && it.classList.contains('no')) say(st, '그 자리가 아니에요. 다시 생각해 볼까요?', 'bad');
        else if (!z.classList.contains('tray') && it.classList.contains('ok') && st.textContent.indexOf('모두') < 0) say(st, '맞아요! ' + it.textContent, 'good');
      });
      $('.li-all', tw).onclick = () => { spots.forEach((sp) => { const c = $$('.card', tw).find((x) => x.dataset.id === sp.dataset.name && !$('.card', sp)); if (c && !sp.contains(c)) { const old = $('.card', sp); if (old) $('.li-tray', tw).appendChild(old); $('.li-drop', sp).appendChild(c); } }); spots.forEach((sp) => { const c = $('.card', sp); if (c && c.dataset.id !== sp.dataset.name) { $('.li-tray', tw).appendChild(c); } }); spots.forEach((sp) => { if (!$('.card', sp)) { const c = $$('.li-tray .card', tw).find((x) => x.dataset.id === sp.dataset.name); if (c) $('.li-drop', sp).appendChild(c); } }); check(); };
      $('.li-reset', tw).onclick = () => { homeAll(tw, '.li-tray'); say(st, '이름표를 알맞은 자리에 붙여 볼까요?'); };
    });

    /* 원인·결과·해결 */
    run('.tw-cause_effect', (tw) => {
      const box = $('.ce', tw), ks = data(box, 'k', []), st = $('.ce-say', tw);
      dnd(box, '.card', '.ce-col, .ce-tray', (it, z) => putCard(it, z, '.ce-drop', false));
      $('.ce-check', tw).onclick = () => {
        let ok = 0, put = 0;
        $$('.ce-col', tw).forEach((z) => $$('.card', z).forEach((c) => { put++; const g = ks[+c.dataset.id] === z.dataset.k; c.classList.toggle('ok', g); c.classList.toggle('no', !g); if (g) ok++; }));
        if (put < ks.length) say(st, '아직 놓지 않은 카드가 있어요', 'bad');
        else if (ok === ks.length) { say(st, '원인, 결과, 해결 방안을 모두 알맞게 나눴어요!', 'good'); D.confetti(); }
        else say(st, ks.length + '개 중 ' + ok + '개가 맞았어요', 'bad');
      };
      $('.ce-reset', tw).onclick = () => { homeAll(tw, '.ce-tray'); say(st, '카드를 알맞은 칸으로 옮겨 볼까요?'); };
    });

    /* 투표 */
    run('.tw-vote', (tw) => {
      const box = $('.vt', tw), rows = $$('.vt-row', tw), st = $('.vt-say', tw), btn = $('.vt-show', tw);
      let v = rows.map(() => 0);
      const draw = () => {
        const tot = v.reduce((a, b) => a + b, 0), mx = Math.max(1, ...v);
        rows.forEach((r, i) => { $('.vt-bar i', r).style.width = (v[i] / mx) * 100 + '%'; $('.vt-n', r).textContent = v[i]; });
        say(st, box.classList.contains('hid') ? '모두 ' + tot + '표 · 결과는 가려져 있어요' : tot ? '모두 ' + tot + '표 · 가장 많은 것: ' + rows.filter((r, i) => v[i] === mx && mx > 0).map((r) => $('.vt-name', r).textContent).join(', ') : '이름이나 +를 눌러 한 표씩 더해요');
      };
      rows.forEach((r, i) => { const up = () => { v[i]++; draw(); }; $('.vt-p', r).onclick = up; $('.vt-name', r).onclick = up; $('.vt-m', r).onclick = () => { if (v[i]) { v[i]--; draw(); } }; });
      const sync = () => { btn.textContent = box.classList.contains('hid') ? '결과 공개' : '가리기'; };
      if (box.dataset.hide === '1') box.classList.add('hid');
      btn.onclick = () => { box.classList.toggle('hid'); sync(); draw(); if (!box.classList.contains('hid') && v.some(Boolean)) D.confetti(); };
      $('.vt-reset', tw).onclick = () => { v = rows.map(() => 0); draw(); };
      sync(); draw();
    });

    /* 돌림판 */
    run('.tw-wheel', (tw) => {
      const box = $('.wh', tw), g = $('.wh-g', tw), out = $('.wh-out', tw), rm = $('.wh-rm', tw), base = data(box, 'items', []);
      let items = base.slice(), cur = 0, busy = false;
      const draw = () => {
        clear(g); const n = items.length, a = 360 / n;
        items.forEach((t, i) => {
          const s0 = (i * a - 90) * Math.PI / 180, s1 = ((i + 1) * a - 90) * Math.PI / 180, R = 300;
          svgEl('path', { d: n === 1 ? 'M0 -300A300 300 0 1 1 -0.1 -300Z' : 'M0 0L' + R * Math.cos(s0) + ' ' + R * Math.sin(s0) + 'A' + R + ' ' + R + ' 0 ' + (a > 180 ? 1 : 0) + ' 1 ' + R * Math.cos(s1) + ' ' + R * Math.sin(s1) + 'Z', fill: PAL[i % PAL.length], stroke: '#fff', 'stroke-width': 4 }, g);
          const m = (i + 0.5) * a - 90;
          svgEl('text', { x: 0, y: 0, 'text-anchor': 'end', transform: 'rotate(' + m + ') translate(270 12)' }, g, t.length > 7 ? t.slice(0, 7) + '…' : t);
        });
        g.style.transition = 'none'; g.style.transform = 'rotate(' + cur + 'deg)';
      };
      $('.wh-spin', tw).onclick = () => {
        if (busy || !items.length) return; busy = true;
        const n = items.length, a = 360 / n, j = rnd(n), center = (j + 0.5) * a;
        const target = cur + 1800 + (((-center - cur) % 360) + 360) % 360;
        out.textContent = '…';
        const fin = () => {
          cur = target % 360; busy = false; out.textContent = items[j];
          g.style.transition = 'none'; g.style.transform = 'rotate(' + cur + 'deg)';
          if (rm.classList.contains('on') && items.length > 1) { const t = items[j]; setTimeout(() => { items.splice(items.indexOf(t), 1); cur = 0; draw(); }, 1300); }
        };
        if (D.reduce) { cur = target; draw(); fin(); return; }
        g.getBoundingClientRect(); g.style.transition = 'transform 4s cubic-bezier(.15,.85,.25,1)'; g.style.transform = 'rotate(' + target + 'deg)';
        setTimeout(fin, 4050);
      };
      rm.onclick = () => { rm.classList.toggle('on'); rm.setAttribute('aria-pressed', rm.classList.contains('on')); };
      $('.wh-reset', tw).onclick = () => { if (busy) return; items = base.slice(); cur = 0; out.textContent = '?'; draw(); };
      g.style.transformOrigin = '0 0';
      draw();
    });

    /* 생각 모으기 판 */
    run('.tw-idea_board', (tw) => {
      const box = $('.ib', tw), inp = $('.ib-in', tw), key = 'lexio-ib-' + (L.id || L.title || 'x') + '-' + $$('.slide').indexOf(tw.closest('.slide'));
      const cols = $$('.ib-col', tw);
      const save = () => D.store.set(key, cols.map((c) => $$('.ib-note', c).map((n) => n.dataset.t)));
      const note = (t, ci) => {
        const d = document.createElement('div'); d.className = 'card ib-note'; d.tabIndex = 0; d.setAttribute('role', 'button'); d.dataset.t = t;
        d.appendChild(document.createTextNode(t)); const x = document.createElement('button'); x.className = 'ib-x'; x.setAttribute('aria-label', '지우기'); x.textContent = '×';
        x.onclick = (e) => { e.stopPropagation(); d.remove(); save(); }; d.appendChild(x);
        $('.ib-drop', cols[clamp(ci, 0, cols.length - 1)]).appendChild(d); return d;
      };
      const saved = D.store.get(key);
      if (Array.isArray(saved)) saved.forEach((arr2, ci) => (arr2 || []).forEach((t) => note(String(t).slice(0, 40), ci)));
      else data(box, 'notes', []).forEach((n) => note(n[0], n[1]));
      dnd(box, '.ib-note', '.ib-col', (it, z) => { $('.ib-drop', z).appendChild(it); save(); });
      const put = () => { const v = inp.value.trim(); if (!v) { inp.focus(); return; } note(v.slice(0, 40), +(segVal($('.ib-to', tw)) || 0)); inp.value = ''; save(); };
      inp.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') put(); });
      $('.ib-put', tw).onclick = put;
      segOn($('.ib-to', tw), () => {});
      const clr = $('.ib-clear', tw); let armed = 0;
      clr.onclick = () => {
        if (!armed) { armed = setTimeout(() => { armed = 0; clr.textContent = '모두 지우기'; }, 3000); clr.textContent = '한 번 더 누르면 지워요'; return; }
        clearTimeout(armed); armed = 0; clr.textContent = '모두 지우기'; $$('.ib-note', tw).forEach((n) => n.remove()); save();
      };
    });

    /* 모둠 나누기 */
    run('.tw-groups', (tw) => {
      const gn = stp($('.gr-n', tw)), gk = stp($('.gr-k', tw)), grid = $('.gr-grid', tw), st = $('.gr-say', tw);
      $('.gr-go', tw).onclick = () => {
        const n = gn(), k = Math.min(gk(), n), ids = shuf(Array.from({ length: n }, (_, i) => i + 1)), gs = Array.from({ length: k }, () => []);
        ids.forEach((v, i) => gs[i % k].push(v));
        grid.innerHTML = gs.map((g, i) => '<div class="gr-g" style="animation-delay:' + (i * 0.08) + 's"><p>' + (i + 1) + '모둠</p><div>' + g.sort((a, b) => a - b).map((v) => '<span>' + v + '</span>').join('') + '</div></div>').join('');
        st.textContent = n + '명을 ' + k + '모둠으로 나눴어요 (모둠마다 ' + Math.floor(n / k) + (n % k ? '~' + Math.ceil(n / k) : '') + '명)';
      };
    });

    /* 박자 만들기 */
    run('.tw-beat', (tw) => {
      const box = $('.bt', tw), cells = $$('.bt-c', tw), bpm = $('.bt-bpm', tw), bv = $('.bt-v', tw), mute = $('.bt-mute', tw), play = $('.bt-play', tw), sub = +box.dataset.sub || 1;
      let ac = null, timer = 0, i = 0;
      cells.forEach((c) => { c.onclick = () => { const v = (+c.dataset.v + 1) % 3; c.dataset.v = v; c.classList.remove('v0', 'v1', 'v2'); c.classList.add('v' + v); c.setAttribute('aria-label', c.getAttribute('aria-label').replace(/[쉼약강]$/, ['쉼', '약', '강'][v])); }; });
      bpm.addEventListener('input', () => { bv.textContent = bpm.value; if (timer) { stop(); start(); } });
      mute.onclick = () => { const on = mute.getAttribute('aria-pressed') !== 'true'; mute.setAttribute('aria-pressed', on); mute.classList.toggle('on', on); };
      const beep = (v) => {
        if (mute.getAttribute('aria-pressed') === 'true' || !v) return;
        try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); const o = ac.createOscillator(), gn = ac.createGain(), t = ac.currentTime; o.frequency.value = v === 2 ? 600 : 900; gn.gain.setValueAtTime(v === 2 ? 0.5 : 0.25, t); gn.gain.exponentialRampToValueAtTime(0.001, t + 0.12); o.connect(gn); gn.connect(ac.destination); o.start(t); o.stop(t + 0.13); } catch (e) {}
      };
      const tick = () => {
        if (!shown(tw)) { stop(); return; }
        cells.forEach((c) => c.classList.remove('now')); const c = cells[i]; c.classList.add('now'); beep(+c.dataset.v); i = (i + 1) % cells.length;
      };
      const start = () => { const ms = 60000 / +bpm.value / sub; i = 0; tick(); timer = setInterval(tick, ms); play.textContent = '멈추기'; };
      const stop = () => { clearInterval(timer); timer = 0; cells.forEach((c) => c.classList.remove('now')); play.textContent = '시작'; };
      play.onclick = () => { if (timer) stop(); else { try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume && ac.resume(); } catch (e) {} start(); } };
    });
  }

  /* ---------- 써 보기 기본 설정 (6-1·6-2 단원에 맞춰요) ---------- */
  function demo(id, meta) {
    const t = meta ? [meta.subject, meta.unit, meta.lessonTitle, meta.goal].join(' ') : '';
    const D = {
      cubes: { heights: [[3, 1, 0], [2, 1, 1], [1, 0, 1]], ask: 'count', title: '쌓기나무는 모두 몇 개일까요?', hl: '몇 개' },
      ratio_bar: { total: 30, ratio: [2, 3], names: ['가 모둠', '나 모둠'], unit: '개', title: '구슬 30개를 2 : 3으로 나누면 몇 개씩일까요?', hl: '몇 개씩' },
      circle_unroll: /넓이/.test(t) ? { mode: 'cut', d: 10, unit: 'cm', pieces: 16, title: '원을 잘라 붙이면 어떤 모양이 될까요?', hl: '어떤' } : { mode: 'roll', d: 10, unit: 'cm', title: '원을 한 바퀴 굴리면 얼마나 갈까요?', hl: '얼마나' },
      volume_box: /겉넓이/.test(t) ? { mode: 'surface', dims: [4, 3, 2], unit: 'cm', title: '직육면체의 겉넓이는 어떻게 구할까요?', hl: '어떻게' } : { dims: [4, 3, 2], unit: 'cm', title: '상자 안에 쌓기나무가 몇 개 들어갈까요?', hl: '몇 개' },
      number_cards: /소수/.test(t) ? { cards: [2, 4, 6, 8], shape: 'dec_div', goal: 'max', title: '몫이 가장 크게 되려면 어떻게 놓을까요?', hl: '가장 크게' } : { cards: [2, 3, 5, 7], shape: 'frac_div', goal: 'max', title: '몫이 가장 크게 되려면 어떻게 놓을까요?', hl: '가장 크게' },
      indicator_lab: { solutions: ['식초', '레몬즙', '유리 세정제', '석회수', '설탕물', '빨랫비누 물'], indicator: 'cabbage', title: '지시약을 넣으면 색이 어떻게 변할까요?', hl: '어떻게' },
      motion_race: { racers: [['자전거', 5], ['달리는 사람', 3], ['자동차', 15]], distance: 100, title: '누가 가장 빠를까요?', hl: '가장 빠를까요' },
      plant_flow: { show: 'all', flower: true, title: '뿌리에서 흡수한 물은 어디로 갈까요?', hl: '어디로' },
      earth_orbit: /계절|공전|별자리/.test(t) ? { mode: 'orbit', season: 'summer', title: '계절에 따라 보이는 별자리는 왜 다를까요?', hl: '왜' } : { mode: 'spin', title: '지구가 돌면 낮과 밤이 어떻게 바뀔까요?', hl: '어떻게' },
      sun_angle: /계절/.test(t) ? { season: 'summer', mode: 'altitude', tilt: true, title: '여름과 겨울의 태양 고도는 어떻게 다를까요?', hl: '어떻게' } : { season: 'equinox', mode: 'day', title: '태양 고도가 높아지면 그림자는 어떻게 될까요?', hl: '어떻게' },
      burn_lab: { jars: ['작은', '큰'], focus: /소화|끄/.test(t) ? 'extinguish' : 'burn', title: /소화|끄/.test(t) ? '불을 끄려면 무엇을 없애야 할까요?' : '불이 타려면 무엇이 필요할까요?', hl: '무엇' },
      circuit: /전자석/.test(t) ? { mode: 'magnet', cells: 1, title: '전지를 늘리면 전자석은 어떻게 될까요?', hl: '어떻게' } : { mode: 'bulb', bulbs: 2, cells: 1, link: 'series', title: '전구를 어떻게 연결하면 더 밝을까요?', hl: '어떻게' },
      world_map: { mode: 'find', places: ['대한민국', '중국', '일본', '미국', '브라질', '이집트', '프랑스', '오스트레일리아'], continents: true, title: '이 나라는 어디에 있을까요?', hl: '어디에' },
      choropleth: { items: [['중국', 1410], ['인도', 1440], ['미국', 340], ['인도네시아', 280], ['브라질', 216], ['일본', 124], ['대한민국', 52]], unit: '백만 명', compare: '대한민국', source: '유엔 세계 인구 전망(2024)', title: '어느 나라에 사람이 가장 많이 살까요?', hl: '어느 나라' },
      globe: { places: ['대한민국', '미국', '브라질', '이집트', '오스트레일리아'], lines: true, start: '대한민국', title: '지구본에서 우리나라는 어디에 있을까요?', hl: '어디에' },
      climate_chart: { cities: [{ name: '서울', temp: [-2, 1, 6, 13, 19, 23, 26, 27, 22, 15, 8, 1], rain: [17, 25, 47, 72, 106, 133, 414, 348, 141, 52, 53, 22] }, { name: '싱가포르', temp: [27, 27, 28, 28, 29, 28, 28, 28, 28, 28, 27, 27], rain: [222, 105, 151, 159, 172, 162, 158, 176, 169, 194, 257, 287] }], source: '기상청·세계 기상 기구 평년값(대략)', title: '두 도시의 기후는 어떻게 다를까요?', hl: '어떻게' },
      timeline: { events: [['4·19 혁명', 1960, '학생과 시민이 부정 선거에 맞섰어요'], ['5·18 민주화 운동', 1980, '광주 시민들이 민주주의를 지키려 했어요'], ['6월 민주 항쟁', 1987, '대통령 직선제를 이끌어 냈어요'], ['지방 자치제 전면 실시', 1995, '지역 대표를 주민이 뽑게 되었어요']], title: '민주주의는 어떤 순서로 발전했을까요?', hl: '어떤 순서' },
      election: { candidates: [['김하늘', '쉬는 시간 놀이 기구를 늘려요'], ['이바다', '학급 도서를 함께 골라요'], ['박산들', '칭찬 우체통을 만들어요']], secret: true, title: '누구에게 투표할까요?', hl: '누구' },
      market: { items: [['사과', 2000, 10], ['연필', 500, 10]], unit: '원', title: '사려는 사람이 많아지면 가격은 어떻게 될까요?', hl: '어떻게' },
      dokdo_map: { ask: 'near', title: '독도에서 가장 가까운 땅은 어디일까요?', hl: '어디' },
      order_cards: { items: ['문제 상황을 알아봐요', '해결 방법을 여러 가지 떠올려요', '가장 알맞은 방법을 골라요', '실천하고 결과를 확인해요'], title: '어떤 순서로 해결할까요?', hl: '어떤 순서' },
      debate_scale: { topic: '초등학생에게 휴대 전화가 꼭 필요할까요?', reasons: [['급할 때 부모님께 연락할 수 있어요', 'pro'], ['학습 앱으로 공부할 수 있어요', 'pro'], ['길을 찾을 때 지도를 볼 수 있어요', 'pro'], ['게임에 빠지기 쉬워요', 'con'], ['눈 건강이 나빠질 수 있어요', 'con'], ['친구와 직접 노는 시간이 줄어요', 'con']], title: '어느 쪽 근거가 더 무거울까요?', hl: '어느 쪽' },
      character_map: { people: ['흥부', '놀부', '제비', '흥부 아내'], links: [['놀부', '흥부', '형'], ['흥부', '제비', '다리를 고쳐 줌', true], ['제비', '흥부', '박씨를 줌', true], ['흥부 아내', '흥부', '아내']], title: '인물들은 어떤 관계일까요?', hl: '어떤 관계' },
      flip_cards: { mode: 'match', pairs: [['비유', '빗대어 표현하기'], ['직유', '~처럼, ~같이'], ['은유', 'A는 B이다'], ['의인', '사람처럼 표현하기']], title: '짝이 되는 카드는 무엇일까요?', hl: '무엇' },
      story_arc: { events: ['주인공이 새 학교로 전학을 와요', '친구를 사귀려고 애써요', '오해가 생겨 친구와 다퉈요', '진심을 담아 편지를 써요', '둘은 단짝 친구가 돼요'], title: '사건은 어떤 흐름으로 이어질까요?', hl: '어떤 흐름' },
      chart_build: /원그래프/.test(t) ? { chart: 'pie', items: [['축구', 8], ['피구', 6], ['줄넘기', 4], ['배드민턴', 2]], unit: '명', title: '표를 보고 원그래프를 어떻게 그릴까요?', hl: '어떻게' }
        : /띠그래프|비율그래프/.test(t) ? { chart: 'band', items: [['축구', 8], ['피구', 6], ['줄넘기', 4], ['배드민턴', 2]], unit: '명', title: '표를 보고 띠그래프를 어떻게 그릴까요?', hl: '어떻게' }
        : { chart: /꺾은선/.test(t) ? 'line' : 'bar', items: [['축구', 8], ['피구', 6], ['줄넘기', 3], ['배드민턴', 5]], unit: '명', step: 1, title: '표를 보고 그래프를 어떻게 그릴까요?', hl: '어떻게' },
      pyramid: { groups: ['0~14세', '15~29세', '30~44세', '45~59세', '60~74세', '75세 이상'], countries: [{ name: '1970년', male: [21, 13, 8, 5, 2, 1], female: [20, 13, 8, 5, 3, 1] }, { name: '2024년', male: [5, 8, 10, 13, 9, 4], female: [5, 8, 9, 13, 10, 6] }], source: '통계청 인구 자료를 어림한 값', title: '인구 구조는 어떻게 달라졌을까요?', hl: '어떻게' },
      venn: { a: '각기둥', b: '각뿔', cards: [['밑면이 2개예요', 'a'], ['밑면이 1개예요', 'b'], ['옆면이 직사각형이에요', 'a'], ['옆면이 삼각형이에요', 'b'], ['밑면이 다각형이에요', 'both'], ['입체도형이에요', 'both']], title: '각기둥과 각뿔은 무엇이 같고 다를까요?', hl: '무엇' },
      mindmap: { center: '지구촌 문제', branches: [{ name: '환경', items: ['기후 변화', '미세 먼지'], blank: ['기후 변화'] }, { name: '평화', items: ['전쟁', '난민'], blank: ['난민'] }, { name: '빈곤', items: ['굶주림', '교육 기회'], blank: [] }, { name: '해결', items: ['국제기구', '세계 시민'], blank: ['국제기구'] }], title: '지구촌 문제에는 무엇이 있을까요?', hl: '무엇' },
      label_image: /소화/.test(t) ? { figure: 'digest', title: '음식물은 어떤 기관을 지나갈까요?', hl: '어떤 기관' } : /호흡|숨|폐/.test(t) ? { figure: 'breath', title: '숨을 쉴 때 공기는 어디를 지나갈까요?', hl: '어디' }
        : /원기둥|원뿔|각뿔|구의|원기둥, 원뿔, 구/.test(t) ? { figure: /원뿔/.test(t) ? 'cone' : /각뿔/.test(t) ? 'pyramid' : /원기둥/.test(t) ? 'cylinder' : 'sphere', title: '각 부분의 이름은 무엇일까요?', hl: '무엇' } : { figure: /꽃/.test(t) ? 'flower' : 'plant', title: '식물의 각 부분은 이름이 무엇일까요?', hl: '무엇' },
      cause_effect: { problem: '미세 먼지', cards: [['자동차 배기가스', 'cause'], ['공장의 매연', 'cause'], ['호흡기 질환이 늘어요', 'effect'], ['밖에서 놀기 어려워요', 'effect'], ['대중교통을 이용해요', 'solution'], ['나무를 심어요', 'solution']], title: '미세 먼지는 왜 생기고 어떻게 줄일까요?', hl: '왜' },
      vote: { question: '학급 행사로 무엇을 할까요?', options: ['체육 대회', '영화 보기', '장기 자랑', '요리 활동'], hide: true, title: '우리 반은 무엇을 고를까요?', hl: '무엇' },
      wheel: { items: ['1모둠', '2모둠', '3모둠', '4모둠', '5모둠', '6모둠'], remove: true, title: '어느 모둠부터 발표할까요?', hl: '어느 모둠' },
      idea_board: { question: '우리 학교를 더 좋게 만들려면?', columns: ['좋은 점', '아쉬운 점', '바라는 점'], notes: [['도서관이 넓어요', 0], ['운동장이 좁아요', 1]], title: '우리 학교를 더 좋게 하려면 무엇이 필요할까요?', hl: '무엇' },
      groups: { count: 18, size: 4, title: '오늘은 어떤 모둠이 될까요?', hl: '어떤 모둠' },
      beat: { bpm: 72, beats: 4, sub: 2, pattern: [2, 0, 1, 0, 1, 1, 1, 0], name: '4박자 리듬', title: '어떤 리듬을 만들어 볼까요?', hl: '어떤 리듬' },
    };
    return D[id] || null;
  }
  /* 차시에 맞는 추천 (tools.js recommend 뒤에 이어 붙여요) */
  function recommend(meta) {
    const t = meta ? [meta.subject, /수학|과학/.test(meta.subject || '') ? meta.unit : '', meta.lessonTitle, meta.goal].join(' ') : '', out = []; // 1.9.1: 사회·국어 등은 단원 이름이 넓어서(예: '세계의 자연환경') 차시 이름·목표·활동으로만 골라요
    const add = (id) => { if (out.indexOf(id) < 0) out.push(id); };
    const R2 = [
      [/쌓기나무|공간과 입체/, ['cubes']], [/비례배분|비와 비율|비율|백분율/, ['ratio_bar']], [/원의 넓이|원주|원주율/, ['circle_unroll']],
      [/부피|겉넓이|직육면체/, ['volume_box']], [/분수의 나눗셈|소수의 나눗셈/, ['number_cards']], [/그래프/, ['chart_build']],
      [/산과 염기|지시약|용액/, ['indicator_lab']], [/빠르기|속력|운동/, ['motion_race']], [/식물|뿌리|줄기|잎|꽃/, ['plant_flow', 'label_image']],
      [/자전|공전|낮과 밤|별자리|지구와 달/, ['earth_orbit']], [/계절|태양 고도|그림자/, ['sun_angle']], [/연소|불을 끄|불이 타|불을 붙|소화기|소화 방법|불을 끈/, ['burn_lab']],
      [/전기|회로|전자석|전구/, ['circuit']], [/위치|어디에 있|대륙|대양|여러 나라/, ['world_map', 'globe']], [/나라별|국가별/, ['choropleth']], [/기후 그래프|기온과 강수량|기후의 특징/, ['climate_chart']],
      [/민주|역사|발전 과정|정치 발전/, ['timeline']], [/선거|투표|대표/, ['election', 'vote']], [/경제|시장|가격|수요|공급/, ['market']],
      [/독도|영토/, ['dokdo_map']], [/인구/, ['pyramid']], [/지구촌 문제|환경 문제|원인과 결과|해결 방안|해결 방법/, ['cause_effect', 'mindmap']],
      [/토론|논설|주장|근거/, ['debate_scale']], [/인물 관계|인물의 관계|등장인물/, ['character_map']], [/이야기의 흐름|이야기 구조|소설|발단/, ['story_arc']],
      [/비유|낱말|속담|관용/, ['flip_cards']], [/순서대로|순서를|절차/, ['order_cards']], [/비교|공통점|차이점|각기둥과 각뿔/, ['venn']],
      [/원기둥|원뿔|각뿔|구의|우리 몸|소화 기관|호흡 기관/, ['label_image']], [/음악|박자|장단|리듬/, ['beat']], [/생각 모으기|브레인스토밍|의견/, ['idea_board']],
    ];
    R2.forEach(([re, ids]) => { if (re.test(t)) ids.forEach(add); });
    return out.slice(0, 3);
  }

  const api = { SPEC, CATALOG, ICONS, R, css, runtime, demo, recommend };
  root.LexioToolsMore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
