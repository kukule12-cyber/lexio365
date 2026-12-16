/* 렉시오 365 · 교사용 화면
 * 버전: 1.16.0
 * 제작자: 김동규 (kukule12@gmail.com) · © 2026 김동규. All rights reserved.
 * 화면 틀은 스콜라 365(v1.6.1)와 같아요: 왼쪽 메뉴, 위쪽 찾기 줄, 시계·날씨 첫 화면, 휴대폰 아래 메뉴 줄.
 * 서버 주소가 없으면 시험 모드로 돌아요(예시 수업 1개, 이 기기에만 저장).
 * 1.16.0: 국어 6-1·6-2 지도서(가·나, 독서·매체 단원 포함)를 단원·차시별로 넣었어요.
 * 1.15.0: 차시별 지도서로 여는 방식을 확정했어요.
 * 1.14.2: 차시 파일을 통째로 받은 뒤 쪽을 그릴 때 다시 조각으로 받지 않게 고쳤어요. 여는 시간도 보여 줘요.
 * 1.14.1: 앞뒤 차시를 미리 받아 둬요.
 * 1.14.0: 지도서 PDF를 차시별 파일(guide-lessons.js)로 열고, 파일을 한 번에 통째로 받아요. 서버 요청이 1번이라 훨씬 빨라요.
 * 1.13.1: 단원별 파일은 빠르게 열리게 정리(선형화)해 두고, 열 때 쪽 나무 새로 달기를 건너뛰어요. 파일 크기가 바뀌면 옛 조각을 버려요.
 * 1.13.0: 지도서 PDF를 합본 대신 단원별 파일(드라이브 '6학년 지도서(단원별)', guide-units.js)에서 열어요. 단원 파일이 작아 처음 여는 속도가 빨라져요.
 *         단원 파일을 못 받으면(서버가 아직 단원별 폴더를 허용하지 않으면) 예전처럼 합본으로 열어요. 글 보기는 그대로 합본 기준이에요.
 * 1.12.1: 지도서 PDF를 열 때 첫 조각이 비어서 파일 전체를 다시 받던 것을 고쳤어요(처음 조각은 복사해서 넘겨요).
 * 1.12.0: 지도서 PDF를 빠르게 열어요. 합본처럼 쪽이 많은 PDF는 쪽을 찾느라 조각을 수백 번 차례로 받았는데,
 *         새 쪽 나무를 붙여서 그 차시 둘레만 받아요(원래 파일은 그대로, 안 되면 예전 방식으로).
 * 1.11.2: 이 기기에 모아 둔 지도서 조각으로 열 때 PDF 크기를 못 찾던 문제를 고쳤어요.
 * 1.11.1: 넓은 화면에서 크게 보기가 한 단계씩 자연스럽게 커져요, 지금 있는 곳(맨 끝 위치 표시)은 누르는 버튼이 아니에요, 전체 화면의 '더 보기' 버튼 글씨가 잘 보여요.
 * 1.11.0: 렉시오 중심을 '지도서 보기'로: 교과서 표지 → 단원 → 차시를 고르면 드라이브 '6학년 지도서' 합본 PDF에서 그 차시 쪽이 바로 보여요.
 *         PDF로 보기·글로 보기 선택, 크게·작게, 앞뒤 차시, 전체 화면. 쪽 번호는 guide-pages.js(선생님 시트 + 지도서 글로 맞춤).
 *         PDF는 서버(1.7.0 guidePdf)가 2MB씩 잘라 보내고 이 기기에 모아 둬요. 슬라이드 만들기는 지우지 않고 설정의 스위치로 숨겼어요.
 * 1.3.0: 스콜라 365와 같은 회원가입·로그인, 오른쪽 위 내 정보.
 * 1.3.1: 캐릭터 칸을 템플릿 칸과 같은 사각형으로.
 * 1.3.2: 올린 템플릿 표지 썸네일·크게 보기, 도구함 화면, 수업안 추천 도구 바꾸기, 꼬릿말 가운데.
 * 1.5.5: 오른쪽 위 이름이 '? 선생님'으로 나오던 것 고침(서버 'me' 응답 모양), '다시 짜기·다시 만들기' 아이콘을 두 화살표로.
 * 1.6.1: 'AI 없이 만들기' 뼈대에 지도서에서 뽑은 학습 목표·주요 활동을 넣어요(lesson-data.js, 시트 H·I칸). 지금은 수학 6-2 6단원만 있어요.
 * 1.6.0: 선생님이 손으로 고치는 기능. 흰 바탕 기본 템플릿 3가지(깔끔한 파랑·연두 띠·주황 테두리, 글씨체 포함), 크게 보기·수업함의 '직접 고치기'(글자 고치기·옮기기·크기,
 *        도구 옮기기·크기, 가로·세로 화면 따로 기억), 'AI 없이 만들기'(단원·차시 이름으로 뼈대), 중간 저장(자동 저장 + 버튼, 서버 1.6.7이면 다른 기기에서도 이어서).
 * 1.5.12: 슬라이드 겹침 고침(쪽 번호와 닫기 버튼, 표지 제목 크기·사진 출처, 투표 칸·−/+ 크기, 분류 카드가 칸을 덮던 것), 글이 넘치면 그 장 글자를 줄여 맞춤,
 *         다른 수업에 원뿔 안내·장면·예시 도구 글이 섞이던 것 뺌.
 * 1.5.11: 새 수업 1단계 차시 칸에 'N차시 · 차시 이름'(선생님 시트 6학년_단원차시_목록을 앱에 넣음, lesson-data.js). 국어는 아직 없음.
 * 1.5.10: '수업안 짜기'를 누르면 지난 시간·안내를 보여 주고, 서버가 6분 안에 답이 없거나 실패하면 이유를 버튼 아래에 남기고 버튼을 되살림.
 * 1.5.9: 새 수업 1단계 차시 칸에 차시 이름이 없을 때(그 단원 지도서 글을 아직 준비 안 함) 이유와 '지도서 글 준비' 바로 가기를 보여 줌.
 * 1.5.8: '동작 줄이기'가 켜진 기기에서도 여는 화면의 전체 움직임(점이 돌며 고리 그리기 → 판 → 불 → 글자)이 나오게 고침.
 * 1.5.7: 앱을 열 때마다 여는 화면(로딩 움직임)이 나오게 고침. 전에는 한 창에서 한 번만, '동작 줄이기'면 아예 안 나왔어요.
 * 1.5.6: 사회 등 다른 과목 수업에 원뿔 캐릭터·원뿔 도식이 나오던 것 고침(원뿔 차시에만), 글 카드 분류, 사진(사례 칸 빠짐 고침 + 키 없을 때 Openverse), 타이머 같은 진행용 도구를 자동으로 넣지 않기, 도구 화면 겹침 고침.
 * 1.5.4: 설정 아이콘을 톱니바퀴로(해 모양으로 보이던 것).
 * 1.5.3: 서버가 Claude 또는 Gemini를 쓰게 바뀌어 이용약관 제4조와 연결 확인 문구를 맞춤.
 * 1.5.2: 서버(앱스 스크립트) 주소를 앱에 넣어 선생님마다 따로 넣지 않아도 되게.
 * 1.5.1: 정식 배포(Netlify). 세로 휴대폰에서 슬라이드·도구 미리보기가 너무 작아지지 않게, 크게 보기 닫기 단추와 쪽 번호가 겹치지 않게.
 * 1.5.0: 그래프 도구를 막대·꺾은선·원·띠·그림 그래프로 바꿔 보기, 도구함 써 보기 화면 맨 위 과목·단원 줄 없앰, 올린 템플릿 썸네일·크게 보기를 선명하게(여러 단계로 줄이기, 960×540)
 * 1.4.0: 준비 중이던 수업 도구 36가지를 모두 만듦(6-1·6-2 수학·과학·사회·국어·음악·공통), 세계지도 자료(geo-data.js).
 */
{
const APP_VERSION = '1.16.0';
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clone = (o) => JSON.parse(JSON.stringify(o));
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- 아이콘 (스콜라와 같은 선 아이콘) ---------- */
const P = {
  home: '<path d="M3.5 10.5 12 4l8.5 6.5"/><path d="M5.5 9v10.5h13V9"/><path d="M10 19.5v-5h4v5"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  folder: '<path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
  star: '<path d="M12 3.8l2.5 5.1 5.6.8-4.05 3.95.96 5.6L12 16.6l-5 2.65.96-5.6L3.9 9.7l5.6-.8z"/>',
  gear: '<path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/>', /* 톱니바퀴 (1.5.4: 해 모양으로 보이던 것 고침) */
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4"/>',
  info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5M12 8h.01"/>',
  book: '<path d="M4.5 5.5c2.8-1 5.3-.8 7.5.8 2.2-1.6 4.7-1.8 7.5-.8v13c-2.8-1-5.3-.8-7.5.8-2.2-1.6-4.7-1.8-7.5-.8z"/><path d="M12 6.3v13"/>',
  grid: '<rect x="4" y="4" width="7" height="7" rx="1.8"/><rect x="13" y="4" width="7" height="7" rx="1.8"/><rect x="4" y="13" width="7" height="7" rx="1.8"/><rect x="13" y="13" width="7" height="7" rx="1.8"/>',
  clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  next: '<path d="M9.5 5.5 16 12l-6.5 6.5"/>',
  back: '<path d="M14.5 5.5 8 12l6.5 6.5"/>',
  reset: '<path d="M3.5 12a8.5 8.5 0 0 1 14.5-6l2.5 2.5"/><path d="M20.5 3.5v5h-5"/><path d="M20.5 12A8.5 8.5 0 0 1 6 18l-2.5-2.5"/><path d="M3.5 20.5v-5h5"/>', /* 다시 하기: 두 화살표 (1.5.5: 빈 동그라미처럼 보이던 것 고침) */
  slides: '<rect x="3.5" y="4.5" width="17" height="12" rx="2"/><path d="M12 16.5V20M8.5 20h7"/>',
  doc: '<path d="M6 3.5h12v17H6z"/><path d="M9 8h6M9 11.5h6M9 15h3.5"/>',
  chat: '<path d="M5 5.5h14v10H10l-4 3.5v-3.5H5z"/>',
  hand: '<path d="M9 11.5V5.5a1.5 1.5 0 0 1 3 0v5.5M12 10a1.5 1.5 0 0 1 3 0v1.5M15 11a1.5 1.5 0 0 1 3 0v3a6 6 0 0 1-6 6h-.5a6 6 0 0 1-4.7-2.3L4.6 15.4a1.5 1.5 0 0 1 2.3-1.9L9 15.5"/>',
  image: '<rect x="3.5" y="5" width="17" height="14" rx="2.5"/><circle cx="9" cy="10" r="1.6"/><path d="m4 17 4.5-4.5 3.5 3.5 2.5-2.5L20 18"/>',
  spark: '<path d="M12 3.5v4M12 16.5v4M3.5 12h4M16.5 12h4M6 6l2.6 2.6M15.4 15.4 18 18M6 18l2.6-2.6M15.4 8.6 18 6"/>',
  full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
  print: '<path d="M7 9V3.5h10V9"/><rect x="3.5" y="9" width="17" height="8" rx="2"/><path d="M7 14h10v6.5H7z"/>',
  check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  minus: '<path d="M5 12h14"/>',
  up: '<path d="M12 19V5M6.5 10.5 12 5l5.5 5.5"/>',
  dn: '<path d="M12 5v14M6.5 13.5 12 19l5.5-5.5"/>',
  drop: '<path d="M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5z"/>',
  user: '<circle cx="12" cy="8.5" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/>',
  upload: '<path d="M12 15.5V4.5M7.5 9 12 4.5 16.5 9"/><path d="M4.5 15v3.5a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V15"/>',
  trash: '<path d="M4.5 7h15M9.5 7V4.5h5V7M6.5 7l1 13h9l1-13"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 8.7-8.7M16.5 6.5l2 2M14 9l2 2"/>',
  edit: '<path d="M4.5 19.5h4l10-10-4-4-10 10z"/><path d="m13 7 4 4"/>',
  zoom: '<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4 4M11 8.3v5.4M8.3 11h5.4"/>',
  tool: '<rect x="3.5" y="8" width="17" height="11.5" rx="2"/><path d="M9 8V5.5h6V8M3.5 13h17M10.5 13v2h3v-2"/>',
  play: '<path d="M8 5.5v13l10.5-6.5z"/>',
  save: '<path d="M5 4h11l3 3v13H5z"/><path d="M8 4v5h7V4"/><path d="M8 20v-6h8v6"/>',
  logout: '<path d="M14 4.5h4a1.5 1.5 0 0 1 1.5 1.5v12a1.5 1.5 0 0 1-1.5 1.5h-4"/><path d="M10 16.5 5.5 12 10 7.5M5.5 12h10"/>',
};
const icon = (n) => `<svg class="ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[n] || ''}</svg>`;
let logoN = 0;
/* 받침에 따라 '로'·'으로' (ㄹ 받침은 '로') */
function josaRo(w) { const c = String(w).trim().slice(-1).charCodeAt(0); if (c >= 0xAC00 && c <= 0xD7A3) { const j = (c - 0xAC00) % 28; return j === 0 || j === 8 ? '로' : '으로'; } return /[0-9]$/.test(w) ? (/[136780]$/.test(w) ? '으로' : '로') : '로'; }
function LOGO() {
  const id = 'lxg' + (++logoN);
  return `<svg viewBox="0 0 100 100" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3CC79D"/><stop offset="1" stop-color="#0B6E55"/></linearGradient></defs><rect width="100" height="100" rx="22.46" fill="url(#${id})"/><g transform="translate(19 19) scale(.62)" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round"><path d="M81.51 44.44A32 32 0 0 1 64.03 78.76"/><path d="M45.55 81.69A32 32 0 0 1 18.31 54.45"/><path d="M21.24 35.97A32 32 0 0 1 55.56 18.49"/></g><circle cx="64.03" cy="35.97" r="4.71" fill="#D9F99D"/></svg>`;
}
function paintIcons(root = document) {
  $$('[data-logo]', root).forEach((el) => { el.outerHTML = LOGO(); });
  $$('[data-i]', root).forEach((el) => { el.outerHTML = icon(el.dataset.i); });
}
paintIcons();

/* 글자 + 아이콘 버튼 → 아이콘만 (스콜라와 같음). 강조(.acc)·.keep 버튼은 글자를 둠 */
function iconize(root = document) {
  $$('button.btn', root).forEach((b) => {
    if (b.classList.contains('acc') || b.classList.contains('keep') || b.classList.contains('icon') || b.classList.contains('iz')) return;
    if (!b.querySelector(':scope > svg')) return;
    const t = b.textContent.replace(/\s+/g, ' ').trim(); if (!t) return;
    b.classList.add('iz'); b.title = t; b.setAttribute('aria-label', t);
  });
}

/* ---------- 저장 ---------- */
const mem = {};
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return k in mem ? mem[k] : d; } },
  set(k, v) { mem[k] = v; try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
};
const settings = Object.assign({ url: '', classSize: 18 }, store.get('lexio-settings', {}));
delete settings.token; // 1.2.x의 '접속 토큰'은 로그인으로 바뀌었어요
/* 배포할 때 index.html의 LEXIO_CONFIG.api에 서버 주소를 넣어 두면 선생님들이 따로 넣지 않아도 돼요 */
/* 1.11.0 점검용: 주소에 ?guidetest=1 이 있으면 서버 없이 시험용 PDF(dev/test-guide.pdf)로 지도서 화면을 보여 줘요(저장 안 함) */
const GD_TEST = /[?&]guidetest=1(&|$)/.test(location.search);
if (GD_TEST) { // 점검 때만: 오류를 화면 밖 숨은 칸에 적어 두어 점검 도구가 읽을 수 있게
  const gdErr = (m) => { let el = document.getElementById('gdErrLog'); if (!el) { el = document.createElement('pre'); el.id = 'gdErrLog'; el.setAttribute('aria-label', '점검 오류'); el.style.cssText = 'position:fixed;left:-9999px;top:0;width:1px;height:1px;overflow:hidden'; document.body.appendChild(el); } el.textContent += m + '\n'; };
  window.addEventListener('error', (e) => gdErr('error: ' + (e.message || (e.target && (e.target.src || e.target.href)) || '?')), true);
  window.addEventListener('unhandledrejection', (e) => gdErr('promise: ' + ((e.reason && (e.reason.stack || e.reason.message)) || e.reason)));
  const ce = console.error.bind(console), cw = console.warn.bind(console);
  console.error = (...a) => { gdErr('console.error: ' + a.map(String).join(' ')); ce(...a); };
  console.warn = (...a) => { gdErr('console.warn: ' + a.map(String).join(' ')); cw(...a); };
}
if (!GD_TEST && !settings.url && window.LEXIO_CONFIG && /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(window.LEXIO_CONFIG.api || '')) settings.url = window.LEXIO_CONFIG.api;
if (GD_TEST) settings.url = '';

/* ---------- 교과서 (표지 사진: covers/*.jpg) ---------- */
const SUBJECT_COLOR = { 국어: '#FF6B00', 수학: '#3182F6', 사회: '#03B26C', 과학: '#7C5CFF', 도덕: '#E5484D', 영어: '#0EA5E9', 음악: '#D946EF', 미술: '#F59E0B', 체육: '#16A34A', 실과: '#0D9488' };
const BOOKS = [
  { id: 'kor-1a', subj: '국어', sem: 1, name: '국어 6-1 가' }, { id: 'kor-1b', subj: '국어', sem: 1, name: '국어 6-1 나' },
  { id: 'kor-2a', subj: '국어', sem: 2, name: '국어 6-2 가' }, { id: 'kor-2b', subj: '국어', sem: 2, name: '국어 6-2 나' },
  { id: 'math-1', subj: '수학', sem: 1, name: '수학 6-1' }, { id: 'math-2', subj: '수학', sem: 2, name: '수학 6-2', guide: 'math-6-2' },
  { id: 'soc-1', subj: '사회', sem: 1, name: '사회 6-1' }, { id: 'soc-2', subj: '사회', sem: 2, name: '사회 6-2', guide: 'soc-6-2' },
  { id: 'sci-1', subj: '과학', sem: 1, name: '과학 6-1' }, { id: 'sci-2', subj: '과학', sem: 2, name: '과학 6-2', guide: 'sci-6-2' },
  { id: 'moral', subj: '도덕', sem: 0, name: '도덕' }, { id: 'eng', subj: '영어', sem: 0, name: '영어' },
  { id: 'music', subj: '음악', sem: 0, name: '음악' }, { id: 'art', subj: '미술', sem: 0, name: '미술' },
  { id: 'pe', subj: '체육', sem: 0, name: '체육' }, { id: 'prac', subj: '실과', sem: 0, name: '실과' },
  { id: 'mathw-1', subj: '수학', sem: 1, name: '수학 익힘 6-1', extra: true }, { id: 'mathw-2', subj: '수학', sem: 2, name: '수학 익힘 6-2', extra: true },
  { id: 'scibook-1', subj: '과학', sem: 1, name: '실험 관찰 6-1', extra: true }, { id: 'scibook-2', subj: '과학', sem: 2, name: '실험 관찰 6-2', extra: true },
  { id: 'socatlas', subj: '사회', sem: 0, name: '사회과부도', extra: true },
];
const bookById = (id) => BOOKS.find((b) => b.id === id);
const cover = (id) => `covers/${id}.jpg`;
const thisSem = () => { const m = new Date().getMonth() + 1; return m >= 3 && m <= 8 ? 1 : 2; };

/* 지도서 단원 (드라이브 '6학년 지도서/목록.md'과 같음: 번호, 이름, 합본 PDF 시작 쪽, 쪽수, 학기) */
const R = (rows) => rows.map(([no, name, start, pages, sm]) => ({ no, name, start, pages, sem: sm || 0 }));
const UNIT_DATA = {
  'math-1': R([[1, '분수의 나눗셈', 1, 44], [2, '각기둥과 각뿔', 45, 48], [3, '소수의 나눗셈', 93, 52], [4, '비와 비율', 145, 48], [5, '여러 가지 그래프', 193, 46], [6, '직육면체의 부피와 겉넓이', 239, 44], [7, '창의 프로젝트', 283, 14]]),
  'math-2': R([[1, '분수의 나눗셈', 1, 48], [2, '소수의 나눗셈', 49, 48], [3, '공간과 입체', 97, 44], [4, '비례식과 비례 배분', 141, 48], [5, '원의 둘레와 넓이', 189, 48], [6, '원기둥, 원뿔, 구', 237, 42], [7, '창의 프로젝트', 279, 14]]),
  'soc-1': R([[1, '평화 통일을 위한 노력, 민주화와 산업화', 1, 100], [2, '민주주의와 시민 참여', 101, 146], [3, '지구, 대륙, 그리고 국가들', 247, 94]]),
  'soc-2': R([[1, '세계의 자연환경', 1, 104], [2, '시장 경제와 국가 간 거래', 105, 140], [3, '지구촌 사람들', 245, 94], [4, '보완. 독도', 339, 48]]),
  'sci-1': R([[1, '안전하게 탐구하기', 1, 4], [2, '산과 염기', 5, 76], [3, '물체의 운동', 81, 78], [4, '식물의 구조와 기능', 159, 82], [5, '지구의 운동', 241, 72]]),
  'sci-2': R([[1, '안전하게 탐구하기', 1, 4], [2, '계절의 변화', 5, 76], [3, '물질의 연소', 81, 74], [4, '전기의 이용', 155, 76], [5, '과학과 나의 진로', 231, 66]]),
  moral: R([[1, '나는 꿈 요리사', 115, 30, 1], [2, '다름을 존중하는 우리', 145, 26, 1], [3, '인공지능 로봇 그리고 나', 171, 28, 1], [4, '인공지능으로 일하는 미래', 199, 28, 1],
    [5, '통일 한반도의 어느 날', 227, 28, 2], [6, '사랑, 우리를 넘어 세계로', 255, 28, 2], [7, '우리 모두의 미래를 위한 선택', 283, 28, 2], [8, '우리가 꿈꾸는 세상을 위하여', 311, 26, 2]]),
  prac: R([[1, '가정생활과 진로', 1, 34], [2, '농업 활동과 미래', 35, 28], [3, '지속 가능한 선택', 63, 26], [4, '발명과 특허', 89, 36], [5, '생활 속 인공지능', 125, 28], [6, '식생활과 의생활', 153, 44], [7, '로봇과 융합 기술', 197, 32]]),
  pe: R([[1, '운동', 1, 46], [2, '스포츠', 47, 122], [3, '표현', 169, 77]]),
  music: R([[1, '우리, 푸르고 아름답다', 1, 48], [2, '손, 함께 잡으면 멀리 갈 수 있다', 49, 50], [3, '기쁨, 온 우주가 노래하고 춤춘다', 99, 52], [4, '꿈, 정해지지 않아 무엇이든 될 수 있다', 151, 46]]),
  art: R([[1, '하나로 어디까지', 1, 10], [2, '재미를 한 땀 한 땀', 11, 12], [3, '지구 나로부터', 23, 12], [4, '풍경에 풍덩', 35, 12], [5, '획을 따라 피어나다', 47, 16], [6, '내 마음이 보이니', 63, 12], [7, '살아나는 입체', 75, 15],
    [8, '그동안 놓쳤던 이야기', 90, 12], [9, '영감 툭 생각 팡', 102, 12], [10, '지붕 없어도 미술관', 114, 12], [11, '색다르게 찍어', 126, 12], [12, '예술적 정리', 138, 12], [13, '참지 마 참여', 150, 11]]),
  eng: R([[1, '1. What Grade Are You In?', 1, 32], [2, '2. What Do You Want to Be?', 33, 32], [3, '3. When Is the Field Trip?', 65, 32], [4, 'Around the World 1', 97, 2], [5, 'Digital World 1', 99, 2],
    [6, '5. He Has Short Curly Hair', 101, 32], [7, '6. How Often Do You Exercise?', 133, 32], [8, "7. I'm Going to Go on a Trip", 165, 32], [9, 'Around the World 2', 197, 2], [10, 'Digital World 2', 199, 2],
    [11, 'Wrap Up 1', 201, 6], [12, '10. What Season Do You Like?', 207, 32], [13, "11. I'm Faster Than You", 239, 32], [14, '12. How Can I Get to the Museum?', 271, 32], [15, 'Around the World 3', 303, 2],
    [16, 'Digital World 3', 305, 2], [17, "14. I'd Like to Have the Fruit Salad", 307, 32], [18, '15. Do You Know About Songpyeon?', 339, 32], [19, '16. We Should Save the World', 371, 32],
    [20, 'Around the World 4', 403, 2], [21, 'Digital World 4', 405, 2], [22, 'Wrap Up 2', 407, 6]]),
};
/* 시험판 예시 수업(수학 6-2 6단원 5차시)의 차시 목록 */
UNIT_DATA['math-2'][5].lessons = ['단원 도입', '원기둥을 알아볼까요', '원기둥의 전개도를 알아볼까요', '원기둥의 전개도를 그려 볼까요', '원뿔을 알아볼까요', '구를 알아볼까요', '여러 가지 입체도형을 비교해 볼까요', '얼마나 알고 있나요', '탐구 수학'];
const plainUnits = () => Array.from({ length: 6 }, (_, i) => ({ no: i + 1, name: `${i + 1}단원` }));
let liveGuides = null; // 서버에 연결하면 드라이브 '6학년 지도서' 폴더의 합본 PDF 목록
/* 지도서 파일 이름 → 교과서 (예: '6-2_수학_지도서_합본.pdf' → math-2, '공통_도덕_지도서_합본.pdf' → moral) */
function bookOfName(name) {
  const n = name.replace(/\s+/g, '');
  const sem = /6[-_]1|1학기/.test(n) ? 1 : /6[-_]2|2학기/.test(n) ? 2 : 0;
  if (/익힘/.test(n)) return sem ? `mathw-${sem}` : '';
  if (/실험관찰/.test(n)) return sem ? `scibook-${sem}` : '';
  if (/부도/.test(n)) return 'socatlas';
  const map = { 국어: 'kor', 수학: 'math', 사회: 'soc', 과학: 'sci' };
  const subj = Object.keys(map).find((k) => n.indexOf(k) >= 0);
  if (subj) {
    if (!sem) return '';
    if (subj === '국어') return `kor-${sem}${/나/.test(n.replace(/국어|지도서|교사용/g, '')) ? 'b' : 'a'}`;
    return `${map[subj]}-${sem}`;
  }
  const one = { 도덕: 'moral', 영어: 'eng', 음악: 'music', 미술: 'art', 체육: 'pe', 실과: 'prac' };
  const k = Object.keys(one).find((x) => n.indexOf(x) >= 0);
  return k ? one[k] : '';
}
function guideFromFile(f) {
  const book = bookOfName(f.name), b = bookById(book);
  return { id: f.id, fileId: f.id, book, subject: b ? b.subj : '', title: f.name.replace(/\.pdf$/i, '').replace(/_/g, ' '), sizeMB: f.sizeMB,
    units: f.units && f.units.length ? f.units : (UNIT_DATA[book] || plainUnits()), ready: f.ready || [], lessons: f.lessons || {} };
}
/* 교과서마다 지도서: 드라이브에 있으면 그 파일, 없으면 단원 목록만(지도서 글 없이 교과서 기준으로 만들어요) */
function guideOf(bookId) {
  const b = bookById(bookId); if (!b) return null;
  const live = liveGuides && liveGuides.find((g) => g.book === bookId);
  if (live) return live;
  const units = (UNIT_DATA[bookId] || plainUnits()).filter((u) => !u.sem || !b.sem || u.sem === b.sem);
  return { id: b.id, book: b.id, subject: b.subj, title: b.name + ' 지도서', units, fileId: '', noGuide: api.live(), sample: bookId === 'math-2', ready: [], lessons: {} };
}
function lessonsOf(u, g) {
  if (u.lessons) return u.lessons;
  const live = g && g.lessons && g.lessons[u.no];
  if (live && live.length) return live;
  return Array.from({ length: 8 }, (_, i) => `${i + 1}차시`);
}
/* 1.5.11: 선생님 시트(6학년_단원차시_목록)의 차시 이름. 단원은 이름으로 맞춰요(과학·영어는 시트와 앱의 단원 번호가 달라서). 국어는 아직 없음 */
const normName = (s) => String(s || '').replace(/^\s*\d+\.\s*/, '').replace(/[\s?.!,'’·]/g, '').toLowerCase();
function staticLessons(u, g) {
  const list = u && g && (window.LESSON_DATA || {})[g.book || g.id];
  if (!list) return null;
  const k = normName(u.name), su = list.find((x) => normName(x.name) === k);
  if (!su || !su.lessons.length) return null;
  const out = []; let next = 1;
  su.lessons.forEach(([r, t, goals, acts]) => {
    const a = String(r).split('~').map((x) => parseInt(x, 10)).filter((x) => x > 0);
    if (!a.length) return;
    const from = a[0], to = Math.max(from, a[a.length - 1]);
    for (; next < from; next++) out.push({ n: next, r: String(next), t: '' }); /* 시트에 없는 차시는 번호만 */
    if (out.some((x) => x.n === from)) return;
    out.push({ n: from, r: to > from ? `${from}~${to}` : String(from), t: String(t || ''), goals: goals || [], acts: acts || [] });
    next = Math.max(next, to + 1);
  });
  return out.length ? out : null;
}
/* 차시 칸 항목: { n: 차시 번호, r: '5~6'처럼 보이는 차시, t: 차시 이름(없으면 ''), goals·acts: 지도서에서 뽑은 학습 목표·주요 활동(1.6.1, 없으면 []) } */
function lessonItems(u, g) {
  return staticLessons(u, g) || lessonsOf(u, g).map((t, i) => ({ n: i + 1, r: String(i + 1), t: /^\d+차시$/.test(t) ? '' : t }));
}
const shortTitle = (t, n = 26) => (t.length > n ? t.slice(0, n - 1).trimEnd() + '…' : t);

/* ---------- 로그인 정보 (유지하면 이 기기, 아니면 이 창에만) ---------- */
const AUTH_K = 'lexio-auth';
let sessMem = null;
const sess = {
  get() {
    let v = null;
    try { v = JSON.parse(sessionStorage.getItem(AUTH_K) || 'null'); } catch (e) { v = sessMem; }
    v = v || store.get(AUTH_K, null);
    return v && v.token && v.me && (v.srv || '') === (settings.url || '') ? v : null;
  },
  set(v, keep) {
    const cur = keep == null ? !!store.get(AUTH_K, null) : keep;
    this.clear();
    if (cur) store.set(AUTH_K, v);
    else { sessMem = v; try { sessionStorage.setItem(AUTH_K, JSON.stringify(v)); } catch (e) {} }
  },
  clear() { sessMem = null; try { sessionStorage.removeItem(AUTH_K); } catch (e) {} store.set(AUTH_K, null); },
};
const me = () => { const m = (sess.get() || {}).me || null; return m && m.me && !m.name ? m.me : m; }; // 1.5.4 이전에 잘못 저장된 모양도 읽어요

/* ---------- 서버 연결 ---------- */
const API_LIMIT_MS = 345000; // 구글 앱스 스크립트 웹 앱 한계(6분)보다 조금 짧게
const api = {
  live() { return !!settings.url; },
  async call(action, data) {
    const s = sess.get();
    /* 1.5.10: 구글 서버는 한 번에 6분까지만 일해요. 그보다 오래 답이 없으면 기다리지 않고 이유를 알려 줘요 */
    const ctl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctl ? setTimeout(() => ctl.abort(), API_LIMIT_MS) : 0;
    let res, raw;
    try {
      res = await fetch(settings.url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // 미리 묻는 요청(CORS) 없이 보내려고 text/plain
        body: JSON.stringify(Object.assign({ action, token: s ? s.token : '' }, data || {})),
        signal: ctl ? ctl.signal : undefined,
      });
      raw = await res.text();
    } catch (e) {
      if (e && e.name === 'AbortError') throw new Error('6분이 지나도 서버 답이 오지 않았어요. AI가 바쁜 것 같아요. 잠시 뒤 다시 눌러 주세요.');
      throw new Error('서버에 연결하지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요. 화면이 꺼지거나 다른 앱으로 넘어가면 끊길 수 있어요.');
    } finally { clearTimeout(timer); }
    let out;
    try { out = JSON.parse(raw); } catch (e) { throw new Error('서버가 시간 안에 일을 끝내지 못했어요(구글 서버는 한 번에 6분까지). 다시 눌러 주세요.'); }
    if (!out.ok) {
      if (out.auth && action !== 'login' && action !== 'signup') authLost();
      throw new Error(out.error || '서버에서 문제가 생겼어요');
    }
    return out.data;
  },
};

/* ---------- 시험 모드 회원 (이 브라우저에만 · 가입 코드 1234) ---------- */
async function sha(t) {
  t = 'lexio365:' + t;
  try {
    const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t));
    return Array.from(new Uint8Array(b)).map((x) => x.toString(16).padStart(2, '0')).join('');
  } catch (e) { let h = 2166136261; for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return 'f' + h.toString(16); }
}
const localAcc = {
  async db() { const d = store.get('lexio-users', null) || { list: [] }; if (!d.join) d.join = await sha('join:1234'); return d; },
  save(d) { store.set('lexio-users', d); },
  pub(u) { return { id: u.id, loginId: u.loginId, name: u.name, admin: !!u.admin, createdAt: u.createdAt, lastLogin: u.lastLogin }; },
  async signup(v) {
    const d = await this.db();
    if ((await sha('join:' + String(v.joinCode || '').trim())) !== d.join) throw new Error('가입 코드가 맞지 않아요. 시험 모드의 가입 코드는 1234예요.');
    const loginId = String(v.loginId || '').trim().toLowerCase(), name = String(v.name || '').trim(), pw = String(v.password || '');
    if (!/^[^\s]{2,20}$/.test(loginId)) throw new Error('아이디는 띄어쓰기 없이 2~20자로 정해 주세요.');
    if (!name || name.length > 20) throw new Error('이름을 20자 안으로 적어 주세요.');
    if (pw.length < 4) throw new Error('비밀번호는 4자 이상으로 해 주세요.');
    if (d.list.some((u) => u.loginId === loginId)) throw new Error('이미 쓰고 있는 아이디예요. 다른 아이디를 정해 주세요.');
    const now = new Date().toISOString();
    const u = { id: 'u' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), loginId, name, pw: await sha('user:' + loginId + ':' + pw), admin: d.list.length === 0, createdAt: now, lastLogin: now };
    d.list.push(u); this.save(d);
    return { token: 'local.' + u.id, me: this.pub(u), first: u.admin };
  },
  async login(id, pw) {
    const d = await this.db(), loginId = String(id || '').trim().toLowerCase(), u = d.list.find((x) => x.loginId === loginId);
    if (!u || u.pw !== (await sha('user:' + loginId + ':' + pw))) throw new Error('아이디나 비밀번호가 맞지 않아요.');
    u.lastLogin = new Date().toISOString(); this.save(d);
    return { token: 'local.' + u.id, me: this.pub(u), joinDefault: u.admin && d.join === (await sha('join:1234')) };
  },
  async find() { const d = await this.db(), m = me(), u = m && d.list.find((x) => x.id === m.id); if (!u) throw new Error('회원 정보를 찾지 못했어요. 다시 로그인해 주세요.'); return { d, u }; },
  async updateMe(name) { const { d, u } = await this.find(); u.name = name; this.save(d); return this.pub(u); },
  async changePassword(cur, next) {
    const { d, u } = await this.find();
    if (u.pw !== (await sha('user:' + u.loginId + ':' + cur))) throw new Error('지금 비밀번호가 맞지 않아요.');
    u.pw = await sha('user:' + u.loginId + ':' + next); this.save(d); return { token: 'local.' + u.id };
  },
  async changeJoinCode(next) { const d = await this.db(); d.join = await sha('join:' + next); this.save(d); return { changed: true }; },
};
/* 서버든 시험 모드든 같은 모양으로 */
const Acc = {
  async signup(v, keep) { const r = api.live() ? await api.call('signup', v) : await localAcc.signup(v); sess.set({ token: r.token, me: r.me, srv: settings.url || '' }, keep); return r; },
  async login(id, pw, keep) { const r = api.live() ? await api.call('login', { loginId: id, password: pw }) : await localAcc.login(id, pw); sess.set({ token: r.token, me: r.me, srv: settings.url || '' }, keep); return r; },
  async updateMe(name) {
    name = String(name || '').trim();
    if (!name || name.length > 20) throw new Error('이름을 20자 안으로 적어 주세요.');
    const m = api.live() ? await api.call('updateMe', { name }) : await localAcc.updateMe(name);
    const s = sess.get(); if (s) sess.set(Object.assign(s, { me: m }));
    return m;
  },
  async changePassword(cur, next) {
    if (String(next || '').length < 4) throw new Error('새 비밀번호는 4자 이상으로 해 주세요.');
    const r = api.live() ? await api.call('changePassword', { current: cur, next }) : await localAcc.changePassword(cur, next);
    const s = sess.get(); if (s && r.token) sess.set(Object.assign(s, { token: r.token }));
    return r;
  },
  async changeJoinCode(next) {
    next = String(next || '').trim();
    if (next.length < 4) throw new Error('가입 코드는 4자 이상으로 해 주세요.');
    return api.live() ? api.call('changeJoinCode', { next }) : localAcc.changeJoinCode(next);
  },
  logout() { sess.clear(); },
};

/* ---------- 수업함·피드백 ---------- */
function seed() {
  if (store.get('lexio-seeded', false)) return;
  const L = clone(window.LEXIO_SAMPLE);
  store.set('lexio-lessons', [{ id: L.id, savedAt: '2026-12-12', sample: true, book: 'math-2', lesson: L }]);
  store.set('lexio-feedback', []);
  store.set('lexio-seeded', true);
}
const getLessons = () => store.get('lexio-lessons', []);
const getFeedback = () => store.get('lexio-feedback', []);
const fbOf = (id) => getFeedback().filter((f) => f.lessonId === id);
const bookOfItem = (it) => it.book || (it.sample ? 'math-2' : '');

/* ---------- 화면 전환 ---------- */
let view = 'home';
let dirty = false; // 만들기 중 입력이 있으면 true
function show(name, opt = {}) {
  /* 1.11.0: 슬라이드 만들기를 끄면(기본) 만들기·수업함·피드백 화면은 열지 않아요 */
  if (!slidesOn() && (name === 'make' || name === 'library' || name === 'feedback')) name = 'home';
  if (document.body.classList.contains('gd-full') && name !== 'guide') document.body.classList.remove('gd-full');
  view = name;
  document.body.classList.toggle('pg-home', name === 'home');
  $$('.view').forEach((v) => v.classList.toggle('on', v.id === 'v-' + name));
  $$('.nv[data-go], .tab').forEach((b) => b.classList.toggle('on', b.dataset.go === name));
  if (name === 'home') renderHome();
  if (name === 'library') renderLibrary();
  if (name === 'feedback') renderFeedback(opt.lessonId);
  if (name === 'tools') renderToolsView();
  if (name === 'guide') gdEnter(opt);
  if (name === 'make' && opt.reset) resetMake(opt.book, opt.unit);
  window.scrollTo({ top: 0, behavior: opt.instant ? 'auto' : 'smooth' });
  updateBadge();
}
function askLeave(then) {
  if (view !== 'make' || !dirty) return then();
  /* 1.6.0: 만들던 수업은 중간 저장해 두고 나가요. 나중에 '이어서 만들기'로 돌아와요 */
  if (planDraft || current || step === 1) {
    return saveDraftNow(false).then((ok) => { dirty = false; if (ok) toast('만들던 수업은 중간 저장해 두었어요'); then(); });
  }
  $('#cfTitle').textContent = '만들던 수업이 있어요';
  $('#cfText').textContent = '지금 나가면 고른 차시와 고친 내용이 사라져요.';
  $('#cfNo').textContent = '계속 만들기'; $('#cfYes').textContent = '나가기';
  openModal('#confirmModal');
  $('#cfYes').onclick = () => { closeModals(); dirty = false; then(); };
  $('#cfNo').onclick = closeModals;
}
document.addEventListener('click', (e) => {
  const bk = e.target.closest('[data-book]');
  if (bk) { const id = bk.dataset.book; return askLeave(() => show('make', { reset: true, book: id })); }
  const go = e.target.closest('[data-go]');
  if (!go) return;
  const to = go.dataset.go;
  if (to === view) return window.scrollTo({ top: 0, behavior: 'smooth' });
  askLeave(() => show(to, { reset: to === 'make' && view !== 'make' }));
});
const goHome = () => askLeave(() => { closeModals(); closeFull(); $('#libSearch').value = ''; libFilter = '전체'; show('home'); });
$('#brandBtn').addEventListener('click', goHome);
$('#brandTop').addEventListener('click', goHome);
window.addEventListener('scroll', () => $('#hdr').classList.toggle('scrolled', window.scrollY > 4), { passive: true });

/* ---------- 대화 상자 ---------- */
function openModal(sel) {
  $(sel).classList.add('open');
  const f = $(sel).querySelector('input:not([type=hidden]),select,textarea') || $(sel).querySelector('button');
  if (f) try { f.focus({ preventScroll: true }); } catch (e) {}
}
function closeModals() { $$('.ov.open').forEach((m) => m.classList.remove('open')); }
$$('.ov').forEach((m) => m.addEventListener('click', (e) => { if (e.target === m || e.target.closest('[data-close]')) m.classList.remove('open'); }));
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') { if (fullKind) return closeFull(); const top = $$('.ov.open').pop(); if (top) top.classList.remove('open'); return; }
  const typing = /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '');
  if (document.body.classList.contains('out')) return;
  if (((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) || (e.key === '/' && !typing && !$('.ov.open'))) { e.preventDefault(); openSearch(); }
});
$$('[data-terms]').forEach((b) => b.addEventListener('click', () => openModal('#termsModal')));
$('#footVer').textContent = 'v' + APP_VERSION;
document.querySelectorAll('.ver-txt').forEach((e) => { e.textContent = 'v' + APP_VERSION; });

let toastT;
function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2600); }

/* ---------- 설정 · 내 계정 ---------- */
const initial = (n) => esc(String(n || '?').trim().slice(-2));
function openSettings() {
  const m = me(), inApp = !!m;
  $('#setUrl').value = settings.url; $('#setSize').value = settings.classSize;
  $('#sizeFld').hidden = !inApp;
  $('#setMe').innerHTML = inApp ? `<div class="set-me"><span class="av-me big">${initial(m.name)}</span><span class="grow" style="min-width:0"><b>${esc(m.name)} 선생님</b><small class="muted">${esc(m.loginId || '')}${m.admin ? ' · 관리자' : ''} · ${api.live() ? '서버에 저장' : '시험 모드 · 이 브라우저에 저장'}</small></span>
    <span class="acts row"><button class="btn sm keep" id="stName">${icon('edit')}이름 바꾸기</button><button class="btn sm keep" id="stPw">${icon('key')}비밀번호 바꾸기</button>${m.admin ? `<button class="btn sm keep" id="stJoin">${icon('key')}가입 코드 바꾸기</button>` : ''}<button class="btn sm keep" id="stOut">${icon('logout')}로그아웃</button></span></div>` : '';
  if (inApp) {
    $('#stName').onclick = nameDlg; $('#stPw').onclick = pwDlg; $('#stOut').onclick = logoutDlg;
    if (m.admin) $('#stJoin').onclick = joinDlg;
  }
  $('#connState').textContent = api.live() ? '서버에 연결해서 써요' : '지금은 시험 모드예요';
  if (!inApp) $('#prepBox').hidden = true; else fillPrep();
  openModal('#setModal');
}
/* 작은 입력 창 하나로 이름·비밀번호·가입 코드를 바꿔요 */
function formDlg(title, html, okText, run) {
  $('#fmTitle').textContent = title; $('#fmBody').innerHTML = html; $('#fmMsg').textContent = '';
  $('#fmOk').textContent = okText; $('#fmOk').disabled = false;
  $('#fmForm').onsubmit = async (e) => {
    e.preventDefault(); $('#fmOk').disabled = true; $('#fmMsg').textContent = '';
    try { await run(); $('#formModal').classList.remove('open'); }
    catch (err) { $('#fmMsg').textContent = err.message || '하지 못했어요'; }
    $('#fmOk').disabled = false;
  };
  openModal('#formModal');
}
function nameDlg() {
  formDlg('이름 바꾸기', `<label class="fld"><span>이름</span><input class="inp" id="nmV" maxlength="20" value="${esc((me() || {}).name || '')}"></label>`, '저장', async () => {
    await Acc.updateMe($('#nmV').value); refreshAcct(); openSettings(); toast('이름을 바꿨어요');
  });
}
function pwDlg() {
  formDlg('비밀번호 바꾸기', `<label class="fld"><span>지금 비밀번호</span><input class="inp" type="password" id="pw0" autocomplete="current-password"></label><label class="fld"><span>새 비밀번호 (4자 이상)</span><input class="inp" type="password" id="pw1" autocomplete="new-password"></label><label class="fld"><span>한 번 더</span><input class="inp" type="password" id="pw2" autocomplete="new-password"></label>`, '바꾸기', async () => {
    if ($('#pw1').value !== $('#pw2').value) throw new Error('새 비밀번호가 서로 달라요.');
    await Acc.changePassword($('#pw0').value, $('#pw1').value); toast('비밀번호를 바꿨어요');
  });
}
function joinDlg() {
  formDlg('가입 코드 바꾸기', `<p class="muted">새로 가입하는 선생님이 넣는 학교 공통 코드예요. 이미 가입한 선생님은 그대로 들어올 수 있어요.</p><label class="fld"><span>새 가입 코드 (4자 이상)</span><input class="inp" type="password" id="jc1" autocomplete="off"></label><label class="fld"><span>한 번 더</span><input class="inp" type="password" id="jc2" autocomplete="off"></label>`, '바꾸기', async () => {
    if ($('#jc1').value.trim() !== $('#jc2').value.trim()) throw new Error('두 코드가 서로 달라요.');
    await Acc.changeJoinCode($('#jc1').value); toast('가입 코드를 바꿨어요');
  });
}
function logoutDlg() {
  $('#cfTitle').textContent = '로그아웃할까요?';
  $('#cfText').textContent = api.live() ? '만든 수업은 서버에 그대로 있어서 다시 로그인하면 볼 수 있어요.' : '시험 모드에서 만든 수업은 이 브라우저에 그대로 남아요.';
  $('#cfNo').textContent = '취소'; $('#cfYes').textContent = '로그아웃';
  openModal('#confirmModal');
  $('#cfNo').onclick = () => $('#confirmModal').classList.remove('open');
  $('#cfYes').onclick = () => { closeModals(); dirty = false; Acc.logout(); showLogin(); toast('로그아웃했어요'); };
}
/* 오른쪽 위 · 왼쪽 메뉴 아래에 로그인한 선생님 */
function refreshAcct() {
  const m = me(); const hb = $('#hdrMe');
  if (!m) { $('#sideAcct').innerHTML = ''; hb.hidden = true; return; }
  $('#sideAcct').innerHTML = `<button class="acct" data-act="settings" title="내 계정 · 설정"><span class="av-me">${initial(m.name)}</span><span class="grow" style="min-width:0"><b>${esc(m.name)} 선생님</b><small>${m.admin ? '관리자 · ' : ''}${api.live() ? '서버에 저장' : '시험 모드'}</small></span></button>`;
  hb.innerHTML = `<span class="av-me">${initial(m.name)}</span><span class="me-n">${esc(m.name)} 선생님</span>`;
  hb.title = m.name + ' 선생님 · 내 계정'; hb.hidden = false;
}
$('#hdrMe').addEventListener('click', openSettings);
$('#setBtn').addEventListener('click', openSettings);
$('#lgSrv').addEventListener('click', openSettings);
$('#setSave').addEventListener('click', () => {
  const url = $('#setUrl').value.trim();
  if (url && !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(url)) { $('#connState').textContent = '앱스 스크립트 웹 앱 주소(https://script.google.com/macros/s/…/exec)를 넣어 주세요'; return; }
  const was = !!me(), moved = url !== settings.url;
  settings.url = url;
  if (!$('#sizeFld').hidden) settings.classSize = Math.max(1, Math.min(40, +$('#setSize').value || 18));
  liveGuides = null;
  store.set('lexio-settings', settings); closeModals();
  if (was && !moved) syncMode();
  if (moved) {
    /* 서버를 바꾸면 그 서버의 계정으로 다시 들어와요 */
    if (was) { dirty = false; Acc.logout(); showLogin('서버를 바꿨어요. 다시 로그인해 주세요.'); return; }
    showLogin(url ? '서버에 연결했어요. 로그인하거나 가입해 주세요.' : '시험 모드로 바꿨어요.'); return;
  }
  toast('설정을 저장했어요');
  if (was && view === 'home') renderHome();
});
$('#pingBtn').addEventListener('click', async () => {
  const url = $('#setUrl').value.trim();
  if (!url) { $('#connState').textContent = '서버 주소를 먼저 넣어 주세요'; return; }
  $('#connState').textContent = '연결해 보는 중이에요…';
  const keep = settings.url;
  try {
    settings.url = url;
    const d = await api.call('ping');
    /* 서버가 쓰는 AI(Claude 또는 Gemini)를 알려 주면 함께 보여 줘요 */
    const pv = String(d.provider || d.ai || '').toLowerCase();
    const aiName = /gemini/.test(pv) ? 'Gemini' : /claude/.test(pv) ? 'Claude' : d.gemini ? 'Gemini' : d.claude ? 'Claude' : '';
    const aiTxt = aiName ? ` · AI ${aiName}` : (('claude' in d || 'gemini' in d || 'provider' in d) ? ' · AI 키 없음' : '');
    $('#connState').textContent = `연결됐어요 · 서버 v${d.version || ''} · 지도서 폴더 ${d.guideFolder ? '확인됨' : '찾지 못함'}${aiTxt}`;
  } catch (e) { $('#connState').textContent = '연결하지 못했어요. 서버 주소를 확인해 주세요'; }
  settings.url = keep;
});

/* ---------- 로그인 · 가입 (스콜라 365와 같은 흐름) ---------- */
function showLogin(msg) {
  closeModals(); closeFull();
  document.body.classList.add('out');
  $('#login').hidden = false;
  $('#lgHint').hidden = api.live();
  refreshAcct();
  setLoginTab('in'); $('#lgMsg').textContent = msg || '';
  window.scrollTo(0, 0);
}
function setLoginTab(t) {
  $$('[data-lt]').forEach((b) => b.classList.toggle('on', b.dataset.lt === t));
  $('#lgIn').hidden = t !== 'in'; $('#lgUp').hidden = t !== 'up'; $('#lgMsg').textContent = '';
  if (matchMedia('(pointer:fine)').matches) setTimeout(() => { const f = t === 'in' ? ($('#lgId').value ? $('#lgPw') : $('#lgId')) : $('#suName'); if (document.activeElement && document.activeElement.tagName === 'INPUT') return; try { f.focus({ preventScroll: true }); } catch (e) {} }, 30);
}
function enterApp() {
  document.body.classList.remove('out'); $('#login').hidden = true;
  syncMode(); refreshAcct();
  show('home', { instant: true }); fitBrand();
  if (GD_TEST) { // 점검용 바로 열기: &gd=교과서.단원.차시 (&gdm=text 는 글 보기)
    const q = new URLSearchParams(location.search), g = (q.get('gd') || '').split('.');
    if (q.get('gdm') === 'text' || q.get('gdm') === 'pdf') gd.mode = q.get('gdm');
    if (GD_ZOOMS.indexOf(+q.get('gdz')) >= 0) gd.zoom = +q.get('gdz');
    if (g[0]) setTimeout(() => gdGo({ book: g[0], unit: g[1] != null && g[1] !== '' ? g[1] : null, key: g[2] != null ? g[2] : null }, false), 0);
  }
}
/* 서버가 로그인을 다시 하라고 하면 */
function authLost() {
  if (document.body.classList.contains('out')) return;
  dirty = false; sess.clear(); showLogin('다시 로그인해 주세요.');
}
function bindLogin() {
  $$('[data-lt]').forEach((b) => b.addEventListener('click', () => setLoginTab(b.dataset.lt)));
  $('#lgId').value = store.get('lexio-lid', '') || '';
  const busy = (b, on, t) => { b.disabled = on; if (on) { b.dataset.t = b.textContent; b.textContent = t; } else if (b.dataset.t) b.textContent = b.dataset.t; };
  $('#lgIn').addEventListener('submit', async (e) => {
    e.preventDefault();
    const id = $('#lgId').value.trim(), pw = $('#lgPw').value, b = $('#lgBtn');
    if (!id) return void ($('#lgMsg').textContent = '아이디를 넣어 주세요.');
    if (!pw) return void ($('#lgMsg').textContent = '비밀번호를 넣어 주세요.');
    busy(b, true, '들어가는 중…'); $('#lgMsg').textContent = '';
    try {
      const r = await Acc.login(id, pw, $('#lgKeep').checked);
      store.set('lexio-lid', id);
      $('#lgPw').value = ''; enterApp();
      toast(r.joinDefault ? '가입 코드가 처음 값(1234)이에요. 설정에서 꼭 바꿔 주세요.' : `반가워요, ${r.me.name} 선생님!`);
    } catch (err) { $('#lgMsg').textContent = err.message || '들어가지 못했어요.'; }
    busy(b, false);
  });
  $('#lgUp').addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = { name: $('#suName').value.trim(), loginId: $('#suId').value.trim(), password: $('#suPw').value, joinCode: $('#suCode').value.trim() }, msg = (t) => { $('#lgMsg').textContent = t; };
    if (!v.name) return msg('이름을 넣어 주세요.');
    if (!v.loginId) return msg('아이디를 정해 주세요.');
    if (v.password.length < 4) return msg('비밀번호는 4자 이상으로 해 주세요.');
    if (v.password !== $('#suPw2').value) return msg('비밀번호가 서로 달라요.');
    if (!v.joinCode) return msg('가입 코드를 넣어 주세요.');
    const b = $('#suBtn'); busy(b, true, '가입하는 중…'); msg('');
    try {
      const r = await Acc.signup(v, true);
      store.set('lexio-lid', v.loginId);
      ['suPw', 'suPw2', 'suCode'].forEach((i) => { $('#' + i).value = ''; });
      enterApp();
      toast(r.first ? '가장 먼저 가입해서 관리자가 됐어요. 설정에서 가입 코드를 꼭 바꿔 주세요.' : `가입했어요. 반가워요, ${v.name} 선생님!`);
    } catch (err) { msg(err.message || '가입하지 못했어요.'); }
    busy(b, false);
  });
}
function syncMode() { document.body.classList.toggle('is-live', api.live()); renderTemplates(); }

/* 서버에 연결되어 있으면 지도서 폴더를 한 번 읽어요 */
async function loadGuides() {
  if (!api.live() || liveGuides) return;
  try { liveGuides = (await api.call('listGuides')).map(guideFromFile).filter((g) => g.book); }
  catch (e) { liveGuides = null; toast('지도서 목록을 읽지 못했어요'); return; }
  if (!liveGuides.length) toast("드라이브 '6학년 지도서' 폴더에서 교과서에 맞는 PDF를 찾지 못했어요");
  fillPrep();
}

/* ---------- 처음 화면 ---------- */
const WX_DEF = { name: '고흥', lat: 34.6113, lon: 127.2852 };
const WXI = {
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  moon: '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',
  cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z"/>',
  csun: '<path d="M12 2v2M4.93 4.93l1.41 1.41M20 12h2M19.07 4.93l-1.41 1.41M15.95 12.65a4 4 0 0 0-5.93-4.13"/><path d="M13 22H7a5 5 0 1 1 4.9-6H13a3 3 0 0 1 0 6Z"/>',
  cmoon: '<path d="M13 16a3 3 0 1 1 0 6H7a5 5 0 1 1 4.9-6Z"/><path d="M10.1 9A6 6 0 0 1 16 4a4.24 4.24 0 0 0 6 6 6 6 0 0 1-3 5.2"/>',
  rain: '<path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.24"/><path d="M16 14v6M8 14v6M12 16v6"/>',
  drizzle: '<path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.24"/><path d="M8 19v1M8 14v1M16 19v1M16 14v1M12 21v1M12 16v1"/>',
  snow: '<path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.24"/><path d="M8 15h.01M8 19h.01M12 17h.01M12 21h.01M16 15h.01M16 19h.01"/>',
  storm: '<path d="M6 16.33A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 .5 8.97"/><path d="m13 12-3 5h4l-3 5"/>',
  fog: '<path d="M4 14.9A7 7 0 1 1 15.71 8h1.79a4.5 4.5 0 0 1 2.5 8.24"/><path d="M16 17H7M17 21H9"/>',
};
function wxOf(c, day) {
  c = +c;
  const r = c === 0 ? ['sun', '맑음'] : c === 1 ? ['sun', '대체로 맑음'] : c === 2 ? ['csun', '구름 조금'] : c === 3 ? ['cloud', '흐림']
    : (c === 45 || c === 48) ? ['fog', '안개'] : (c >= 51 && c <= 57) ? ['drizzle', '이슬비'] : (c >= 61 && c <= 67) ? ['rain', '비']
    : (c >= 71 && c <= 77) || c === 85 || c === 86 ? ['snow', '눈'] : (c >= 80 && c <= 82) ? ['rain', '소나기'] : c >= 95 ? ['storm', '뇌우'] : ['cloud', '흐림'];
  if (!day) { if (r[0] === 'sun') r[0] = 'moon'; else if (r[0] === 'csun') r[0] = 'cmoon'; }
  return r;
}
let wx = store.get('lexio-wx', null), wxAt = 0;
function paintWx() {
  const box = $('#hWx'); if (!box) return;
  const p = WX_DEF;
  if (!wx || wx.temp == null) { box.innerHTML = ''; return; }
  const k = wxOf(wx.code, wx.day), deg = (v) => (v == null ? '–' : v + '°');
  box.innerHTML = `<div class="wx" title="${esc(p.name + ' ' + k[1])}"><div class="wx-top"><svg class="wx-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${WXI[k[0]]}</svg><b class="wx-t">${wx.temp}°</b></div>
    <div class="wx-d">${esc(p.name)} · ${k[1]}</div><div class="wx-r"><span>${icon('up')}${deg(wx.hi)}</span><span>${icon('dn')}${deg(wx.lo)}</span>${wx.pop != null ? `<span>${icon('drop')}${wx.pop}%</span>` : ''}</div></div>`;
}
async function loadWx() {
  if (wx && Date.now() - (wx.t || 0) < 25 * 60000) return;
  if (Date.now() - wxAt < 60000 || typeof fetch !== 'function') return;
  wxAt = Date.now();
  try {
    const p = WX_DEF;
    const j = await (await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}&current=temperature_2m,weather_code,is_day&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FSeoul&forecast_days=1`)).json();
    const c = j.current || {}, d = j.daily || {}, n = (a) => (a && a[0] != null ? Math.round(a[0]) : null);
    wx = { t: Date.now(), temp: c.temperature_2m != null ? Math.round(c.temperature_2m) : null, code: c.weather_code, day: c.is_day !== 0, hi: n(d.temperature_2m_max), lo: n(d.temperature_2m_min), pop: n(d.precipitation_probability_max) };
    store.set('lexio-wx', wx); paintWx();
  } catch (e) { /* 날씨를 못 읽으면 조용히 비워 둠 */ }
}
function tick() {
  const n = new Date(), c = $('#hClock'); if (!c) return;
  c.textContent = String(n.getHours()).padStart(2, '0') + ':' + String(n.getMinutes()).padStart(2, '0');
  $('#hDate').textContent = n.toLocaleDateString('ko-KR', { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' });
  const h = n.getHours();
  const nm = (me() || {}).name;
  $('#hHi').textContent = (nm ? nm + ' 선생님, ' : '') + (h < 11 ? '좋은 아침이에요' : h < 17 ? '좋은 오후예요' : '오늘도 수고 많으셨어요');
}
setInterval(tick, 15000);

function bookTile(b, opt = {}) {
  const off = opt.off;
  const inner = `<span class="cv"><img src="${cover(b.id)}" alt="" loading="lazy" decoding="async"><span class="ck">${icon('check')}</span></span><b>${esc(b.name)}</b>${off ? '<small>준비 중</small>' : ''}`;
  if (opt.radio) return `<label class="bk${off ? ' off' : ''}"><input type="radio" name="guide" value="${b.id}" ${off ? 'disabled' : ''} aria-label="${esc(b.name)}">${inner}</label>`;
  return `<button class="bk" data-book="${b.id}" aria-label="${esc(b.name)}${josaRo(b.name)} 새 수업 만들기">${inner}</button>`;
}
function semBooks(sem, extra) { return BOOKS.filter((b) => !!b.extra === !!extra && (b.sem === 0 || b.sem === sem)); }
function lessonRow(item, mode) {
  const L = item.lesson, m = L.meta, bk = bookOfItem(item);
  const fbs = fbOf(item.id);
  const cp = L.slides[0] && L.slides[0].photo, cpOk = cp && /^data:image\/(jpeg|png|webp);base64,/.test(cp.src || '');
  const lead = cpOk ? `<img class="cvs land" src="${cp.src}" alt="">` : bk ? `<img class="cvs" src="${cover(bk)}" alt="">` : `<div class="subj" style="background:${SUBJECT_COLOR[m.subject] || '#0E8A6B'}">${esc(m.subject.slice(0, 1))}</div>`;
  const tag = item.sample ? '<span class="chip">예시</span>' : '';
  const fbChip = fbs.length ? `<span class="chip acc">별점 ${fbs[fbs.length - 1].stars}</span>` : '<span class="chip warn">피드백 전</span>';
  const acts = mode === 'fb'
    ? `<button class="btn sm" data-act="fb" data-id="${esc(item.id)}">${icon('star')}별점 남기기</button>`
    : `<button class="btn sm" data-act="slide" data-id="${esc(item.id)}">${icon('slides')}슬라이드</button>${item.sample ? '' : `<button class="btn sm" data-act="slide" data-edit="1" data-id="${esc(item.id)}">${icon('edit')}직접 고치기</button>`}<button class="btn sm" data-act="sheet" data-id="${esc(item.id)}">${icon('doc')}활동지</button><button class="btn sm" data-act="fb" data-id="${esc(item.id)}">${icon('star')}피드백</button>`;
  return `<div class="lesson">${lead}<div style="min-width:0"><h4>${esc(L.slides[0].title)}</h4><p>${esc(m.subject)} · ${esc(m.unit)} · ${esc(m.lessonRange || m.lessonNo)}차시</p><div class="chips">${fbChip}${tag}</div></div><div class="lesson-act">${acts}</div></div>`;
}
function renderHome() {
  tick(); paintWx(); loadWx();
  $('#homeBooks').innerHTML = gdBooks(thisSem()).map((b) => gdCoverBtn(b)).join(''); // 1.11.0: 표지를 누르면 그 교과서 지도서
  renderHomeGuide();
  const ls = getLessons().slice().reverse();
  $('#homeRecent').innerHTML = ls.length ? ls.slice(0, 3).map((it) => lessonRow(it)).join('') : '<p class="empty">아직 만든 수업이 없어요</p>';
  const waitFb = ls.filter((it) => !fbOf(it.id).length);
  $('#homeFb').innerHTML = waitFb.length ? waitFb.slice(0, 3).map((it) => lessonRow(it, 'fb')).join('') : '<p class="empty">모든 수업에 피드백을 남겼어요</p>';
  iconize($('#v-home'));
  renderDrafts();
}
function updateBadge() {
  const n = getLessons().filter((it) => !fbOf(it.id).length).length;
  $('#sideCnt').hidden = !n; $('#sideCnt').textContent = n;
  $('#tabFb .dotn').hidden = !n;
}

/* ---------- 만들기 ---------- */
let step = 1, current = null, planDraft = null, sem = thisSem(), pickBook = null;
function setStep(n) {
  step = n;
  $$('.step').forEach((s) => (s.hidden = +s.dataset.step !== n));
  $$('#steps li').forEach((li, i) => { li.classList.toggle('done', i + 1 < n); li.classList.toggle('cur', i + 1 === n); });
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
async function resetMake(bookId, unitNo) {
  dirty = false; current = null; planDraft = null; draftId = null; paintDraftSt('', false);
  $('#classSize').value = settings.classSize; $('#memo').value = ''; $('#planFix').value = ''; $('#buildFix').value = '';
  const b = bookById(bookId);
  if (b && b.sem) sem = b.sem;
  pickBook = bookId || pickBook || (api.live() ? null : 'math-2');
  setStep(1);
  await renderGuides();
  if (unitNo) { $('#unitSel').value = String(unitNo); fillLessons(); }
  renderDrafts();
}
const bookOn = (id) => !!guideOf(id); // 모든 교과서를 고를 수 있어요(지도서가 없으면 교과서 기준)
async function renderGuides() {
  if (api.live() && !liveGuides) { $('#guideList').innerHTML = '<p class="empty">지도서 폴더를 읽는 중이에요…</p>'; $('#guideList2').innerHTML = ''; await loadGuides(); }
  $$('#semSeg button').forEach((x) => x.classList.toggle('on', +x.dataset.sem === sem));
  const main = semBooks(sem, false), extra = semBooks(sem, true);
  if (!pickBook || !bookOn(pickBook) || ![...main, ...extra].some((b) => b.id === pickBook)) {
    const first = [...main, ...extra].find((b) => bookOn(b.id));
    pickBook = first ? first.id : null;
  }
  $('#guideList').innerHTML = main.map((b) => bookTile(b, { radio: true, off: !bookOn(b.id) })).join('');
  $('#guideList2').innerHTML = extra.map((b) => bookTile(b, { radio: true, off: !bookOn(b.id) })).join('');
  const r = $(`#v-make input[name=guide][value="${pickBook}"]`); if (r) r.checked = true;
  markPicked(); fillUnits();
}
$('#semSeg').addEventListener('click', (e) => {
  const b = e.target.closest('[data-sem]'); if (!b || +b.dataset.sem === sem) return;
  sem = +b.dataset.sem; renderGuides(); dirty = true;
});
$('#v-make').addEventListener('change', (e) => {
  if (e.target.name !== 'guide') return;
  pickBook = e.target.value; markPicked(); fillUnits(); dirty = true;
  if (window.innerWidth <= 680) $('#pickSum').scrollIntoView({ behavior: 'smooth', block: 'center' });
});
/* :has()를 못 쓰는 브라우저도 고른 표지가 보이게 .on을 같이 붙임 */
const markPicked = () => $$('#v-make label.bk').forEach((l) => l.classList.toggle('on', !!(l.querySelector('input') || {}).checked));
const curGuide = () => guideOf(pickBook);
function fillUnits() {
  const g = curGuide(), b = bookById(pickBook);
  $('#toPlan').disabled = !g;
  if (!g) { $('#pickSum').innerHTML = '<div><b>교과서를 골라 주세요</b></div>'; $('#unitSel').innerHTML = ''; $('#lessonSel').innerHTML = ''; return; }
  const state = g.fileId ? (g.ready.length ? `${icon('check')}지도서` : `${icon('book')}지도서`) : (api.live() ? `${icon('info')}지도서 없음` : '');
  $('#pickSum').innerHTML = `<img src="${cover(b.id)}" alt=""><div style="min-width:0"><b>${esc(b.name)}</b><small class="gstate">${state}</small></div>`;
  const units = g.units.filter((u) => !u.sem || !b.sem || u.sem === b.sem);
  $('#unitSel').innerHTML = units.map((u) => `<option value="${u.no}">${/^\d|^[A-Z]/.test(u.name) && b.id === 'eng' ? '' : u.no + '. '}${esc(u.name)}</option>`).join('');
  if (g.sample) $('#unitSel').value = '6';
  fillLessons();
}
const curUnit = (g) => g.units.find((x) => x.no === +$('#unitSel').value) || g.units[0];
function fillLessons() {
  const g = curGuide(); if (!g) return;
  const u = curUnit(g);
  const paint = () => {
    $('#lessonSel').innerHTML = lessonItems(u, g).map((it) => `<option value="${it.n}"${it.t ? ` title="${esc(it.r + '차시 · ' + it.t)}"` : ''}>${esc(it.r)}차시${it.t ? ` · ${esc(shortTitle(it.t))}` : ''}</option>`).join('');
    if (g.sample && u.no === 6 && !api.live()) $('#lessonSel').value = '5';
    lessonHint(u, g);
  };
  paint();
  /* 서버: 단원 글이 준비돼 있고 차시 목록이 아직 없으면 지도서에서 찾아 와요(한 번 찾으면 기억) */
  if (api.live() && g.fileId && g.ready.indexOf(u.no) >= 0 && !(g.lessons[u.no] && g.lessons[u.no].length) && !u.lessons && !staticLessons(u, g)) {
    $('#lessonSel').innerHTML = '<option>차시를 찾는 중…</option>';
    api.call('unitLessons', { fileId: g.fileId, no: u.no, unitName: u.name }).then((d) => {
      if (d && d.lessons) g.lessons[u.no] = d.lessons;
      if (curGuide() === g && curUnit(g) === u) paint();
    }).catch(() => paint());
  }
}
/* 1.5.9: 차시 이름은 지도서 글에서 찾아요. 아직 그 단원 글을 준비하지 않았으면 이름 대신 'N차시'만 나오니, 왜 그런지와 준비하는 곳을 알려 줘요 */
function lessonHint(u, g) {
  const box = $('#lessonHint'); if (!box) return;
  const generic = !u.lessons && !(g.lessons && g.lessons[u.no] && g.lessons[u.no].length) && !staticLessons(u, g);
  if (!generic || !api.live() || !g.fileId) { box.hidden = true; return; }
  const ready = g.ready.indexOf(u.no) >= 0;
  const canPrep = !!(g.units && g.units.length && g.units[0].start);
  $('#lessonHintText').textContent = ready ? '지도서 글에서 차시 이름을 찾지 못해 번호만 보여 줘요' : '차시 이름은 이 단원 지도서 글을 한 번 준비하면 함께 나와요 (PC에서 지도서 PDF 고르기)';
  $('#lessonHintGo').hidden = ready || !canPrep || !me();
  box.hidden = false;
}
$('#lessonHintGo').addEventListener('click', () => {
  const g = curGuide();
  openSettings();
  if (g && g.fileId && $('#prepGuide').querySelector(`option[value="${CSS.escape(g.fileId)}"]`)) $('#prepGuide').value = g.fileId;
  setTimeout(() => { const b = $('#prepBox'); if (b && !b.hidden) b.scrollIntoView({ block: 'center', behavior: 'smooth' }); }, 80);
});
const isSamplePick = () => { const g = curGuide(); return !!(g && g.sample && +$('#unitSel').value === 6 && +$('#lessonSel').value === 5); };
$('#unitSel').addEventListener('change', () => { fillLessons(); dirty = true; });
$('#lessonSel').addEventListener('change', () => { dirty = true; });
['#memo', '#classSize'].forEach((s) => $(s).addEventListener('input', () => (dirty = true)));
$$('[data-back]').forEach((b) => b.addEventListener('click', () => setStep(+b.dataset.back)));

function request() {
  const g = curGuide(), u = curUnit(g), no = +$('#lessonSel').value;
  const items = lessonItems(u, g), it = items.find((x) => x.n === no) || { r: String(no), t: '' };
  /* 1.9.1: 시트의 학습 목표·주요 활동을 AI에게 함께 보내요. 단원의 차시 목록은 서버가 지도서에서 이 차시 쪽을 찾는 데 써요 */
  const st = staticLessons(u, g);
  return { book: pickBook, guideId: g.id, guideFileId: g.fileId || '', unitNo: u.no, subject: g.subject, unit: `${u.no}. ${u.name}`, lessonNo: no, lessonRange: it.r,
    lessonTitle: it.t || `${no}차시`, classSize: Math.max(1, Math.min(40, +$('#classSize').value || 18)),
    minutes: +$('#minutes').value, memo: $('#memo').value.trim(),
    goals: it.goals || [], acts: it.acts || [], unitLessons: st ? st.filter((x) => x.t).map((x) => [x.r, x.t, x.goals || [], x.acts || []]) : [] };
}

/* ---------- 템플릿 (사진으로 올린 PPT 템플릿 → 색·배치 테마) ----------
   기본 템플릿은 앱에 들어 있고, 선생님이 사진을 올리면 한 번 분석해 테마로 저장해요(서버: AI(Claude 또는 Gemini)가 분석, 시험 모드: 이 기기에서 색만 뽑음).
   캐릭터 그림은 사진에서 깔끔히 오리기 어려워서 따로 올려요. */
const BUILTIN_TPL = [
  { id: 'earth', name: '지구 지킴이', thumb: 'templates/earth-cover.jpg', builtin: true,
    theme: { bg: '#EFEFEF', surface: '#FFFFFF', ink: '#214832', band: '#214832', bandText: '#FFFFFF', point: '#35A967', accent: '#FD8E6A', frame: true, frameColor: '#214832', sparkles: true, titleStyle: 'band', radius: 36 } },
  /* 1.9.0: 기본 템플릿 3가지는 색만이 아니라 배치·꾸밈·글씨체가 서로 달라요 (흰 바탕은 그대로) */
  { id: 'clean-blue', name: '가운데 파랑', thumb: 'templates/clean-blue.svg', builtin: true,
    theme: { bg: '#FFFFFF', surface: '#FFFFFF', ink: '#191F28', point: '#3182F6', accent: '#3182F6', frame: false, sparkles: false, titleStyle: 'plain', radius: 32, font: 'dohyeon', layout: 'center', deco: 'dots' } },
  { id: 'soft-green', name: '카드 초록', thumb: 'templates/soft-green.svg', builtin: true,
    theme: { bg: '#FFFFFF', surface: '#EEF8F2', ink: '#1F2D26', point: '#03B26C', accent: '#F59E0B', frame: false, sparkles: false, titleStyle: 'plain', radius: 40, font: 'jua', layout: 'card', deco: 'blob' } },
  { id: 'line-orange', name: '옆 띠 주황', thumb: 'templates/line-orange.svg', builtin: true,
    theme: { bg: '#FFFFFF', surface: '#FFFFFF', ink: '#191F28', point: '#FF6B00', accent: '#191F28', frame: false, sparkles: false, titleStyle: 'plain', radius: 16, font: 'blackhan', layout: 'side', deco: 'corner' } },
];
let userTpls = store.get('lexio-templates', []), tplChars = store.get('lexio-tpl-chars', {}), tplLoaded = false;
let pickTpl = store.get('lexio-tpl-pick', 'earth');
const allTemplates = () => BUILTIN_TPL.concat(userTpls);
const tplById = (id) => allTemplates().find((t) => t.id === id) || null;
function currentTheme() {
  const t = tplById(pickTpl); if (!t || !t.theme) return null;
  const th = Object.assign({}, t.theme);
  if (tplChars[t.id]) th.character = tplChars[t.id];
  return th;
}
async function loadTemplates() {
  if (!api.live() || tplLoaded) return;
  tplLoaded = true;
  try {
    const d = await api.call('listTemplates');
    userTpls = (d.templates || []).map((t) => ({ id: t.id, name: t.name, thumb: t.thumb || t.src, hasFull: !!t.hasFull, theme: t.theme, server: true }));
    tplChars = Object.assign({}, tplChars, d.characters || {});
    renderTemplates();
  } catch (e) { tplLoaded = false; }
}
/* 예전(v1.4.0까지)에 올린 템플릿의 흐린 썸네일을, 저장해 둔 큰 그림으로 다시 선명하게 만들어요 (이 브라우저에 저장된 시험 모드) */
let thumbFixed = false;
async function refreshOldThumbs() {
  if (thumbFixed || api.live()) return; thumbFixed = true;
  let changed = false;
  for (const t of userTpls) {
    if (t.builtin || t.q2) continue;
    const full = t.full || (t.hasFull ? await idb.get('tpl-' + t.id) : null);
    if (!full) continue;
    try {
      const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = full; });
      const W = img.naturalWidth, H = img.naturalHeight, tw = 960, th = 540;
      const c = W / H >= 16 / 9 ? stepScale(img, (W - H * 16 / 9) / 2, 0, H * 16 / 9, H, tw, th) : stepScale(img, 0, 0, W, W * 9 / 16, tw, th);
      t.thumb = c.toDataURL('image/jpeg', 0.9); t.q2 = true; changed = true;
    } catch (e) { /* 그대로 둬요 */ }
  }
  if (changed) { saveLocalTpls(); renderTemplates(); }
}
function renderTemplates() {
  const box = $('#tplList'); if (!box) return;
  if (api.live() && !tplLoaded) loadTemplates();
  if (!api.live() && !thumbFixed) setTimeout(refreshOldThumbs, 300);
  if (pickTpl && !tplById(pickTpl)) pickTpl = '';
  const tile = (t) => `<div class="tpl${pickTpl === t.id ? ' on' : ''}" role="radio" tabindex="0" aria-checked="${pickTpl === t.id}" data-tpl="${esc(t.id)}" title="${esc(t.name)}" aria-label="${esc(t.name)}">
      <img src="${esc(t.thumb)}" alt="" loading="lazy">${t.builtin ? '' : `<button type="button" class="del" data-del="${esc(t.id)}" aria-label="${esc(t.name)} 지우기">${icon('trash')}</button>`}<button type="button" class="vw" data-view="${esc(t.id)}" title="크게 보기" aria-label="${esc(t.name)} 크게 보기">${icon('zoom')}</button></div>`;
  box.innerHTML = `<div class="tpl none${!pickTpl ? ' on' : ''}" role="radio" tabindex="0" aria-checked="${!pickTpl}" data-tpl="" title="흰 바탕" aria-label="템플릿 없이 흰 바탕">${icon('slides')}</div>`
    + allTemplates().map(tile).join('')
    + `<button type="button" class="tpl add" id="tplAdd" title="템플릿 사진 올리기" aria-label="템플릿 사진 올리기">${icon('upload')}</button>`
    + charTile(tplById(pickTpl));
}
/* 캐릭터 칸: 템플릿 칸과 같은 모양·크기로 같은 줄에 (템플릿을 고른 때만) */
function charTile(t) {
  if (!t) return '';
  return tplChars[t.id]
    ? `<div class="tpl chr" title="캐릭터"><img src="${esc(tplChars[t.id])}" alt="캐릭터"><button type="button" class="del" data-chdel aria-label="캐릭터 그림 지우기">${icon('trash')}</button></div>`
    : `<button type="button" class="tpl add" id="charAdd" title="캐릭터 그림 올리기" aria-label="캐릭터 그림 올리기">${icon('user')}</button>`;
}
function chooseTpl(id) { pickTpl = id; store.set('lexio-tpl-pick', id); renderTemplates(); dirty = true; }
$('#v-make').addEventListener('click', async (e) => {
  const del = e.target.closest('[data-del]');
  if (del) { e.stopPropagation(); return removeTpl(del.dataset.del); }
  const vw = e.target.closest('[data-view]');
  if (vw) { e.stopPropagation(); return openTplView(vw.dataset.view); }
  if (e.target.closest('[data-chdel]')) return setChar(pickTpl, '');
  if (e.target.closest('#tplAdd')) return $('#tplFile').click();
  if (e.target.closest('#charAdd')) return $('#charFile').click();
  const t = e.target.closest('[data-tpl]'); if (t) chooseTpl(t.dataset.tpl);
});
$('#v-make').addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('button')) return; // 칸 안의 지우기·크게 보기 단추는 그대로
  const t = e.target.closest && e.target.closest('[data-tpl]');
  if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); chooseTpl(t.dataset.tpl); }
});
/* 올린 템플릿 사진 두 가지: 칸에 보이는 16:9 썸네일(맨 위 표지 부분), 크게 보기용 전체 그림(가로 1200px까지) */
/* 사진을 선명하게 줄이기: 한 번에 크게 줄이면 계단·흐림이 생겨서 반씩 여러 번 줄여요 */
function stepScale(src, sx, sy, sw, sh, tw, th) {
  let cur = src, cx = sx, cy = sy, cw = sw, ch = sh;
  while (cw / 2 >= tw && ch / 2 >= th) {
    const c = document.createElement('canvas'); c.width = Math.round(cw / 2); c.height = Math.round(ch / 2);
    const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(cur, cx, cy, cw, ch, 0, 0, c.width, c.height);
    cur = c; cx = 0; cy = 0; cw = c.width; ch = c.height;
  }
  const out = document.createElement('canvas'); out.width = tw; out.height = th;
  const g = out.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, tw, th);
  g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
  g.drawImage(cur, cx, cy, cw, ch, 0, 0, tw, th);
  return out;
}
function tplPictures(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const W = img.naturalWidth || img.width, H = img.naturalHeight || img.height;
      // 크게 보기: 전자칠판(가로 1920)에서도 선명하게
      const k = Math.min(1, 1920 / W, 8000 / H);
      const full = stepScale(img, 0, 0, W, H, Math.max(1, Math.round(W * k)), Math.max(1, Math.round(H * k))).toDataURL('image/jpeg', 0.88);
      // 썸네일: 화면 화소(레티나 2배)에 맞춰 960×540, 가로를 꽉 채우고 위쪽부터 16:9만큼 (가로로 더 긴 사진이면 높이를 채우고 가운데)
      const tw = Math.min(960, Math.max(640, Math.round(480 * Math.max(2, window.devicePixelRatio || 1)))), th = Math.round(tw * 9 / 16);
      const t = W / H >= 16 / 9 ? stepScale(img, (W - H * 16 / 9) / 2, 0, H * 16 / 9, H, tw, th) : stepScale(img, 0, 0, W, W * 9 / 16, tw, th);
      URL.revokeObjectURL(url);
      res({ thumb: t.toDataURL('image/jpeg', 0.9), full });
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('사진을 열지 못했어요')); };
    img.src = url;
  });
}
/* 시험 모드의 큰 그림은 브라우저 저장 공간(IndexedDB)에 (localStorage는 작아서) */
const idb = (() => {
  let dbp = null;
  const open = () => dbp || (dbp = new Promise((res, rej) => {
    try { const r = indexedDB.open('lexio', 1); r.onupgradeneeded = () => r.result.createObjectStore('kv'); r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error); } catch (e) { rej(e); }
  }));
  const run = (mode, fn) => open().then((db) => new Promise((res, rej) => { const tx = db.transaction('kv', mode), q = fn(tx.objectStore('kv')); tx.oncomplete = () => res(q && q.result); tx.onerror = () => rej(tx.error); }));
  return {
    set: (k, v) => run('readwrite', (st) => st.put(v, k)).then(() => true, () => false),
    get: (k) => run('readonly', (st) => st.get(k)).catch(() => null),
    del: (k) => run('readwrite', (st) => st.delete(k)).catch(() => null),
  };
})();
const saveLocalTpls = () => store.set('lexio-templates', userTpls.map((t) => { const o = Object.assign({}, t); delete o.full; return o; }));

/* 템플릿 크게 보기: 고르기(칸 누르기)와 따로, 돋보기 단추로 열어요 */
let tvId = '';
async function openTplView(id) {
  const t = tplById(id); if (!t) return;
  tvId = id;
  $('#tvName').textContent = t.name;
  const img = $('#tvImg'); img.src = t.full || t.thumb; img.alt = t.name + ' 전체 모습';
  $('#tvBody').scrollTop = 0;
  const use = $('#tvUse'), on = pickTpl === id;
  use.disabled = on; use.innerHTML = icon('check') + (on ? '쓰는 중' : '이 템플릿 쓰기');
  openModal('#tplView');
  if (!t.full && t.hasFull) {
    try {
      const src = t.server ? (await api.call('getTemplate', { id })).src : await idb.get('tpl-' + id);
      if (src) { t.full = src; if (tvId === id) img.src = src; }
    } catch (e) { /* 썸네일로 둬요 */ }
  }
}
$('#tvUse').addEventListener('click', () => { if (tvId) chooseTpl(tvId); closeModals(); toast('템플릿을 골랐어요'); });

/* 사진 파일 → 줄인 그림 (png는 투명도 유지) */
function shrink(file, max, type, q) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
      const g = c.getContext('2d');
      if (type === 'image/jpeg') { g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); }
      g.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      res({ src: c.toDataURL(type, q), canvas: c });
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('사진을 열지 못했어요')); };
    img.src = url;
  });
}
/* 시험 모드: 이 기기에서 색만 뽑아 테마로 (바탕 = 가장 많은 밝은 색, 글자·띠 = 가장 많은 진한 색, 포인트·보조 = 가장 많은 선명한 색 두 가지) */
function localTheme(canvas) {
  const w = 96, h = Math.max(1, Math.round(canvas.height * 96 / canvas.width)), c = document.createElement('canvas');
  c.width = w; c.height = h; const g = c.getContext('2d'); g.drawImage(canvas, 0, 0, w, h);
  const d = g.getImageData(0, 0, w, h).data, light = {}, dark = {}, vivid = {};
  const hex = (r, gg, b) => '#' + [r, gg, b].map((v) => Math.round(v).toString(16).padStart(2, '0')).join('').toUpperCase();
  const add = (o, k, r, gg, b) => { const x = o[k] || (o[k] = { n: 0, r: 0, g: 0, b: 0 }); x.n++; x.r += r; x.g += gg; x.b += b; };
  for (let i = 0; i < d.length; i += 4) {
    const r = d[i], gg = d[i + 1], b = d[i + 2]; if (d[i + 3] < 200) continue;
    const mx = Math.max(r, gg, b), mn = Math.min(r, gg, b), l = (mx + mn) / 510, sat = mx === mn ? 0 : (mx - mn) / (255 - Math.abs(mx + mn - 255));
    let hue = 0;
    if (mx !== mn) { hue = mx === r ? ((gg - b) / (mx - mn)) % 6 : mx === gg ? (b - r) / (mx - mn) + 2 : (r - gg) / (mx - mn) + 4; hue = (hue * 60 + 360) % 360; }
    if (l > 0.82 && sat < 0.35) add(light, (r >> 4) + '-' + (gg >> 4) + '-' + (b >> 4), r, gg, b);
    else if (l < 0.33) add(dark, (r >> 5) + '-' + (gg >> 5) + '-' + (b >> 5), r, gg, b);
    else if (sat > 0.35) add(vivid, String(Math.round(hue / 24)), r, gg, b);
  }
  const top = (o) => Object.values(o).sort((a, b) => b.n - a.n).map((x) => hex(x.r / x.n, x.g / x.n, x.b / x.n));
  const v = Object.entries(vivid).sort((a, b) => b[1].n - a[1].n), L = top(light), D = top(dark);
  const pv = v[0] ? hex(v[0][1].r / v[0][1].n, v[0][1].g / v[0][1].n, v[0][1].b / v[0][1].n) : '#0E8A6B';
  const far = v.find((x) => Math.abs(+x[0] - +(v[0] || [0])[0]) >= 2 && Math.abs(+x[0] - +(v[0] || [0])[0]) <= 13);
  const ac = far ? hex(far[1].r / far[1].n, far[1].g / far[1].n, far[1].b / far[1].n) : pv;
  const ink = D[0] || '#191F28';
  return { bg: L[0] || '#FFFFFF', surface: '#FFFFFF', ink, band: ink, bandText: '#FFFFFF', point: pv, accent: ac, frame: false, frameColor: ink, sparkles: false, titleStyle: 'band', radius: 32 };
}
$('#tplFile').addEventListener('change', async (e) => {
  const files = Array.from(e.target.files || []).slice(0, 12); e.target.value = '';
  for (const f of files) {
    if (!/^image\/(png|jpeg|webp)$/.test(f.type)) { toast('사진 파일(png·jpg·webp)만 올릴 수 있어요'); continue; }
    try {
      toast('템플릿을 살펴보는 중이에요');
      const big = await shrink(f, 1280, 'image/jpeg', 0.85);
      const name = f.name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ').trim().slice(0, 30) || '내 템플릿';
      let t;
      const pic = await tplPictures(f);
      if (api.live()) {
        const theme = await api.call('analyzeTemplate', { src: big.src });
        const d = await api.call('saveTemplate', { src: pic.full, thumb: pic.thumb, name: theme.name || name, theme });
        t = { id: d.id, name: theme.name || name, thumb: pic.thumb, full: pic.full, hasFull: true, theme, server: true, q2: true };
      } else {
        t = { id: 'u' + Date.now().toString(36), name, thumb: pic.thumb, theme: localTheme(big.canvas), q2: true };
        t.hasFull = await idb.set('tpl-' + t.id, pic.full);
        if (t.hasFull) t.full = pic.full;
      }
      userTpls = userTpls.concat([t]);
      if (!api.live()) saveLocalTpls();
      chooseTpl(t.id); toast(`'${t.name}' 템플릿을 넣었어요`);
    } catch (err) { toast('템플릿을 넣지 못했어요. ' + err.message); }
  }
});
async function removeTpl(id) {
  const t = tplById(id); if (!t || t.builtin) return;
  try {
    if (t.server) await api.call('deleteTemplate', { id });
    userTpls = userTpls.filter((x) => x.id !== id);
    if (!api.live()) { saveLocalTpls(); idb.del('tpl-' + id); }
    if (tplChars[id]) { delete tplChars[id]; store.set('lexio-tpl-chars', tplChars); }
    if (pickTpl === id) pickTpl = '';
    store.set('lexio-tpl-pick', pickTpl); renderTemplates();
  } catch (e) { toast('지우지 못했어요. ' + e.message); }
}
async function setChar(id, src) {
  if (!id) return;
  try {
    if (api.live()) await api.call(src ? 'saveCharacter' : 'deleteCharacter', { templateId: id, src });
    if (src) tplChars[id] = src; else delete tplChars[id];
    store.set('lexio-tpl-chars', tplChars); renderTemplates(); dirty = true;
  } catch (e) { toast('캐릭터를 저장하지 못했어요. ' + e.message); }
}
$('#charFile').addEventListener('change', async (e) => {
  const f = (e.target.files || [])[0]; e.target.value = '';
  if (!f) return;
  if (!/^image\/(png|jpeg|webp)$/.test(f.type)) { toast('사진 파일(png·jpg·webp)만 올릴 수 있어요'); return; }
  try {
    let s = (await shrink(f, 520, 'image/png')).src;
    if (s.length > 600000) s = (await shrink(f, 520, 'image/webp', 0.86)).src;
    await setChar(pickTpl, s);
  } catch (err) { toast(err.message); }
});

/* ---------- 지도서 글 준비 (설정 · PC) ----------
   합본 PDF는 커서 서버가 통째로 못 읽어요. PC에서 PDF를 한 번 골라 주면 단원 쪽만 글로 뽑아 서버(드라이브 '_텍스트' 폴더)에 보내 둬요.
   PDF 파일 전체를 올리지 않고, 필요한 쪽만 조금씩 읽어요. */
const PDFJS = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
function fillPrep() {
  const sel = $('#prepGuide'); if (!sel) return;
  const gs = (liveGuides || []).filter((g) => g.units && g.units.length && g.units[0].start);
  $('#prepBox').hidden = !api.live();
  sel.innerHTML = gs.length ? gs.map((g) => `<option value="${esc(g.fileId)}">${esc(g.title)} · ${g.ready.length}/${g.units.length}단원</option>`).join('') : '<option value="">지도서 목록을 읽는 중…</option>';
}
function loadPdfJs() {
  if (window.pdfjsLib) return Promise.resolve(window.pdfjsLib);
  return new Promise((res, rej) => {
    const sc = document.createElement('script'); sc.src = PDFJS + 'pdf.min.js';
    sc.onload = () => {
      window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.js';
      if (!(GD_TEST && GD_Q('gddbg'))) { res(window.pdfjsLib); return; }
      const log = console.log; console.log = (...a) => { const m = a.join(' '); if (/Warning|Info|Indexing/.test(m) && !/page=|getOperatorList|getTextContent|PDF [0-9a-f]{8}/.test(m)) gdNote(m.slice(0, 160)); log.apply(console, a); };
      const w = document.createElement('script'); w.src = PDFJS + 'pdf.worker.min.js'; w.onload = () => res(window.pdfjsLib); w.onerror = () => res(window.pdfjsLib); document.head.appendChild(w);
    };
    sc.onerror = () => rej(new Error('PDF 읽기 도구를 불러오지 못했어요'));
    document.head.appendChild(sc);
  });
}
async function prepGuide(file) {
  const g = (liveGuides || []).find((x) => x.fileId === $('#prepGuide').value);
  const st = $('#prepState');
  if (!g) { st.textContent = '지도서를 먼저 골라 주세요'; return; }
  if (Math.abs(file.size / 1048576 - (g.sizeMB || 0)) > 1) { st.textContent = `고른 PDF가 '${g.title}'와 크기가 달라요. 같은 파일인지 확인해 주세요`; return; }
  const lib = await loadPdfJs();
  class Range extends lib.PDFDataRangeTransport {
    requestDataRange(b, e) { file.slice(b, e).arrayBuffer().then((buf) => this.onDataRange(b, new Uint8Array(buf))); }
  }
  const first = new Uint8Array(await file.slice(0, 65536).arrayBuffer());
  const doc = await lib.getDocument({ range: new Range(file.size, first), length: file.size, disableAutoFetch: true, disableStream: true }).promise;
  let done = 0;
  for (const u of g.units) {
    if (!u.start) continue;
    const parts = [];
    for (let p = u.start; p < u.start + u.pages && p <= doc.numPages; p++) {
      st.textContent = `${u.name} 읽는 중 · ${p - u.start + 1}/${u.pages}쪽`;
      const tc = await (await doc.getPage(p)).getTextContent();
      parts.push(`[p.${p}]\n` + tc.items.map((it) => it.str + (it.hasEOL ? '\n' : '')).join(''));
    }
    const text = parts.join('\n');
    if (text.replace(/\[p\.\d+\]|\s/g, '').length < 50) { st.textContent = `${u.name}: 글자를 찾지 못했어요(스캔한 PDF일 수 있어요)`; continue; }
    await api.call('saveGuideText', { fileId: g.fileId, no: u.no, text });
    if (g.ready.indexOf(u.no) < 0) g.ready.push(u.no);
    delete g.lessons[u.no]; done++;
  }
  st.textContent = `${done}개 단원 글을 준비했어요`;
  fillPrep(); $('#prepGuide').value = g.fileId;
}
$('#prepPick').addEventListener('click', () => $('#prepFile').click());
$('#prepFile').addEventListener('change', async (e) => {
  const f = (e.target.files || [])[0]; e.target.value = '';
  if (!f) return;
  $('#prepPick').disabled = true;
  try { await prepGuide(f); } catch (err) { $('#prepState').textContent = '준비하지 못했어요. ' + err.message; }
  $('#prepPick').disabled = false;
});

/* ---------- 이름 폭 맞춤: '수업 슬라이드 빌더'를 'lexio365' 글자 폭과 같게 ---------- */
function fitBrand() {
  $$('.bw').forEach((bw) => {
    const n = $('.bw-n', bw), sb = $('.bw-s', bw); if (!n || !sb) return;
    sb.style.fontSize = ''; sb.style.letterSpacing = '';
    const W = n.getBoundingClientRect().width, S = sb.getBoundingClientRect().width;
    if (!W || !S) return;
    const fs = parseFloat(getComputedStyle(sb).fontSize);
    const want = fs * W / S, min = 9.5;
    sb.style.fontSize = Math.max(min, want).toFixed(2) + 'px';
    const S2 = sb.getBoundingClientRect().width, gap = W - S2, chars = sb.textContent.length;
    if (Math.abs(gap) > 0.5 && chars > 1) sb.style.letterSpacing = (gap / (chars - 1)).toFixed(2) + 'px';
  });
}
let fitT;
window.addEventListener('resize', () => { clearTimeout(fitT); fitT = setTimeout(fitBrand, 120); });
if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitBrand);

/* 1 → 2 수업안 */
let reqBook = null;
/* 1.5.10: 수업안을 짜는 동안 버튼 옆에 지난 시간과 안내를 보여 주고, 안 되면 이유를 그 자리에 남겨요 */
function planWait(el, btn) {
  const t0 = Date.now(), keep = btn.innerHTML;
  btn.disabled = true; btn.classList.add('busy'); btn.innerHTML = `<span class="spin" aria-hidden="true"></span>짜는 중`;
  el.classList.remove('bad'); el.hidden = false;
  const tick = () => {
    const sec = Math.floor((Date.now() - t0) / 1000), mm = Math.floor(sec / 60), ss = String(sec % 60).padStart(2, '0');
    const tip = sec < 100 ? '보통 1~2분 걸려요. 화면을 켜 둔 채 기다려 주세요.' : '조금 더 걸리고 있어요. 6분이 지나면 이유를 알려 드릴게요.';
    el.innerHTML = `<span class="spin" aria-hidden="true"></span><span><b>AI가 수업안을 짜고 있어요 · ${mm}:${ss}</b><br>${tip}</span>`;
  };
  tick(); const iv = setInterval(tick, 1000);
  return {
    done() { clearInterval(iv); el.hidden = true; btn.disabled = false; btn.classList.remove('busy'); btn.innerHTML = keep; },
    fail(msg) { clearInterval(iv); btn.disabled = false; btn.classList.remove('busy'); btn.innerHTML = keep; el.classList.add('bad'); el.hidden = false;
      el.innerHTML = `${icon('info')}<span><b>수업안을 짜지 못했어요</b><br>${esc(msg)}</span>`; },
  };
}
async function makePlan(fix) {
  if (!curGuide()) { toast('교과서를 먼저 골라 주세요'); return; }
  const btns = ['#toPlan', '#rePlan'].map((s) => $(s));
  const from = fix ? $('#rePlan') : $('#toPlan'), st = planWait(fix ? $('#planState2') : $('#planState'), from);
  btns.forEach((b) => (b.disabled = true));
  let ok = false;
  try {
    const req = request();
    if (api.live()) {
      planDraft = await api.call('planLesson', Object.assign(req, { fix: fix || '' }));
      reqBook = req.book;
      cleanPicks(planDraft); // 1.5.6: 타이머 같은 진행용 도구는 추천에서 빼요
    } else {
      await wait(700);
      planDraft = clone(window.LEXIO_SAMPLE);
      planDraft.meta.classSize = req.classSize;
      reqBook = 'math-2'; // 시험 모드는 늘 수학 6-2 예시
      if (fix) planDraft.plan.fixNote = fix;
      if (!isSamplePick() && !fix) toast('시험 모드에서는 예시 수업으로 보여 드려요. 서버를 연결하면 고른 차시로 만들어요');
    }
    st.done(); ok = true;
    renderPlan(); setStep(2); dirty = true; saveDraftSoon();
    if (fix) toast(api.live() ? '고칠 점을 넣어 다시 짰어요' : '시험 모드라 같은 예시를 보여 드려요');
  } catch (e) { st.fail(e.message || '알 수 없는 문제가 생겼어요. 다시 눌러 주세요.'); }
  btns.forEach((b) => (b.disabled = false));
  if (!ok) { const el = fix ? $('#planState2') : $('#planState'); el.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
}
$('#toPlan').addEventListener('click', () => makePlan());
$('#rePlan').addEventListener('click', () => makePlan($('#planFix').value.trim() || '다시 짜 주세요'));

const STEP_COLOR = { 도입: '#3CC79D', 전개: '#0E8A6B', 정리: '#0B5F4B' };
const TYPE_NAME = { cover: '표지', hook: '생각 열기', sort: '끌어서 나누기', parts3d: '돌려 보기', concept: '개념 정리', revolve: '돌려 만들기', quiz: '퀴즈', activity: '활동', cases: '생활 속 사례', think: '생각해 볼까요', visual: '시각 자료' };
function renderPlan() {
  const L = planDraft, m = L.meta, p = L.plan, b = bookById(reqBook);
  $('#manualNote').hidden = !m.manual;
  if (!Array.isArray(p.toolPicks)) {
    const inSlides = L.slides.filter((s) => s.type === 'tool').map((s) => s.tool);
    p.toolPicks = inSlides.length ? inSlides : TL.recommend(m);
  }
  p.toolPicks = p.toolPicks.filter((id, i, a) => TL.isTool(id) && a.indexOf(id) === i).slice(0, MAX_PICKS);
  if (!Array.isArray(p.toolRec)) p.toolRec = p.toolPicks.slice();
  applyToolPicks(L);
  $('#planHead').innerHTML = `<div class="pick-sum">${b ? `<img src="${cover(b.id)}" alt="">` : ''}<div style="min-width:0"><span class="lbl">${esc(m.subject)} · ${esc(m.unit)} · ${esc(m.lessonRange || m.lessonNo)}차시</span><b style="font-size:1.2rem">${esc(m.lessonTitle)}</b></div></div>
    <div class="plan-meta"><div class="kv"><span>학습 목표</span><b>${esc(m.goal)}</b></div><div class="kv"><span>성취기준</span><b>${esc(m.standard)}</b></div><div class="kv"><span>쪽수</span><b>${esc(m.pages)}</b></div></div>`;
  const total = p.flow.reduce((a, f) => a + f.min, 0);
  $('#flowBar').innerHTML = p.flow.map((f) => `<div style="flex:${f.min};background:${STEP_COLOR[f.step] || '#0E8A6B'}" title="${esc(f.step)} ${f.min}분">${f.min >= 8 ? esc(f.step) + ' ' : ''}${f.min}분</div>`).join('');
  $('#flowRows').innerHTML = p.flow.map((f) => `<li><b>${esc(f.step)} ${f.min}분</b><span>${esc(f.what)} <span class="muted small">(${esc(f.slides)}장)</span></span></li>`).join('') + `<li><b>합계</b><span>${total}분</span></li>`;
  $('#slideCount').textContent = `${L.slides.length}장`;
  $('#slideEdit').innerHTML = L.slides.map((s, i) => `<li><span class="n">${i + 1}</span><span class="t">${esc(s.type === 'tool' ? TL.toolName(s.tool) : TYPE_NAME[s.type] || s.type)}</span>
    <input class="inp" type="text" data-i="${i}" value="${esc(s.title || s.label || '')}" aria-label="${i + 1}장 제목"></li>`).join('');
  $$('#slideEdit input').forEach((inp) => inp.addEventListener('input', () => {
    const s = planDraft.slides[+inp.dataset.i], v = inp.value.trim();
    if (!v) return;
    if (s.type === 'quiz') s.label = v; else { s.title = v; s.hl = pickHl(v); }
  }));
  $('#planQs').innerHTML = p.questions.map((q) => `<li>${esc(q)}</li>`).join('');
  renderPicks();
  $('#planTools').innerHTML = (p.tools || []).map((t) => `<span class="chip">${esc(t)}</span>`).join('');
  $('#planMats').innerHTML = p.materials.map((x) => `<li>${esc(x.slide)}장 ${esc(x.kind)}: ${esc(x.why)}</li>`).join('');
}
function pickHl(t) {
  const words = ['어떻게', '무엇이', '무엇을', '무엇', '어디에', '어디', '어떤', '얼마나', '몇', '왜', '누가', '언제'];
  return words.find((w) => t.indexOf(w) >= 0) || '';
}

/* ---------- 도구함 · 추천 도구 ----------
   수업안에는 차시에 맞는 추천 도구가 먼저 들어가고(서버: AI(Claude 또는 Gemini)가 고름, 없으면 단원 이름으로 고름),
   선생님이 도구함에서 바꾸면 그 도구가 슬라이드에 그대로 들어가요. */
const TL = window.LexioTools, MAX_PICKS = 4;
/* 서버(AI)가 추천한 도구 중 진행용(타이머·발표자 뽑기·점수판·모둠 나누기·돌림판)과 과목에 안 맞는 것은 빼요 (1.5.6) */
function cleanPicks(L) {
  const p = L && L.plan; if (!p || !Array.isArray(p.toolPicks)) return;
  const subj = (L.meta && L.meta.subject) || '';
  const fits = (id) => { const c = TL.CATALOG.find((x) => x.tool === id); return !c || !subj || c.subj.some((x) => x === '공통' || subj.indexOf(x) >= 0 || x.indexOf(subj) >= 0); };
  p.toolPicks = p.toolPicks.filter((id) => TL.PROC.indexOf(id) < 0 && fits(id));
}
function applyToolPicks(L, final) {
  const picks = ((L.plan && L.plan.toolPicks) || []).filter(TL.isTool);
  /* 1.9.2: 도구를 고르면 활동 장 하나를 그 도구 장으로 바꿔요(장을 더 넣지 않아요). 도구를 빼면 원래 활동 장으로 되돌려요 */
  const back = (s) => {
    if (s._prev) return s._prev;
    if (s.role === 'learn') return { type: 'concept', role: s.role, act: s.act, label: s.label || '알아보기', title: s.act ? s.act + '을(를) 알아볼까요?' : '무엇을 알아볼까요?', hl: '' };
    if (s.role === 'act' || s.role === 'do') return { type: 'activity', role: s.role, act: s.act, label: s.label || '활동', title: s.act ? s.act + '을(를) 해 볼까요?' : '함께 해 볼까요?', hl: '' };
    return null;
  };
  L.slides = L.slides.map((s) => (s.type !== 'tool' || picks.indexOf(s.tool) >= 0 ? s : back(s))).filter(Boolean);
  // 1.5.12: 완성본에는 예시 자료(다른 주제의 글)를 넣지 않아요. 서버가 이 차시 내용으로 채운 도구만 남겨요
  if (final) return;
  const have = L.slides.filter((s) => s.type === 'tool').map((s) => s.tool);
  picks.filter((id) => have.indexOf(id) < 0).forEach((id) => {
    // 서버 수업안의 활동 장(시트 주요 활동 한 장)을 바꿔요. AI 없이 만든 뼈대처럼 활동 장 틀이 없으면 예전처럼 활동 앞에 넣어요
    const k = L.slides.findIndex((s) => s.type === 'activity' && (s.role === 'do' || s.role === 'act'));
    const t = TL.demoSlide(id, L.meta);
    if (k >= 0) { const was = L.slides[k]; t.role = was.role; t.act = was.act; t._prev = was; if (was.label) t.label = was.label; L.slides[k] = t; return; }
    let at = L.slides.findIndex((s, i) => i > 0 && (s.type === 'quiz' || s.type === 'activity' || s.type === 'cases'));
    if (at < 0) at = L.slides.length;
    L.slides.splice(at, 0, t);
  });
}
/* 서버에 보낼 수업안: 되돌리기용으로 기억해 둔 장(_prev)은 빼요 */
function planForServer(P) {
  const c = clone(P); (c.slides || []).forEach((s) => { delete s._prev; }); return c;
}
const tlStar = () => `<i class="tl-rec" title="추천" aria-label="추천">${icon('star')}</i>`;
function tlTile(x, mode, picks, rec) {
  const face = `<span class="tl-ic">${TL.toolIcon(x.tool)}</span><b>${esc(x.name)}</b>`;
  if (x.soon) return `<div class="tl soon" aria-disabled="true" title="${esc(x.name)} · 준비 중">${face}</div>`;
  if (mode === 'try') return `<button type="button" class="tl" data-try="${esc(x.tool)}" title="${esc(x.name)} 써 보기">${face}</button>`;
  const on = picks.indexOf(x.tool) >= 0;
  return `<div class="tl${on ? ' on' : ''}" role="checkbox" tabindex="0" aria-checked="${on}" data-pick="${esc(x.tool)}" title="${esc(x.name)}">${face}${rec.indexOf(x.tool) >= 0 ? tlStar() : ''}<button type="button" class="tl-try" data-try="${esc(x.tool)}" title="써 보기" aria-label="${esc(x.name)} 써 보기">${icon('play')}</button></div>`;
}
const subjSeg = (cur) => ['전체'].concat(TL.SUBJECTS).map((x) => `<button type="button" data-subj="${x}" class="${x === cur ? 'on' : ''}">${x}</button>`).join('');
function toolBoard(mode, subj, picks, rec) {
  const fit = (x) => subj === '전체' || x.subj.indexOf(subj) >= 0;
  const ready = TL.CATALOG.filter(fit).sort((a, b) => (rec.indexOf(b.tool) >= 0) - (rec.indexOf(a.tool) >= 0));
  const soon = TL.LATER_LIST.filter(fit);
  return (ready.length ? `<div class="tls">${ready.map((x) => tlTile(x, mode, picks, rec)).join('')}</div>` : '')
    + (soon.length ? `<div class="sec-t soon-t">${icon('clock')}준비 중 <span class="chip">${soon.length}</span></div><div class="tls">${soon.map((x) => tlTile(x)).join('')}</div>` : '');
}
/* 도구함 화면: 눌러서 바로 써 보기 */
let tlSubj = '전체';
function renderToolsView() { $('#toolSubj').innerHTML = subjSeg(tlSubj); $('#toolBoard').innerHTML = toolBoard('try', tlSubj, [], []); }
$('#toolSubj').addEventListener('click', (e) => { const b = e.target.closest('[data-subj]'); if (b) { tlSubj = b.dataset.subj; renderToolsView(); } });
$('#toolBoard').addEventListener('click', (e) => { const t = e.target.closest('[data-try]'); if (t) tryTool(t.dataset.try); });
function tryTool(id) {
  if (!TL.isTool(id)) return;
  const L = clone(window.LEXIO_SAMPLE);
  L.id = 'try-' + id; L.slides = [TL.demoSlide(id, view === 'make' && planDraft ? planDraft.meta : null)];
  L.meta.theme = null; L.meta.tryOnly = true; L.meta.lessonTitle = TL.toolName(id) + ' 써 보기';
  openFull('slide', L);
}
/* 수업안의 도구 칸 */
function renderPicks() {
  const p = planDraft.plan;
  $('#planPicks').innerHTML = p.toolPicks.map((id) => `<div class="tl sm on" data-try="${esc(id)}" role="button" tabindex="0" title="${esc(TL.toolName(id))} 써 보기"><span class="tl-ic">${TL.toolIcon(id)}</span><b>${esc(TL.toolName(id))}</b>${(p.toolRec || []).indexOf(id) >= 0 ? tlStar() : ''}<button type="button" class="tl-x" data-unpick="${esc(id)}" title="빼기" aria-label="${esc(TL.toolName(id))} 빼기">${icon('x')}</button></div>`).join('')
    + `<button type="button" class="tl sm add" id="openToolBox" title="도구함에서 고르기" aria-label="도구함에서 고르기"><span class="tl-ic">${icon('tool')}</span></button>`;
}
function setPicks(list) {
  planDraft.plan.toolPicks = list.filter(TL.isTool).slice(0, MAX_PICKS);
  applyToolPicks(planDraft); renderPlan(); dirty = true;
}
$('#planPicks').addEventListener('click', (e) => {
  const x = e.target.closest('[data-unpick]');
  if (x) { e.stopPropagation(); return setPicks(planDraft.plan.toolPicks.filter((id) => id !== x.dataset.unpick)); }
  if (e.target.closest('#openToolBox')) return openToolBox();
  const t = e.target.closest('[data-try]'); if (t) tryTool(t.dataset.try);
});
$('#planPicks').addEventListener('keydown', (e) => {
  if (e.target.closest('button')) return;
  const t = e.target.closest('[data-try]');
  if (t && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); tryTool(t.dataset.try); }
});
/* 도구함 고르기 창 */
let tmPicks = [], tmSubj = '전체';
function openToolBox() {
  tmPicks = planDraft.plan.toolPicks.slice();
  const sj = planDraft.meta && planDraft.meta.subject; tmSubj = TL.SUBJECTS.indexOf(sj) >= 0 ? sj : '전체';
  renderToolBox(); openModal('#toolModal');
}
function renderToolBox() {
  $('#tmSubj').innerHTML = subjSeg(tmSubj);
  $('#tmBoard').innerHTML = toolBoard('pick', tmSubj, tmPicks, planDraft.plan.toolRec || []);
  $('#tmCount').textContent = `${tmPicks.length} / ${MAX_PICKS}`;
}
$('#tmSubj').addEventListener('click', (e) => { const b = e.target.closest('[data-subj]'); if (b) { tmSubj = b.dataset.subj; renderToolBox(); } });
function togglePick(id) {
  const i = tmPicks.indexOf(id);
  if (i >= 0) tmPicks.splice(i, 1);
  else if (tmPicks.length >= MAX_PICKS) return toast(`도구는 ${MAX_PICKS}개까지 고를 수 있어요`);
  else tmPicks.push(id);
  renderToolBox();
}
$('#tmBoard').addEventListener('click', (e) => {
  const t = e.target.closest('[data-try]'); if (t) { e.stopPropagation(); return tryTool(t.dataset.try); }
  const p = e.target.closest('[data-pick]'); if (p) togglePick(p.dataset.pick);
});
$('#tmBoard').addEventListener('keydown', (e) => {
  if (e.target.closest('button')) return;
  const p = e.target.closest('[data-pick]');
  if (p && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); togglePick(p.dataset.pick); }
});
$('#tmDone').addEventListener('click', () => { closeModals(); setPicks(tmPicks); });

/* 2 → 3 → 4 만들기 */
const BUILD_STEPS = ['지도서 해당 쪽 읽기', '수업안대로 흐름 맞추기', '그림·사진 고르기', '슬라이드 만들기', '활동지 만들기', '자동 검수'];
async function build(fix) {
  setStep(3);
  $('#buildLead').textContent = fix ? '고칠 점을 넣어 다시 만들고 있어요' : '수업 자료를 만들고 있어요';
  $('#progList').innerHTML = BUILD_STEPS.map((t) => `<li><span class="dot">${icon('check')}</span>${esc(t)}</li>`).join('');
  const lis = $$('#progList li'), bar = $('#progBar');
  const mark = (i) => { lis.forEach((li, k) => { li.classList.toggle('ok', k < i); li.classList.toggle('now', k === i); }); bar.style.width = Math.round((i / lis.length) * 100) + '%'; };
  try {
    let L;
    if (planDraft.meta && planDraft.meta.manual) {
      /* 1.6.0: AI 없이 만든 뼈대는 AI를 부르지 않고 바로 완성본으로 (사진은 서버가 있으면 찾아요) */
      L = clone(planDraft); L.id = undefined;
      mark(3); applyToolPicks(L);
      if (api.live()) { mark(2); await fillPhotos(L); }
    } else if (api.live()) {
      mark(0);
      const base = await api.call('buildLesson', { part: 'slides', plan: planForServer(planDraft), fix: fix || '' });
      mark(4);
      const ws = await api.call('buildLesson', { part: 'worksheet', plan: planForServer(planDraft), lesson: base, fix: fix || '' });
      base.worksheet = ws.worksheet || ws; L = base;
      L.plan = Object.assign({}, planDraft.plan, L.plan || {}, { toolPicks: planDraft.plan.toolPicks, toolRec: planDraft.plan.toolRec });
      applyToolPicks(L, true); // 선생님이 빼신 도구는 빼요 (차시 내용으로 채워지지 않은 도구는 예시 글이 섞이지 않게 넣지 않아요)
      mark(2); await fillPhotos(L);
    } else {
      for (let i = 0; i < lis.length; i++) { mark(i); await wait(i === 3 ? 900 : 520); }
      L = clone(planDraft);
    }
    L.slides.forEach((s) => { delete s._prev; });
    L.meta.theme = currentTheme();
    mark(lis.length);
    current = L; await wait(300);
    renderResult(); setStep(4); dirty = true; saveDraftSoon();
  } catch (e) { toast('만들지 못했어요. ' + e.message); setStep(2); }
}
$('#toBuild').addEventListener('click', () => build());
$('#reBuild').addEventListener('click', () => {
  const fix = $('#buildFix').value.trim();
  if (!fix) { toast('고칠 점을 먼저 적어 주세요'); $('#buildFix').focus(); return; }
  if (!api.live()) toast('시험 모드라 같은 예시로 다시 보여 드려요');
  build(fix);
});

/* ---------- 1.6.0: AI 없이 만들기 ----------
   단원·차시 이름(앱 안의 차시 목록)으로 수업 뼈대를 바로 만들어요. AI를 부르지 않아 기다리지 않고,
   글은 완성본에서 '직접 고치기'로 선생님이 바꿔요. 도구는 이 차시에 맞는 추천 도구를 넣어요. */
const josaUl = (w) => { const c = String(w).trim().slice(-1).charCodeAt(0); return c >= 0xAC00 && c <= 0xD7A3 && (c - 0xAC00) % 28 ? '을' : '를'; };
function askTitle(t, unitName, subject) {
  t = String(t || '').replace(/[.?!\s]+$/, '').replace(/^\d+(~\d+)?차시$/, '');
  if (!t || /단원 도입/.test(t)) return `${unitName}에서는 무엇을 배울까요?`;
  t = t.replace(/(까요)\s*[⑴-⒇(（].*$/, '$1').replace(/\s*\[[^\]]*\]$/, '').trim(); // 1.9.0: 'ㅇㅇ할까요 ⑵ …', '[리코더 2중주]' 꼬리는 빼요
  if (/[은는]$/.test(t)) return t + ' 무엇일까요?';
  if (/하기$/.test(t)) return t.replace(/하기$/, '해 볼까요?');
  if (/까요$/.test(t)) return t + '?';
  if (/해요$/.test(t)) return t.replace(/해요$/, '해 볼까요?');
  if (/요$/.test(t)) return t + '?';
  // 1.9.0: 과목마다 어울리는 발문 틀
  if (subject === '음악') return `「${t}」${josaUl(t)} 어떻게 표현해 볼까요?`;
  if (subject === '미술') return `${t}, 어떻게 표현해 볼까요?`;
  if (subject === '체육' || subject === '실과') return `${t}, 어떻게 해 볼까요?`;
  if (/[가-힣)]$/.test(t) && !/[다요]$/.test(t)) return `${t}${josaUl(t.replace(/\)$/, '').replace(/.*\(/, '') || t)} 알아볼까요?`;
  return `${t}, 함께 알아볼까요?`;
}
/* 1.9.0: 지도서에서 뽑아 둔 발문(q, [발문, 답])·활동(s)·흐름(f) — app/lesson-extra.js (국어 제외) */
function extraOf(u, g, r) {
  const E = window.LESSON_EXTRA || {}, id = g && (g.book || g.id);
  const X = E[id] || (E[id + '-1'] || E[id + '-2'] ? Object.assign({}, E[id + '-1'], E[id + '-2']) : null); // 도덕은 지도서가 1·2권
  if (!X || !u) return {};
  const k = normName(u.name), key = Object.keys(X).find((x) => normName(x) === k);
  if (!key) return {};
  const U = X[key], no = +r.lessonNo;
  if (U[r.lessonRange]) return U[r.lessonRange];
  if (U[String(no)]) return U[String(no)];
  const hit = Object.keys(U).find((x) => { const a = x.split('~').map(Number); return a.length === 2 && no >= a[0] && no <= a[1]; });
  return hit ? U[hit] : {};
}
const qmark = (t) => { t = String(t || '').trim().replace(/[.。]$/, ''); return /[?？]$/.test(t) ? t : t + '?'; };
const softEnd = (t) => String(t || '').trim().replace(/봅시다\.?$/, '봐요.').replace(/합시다\.?$/, '해요.');
/* 지도서 말투(…한다, …하기)를 학생에게 하는 말(…해요)로 */
const kidSay = (x) => { x = String(x || '').trim().replace(/\.$/, '');
  const y = x.replace(/ 수 있다$/, ' 수 있어요').replace(/이해한다$/, '이해해요').replace(/안다$/, '알아요').replace(/가진다$/, '가져요').replace(/진다$/, '져요')
    .replace(/한다$/, '해요').replace(/알아보기$/, '알아봐요').replace(/보기$/, '봐요').replace(/하기$/, '해요').replace(/만들기$/, '만들어요').replace(/그리기$/, '그려요')
    .replace(/쓰기$/, '써요').replace(/부르기$/, '불러요').replace(/듣기$/, '들어요').replace(/읽기$/, '읽어요').replace(/찾기$/, '찾아요').replace(/나누기$/, '나눠요');
  return y === x ? '' : y + '.'; };
function manualLesson() {
  const r = request(), g = curGuide(), u = curUnit(g), b = bookById(r.book);
  /* 1.6.1: 지도서에서 뽑아 둔 학습 목표·주요 활동, 1.9.0: 발문·활동·흐름까지 넣어요(없으면 예전처럼 빈 칸 글) */
  const li = lessonItems(u, g).find((x) => x.n === r.lessonNo) || {};
  const goals = (li.goals || []).map((x) => x.replace(/\.$/, '')), acts = li.acts || [];
  const ex = extraOf(u, g, r);
  const qs = (ex.q || []).map((x) => (Array.isArray(x) ? { q: qmark(x[0]), a: String(x[1] || '') } : { q: qmark(x), a: '' })).filter((x) => x.q.length > 3);
  const doSteps = (ex.s || []).map(softEnd), flow = ex.f || [];
  const selfs = goals.map(kidSay).filter(Boolean).slice(0, 3);
  const unitName = String(u.name || '').replace(/^\d+\.\s*/, '');
  const q = askTitle(r.lessonTitle, unitName, r.subject);
  const meta = { grade: 6, semester: (b && b.sem) || sem, subject: r.subject, unit: r.unit, lessonNo: r.lessonNo, lessonRange: r.lessonRange,
    lessonTitle: r.lessonTitle, standard: '', pages: '', goal: goals.map((x) => x + '.').join(' '), minutes: r.minutes, classSize: r.classSize,
    point: SUBJECT_COLOR[r.subject] || '#0E8A6B', manual: true };
  // 1.9.0: 추천 도구는 차시 이름·목표에 지도서의 활동·흐름 낱말까지 보고 골라요(3개까지)
  const picks = TL.recommend(Object.assign({}, meta, { goal: [meta.goal].concat(acts, doSteps, flow).join(' ') })).filter((id) => TL.PROC.indexOf(id) < 0).slice(0, 3);
  const photo = () => ({ search: (unitName + ' ' + String(r.lessonTitle || '').replace(/\d+차시/, '')).trim().slice(0, 60), ai: '' });
  // 여는 질문: 답이 없는 첫 발문(지도서), 나머지는 '생각해 볼까요' 장으로
  const openI = qs.findIndex((x) => !x.a && x.q.length <= 46);
  const openQ = openI >= 0 ? qs[openI].q : '오늘은 무엇을 알아볼까요?';
  const rest = qs.filter((x, i) => i !== openI).slice(0, 6);
  const hlOf = (t) => (t.match(/(무엇|어떻게|왜|어떤|어디|누구|얼마나|언제)/) || [])[1] || pickHl(t);
  // 할 일: 교과서 활동 단계 → 시트의 주요 활동 → 지도서 흐름 순서로 3개까지
  const tasks = [];
  doSteps.concat(acts.map((x) => kidSay(x) || x), flow).forEach((x) => { x = String(x || '').trim(); if (x.length < 9 && !/[요다]\.?$/.test(x)) return; // '모범 사례' 같은 짧은 이름은 할 일이 아니에요
    if (x && tasks.length < 3 && !tasks.some((y) => y.replace(/\W/g, '').slice(0, 12) === x.replace(/\W/g, '').slice(0, 12))) tasks.push(x); });
  const think = [];
  for (let i = 0; i < rest.length; i += 3) think.push({ type: 'think', label: think.length ? '더 생각해 보기' : '생각해 보기', title: think.length ? '더 생각해 볼까요?' : '함께 생각해 볼까요?', hl: '생각', cards: rest.slice(i, i + 3), seconds: 30 });
  const slides = [
    { type: 'cover', label: `6학년 ${r.subject} · ${u.no}단원 ${unitName} · ${r.lessonRange}차시`, title: q, hl: pickHl(q), sub: '함께 알아봐요', photoQuery: photo() },
    { type: 'hook', label: '생각 열기', title: openQ, hl: hlOf(openQ), body: openI >= 0 ? '사진을 보며 떠오르는 생각을 짝과 나눠 보세요.' : '사진을 보고 떠오르는 것을 이야기해 보세요.', photoQuery: photo(),
      reveal: { button: '학습 문제 볼까요', text: q } },
    goals.length
      ? { type: 'concept', label: '학습 목표', title: '오늘은 무엇을 할 수 있게 될까요?', hl: '무엇을', key: '목표', points: goals.slice(0, 3).map((x) => kidSay(x) || x + '.'), conclusion: '' }
      : null,
    ...think,
    tasks.length
      ? { type: 'activity', label: '함께 해 보기 · 5분', title: '무엇을 해 볼까요?', hl: '무엇을', tasks, minutes: 5 }
      : { type: 'activity', label: '함께 해 보기 · 5분', title: '친구와 무엇을 나눠 볼까요?', hl: '무엇을', tasks: ['짝과 오늘 배운 내용을 말해요.', '알게 된 것을 활동지에 적어요.', '모둠에서 한 명이 발표해요.'], minutes: 5 },
    selfs.length
      ? { type: 'concept', label: '정리하기', title: '오늘 배운 것을 말할 수 있나요?', hl: '말할', key: '정리', points: selfs, conclusion: '짝에게 한 가지씩 설명해 봐요.' }
      : { type: 'concept', label: '정리하기', title: '오늘 알게 된 것은 무엇일까요?', hl: '무엇', points: ['첫 번째로 알게 된 것', '두 번째로 알게 된 것', '세 번째로 알게 된 것'], conclusion: '오늘 배운 것을 한 문장으로 정리해요.' },
  ].filter(Boolean);
  const n = slides.length + picks.length;
  const mid = (flow.length ? flow : tasks.length ? tasks : acts).slice(0, 4).join(', ');
  const lastQ = rest.length ? rest[rest.length - 1].q : '';
  return {
    id: 'draft', meta, slides,
    plan: { flow: [{ step: '도입', min: 5, what: openI >= 0 ? `생각 열기(${openQ}), 학습 문제 확인` : '생각 열기, 학습 문제 확인', slides: '1~2' },
      { step: '전개', min: r.minutes - 15, what: mid || '도구로 직접 해 보기, 생각 나누기', slides: `3~${n - 1}` }, { step: '정리', min: 10, what: '배운 것 말하기, 짝 활동, 발표', slides: String(n) }],
      questions: [q].concat(qs.map((x) => x.q)).slice(0, 8), tools: picks.map((id) => TL.toolName(id)), materials: [], toolPicks: picks, toolRec: picks.slice(), manual: true },
    worksheet: { problem: q, acts: [
      tasks[0] ? { title: `활동 1. ${tasks[0]}`, guide: '해 본 것과 알게 된 것을 써 보세요.', kind: 'lines', lines: 4 }
        : { title: '활동 1. 오늘 알게 된 것은 무엇인가요?', guide: '알게 된 것을 세 가지 써 보세요.', kind: 'lines', lines: 4 },
      tasks[1] ? { title: `활동 2. ${tasks[1]}`, guide: '해 본 것과 알게 된 것을 써 보세요.', kind: 'lines', lines: 3 }
        : rest[0] ? { title: `활동 2. ${rest[0].q}`, guide: '내 생각을 써 보세요.', kind: 'lines', lines: 3 }
        : { title: '활동 2. 친구의 생각은 어땠나요?', guide: '친구에게 들은 내용을 써 보세요.', kind: 'lines', lines: 3 },
      { title: lastQ && lastQ !== (rest[0] || {}).q ? `생각 넓히기. ${lastQ}` : '생각 넓히기. 더 알고 싶은 것은 무엇인가요?', guide: '내 생각을 써 보세요.', kind: 'lines', lines: 2 }],
      self: selfs.length ? selfs : ['오늘 배운 내용을 말할 수 있어요.', '친구와 생각을 나눌 수 있어요.'] },
  };
}
$('#toManual').addEventListener('click', () => {
  if (!curGuide()) { toast('교과서를 먼저 골라 주세요'); return; }
  try { planDraft = manualLesson(); reqBook = request().book; } catch (e) { toast('뼈대를 만들지 못했어요. ' + e.message); return; }
  renderPlan(); setStep(2); dirty = true; saveDraftSoon();
  toast('AI 없이 뼈대를 만들었어요. 완성본에서 글을 직접 고쳐 주세요');
  coverPhoto(planDraft);
});
/* 1.9.0: 표지 사진 한 장을 찾아 화면을 채우는 발문 표지로(서버 키가 있으면 Unsplash·Pixabay, 없으면 Openverse). 못 찾으면 표지의 사진 넣기 버튼으로 골라요 */
async function coverPhoto(L) {
  const s = L && L.slides && L.slides[0]; if (!s || s.photo || !s.photoQuery) return;
  const q = s.photoQuery.search || ''; let d = null;
  if (api.live()) { try { d = await api.call('fetchPhoto', { query: q, ai: '' }); } catch (e) { d = null; } }
  if (!(d && d.found)) d = await openPhoto(q);
  if (d && d.found && planDraft === L && !s.photo) { s.photo = { src: d.dataUri, credit: d.credit || '' }; dirty = true; saveDraftSoon(); }
}

/* ---------- 1.6.0: 중간 저장 ----------
   만드는 동안 고를 때마다 이 기기(IndexedDB)에 저절로 저장하고, 로그인해 있으면 서버에도 올려 다른 기기에서 이어서 만들어요.
   '중간 저장' 버튼은 바로 서버까지 저장해요. 최근 5개까지 둬요. */
let draftId = null, draftT = 0, draftSrvT = 0, draftBusy = false;
const DRAFT_KEY = () => 'drafts-' + ((me() && me().id) || 'local');
const newDraftId = () => 'D' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
async function localDrafts() { const v = await idb.get(DRAFT_KEY()); return Array.isArray(v) ? v : []; }
function draftState() {
  const src = current || planDraft, m = (src && src.meta) || {};
  let r = {}; try { r = request(); } catch (e) { r = {}; }
  return {
    id: draftId || (draftId = newDraftId()), v: 1, savedAt: new Date().toISOString(),
    title: (src && src.slides && src.slides[0] && src.slides[0].title) || r.lessonTitle || '만들던 수업',
    subject: m.subject || r.subject || '', unit: m.unit || r.unit || '', lessonRange: m.lessonRange || r.lessonRange || '',
    step: current ? 4 : planDraft ? 2 : 1,
    form: { sem, book: pickBook, unitNo: r.unitNo, lessonNo: r.lessonNo, classSize: $('#classSize').value, minutes: $('#minutes').value, memo: $('#memo').value,
      planFix: $('#planFix').value, buildFix: $('#buildFix').value, tpl: pickTpl },
    reqBook, planDraft, current,
  };
}
function paintDraftSt(t, ok) { const el = $('#draftSt'); if (!el) return; el.textContent = t; el.classList.toggle('ok', !!ok); }
const hhmm = (d) => { const x = new Date(d); return isNaN(x) ? '' : x.toLocaleTimeString('ko-KR', { hour: 'numeric', minute: '2-digit' }); };
function saveDraftSoon() {
  if (view !== 'make' || step === 3) return;
  clearTimeout(draftT); draftT = setTimeout(() => saveDraftNow(false), 1500);
}
async function saveDraftNow(toServer) {
  clearTimeout(draftT);
  if (!dirty && !planDraft && !current) { if (toServer) toast('아직 저장할 내용이 없어요'); return false; }
  const d = draftState();
  const list = (await localDrafts()).filter((x) => x.id !== d.id);
  list.unshift(d);
  const ok = await idb.set(DRAFT_KEY(), list.slice(0, 5));
  paintDraftSt(ok ? `이 기기에 저장 ${hhmm(d.savedAt)}` : '이 기기에 저장하지 못했어요', ok);
  clearTimeout(draftSrvT);
  if (api.live() && me()) {
    if (toServer) return pushDraft(d);
    draftSrvT = setTimeout(() => pushDraft(d), 15000);
  } else if (toServer) toast(ok ? '이 기기에 중간 저장했어요' : '저장하지 못했어요');
  return ok;
}
async function pushDraft(d) {
  if (draftBusy) return false; draftBusy = true;
  try {
    await api.call('saveDraft', { draft: d });
    paintDraftSt(`저장됨 ${hhmm(d.savedAt)} · 다른 기기에서도 이어서`, true);
    return true;
  } catch (e) {
    /* 서버가 아직 1.6.7 전이면 중간 저장 기능이 없어요. 이 기기 저장은 그대로 돼요 */
    paintDraftSt(`이 기기에 저장 ${hhmm(d.savedAt)}`, true);
    return false;
  } finally { draftBusy = false; }
}
async function allDrafts() {
  const local = await localDrafts(), by = {};
  local.forEach((d) => { by[d.id] = Object.assign({ where: 'local' }, d); });
  if (api.live() && me()) {
    try {
      (await api.call('listDrafts', {})).forEach((x) => {
        const l = by[x.id];
        if (!l || String(x.savedAt) > String(l.savedAt)) by[x.id] = Object.assign({ where: 'server' }, x);
      });
    } catch (e) { /* 서버에 중간 저장 기능이 없으면 이 기기 것만 */ }
  }
  return Object.values(by).sort((a, b) => String(b.savedAt).localeCompare(String(a.savedAt))).slice(0, 5);
}
const STEP_TXT = { 1: '교과서·차시 고르는 중', 2: '수업안 확인 중', 4: '완성본 고치는 중' };
function draftRow(d) {
  const when = new Date(d.savedAt), day = isNaN(when) ? '' : `${when.getMonth() + 1}/${when.getDate()} ${hhmm(when)}`;
  return `<div class="lesson draft"><div class="subj" style="background:${SUBJECT_COLOR[d.subject] || '#0E8A6B'}">${esc(String(d.subject || '수').slice(0, 1))}</div>
    <div style="min-width:0"><h4>${esc(d.title)}</h4><p>${esc([d.unit, d.lessonRange ? d.lessonRange + '차시' : ''].filter(Boolean).join(' · '))}</p>
    <div class="chips"><span class="chip acc">${esc(STEP_TXT[d.step] || '만드는 중')}</span><span class="chip">${esc(day)}</span></div></div>
    <div class="lesson-act"><button class="btn sm acc keep" data-draft="${esc(d.id)}">${icon('play')}이어서 만들기</button><button class="btn sm" data-draft-del="${esc(d.id)}">${icon('trash')}지우기</button></div></div>`;
}
async function renderDrafts() {
  const list = await allDrafts();
  const html = list.map(draftRow).join('');
  ['#homeDraft', '#makeDraft'].forEach((s) => { const box = $(s); if (!box) return; box.innerHTML = html; iconize(box); });
  $('#homeDraftSec').hidden = !list.length;
  $('#makeDraftSec').hidden = !list.length || step !== 1 || !!planDraft;
}
async function resumeDraft(id) {
  let d = (await localDrafts()).find((x) => x.id === id) || null;
  if (api.live() && me()) {
    try { const s = await api.call('getDraft', { id }); if (s && (!d || String(s.savedAt) > String(d.savedAt))) d = s; } catch (e) { /* 이 기기 것으로 */ }
  }
  if (!d) { toast('중간 저장한 수업을 찾지 못했어요'); return; }
  const f = d.form || {};
  show('make', { instant: true });
  sem = +f.sem || sem; pickBook = f.book || pickBook; current = null; planDraft = null;
  await renderGuides();
  if (f.unitNo) { $('#unitSel').value = String(f.unitNo); fillLessons(); }
  if (f.lessonNo) $('#lessonSel').value = String(f.lessonNo);
  $('#classSize').value = f.classSize || settings.classSize; $('#minutes').value = f.minutes || '40'; $('#memo').value = f.memo || '';
  $('#planFix').value = f.planFix || ''; $('#buildFix').value = f.buildFix || '';
  if (f.tpl && tplById(f.tpl)) { pickTpl = f.tpl; store.set('lexio-tpl-pick', f.tpl); renderTemplates(); }
  reqBook = d.reqBook || f.book || null; planDraft = d.planDraft || null; current = d.current || null; draftId = d.id;
  if (current) { renderResult(); setStep(4); } else if (planDraft) { renderPlan(); setStep(2); } else setStep(1);
  dirty = true; paintDraftSt(`불러옴 · ${hhmm(d.savedAt)}에 저장한 것`, true);
  $('#makeDraftSec').hidden = true;
  toast('만들던 수업을 이어서 열었어요');
}
async function dropDraft(id) {
  await idb.set(DRAFT_KEY(), (await localDrafts()).filter((x) => x.id !== id));
  if (api.live() && me()) { try { await api.call('deleteDraft', { id }); } catch (e) { /* 서버에 없으면 그만 */ } }
  if (draftId === id) draftId = null;
}
document.addEventListener('click', async (e) => {
  const go = e.target.closest('[data-draft]'), del = e.target.closest('[data-draft-del]');
  if (go) { const id = go.dataset.draft; return askLeave(() => resumeDraft(id)); }
  if (del) { del.disabled = true; await dropDraft(del.dataset.draftDel); toast('중간 저장한 수업을 지웠어요'); renderDrafts(); }
});
$('#draftSave').addEventListener('click', async () => {
  const b = $('#draftSave'); b.disabled = true;
  const ok = await saveDraftNow(true);
  b.disabled = false;
  if (ok === true && api.live() && me()) toast('중간 저장했어요. 다른 기기에서도 이어서 만들 수 있어요');
  else if (api.live() && me()) toast('이 기기에 중간 저장했어요');
});
/* 만들기 화면에서 고르거나 적을 때마다 저절로 저장 */
['input', 'change', 'click'].forEach((ev) => $('#v-make').addEventListener(ev, (e) => { if (!e.target.closest('#draftSave,[data-draft],[data-draft-del]')) setTimeout(() => { if (dirty) saveDraftSoon(); }, 0); }));
/* 탭을 닫거나 다른 앱으로 넘어갈 때도 저장 */
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden' && view === 'make' && dirty && step !== 3) saveDraftNow(false); });

/* 사진: 슬라이드의 photoQuery마다 서버에서 Unsplash → Pixabay → 캔바 AI 순서로 찾아요.
   못 찾으면 그 자리는 그림으로 두고, 캔바 AI로 만들 사진 설명을 검수 탭에 모아 보여 줘요. */
async function fillPhotos(L) {
  L.meta.needAi = [];
  const spots = [];
  (L.slides || []).forEach((s, i) => {
    if (s.photoQuery) spots.push({ obj: s, n: i + 1 });
    // 1.5.6: 생활 속 사례(cases)는 photos에 사진 자리가 있어요. 전에는 이 칸을 빠뜨려 사진을 찾지 않았어요
    (s.photos || s.items || s.cases || []).forEach((p) => { if (p && p.photoQuery) spots.push({ obj: p, n: i + 1 }); });
  });
  for (const sp of spots.slice(0, 8)) {
    const q = sp.obj.photoQuery || {};
    let d = null;
    try { d = await api.call('fetchPhoto', { query: q.search || '', ai: q.ai || '' }); } catch (e) { d = null; }
    if (!(d && d.found) && q.search) d = await openPhoto(q.search); // 서버에 사진 키가 없으면 키 없이 쓰는 Openverse에서 찾아요
    if (d && d.found) sp.obj.photo = { src: d.dataUri, credit: d.credit };
    else if (q.ai) L.meta.needAi.push({ slide: sp.n, prompt: q.ai });
  }
}
/* Openverse: 키 없이 쓰는 공개 사진 검색(크리에이티브 커먼즈). 수업에 쓰고 출처를 적어요. 실패하면 그 자리는 그림으로 둬요 (1.5.6) */
async function openPhoto(search) {
  try {
    const u = 'https://api.openverse.org/v1/images/?page_size=6&mature=false&aspect_ratio=wide&license=by,by-sa,cc0,pdm&q=' + encodeURIComponent(String(search).slice(0, 80));
    const r = await fetch(u, { headers: { Accept: 'application/json' } }); if (!r.ok) return null;
    const list = ((await r.json()).results || []).filter((p) => p && p.id);
    for (const p of list.slice(0, 3)) {
      try {
        const img = await fetch('https://api.openverse.org/v1/images/' + encodeURIComponent(p.id) + '/thumb/'); if (!img.ok) continue;
        const blob = await img.blob(); if (!/^image\/(jpeg|png|webp)$/.test(blob.type) || blob.size > 3 * 1048576) continue;
        const dataUri = await new Promise((ok, no) => { const fr = new FileReader(); fr.onload = () => ok(fr.result); fr.onerror = no; fr.readAsDataURL(blob); });
        const l = String(p.license || '').toLowerCase(), lic = l === 'pdm' ? '퍼블릭 도메인' : l === 'cc0' ? 'CC0' : l ? 'CC ' + l.toUpperCase() + (p.license_version ? ' ' + p.license_version : '') : '';
        return { found: true, dataUri, credit: '사진: ' + (p.creator || '작가 미상') + ' / Openverse' + (lic ? ' (' + lic + ')' : '') };
      } catch (e) { /* 다음 사진 */ }
    }
  } catch (e) { /* 연결이 안 되면 그림으로 */ }
  return null;
}

/* 미리보기: 같은 페이지 안의 빈 iframe에 직접 써요(다른 사이트를 불러오지 않음) */
/* 1.9.0: 슬라이드의 빈 사진 자리에 선생님이 고른 사진을 수업에 저장해요(k: 몇째 장, j: 사례 사진 몇째) */
function hookPhoto(frame, L, save) {
  try {
    const w = frame && frame.contentWindow; if (!w || !L) return;
    // 1.9.0: 사진 찾기 — 서버에 사진 키가 있으면 Unsplash·Pixabay도 함께 찾고, 한글 낱말을 영어로 바꿔 줘요
    if (api.live()) {
      w.__lexioSearch = (q, kind) => api.call('searchImages', { q: String(q || '').slice(0, 80), kind }).catch(() => null);
      w.__lexioFetch = (it) => api.call('fetchImage', { url: it.full || it.thumb, dl: it.dl || '' }).then((d) => d && d.dataUri).catch(() => null);
    }
    if (L.meta && L.meta.tryOnly) return;
    w.__lexioPhoto = (k, j, url, credit) => {
      const s = L.slides[k]; if (!s || !/^data:image\/(jpeg|png|webp);base64,/.test(url)) return false;
      const ph = { src: url, credit: String(credit || '').slice(0, 160) };
      if (j == null) s.photo = ph;
      else if (s.photos && s.photos[j]) s.photos[j].photo = ph;
      else return false;
      if (save) save(L);
      return true;
    };
  } catch (e) {}
}
function writeFrame(frame, html) {
  const d = frame.contentDocument;
  if (!d) return;
  d.open(); d.write(html); d.close();
}
function renderResult() {
  const L = current;
  writeFrame($('#pvSlide'), LexioRender.renderSlides(L)); hookPhoto($('#pvSlide'), L, () => saveCurrentEdits());
  writeFrame($('#pvSheet'), LexioRender.renderWorksheet(L));
  renderKey(L);
  tab('slide');
  renderChecks(checksOf(L), null);
  setTimeout(runLayoutCheck, 1600);
}
/* 1.9.2: 자동 검수는 서버가 보낸 검사 결과(lesson.review·worksheet.review)를 그대로 보여 줘요.
   서버 검사가 없는 수업(AI 없이 만든 수업, 예전 수업)만 앱이 볼 수 있는 것을 봐요 */
function checksOf(L) {
  const ok = (x) => x && typeof x === 'object' && x.item;
  const srv = (Array.isArray(L.review) ? L.review : []).concat(Array.isArray(L.worksheet && L.worksheet.review) ? L.worksheet.review : []).filter(ok);
  return srv.length ? srv.map((x) => ({ group: String(x.group || ''), item: String(x.item), ok: !!x.ok, note: String(x.note || '') })) : LexioRender.review(L);
}
/* 1.9.2: 활동지 정답은 앱(선생님 화면)에만 보여요 — 서버가 준 worksheet.key, 없으면 문제마다의 key */
function renderKey(L) {
  const W = (L && L.worksheet) || {}, box = $('#sheetKey'); if (!box) return;
  let rows = Array.isArray(W.key) && W.key.length ? W.key.map((t) => { const i = String(t).lastIndexOf(' → '); return i > 0 ? [String(t).slice(0, i), String(t).slice(i + 3)] : ['', String(t)]; })
    : (W.acts || []).filter((a) => a && a.key).map((a) => [a.title || '', String(a.key)]);
  box.hidden = !rows.length; box.open = false;
  $('#sheetKeyList').innerHTML = rows.map(([t, k]) => `<li>${t ? esc(t) + '<br>' : ''}<b>${esc(k)}</b></li>`).join('');
}
function renderChecks(list, layout) {
  const ok = `<span class="ck">${icon('check')}</span>`;
  const no = `<span class="ck no">${icon('info')}</span>`;
  let html = list.map((c) => `<li>${c.ok ? ok : no}<div>${esc(c.item)}${c.note ? `<br><small>${esc(c.note)}</small>` : ''}</div><span class="grp">${esc(c.group)}</span></li>`).join('');
  if (layout === null) html += `<li><span class="ck">${icon('clock')}</span><div>화면 밖으로 나가는 글자 찾는 중…</div><span class="grp">디자인</span></li>`;
  else if (layout) html += layout.length
    ? `<li>${no}<div>화면 밖으로 나가거나 잘린 글이 ${layout.length}곳 있어요<br><small>${layout.slice(0, 4).map((x) => `${x.slide}장 '${esc(x.what)}' ${esc(x.why)}`).join(' · ')}</small></div><span class="grp">디자인</span></li>`
    : `<li>${ok}<div>모든 장에서 잘리거나 넘치는 글이 없어요<br><small>지금 미리보기 크기 기준</small></div><span class="grp">디자인</span></li>`;
  const ai = (current && current.meta && current.meta.needAi) || [];
  if (ai.length) html += `<li>${no}<div>사진을 못 찾아 그림으로 둔 곳이 ${ai.length}곳 있어요. 캔바 AI로 만들 때 쓸 설명이에요<br>${ai.map((x) => `<small>${x.slide}장 · ${esc(x.prompt)}</small>`).join('<br>')}</div><span class="grp">사진</span></li>`;
  if (current && current.meta && current.meta.noGuide) html += `<li>${no}<div>지도서 글 없이 교과서 기준으로 만들었어요<br><small>${esc(current.meta.noGuideWhy || '설정에서 지도서 글을 준비하면 지도서대로 만들어요')}</small></div><span class="grp">내용</span></li>`;
  $('#checkList').innerHTML = html;
}
function runLayoutCheck() {
  let res = [];
  try { const w = $('#pvSlide').contentWindow; if (w && w.__lexioCheck) res = w.__lexioCheck(); } catch (e) { res = []; }
  if (current) renderChecks(checksOf(current), res);
}
function tab(name) {
  $$('#tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === name));
  $$('[data-pane]').forEach((p) => (p.hidden = p.dataset.pane !== name));
}
$$('#tabs button').forEach((b) => b.addEventListener('click', () => tab(b.dataset.tab)));

/* 크게 보기 */
/* 1.6.0: 크게 보기 안에서 '직접 고치기' — 글자 고치기, 칸 옮기기·크기 바꾸기.
   고친 것은 수업(L.edits)에 바로 들어가고, onSave가 있으면 그 자리(만드는 중인 수업·수업함)에 저장해요. */
let fullKind = null, fullL = null, fullSave = null, fullEditing = false;
function fullWin() { try { return $('#fullFrame').contentWindow; } catch (e) { return null; } }
function hookFull() {
  const w = fullWin(); if (!w || !fullL) return;
  w.__lexioEditChanged = (E) => {
    fullL.edits = JSON.parse(JSON.stringify(E || {}));
    if (fullSave) fullSave(fullL);
  };
  if (fullEditing && w.__lexioEdit) w.__lexioEdit(true);
}
function setFullEdit(on) {
  fullEditing = !!on;
  const w = fullWin(); if (w && w.__lexioEdit) w.__lexioEdit(fullEditing);
  $('#fullEdit').classList.toggle('on', fullEditing); $('#fullEdit').setAttribute('aria-pressed', String(fullEditing));
  $('#fullEdit').title = fullEditing ? '고치기 끝내기' : '직접 고치기';
  $('#full').classList.toggle('editing', fullEditing);
  $('#fullReset').hidden = !fullEditing;
}
function openFull(kind, L, opt) {
  opt = opt || {};
  fullKind = kind; fullL = L; fullSave = opt.onSave || null; fullEditing = false;
  $('#full').classList.add('open');
  writeFrame($('#fullFrame'), kind === 'sheet' ? LexioRender.renderWorksheet(L) : LexioRender.renderSlides(L));
  if (kind === 'slide' && fullSave) hookPhoto($('#fullFrame'), L, fullSave);
  const canEdit = kind === 'slide' && !!fullSave && !(L.meta && L.meta.tryOnly);
  $('#fullEdit').hidden = !canEdit; setFullEdit(false);
  if (canEdit) { hookFull(); if (opt.edit) setTimeout(() => setFullEdit(true), 60); }
  $('#fullTool').hidden = true; if (kind === 'slide') hookToolBtn();
  setTimeout(() => { try { $('#fullFrame').contentWindow.focus(); } catch (e) {} }, 100);
}
function closeFull() {
  if (!fullKind) return;
  const wasEdit = fullKind === 'slide' && fullSave, L = fullL;
  if (fullEditing) setFullEdit(false);
  $('#fullTool').hidden = true; closeModals();
  $('#full').classList.remove('open'); writeFrame($('#fullFrame'), ''); fullKind = null; fullL = null; fullSave = null;
  if (wasEdit && L === current && $('#pvSlide')) { writeFrame($('#pvSlide'), LexioRender.renderSlides(current)); hookPhoto($('#pvSlide'), current, () => saveCurrentEdits()); setTimeout(runLayoutCheck, 1200); }
}
$('#fullX').addEventListener('click', closeFull);
$('#fullEdit').addEventListener('click', () => setFullEdit(!fullEditing));
$('#fullReset').addEventListener('click', () => {
  const w = fullWin(); if (!w || !w.__lexioResetSlide || !fullL) return;
  w.__lexioResetSlide();
  writeFrame($('#fullFrame'), LexioRender.renderSlides(fullL)); // 마지막 본 장으로 다시 열려요
  hookPhoto($('#fullFrame'), fullL, fullSave); hookFull(); hookToolBtn(); toast('이 장을 처음 모습으로 되돌렸어요');
});
/* 1.7.0: 도구 설정 — 크게 보기에서 지금 장에 있는 도구의 값을 바로 바꿔요 (45가지 도구 모두 같은 창).
   도구 설명(SPEC)과 지금 값으로 칸을 만들고, '바꾸기'를 누르면 그 장을 다시 그려요. */
const TS_SKIP = ['type', 'tool', 'label', 'title', 'hl', 'id'];
const TS_LABEL = {
  items: '항목과 값', unit: '단위', step: '눈금 한 칸 값', chart: '그래프 종류', sets: '그래프 종류마다 다른 자료', source: '자료 출처', big: '큰 그림 하나의 값', switch: '슬라이드에서 바꾸기 버튼 보이기',
  solid: '입체도형', sides: '밑면의 변 수 (3~8)', dims: '크기', net: '전개도 번호 (0~10, 틀린 전개도는 wrong)', choose: '슬라이드에서 고를 수 있는 입체도형',
  groups: '모둠 수', names: '이름', seconds: '시간(초)', name: '이름', count: '개수', putBack: '뽑은 번호 다시 넣기', mode: '방식', faces: '주사위 면 수', cards: '카드',
  a: '나누어지는 수 [분자, 분모]', b: '나누는 수 [분자, 분모]', top: '위쪽 수직선', bottom: '아래쪽 수직선', base: '기준 값 [위, 아래]', ticks: '눈금 수', ask: '물음',
  heights: '칸마다 쌓은 개수 (한 줄이 한 줄)', total: '전체 양', ratio: '비', d: '지름', pieces: '조각 수', shape: '식 모양', goal: '목표', solutions: '용액', indicator: '지시약',
  racers: '달리는 것 [이름, 초속 m]', distance: '거리(m)', show: '보여 줄 곳', flower: '꽃 보이기', season: '계절', tilt: '자전축 기울이기', jars: '병', focus: '중심 내용',
  bulbs: '전구 수', cells: '전지 수', link: '연결 방법', places: '장소', continents: '대륙·대양 이름 보이기', image: '그림 주소', pins: '그림 위 표시', compare: '비교할 나라',
  lines: '위선·경선 보이기', start: '처음 보일 나라', cities: '도시 자료', events: '사건', candidates: '후보 [이름, 공약]', secret: '개표 전까지 가리기', parts: '묶음 이름',
  topic: '논제', reasons: '근거 [근거, pro 또는 con]', people: '인물', links: '관계 [인물1, 인물2, 관계, 가리기]', pairs: '카드 [앞, 뒤]', stages: '단계 이름', countries: '나라 자료',
  center: '가운데 낱말', branches: '가지', figure: '그림', labels: '이름표', spots: '이름표 자리', problem: '문제', question: '질문', options: '보기', hide: '공개 전까지 결과 가리기',
  remove: '나온 칸 빼기', columns: '묶음 이름', notes: '처음 붙일 쪽지', size: '모둠 수', bpm: '빠르기(BPM)', beats: '박 수', sub: '한 박을 나누는 수', pattern: '칸마다 소리 (0, 1, 2)',
  bar: '막대그래프', line: '꺾은선그래프', pie: '원그래프', band: '띠그래프', pict: '그림그래프',
  octaves: '옥타브 수', song: '따라 칠 계이름', mark: '색칠할 계이름', meter: '한 마디 박 수', jangdan: '장단', range: '옥타브 범위', group: '악기 묶음', tempo: '빠르기', bars: '마디 수', scale: '음계', bg: '판 배경', title: '제목', day: '음력 날짜', evening: '저녁 하늘 보이기',
};
const TS_OPT = {
  bar: '막대그래프', line: '꺾은선그래프', pie: '원그래프', band: '띠그래프', pict: '그림그래프', prism: '각기둥', pyramid: '각뿔', cube: '정육면체', cuboid: '직육면체', cylinder: '원기둥',
  cone: '원뿔', sphere: '구', dice: '주사위', cards: '수 카드', roll: '굴리기', cut: '잘라 펼치기', max: '가장 큰 값', min: '가장 작은 값', count: '개수 세기', views: '보는 방향', build: '쌓기',
  spin: '자전', orbit: '공전', spring: '봄', summer: '여름', autumn: '가을', winter: '겨울', equinox: '춘분·추분', day: '하루 동안', altitude: '태양 고도', burn: '타는 조건', extinguish: '끄는 방법',
  bulb: '전구', magnet: '전자석', series: '직렬', parallel: '병렬', find: '찾기', explore: '둘러보기', near: '가까운 곳', distance: '거리', free: '자유롭게', flip: '뒤집기', match: '짝 맞추기',
  root: '뿌리', stem: '줄기', leaf: '잎', all: '모두', plant: '식물', flower: '꽃', circle: '원', litmus: '리트머스 종이', btb: 'BTB 용액', phenol: '페놀프탈레인 용액', cabbage: '붉은 양배추 지시약',
  frac_div: '분수 ÷ 분수', nat_frac: '자연수 ÷ 분수', dec_div: '소수 ÷ 소수', mul2: '두 수의 곱',
  volume: '부피', surface: '겉넓이', digest: '소화 기관', breath: '호흡 기관',
  solfa: '도레미', korean: '국악기', hangul: '다라마', letter: 'CDE', none: '이름 끄기', make: '만들기', echo: '따라 치기', semachi: '세마치장단', gutgeori: '굿거리장단', jajinmori: '자진모리장단', see: '보고 맞히기', hear: '듣고 맞히기', listen: '들어 보기', quiz: '맞히기', western: '서양 악기', adagio: '아다지오(느리게)', andante: '안단테(조금 느리게)', moderato: '모데라토(보통 빠르게)', allegro: '알레그로(빠르게)', penta: '5음 음계', plain: '빈 판', grid: '모눈', lines: '줄', staff: '오선', sun: '햇빛 모으기', object: '물체 보기',
};
const TS_TRUE = ['switch']; // 비워 두면 '예'로 보는 칸
function tsSplitTop(str) {
  const out = []; let d = 0, cur = '';
  for (const ch of String(str || '')) { if ('([{'.indexOf(ch) >= 0) d++; if (')]}'.indexOf(ch) >= 0) d--; if (ch === ',' && d === 0) { out.push(cur.trim()); cur = ''; } else cur += ch; }
  if (cur.trim()) out.push(cur.trim()); return out;
}
function tsSpec(id) {
  const sp = ((TL && TL.SPEC) || []).find((x) => x.tool === id), map = {};
  tsSplitTop(sp ? sp.set : '').forEach((part) => {
    const m = part.match(/^([A-Za-z]\w*)\s*([([{])?([\s\S]*)$/); if (!m) return;
    const key = m[1], br = m[2] || '', inner = (m[3] || '').replace(/[)\]}][^)\]}]*$/, '');
    let kind = 'plain', opts = null;
    if (br === '(') { const ps = inner.split('|'); if (ps.length > 1) { kind = 'opt'; opts = ps.map((x) => x.trim().split(/\s+/)[0]).filter(Boolean); } else if (/false|true/.test(inner)) kind = 'bool'; else if (/\d\s*~\s*\d/.test(inner) || /^\s*\d/.test(inner)) kind = 'num'; }
    else if (br === '[') kind = 'list'; else if (br === '{') kind = 'obj';
    map[key] = { kind, opts, hint: inner.replace(/"/g, '').trim() };
  });
  return map;
}
const tsPrim = (v) => v == null || ['string', 'number', 'boolean'].indexOf(typeof v) >= 0;
const tsIsObj = (v) => v && typeof v === 'object' && !Array.isArray(v);
const tsCell = (x) => (typeof x === 'boolean' ? String(x) : x == null ? '' : String(x));
function tsField(key, v, sp, path, depth) {
  const lab = TS_LABEL[key] || (sp && sp.hint && /[가-힣]/.test(sp.hint) ? sp.hint.replace(/[[\]{}()]/g, ' ').trim().slice(0, 30) : key);
  const hint = sp && sp.hint && sp.hint.length < 90 && TS_LABEL[key] ? `<small>${esc(sp.hint)}</small>` : '';
  const P = esc(path);
  if (tsIsObj(v) && depth < 2) {
    const sub = Object.keys(v).map((k) => tsField(k, v[k], null, path + '.' + k, depth + 1)).join('');
    return `<fieldset class="ts-set"><legend>${esc(lab)}</legend>${sub}</fieldset>`;
  }
  const kind = sp ? sp.kind : 'plain';
  if (typeof v === 'boolean' || (v === undefined && kind === 'bool')) {
    const on = v === undefined ? TS_TRUE.indexOf(key) >= 0 : v;
    return `<label class="ts-chk"><input type="checkbox" data-p="${P}" data-t="bool" data-init="${on}" ${on ? 'checked' : ''}${v === undefined ? ' data-unset="1"' : ''}><span>${esc(lab)}</span></label>`;
  }
  if (kind === 'opt' && (v === undefined || tsPrim(v))) {
    const opts = sp.opts.slice(); if (v != null && v !== '' && opts.indexOf(String(v)) < 0) opts.push(String(v));
    return `<label class="fld"><span>${esc(lab)}</span><select class="inp" data-p="${P}" data-t="opt"><option value="">기본</option>${opts.map((o) => `<option value="${esc(o)}" ${String(v) === o ? 'selected' : ''}>${esc(TS_OPT[o] ? TS_OPT[o] + ' (' + o + ')' : o)}</option>`).join('')}</select>${hint}</label>`;
  }
  if (typeof v === 'number' || (v === undefined && kind === 'num')) {
    return `<label class="fld"><span>${esc(lab)}</span><input class="inp" type="number" step="any" inputmode="decimal" data-p="${P}" data-t="num" value="${v === undefined ? '' : esc(String(v))}">${hint}</label>`;
  }
  if (Array.isArray(v) || (v === undefined && kind === 'list')) {
    const a = v || [];
    if (a.every(tsPrim)) {
      const flat = a.length && a.length <= 4 && a.every((x) => typeof x === 'number');
      if (flat) return `<label class="fld"><span>${esc(lab)}</span><input class="inp" type="text" data-p="${P}" data-t="flat" value="${esc(a.join(', '))}"><small>쉼표로 나누어 적어요</small>${hint}</label>`;
      return `<label class="fld"><span>${esc(lab)}</span><textarea class="inp" rows="${Math.min(8, Math.max(3, a.length + 1))}" data-p="${P}" data-t="lines" data-num="${a.length && a.every((x) => typeof x === 'number')}">${esc(a.map(tsCell).join('\n'))}</textarea><small>한 줄에 하나씩 적어요</small>${hint}</label>`;
    }
    if (a.every((r) => Array.isArray(r) && r.every(tsPrim))) {
      const cols = Math.max(...a.map((r) => r.length));
      const types = Array.from({ length: cols }, (_, j) => (a.some((r) => typeof r[j] === 'number') ? 'n' : a.some((r) => typeof r[j] === 'boolean') ? 'b' : 's')).join('');
      return `<label class="fld"><span>${esc(lab)}</span><textarea class="inp" rows="${Math.min(10, Math.max(3, a.length + 1))}" data-p="${P}" data-t="rows" data-cols="${cols}" data-types="${types}">${esc(a.map((r) => r.map(tsCell).join(', ')).join('\n'))}</textarea><small>한 줄에 하나씩, 칸은 쉼표로 나누어 적어요</small>${hint}</label>`;
    }
  }
  if (typeof v === 'string' || (v === undefined && kind === 'plain')) {
    const long = String(v || '').length > 40;
    return `<label class="fld"><span>${esc(lab)}</span>${long ? `<textarea class="inp" rows="3" data-p="${P}" data-t="str">${esc(v || '')}</textarea>` : `<input class="inp" type="text" data-p="${P}" data-t="str" value="${esc(v || '')}">`}${hint}</label>`;
  }
  return `<label class="fld"><span>${esc(lab)} <em class="ts-adv">자세히</em></span><textarea class="inp ts-json" rows="6" data-p="${P}" data-t="json" spellcheck="false">${esc(v === undefined ? '' : JSON.stringify(v, null, 1))}</textarea>${hint}</label>`;
}
const tsNum = (x) => (/^-?\d+(\.\d+)?$/.test(x) ? Number(x) : x);
function tsRead(el) {
  const t = el.dataset.t, raw = el.type === 'checkbox' ? el.checked : el.value;
  if (t === 'bool') { if (el.dataset.unset && String(raw) === el.dataset.init) return undefined; return !!raw; }
  if (t === 'opt' || t === 'str') { const s = String(raw).trim(); return s === '' ? undefined : (t === 'opt' ? tsNum(s) : s); }
  if (t === 'num') { const s = String(raw).trim(); return s === '' || !isFinite(+s) ? undefined : +s; }
  if (t === 'flat') { const a = String(raw).split(/[,\s]+/).map((x) => x.trim()).filter(Boolean).map(tsNum); return a.length ? a : undefined; }
  if (t === 'lines') { const a = String(raw).split('\n').map((x) => x.trim()).filter(Boolean); return a.length ? (el.dataset.num === 'true' ? a.map(tsNum) : a) : undefined; }
  if (t === 'rows') {
    const cols = +el.dataset.cols || 2, ty = el.dataset.types || '';
    const a = String(raw).split('\n').map((x) => x.trim()).filter(Boolean).map((line) => {
      const ps = line.split(','), r = ps.slice(0, cols - 1).concat(ps.length >= cols ? [ps.slice(cols - 1).join(',')] : []);
      return r.map((c, j) => { c = c.trim(); if (ty[j] === 'n') return tsNum(c); if (ty[j] === 'b') return c === 'true' || c === '예' || c === 'O'; return c; });
    });
    return a.length ? a : undefined;
  }
  if (t === 'json') { const s = String(raw).trim(); if (!s) return undefined; return JSON.parse(s); }
  return raw;
}
function tsSet(obj, path, v) {
  const ks = path.split('.'); let o = obj;
  ks.slice(0, -1).forEach((k) => { if (!tsIsObj(o[k])) o[k] = {}; o = o[k]; });
  const last = ks[ks.length - 1]; if (v === undefined) delete o[last]; else o[last] = v;
}
let tsK = -1;
function fullToolSlide() {
  const w = fullWin(); if (!w || !fullL || fullKind !== 'slide') return -1;
  try { const sl = w.document.querySelector('.slide.on'); const k = sl ? +sl.dataset.k : -1; return fullL.slides[k] && fullL.slides[k].type === 'tool' ? k : -1; } catch (e) { return -1; }
}
function syncToolBtn() { $('#fullTool').hidden = fullToolSlide() < 0; }
function hookToolBtn() {
  const tryHook = () => { const w = fullWin(); if (!w) return; w.__lexioSlide = () => setTimeout(syncToolBtn, 0); syncToolBtn(); };
  tryHook(); setTimeout(tryHook, 120); setTimeout(tryHook, 600);
}
function openToolSet() {
  tsK = fullToolSlide(); if (tsK < 0) { toast('도구가 있는 장에서 눌러 주세요'); return; }
  const s = fullL.slides[tsK], sp = tsSpec(s.tool);
  const keys = Object.keys(s).filter((k) => TS_SKIP.indexOf(k) < 0);
  Object.keys(sp).forEach((k) => { if (keys.indexOf(k) < 0 && TS_SKIP.indexOf(k) < 0) keys.push(k); });
  $('#tsName').textContent = (TL && TL.toolName ? TL.toolName(s.tool) : s.tool) + ' 설정';
  $('#tsBody').innerHTML = keys.length ? keys.map((k) => tsField(k, s[k], sp[k], k, 0)).join('') : '<p class="note">이 도구는 바꿀 값이 없어요</p>';
  $('#tsErr').textContent = '';
  openModal('#toolModal');
}
$('#fullTool').addEventListener('click', openToolSet);
$('#tsApply').addEventListener('click', () => {
  if (tsK < 0 || !fullL || !fullL.slides[tsK]) return;
  const next = JSON.parse(JSON.stringify(fullL.slides[tsK]));
  try { $$('#tsBody [data-p]').forEach((el) => tsSet(next, el.dataset.p, tsRead(el))); }
  catch (e) { $('#tsErr').textContent = "'자세히' 칸의 형식이 맞지 않아요. 괄호와 따옴표를 확인해 주세요"; return; }
  fullL.slides[tsK] = next;
  if (fullSave) fullSave(fullL);
  closeModals();
  writeFrame($('#fullFrame'), LexioRender.renderSlides(fullL)); // 마지막 본 장으로 다시 열려요
  if (fullSave && !(fullL.meta && fullL.meta.tryOnly)) { hookPhoto($('#fullFrame'), fullL, fullSave); hookFull(); }
  hookToolBtn(); toast(fullSave ? '도구 값을 바꿔 저장했어요' : '도구 값을 바꿨어요');
});

const saveCurrentEdits = () => { dirty = true; saveDraftSoon(); };
$$('[data-full]').forEach((b) => b.addEventListener('click', () => openFull(b.dataset.full, current, b.dataset.full === 'slide' ? { onSave: saveCurrentEdits } : null)));
$('#editFull').addEventListener('click', () => { if (current) openFull('slide', current, { onSave: saveCurrentEdits, edit: true }); });
/* 수업함에 있는 수업을 고치면 그 수업을 바로 고쳐 저장해요 */
function saveLibEdits(id) {
  return (L) => {
    const ls = getLessons(); const it = ls.find((x) => x.id === id); if (!it) return;
    it.lesson.edits = L.edits; it.lesson.slides = L.slides; it.editedAt = new Date().toISOString().slice(0, 10); store.set('lexio-lessons', ls);
    clearTimeout(saveLibEdits.t);
    saveLibEdits.t = setTimeout(() => { if (api.live()) api.call('saveLesson', { lesson: it.lesson, book: it.book, update: true }).catch(() => {}); }, 2500);
  };
}
$('#printBtn').addEventListener('click', () => {
  try { $('#pvSheet').contentWindow.print(); } catch (e) { toast('여기서는 인쇄를 열 수 없어요. 저장한 뒤 활동지를 열어 인쇄해 주세요'); }
});

/* 승인하고 저장 */
$('#saveLesson').addEventListener('click', async () => {
  const L = current; if (!L) return;
  const id = 'L' + Date.now().toString(36);
  L.id = id;
  try {
    if (api.live()) await api.call('saveLesson', { lesson: L, book: reqBook });
    const ls = getLessons(); ls.push({ id, savedAt: new Date().toISOString().slice(0, 10), book: reqBook, lesson: L });
    store.set('lexio-lessons', ls);
    if (draftId) dropDraft(draftId);
    dirty = false; toast('수업함에 저장했어요'); show('library');
  } catch (e) { toast('저장하지 못했어요. ' + e.message); }
});

/* ---------- 수업함 ---------- */
let libFilter = '전체';
function renderLibrary() {
  const subs = ['전체', '국어', '수학', '사회', '과학', '그 밖'];
  $('#libFilter').innerHTML = subs.map((s) => `<button class="${s === libFilter ? 'on' : ''}" data-f="${s}">${s}</button>`).join('');
  const q = $('#libSearch').value.trim();
  const main4 = ['국어', '수학', '사회', '과학'];
  const list = getLessons().slice().reverse().filter((it) => {
    const m = it.lesson.meta;
    if (libFilter === '그 밖' ? main4.includes(m.subject) : (libFilter !== '전체' && m.subject !== libFilter)) return false;
    return !q || [it.lesson.slides[0].title, m.unit, m.lessonTitle, m.subject].join(' ').indexOf(q) >= 0;
  });
  $('#libList').innerHTML = list.length ? list.map((it) => lessonRow(it)).join('') : '<p class="empty">찾는 수업이 없어요</p>';
  iconize($('#libList'));
}
$('#libSearch').addEventListener('input', renderLibrary);
$('#libFilter').addEventListener('click', (e) => { const b = e.target.closest('[data-f]'); if (b) { libFilter = b.dataset.f; renderLibrary(); } });
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-act]'); if (!b) return;
  if (b.dataset.act === 'settings') return openSettings();
  const it = getLessons().find((x) => x.id === b.dataset.id); if (!it) return;
  if (b.dataset.act === 'fb') show('feedback', { lessonId: it.id });
  else openFull(b.dataset.act, it.lesson, b.dataset.act === 'slide' ? { onSave: saveLibEdits(it.id), edit: b.dataset.edit === '1' } : null);
});

/* ---------- 피드백 ---------- */
let fbPick = null, stars = 0;
function renderFeedback(lessonId) {
  const ls = getLessons().slice().reverse();
  if (!ls.length) { $('#fbForm').innerHTML = '<p class="empty">먼저 수업을 만들어 주세요</p>'; $('#fbList').innerHTML = ''; return; }
  fbPick = lessonId || (ls.find((it) => !fbOf(it.id).length) || ls[0]).id; stars = 0;
  $('#fbForm').innerHTML = `<label class="fld"><span>수업</span><select class="inp" id="fbLesson">${ls.map((it) => `<option value="${esc(it.id)}" ${it.id === fbPick ? 'selected' : ''}>${esc(it.lesson.slides[0].title)} (${esc(it.lesson.meta.subject)} ${esc(it.lesson.meta.lessonNo)}차시)</option>`).join('')}</select></label>
    <div class="fld"><span>별점</span><div class="stars" id="stars">${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-s="${n}" aria-label="별 ${n}개">${icon('star')}</button>`).join('')}</div></div>
    <label class="fld"><span>한 줄 메모</span><input class="inp" type="text" id="fbMemo" maxlength="80" placeholder="예) 3D 돌려 보기 반응 최고, 퀴즈 4번은 어려웠어요"></label>
    <div class="acts"><button class="btn acc" id="fbSave">남기기</button></div>`;
  $('#fbLesson').addEventListener('change', (e) => (fbPick = e.target.value));
  $('#stars').addEventListener('click', (e) => { const b = e.target.closest('[data-s]'); if (!b) return; stars = +b.dataset.s; $$('#stars button').forEach((x) => x.classList.toggle('on', +x.dataset.s <= stars)); });
  $('#fbSave').addEventListener('click', saveFeedback);
  renderFbList();
}
async function saveFeedback() {
  if (!stars) { toast('별점을 먼저 골라 주세요'); return; }
  const f = { lessonId: fbPick, stars, memo: $('#fbMemo').value.trim(), at: new Date().toISOString().slice(0, 10) };
  try {
    if (api.live()) await api.call('saveFeedback', { feedback: f });
    const all = getFeedback(); all.push(f); store.set('lexio-feedback', all);
    toast('고마워요. 다음 수업을 만들 때 반영할게요'); renderFeedback(); updateBadge();
  } catch (e) { toast('남기지 못했어요. ' + e.message); }
}
function renderFbList() {
  const all = getFeedback().slice().reverse(), ls = getLessons();
  $('#fbList').innerHTML = all.length ? all.map((f) => {
    const it = ls.find((x) => x.id === f.lessonId);
    return `<div class="fb-item"><div><span class="st">${'★'.repeat(f.stars)}<i>${'★'.repeat(5 - f.stars)}</i></span> <span class="small muted">${esc(f.at)}</span></div>
      <b>${esc(it ? it.lesson.slides[0].title : '지운 수업')}</b>${f.memo ? `<p>${esc(f.memo)}</p>` : ''}</div>`;
  }).join('') : '<p class="empty">아직 남긴 피드백이 없어요</p>';
}

/* ---------- 찾기 (Ctrl K · /) ---------- */
const norm = (t) => String(t || '').toLowerCase().replace(/\s+/g, '');
function searchIndex() {
  const out = [];
  const on = slidesOn();
  [['home', '처음', 'home'], ['guide', '지도서 보기', 'book'], ['tools', '도구함', 'tool']].concat(on ? [['make', '새 수업 만들기', 'plus'], ['library', '수업함', 'folder'], ['feedback', '피드백', 'star']] : []).forEach(([go, t, ic]) =>
    out.push({ g: '메뉴', ic, t, k: t + ' 화면', go: () => askLeave(() => show(go, { reset: go === 'make' && view !== 'make' })) }));
  out.push({ g: '메뉴', ic: 'gear', t: '설정', k: '설정 서버 주소 학생 수 지도서 글 준비 내 계정 이름 비밀번호 로그아웃 가입 코드 슬라이드 만들기 켜기', go: openSettings });
  /* 1.11.0: 교과서·단원·차시를 찾으면 그 지도서가 열려요 */
  BOOKS.forEach((b) => {
    if (!GP[b.id] || b.extra) return;
    out.push({ g: '지도서', img: b.id, t: b.name + ' 지도서', s: b.sem ? `${b.sem}학기` : '1년', k: [b.name, b.subj, '지도서', b.sem ? b.sem + '학기' : ''].join(' '), go: () => askLeave(() => gdGo({ book: b.id })) });
    gdUnits(b.id).forEach((u) => {
      out.push({ g: '단원', img: b.id, t: `${u.no}. ${u.n}`, s: `${b.name} · ${u.a}~${u.b}쪽`, k: [u.n, b.name, b.subj].join(' '), go: () => askLeave(() => gdGo({ book: b.id, unit: u.no })) });
      gdItems(u).forEach((it) => { if (it.key === 'i' || it.key === 'all') return;
        out.push({ g: '차시', img: b.id, ic: 'book', t: (it.label ? it.label + ' · ' : '') + it.title, s: `${b.name} · ${u.no}단원 · ${it.from}~${it.to}쪽`, k: [it.title, u.n, b.name, b.subj, it.label].join(' '), go: () => askLeave(() => gdGo({ book: b.id, unit: u.no, key: it.key })) }); });
    });
  });
  if (!on) return out;
  allTemplates().forEach((t) => out.push({ g: '템플릿', ic: 'image', t: t.name, k: '템플릿 ' + t.name, go: () => { pickTpl = t.id; store.set('lexio-tpl-pick', t.id); askLeave(() => show('make', { reset: view !== 'make' })); } }));
  BOOKS.forEach((b) => {
    if (!bookOn(b.id)) return;
    out.push({ g: '교과서', img: b.id, t: b.name, s: b.sem ? `${b.sem}학기` : '1년', k: [b.name, b.subj, b.sem ? b.sem + '학기' : ''].join(' '), go: () => askLeave(() => show('make', { reset: true, book: b.id })) });
    const g = guideOf(b.id);
    if (g && g.units && g.units[0] && g.units[0].name !== '1단원') g.units.forEach((u) => out.push({ g: '단원', img: b.id, t: `${u.no}. ${u.name}`, s: b.name, k: [u.name, b.name, b.subj].join(' '), go: () => askLeave(() => show('make', { reset: true, book: b.id, unit: u.no })) }));
  });
  getLessons().slice().reverse().forEach((it) => {
    const m = it.lesson.meta;
    out.push({ g: '수업함', img: bookOfItem(it), ic: 'slides', t: it.lesson.slides[0].title, s: `${m.subject} · ${m.unit} · ${m.lessonRange || m.lessonNo}차시`, k: [it.lesson.slides[0].title, m.subject, m.unit, m.lessonTitle].join(' '), go: () => openFull('slide', it.lesson) });
  });
  return out;
}
function openSearch() {
  if ($('#srchModal').classList.contains('open')) return;
  closeModals();
  const inp = $('#srQ'), outEl = $('#srOut');
  let hits = [], curI = 0;
  const all = searchIndex();
  const paint = () => {
    const v = norm(inp.value);
    $('#srX').hidden = !v;
    hits = v ? all.filter((h) => norm(h.k + h.t).indexOf(v) >= 0).slice(0, 40)
      : all.filter((h) => h.g === '메뉴' || (h.g === '교과서' && (() => { const b = bookById(h.img); return b && !b.extra && (b.sem === 0 || b.sem === thisSem()); })()));
    curI = 0;
    const groups = [...new Set(hits.map((h) => h.g))];
    outEl.innerHTML = hits.length ? groups.map((g) => `<div class="sr-g"><div class="sr-gh">${esc(g)}</div>${hits.filter((h) => h.g === g).map((h) => `<button class="sr-i${hits.indexOf(h) === 0 ? ' cur' : ''}" data-i="${hits.indexOf(h)}"><span class="sr-ic">${h.img ? `<img src="${cover(h.img)}" alt="">` : icon(h.ic)}</span><span class="grow"><b>${esc(h.t)}</b>${h.s ? `<small>${esc(h.s)}</small>` : ''}</span></button>`).join('')}</div>`).join('') : '<div class="empty">찾는 것이 없어요</div>';
  };
  const mark = () => $$('.sr-i', outEl).forEach((b) => b.classList.toggle('cur', +b.dataset.i === curI));
  const open = (i) => { const h = hits[i]; if (!h) return; closeModals(); h.go(); };
  inp.value = ''; paint();
  inp.oninput = paint;
  inp.onkeydown = (e) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); curI = Math.min(hits.length - 1, curI + 1); mark(); const c = $(`.sr-i[data-i="${curI}"]`, outEl); c && c.scrollIntoView({ block: 'nearest' }); }
    if (e.key === 'ArrowUp') { e.preventDefault(); curI = Math.max(0, curI - 1); mark(); const c = $(`.sr-i[data-i="${curI}"]`, outEl); c && c.scrollIntoView({ block: 'nearest' }); }
    if (e.key === 'Enter') { e.preventDefault(); open(curI); }
  };
  outEl.onclick = (e) => { const b = e.target.closest('.sr-i'); if (b) open(+b.dataset.i); };
  $('#srX').onclick = () => { inp.value = ''; paint(); inp.focus(); };
  openModal('#srchModal');
}
$$('[data-search]').forEach((b) => b.addEventListener('click', openSearch));

/* ---------- 여는 화면: 스콜라와 같은 움직임(점이 한 바퀴 돌며 고리 세 조각을 그림 → 판 → 점에 불 → 글자) ---------- */
function opening() {
  const cov = $('#cover');
  const freeze = /[?&]op=(\d+)/.exec(location.search); // 확인용: ?op=3800 이면 그 순간(밀리초)에 멈춤
  // 1.5.7: 오퍼스·스콜라처럼 앱을 열 때마다 보여 줘요. 새 버전을 받으려고 스스로 새로 고친 때만 건너뛰어요
  let swReload = false; try { swReload = sessionStorage.getItem('lexio-swreload') === '1'; sessionStorage.removeItem('lexio-swreload'); sessionStorage.removeItem('lexio-op'); } catch (e) {}
  // 1.5.8: 오퍼스·스콜라처럼 기기의 '동작 줄이기'와 상관없이 늘 전체 움직임을 보여 줘요
  if ((swReload || typeof requestAnimationFrame !== 'function') && !freeze) { cov.remove(); return; }
  const plate = $('#oplate'), segs = $$('#oring path'), dot = $('#odot'), glow = $('#oglow'), wm = $('#owm'), sub = $('#osub');
  const D = 5000, END = 92;
  /* 조각마다 그리는 구간(%) — 점이 그 각도를 지나는 순간과 맞춤(점 각속도 9°/%, 8%에서 출발) */
  const DRAW = [[[11.89, 0], [20.11, 1]], [[23.89, 0], [32.11, 1]], [[35.89, 0], [44.11, 1]]];
  const OR = [14, 138, 107], WH = [255, 255, 255], YE = [217, 249, 157];
  const bez = (x1, y1, x2, y2) => {
    const X = (t) => ((1 - 3 * x2 + 3 * x1) * t + (3 * x2 - 6 * x1)) * t * t + 3 * x1 * t;
    const Y = (t) => ((1 - 3 * y2 + 3 * y1) * t + (3 * y2 - 6 * y1)) * t * t + 3 * y1 * t;
    return (k) => { if (k <= 0) return 0; if (k >= 1) return 1; let lo = 0, hi = 1, t = k; for (let i = 0; i < 26; i++) { t = (lo + hi) / 2; if (X(t) < k) lo = t; else hi = t; } return Y(t); };
  };
  const lin = (k) => k, eOut = bez(0, 0, .58, 1), pop = bez(.2, .9, .3, 1.15);
  const kf = (p, st, ez) => {
    if (p <= st[0][0]) return st[0][1];
    for (let i = 0; i < st.length - 1; i++) {
      const [a, va] = st[i], [b, vb] = st[i + 1];
      if (p <= b) { const k = b === a ? 1 : ez((p - a) / (b - a)); return Array.isArray(va) ? va.map((v, j) => v + (vb[j] - v) * k) : va + (vb - va) * k; }
    }
    return st[st.length - 1][1];
  };
  const rgb = (c) => `rgb(${c.map(Math.round).join(',')})`;
  function frame(p) {
    const th = kf(p, [[8, 0], [48, 360]], lin) * Math.PI / 180, c = Math.cos(th), sn = Math.sin(th);
    const x = 50 + 14.03 * c + 14.03 * sn, y = 50 + 14.03 * sn - 14.03 * c;
    const ds = kf(p, [[0, 0], [5, 1.6], [8, 1], [54, 1], [58, 1.5], [63, 1]], eOut);
    dot.setAttribute('cx', x.toFixed(3)); dot.setAttribute('cy', y.toFixed(3)); dot.setAttribute('r', (4.71 * ds).toFixed(3));
    dot.setAttribute('fill', rgb(kf(p, [[54, OR], [58, YE]], eOut)));
    glow.setAttribute('cx', x.toFixed(3)); glow.setAttribute('cy', y.toFixed(3));
    glow.setAttribute('r', (4.71 * kf(p, [[56, 1], [59, 1.4], [72, 3.4]], eOut)).toFixed(3));
    glow.setAttribute('opacity', kf(p, [[56, 0], [59, .8], [72, 0]], eOut).toFixed(3));
    const ps = kf(p, [[48, .2], [57, 1]], pop), po = Math.min(1, Math.max(0, kf(p, [[48, 0], [57, 1]], pop)));
    plate.setAttribute('transform', `translate(50 50) scale(${ps.toFixed(4)}) translate(-50 -50)`); plate.setAttribute('opacity', po.toFixed(3));
    const sc = rgb(kf(p, [[50, OR], [55, WH]], lin));
    segs.forEach((el, i) => { const f = kf(p, DRAW[i], lin); el.style.strokeDashoffset = (100 - f * 100).toFixed(2); el.setAttribute('opacity', f < .004 ? 0 : 1); el.style.stroke = sc; });
    const kw = kf(p, [[62, 0], [70, 1]], eOut); wm.style.opacity = kw; wm.style.transform = `translateY(${((1 - kw) * 14).toFixed(2)}px)`;
    const ks = kf(p, [[66, 0], [74, 1]], eOut); sub.style.opacity = ks; sub.style.transform = `translateY(${((1 - ks) * 14).toFixed(2)}px)`;
  }
  if (freeze) { frame(Math.min(END, +freeze[1] / D * 100)); return; }
  let last = 0, vt = 0, done = false;
  opRunning = true;
  const finish = () => { if (done) return; done = true; opRunning = false; cov.classList.add('hide'); setTimeout(() => { cov.remove(); if (swPending) swReloadNow(); }, 650); };
  cov.addEventListener('click', finish);
  frame(0);
  const stepF = (now) => { if (done) return; const dt = last ? Math.min(64, now - last) : 0; last = now; vt += dt; frame(Math.min(END, vt / D * 100)); if (vt >= D * END / 100) finish(); else requestAnimationFrame(stepF); };
  requestAnimationFrame(stepF);
}

let opRunning = false, swPending = false;
function swReloadNow() { if (dirty) return; try { sessionStorage.setItem('lexio-swreload', '1'); } catch (e) {} location.reload(); }

/* ---------- 1.11.0 지도서 보기: 과목(교과서 표지) → 단원 → 차시 → 그 차시 지도서 쪽 ----------
 * 쪽 번호: guide-pages.js (선생님 시트 6학년_단원차시_목록의 'PDF N쪽'을 지도서 글과 맞춰 본 값. 합본 PDF 쪽)
 * PDF: 서버(guidePdf)가 드라이브 합본 PDF에서 필요한 부분만 2MB씩 잘라 보내고, 앱은 PDF.js로 그 쪽만 그려요.
 *      받은 조각은 이 기기(IndexedDB)에 모아 두어 다음에는 바로 열려요. 큰 파일(340MB)도 통째로 받지 않아요.
 * 글: 서버(guideText)가 '텍스트_지도서' 폴더의 글에서 그 쪽만 보내요. */
const GP = window.GUIDE_PAGES || {};
const GD_Q = (k) => (location.search.match(new RegExp('[?&]' + k + '=([^&]*)')) || [])[1];
/* 점검용(guidetest=1에서만): &gdpiece=조각 크기, &gdlat=조각 하나 받는 데 걸리는 시간(ms, 서버 흉내), &gdold=1 예전 방식, &gdf=2 교차 참조 스트림 시험 PDF */
const GD_PIECE = GD_TEST ? (+GD_Q('gdpiece') || 8192) : 2 * 1048576;
const GD_LAT = GD_TEST ? (+GD_Q('gdlat') || 60) : 0;
const GD_MEASURE = GD_TEST && !!GD_Q('gdlat');
const GD_OLD = GD_TEST && GD_Q('gdold') === '1';
const gdStat = { calls: 0, bytes: 0, t0: 0, first: 0, notes: [], reqs: [], tail: 0 };
const gdTiming = { t0: 0, stage: '', marks: [], timer: 0 };
function gdMark(stage) { gdTiming.stage = stage; gdTiming.marks.push([stage, Math.round(performance.now() - gdTiming.t0)]); }
function gdTimingStart() {
  gdTiming.t0 = performance.now(); gdTiming.marks = []; gdTiming.stage = '시작'; gdTiming.done = false;
  clearInterval(gdTiming.timer);
  gdTiming.timer = setInterval(() => {
    const sec = Math.round((performance.now() - gdTiming.t0) / 1000);
    gdMsg(`지도서 PDF를 여는 중이에요… ${sec}초 (${gdTiming.stage})`);
  }, 500);
}
function gdTimingDone() { clearInterval(gdTiming.timer); gdMsg(''); }
function gdNote(m) { gdStat.notes.push(m); if (GD_TEST) { const el = document.getElementById('gdErrLog'); if (el) el.textContent += 'note: ' + m + '\n'; } try { console.warn('[lexio] ' + m); } catch (e) {} }
const GD_ZOOMS = [0.5, 0.67, 0.8, 1, 1.25, 1.5, 2];
const gd = { sem: thisSem(), book: null, unit: null, key: null, mode: store.get('lexio-gd-mode', 'pdf') === 'text' ? 'text' : 'pdf', zoom: GD_ZOOMS.indexOf(store.get('lexio-gd-zoom', 1)) >= 0 ? store.get('lexio-gd-zoom', 1) : 1, from: 0, to: 0, gen: 0 };
const gdBooks = (sm) => BOOKS.filter((b) => !b.extra && GP[b.id] && (b.sem === 0 || b.sem === sm));
const gdUnits = (bookId) => Object.keys(GP[bookId] || {}).map((k) => Object.assign({ no: +k }, GP[bookId][k])).sort((a, b) => a.no - b.no);
const gdUnit = (bookId, no) => gdUnits(bookId).find((u) => u.no === +no);
const gdLabel = (l) => (!l ? '' : /^[\d~]+$/.test(l) ? l + '차시' : l);
/* 한 단원의 볼거리: 단원 안내 + 차시들 (쪽을 못 찾은 차시는 단원 전체) */
function gdItems(u) {
  if (!u) return [];
  const out = [];
  if (u.i) out.push({ key: 'i', no: '안내', label: '단원 안내', title: '단원 안내', from: u.i[0], to: u.i[1] });
  (u.ls || []).forEach((l, k) => out.push({ key: String(k), no: l[0] || '•', label: gdLabel(l[0]), title: l[1], from: l[2] || u.a, to: l[3] || u.b, whole: !l[2] }));
  if (!out.length) out.push({ key: 'all', no: '전체', label: '단원 전체', title: u.n, from: u.a, to: u.b });
  return out;
}
const gdItem = (u, key) => gdItems(u).find((x) => x.key === String(key));
/* 이 교과서의 드라이브 지도서 PDF. 단원 번호를 주면 1.13.0부터 단원별 파일을 먼저 써요(guide-units.js) */
function gdUnitFile(bookId, unitNo) {
  const id = unitNo != null && window.GUIDE_UNIT_FILES && (window.GUIDE_UNIT_FILES[bookId] || {})[unitNo];
  return id ? { fileId: id, title: '단원별 지도서', unitFile: true } : null;
}
function gdLessonFile(bookId, unitNo, key) {
  const v = unitNo != null && key != null && window.GUIDE_LESSON_FILES
    && ((window.GUIDE_LESSON_FILES[bookId] || {})[unitNo] || {})[key];
  return v ? { fileId: v[0], size: v[1], title: '차시별 지도서', unitFile: true, lessonFile: true } : null;
}
function gdFile(bookId, unitNo, key) {
  if (GD_TEST) return GD_Q('gdf') === '2' ? { fileId: 'test2', title: '시험용 PDF 2' } : { fileId: 'test', title: '시험용 PDF' };
  const lf = gdLessonFile(bookId, unitNo, key);
  if (lf) return lf;
  const uf = gdUnitFile(bookId, unitNo);
  if (uf) return uf;
  const list = (liveGuides || []).filter((g) => g.book === bookId && g.fileId);
  list.sort((a, b) => (/합본/.test(b.title) - /합본/.test(a.title)) || ((b.units && b.units[0] && b.units[0].start ? 1 : 0) - (a.units && a.units[0] && a.units[0].start ? 1 : 0)) || (b.sizeMB || 0) - (a.sizeMB || 0));
  return list[0] || null;
}

/* --- 받은 조각 모아 두기 (IndexedDB, 가장 오래 안 본 것부터 지워요) --- */
const GD_CACHE_MAX = 160; // 2MB × 160 ≈ 320MB
let gdDb = null;
function gdIdb() {
  if (gdDb) return gdDb;
  gdDb = new Promise((res) => {
    try {
      const rq = indexedDB.open('lexio-guide', 1);
      rq.onupgradeneeded = () => { const s = rq.result.createObjectStore('p', { keyPath: 'k' }); s.createIndex('t', 't'); };
      rq.onsuccess = () => res(rq.result);
      rq.onerror = () => res(null);
    } catch (e) { res(null); }
  });
  return gdDb;
}
async function gdCacheGet(k) {
  if (GD_MEASURE) return null;
  const db = await gdIdb(); if (!db) return null;
  return new Promise((res) => {
    try {
      const tx = db.transaction('p', 'readwrite'), st = tx.objectStore('p'), rq = st.get(k);
      rq.onsuccess = () => { const v = rq.result; if (v) { v.t = Date.now(); st.put(v); } res(v ? v : null); };
      rq.onerror = () => res(null);
    } catch (e) { res(null); }
  });
}
async function gdCachePut(v) {
  if (GD_MEASURE) return;
  const db = await gdIdb(); if (!db) return;
  try {
    const tx = db.transaction('p', 'readwrite'), st = tx.objectStore('p');
    v.t = Date.now(); st.put(v);
    const cn = st.count();
    cn.onsuccess = () => {
      let extra = cn.result - GD_CACHE_MAX; if (extra <= 0) return;
      st.index('t').openCursor().onsuccess = (e) => { const c = e.target.result; if (!c || extra-- <= 0) return; c.delete(); c.continue(); };
    };
  } catch (e) {}
}
const b64bytes = (s) => { const bin = atob(s), u = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u; };

/* --- 조각 받기: 한꺼번에 4개까지 --- */
let gdBusy = 0; const gdWaitQ = [];
const gdSlot = () => (gdBusy < 4 ? (gdBusy++, Promise.resolve()) : new Promise((r) => gdWaitQ.push(r)));
const gdFree = () => { const n = gdWaitQ.shift(); if (n) n(); else gdBusy--; };
let gdTestBytes = null;
async function gdFetch(fileId, start, end) {
  if (GD_TEST) {
    if (!gdTestBytes) gdTestBytes = fetch(fileId === 'test2' ? 'dev/test-guide2.pdf' : 'dev/test-guide.pdf', { cache: 'no-cache' }).then((r) => { if (!r.ok) throw new Error('시험용 PDF를 찾지 못했어요'); return r.arrayBuffer(); }).then((b) => new Uint8Array(b));
    const all = await gdTestBytes; await wait(GD_LAT);
    gdStat.calls++; gdStat.bytes += Math.min(end, all.length) - start;
    return { size: all.length, bytes: all.slice(start, Math.min(end, all.length)) };
  }
  const d = await api.call('guidePdf', { fileId, start, end });
  gdStat.calls++;
  return { size: +d.size, bytes: b64bytes(d.data || '') };
}
const gdPieces = {}; // 'fileId:번호' → Promise<Uint8Array>
function gdPiece(fileId, idx, size) {
  const k = fileId + ':' + idx + ':' + GD_PIECE;
  if (!gdPieces[k]) {
    gdPieces[k] = (async () => {
      const hit = await gdCacheGet(k);
      if (hit && hit.b && (!size || hit.s === size)) { if (!size && hit.s) gdSizes[fileId] = hit.s; return new Uint8Array(hit.b); }
      await gdSlot();
      try {
        let r, tries = 0;
        for (;;) {
          try { r = await gdFetch(fileId, idx * GD_PIECE, size ? Math.min(size, (idx + 1) * GD_PIECE) : (idx + 1) * GD_PIECE); break; }
          catch (e) { if (++tries >= 3 || /로그인|권한|폴더에 있는/.test(e.message || '')) throw e; await wait(800 * tries); }
        }
        if (!r.bytes.length) throw new Error('지도서 PDF를 받지 못했어요');
        gdCachePut({ k, s: r.size, b: r.bytes.buffer.slice(r.bytes.byteOffset, r.bytes.byteOffset + r.bytes.byteLength) });
        gdSizes[fileId] = r.size;
        return r.bytes;
      } finally { gdFree(); }
    })();
    gdPieces[k].catch(() => { delete gdPieces[k]; });
  }
  return gdPieces[k];
}
const gdSizes = store.get('lexio-gd-sizes', {});
async function gdRange(fileId, size, begin, end) {
  const a = Math.floor(begin / GD_PIECE), b = Math.floor((end - 1) / GD_PIECE), parts = [];
  for (let i = a; i <= b; i++) parts.push(gdPiece(fileId, i, size));
  const got = await Promise.all(parts), out = new Uint8Array(end - begin);
  got.forEach((p, j) => {
    const base = (a + j) * GD_PIECE, s = Math.max(begin, base), e = Math.min(end, base + p.length);
    if (e > s) out.set(p.subarray(s - base, e - base), s - begin);
  });
  return out;
}
/* --- 1.12.0 빠르게 열기: 쪽 나무 새로 달기 ---
 * PDF.js는 문서를 열 때 마지막 쪽을 찾아가고, 쪽을 찾을 때 앞 쪽들을 하나씩 읽어요.
 * 합본처럼 쪽이 한 줄로 수백 개 달린 큰 PDF는 그때마다 조각을 수백 번 차례로 받게 돼요.
 * 그래서 원래 파일 뒤에 '고쳐 쓴 부분'(새 목차·새 쪽 나무)을 붙인 것처럼 보이게 해요.
 * 새 나무는 두 갈래씩 나뉘어 있어서 어느 쪽이든 그 쪽 둘레만 읽으면 돼요. 원래 파일은 그대로예요. */
const gdLat = (s) => { let r = ''; for (let i = 0; i < s.length; i += 8192) r += String.fromCharCode.apply(null, s.subarray(i, i + 8192)); return r; };
const gdWS = (c) => c === 32 || c === 10 || c === 13 || c === 9 || c === 12 || c === 0;
const gdDelim = (c) => c === 40 || c === 41 || c === 60 || c === 62 || c === 91 || c === 93 || c === 123 || c === 125 || c === 47 || c === 37;
class GdLex {
  constructor(s, i) { this.s = s; this.i = i || 0; }
  ws() { const s = this.s; for (;;) { const c = s.charCodeAt(this.i); if (gdWS(c)) this.i++; else if (c === 37) { while (this.i < s.length && s[this.i] !== '\n' && s[this.i] !== '\r') this.i++; } else break; } if (this.i >= s.length) throw new Error('eof'); }
  word() { const s = this.s, a = this.i; while (this.i < s.length) { const c = s.charCodeAt(this.i); if (gdWS(c) || gdDelim(c)) break; this.i++; } if (this.i >= s.length) throw new Error('eof'); return s.slice(a, this.i); }
  val() {
    this.ws(); const s = this.s, c = s[this.i];
    if (c === '<' && s[this.i + 1] === '<') {
      this.i += 2; const m = {};
      for (;;) { this.ws(); if (s[this.i] === '>' && s[this.i + 1] === '>') { this.i += 2; return { t: 'd', m }; } const k = this.val(); if (k.t !== 'n') throw new Error('dict key'); m[k.v] = this.val(); }
    }
    if (c === '<') { const e = s.indexOf('>', this.i); if (e < 0) throw new Error('eof'); const raw = s.slice(this.i, e + 1); this.i = e + 1; return { t: 'raw', raw }; }
    if (c === '(') {
      const a = this.i; let depth = 0;
      for (; this.i < s.length; this.i++) { const ch = s[this.i]; if (ch === '\\') { this.i++; continue; } if (ch === '(') depth++; else if (ch === ')' && --depth === 0) { this.i++; return { t: 'raw', raw: s.slice(a, this.i) }; } }
      throw new Error('eof');
    }
    if (c === '[') { this.i++; const v = []; for (;;) { this.ws(); if (s[this.i] === ']') { this.i++; return { t: 'a', v }; } v.push(this.val()); } }
    if (c === '/') { this.i++; return { t: 'n', v: this.word() }; }
    const w = this.word();
    if (!w) throw new Error('bad token at ' + this.i);
    if (/^[+-]?\d+$/.test(w)) { // 정수 두 개 + R 은 참조
      const save = this.i;
      try { this.ws(); const g = this.word(); if (/^\d+$/.test(g)) { this.ws(); if (s[this.i] === 'R' && (this.i + 1 >= s.length || gdWS(s.charCodeAt(this.i + 1)) || gdDelim(s.charCodeAt(this.i + 1)))) { this.i++; return { t: 'r', n: +w, g: +g }; } } } catch (e) { if (e.message === 'eof' && this.i >= s.length) throw e; }
      this.i = save; return { t: '#', v: +w, raw: w };
    }
    if (/^[+-]?[\d.]+$/.test(w)) return { t: '#', v: +w, raw: w };
    return { t: 'raw', raw: w };
  }
}
const gdSer = (o) => o.t === 'd' ? '<<' + Object.keys(o.m).map((k) => '/' + k + ' ' + gdSer(o.m[k])).join(' ') + '>>'
  : o.t === 'a' ? '[' + o.v.map(gdSer).join(' ') + ']' : o.t === 'n' ? '/' + o.v : o.t === 'r' ? o.n + ' ' + o.g + ' R' : o.t === '#' ? o.raw : o.raw;
async function gdInflate(u) {
  if (typeof DecompressionStream === 'undefined') throw new Error('no inflate');
  return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer());
}
function gdUnpredict(u, parms) {
  const pr = parms && parms.m.Predictor ? parms.m.Predictor.v : 1;
  if (pr < 10) { if (pr > 1) throw new Error('predictor ' + pr); return u; }
  const cols = (parms.m.Columns ? parms.m.Columns.v : 1) * (parms.m.Colors ? parms.m.Colors.v : 1) * ((parms.m.BitsPerComponent ? parms.m.BitsPerComponent.v : 8) / 8);
  const rows = Math.floor(u.length / (cols + 1)), out = new Uint8Array(rows * cols);
  for (let r = 0; r < rows; r++) {
    const t = u[r * (cols + 1)], src = r * (cols + 1) + 1, dst = r * cols;
    for (let i = 0; i < cols; i++) {
      const x = u[src + i], a = i > 0 ? out[dst + i - 1] : 0, b = r > 0 ? out[dst - cols + i] : 0, c = r > 0 && i > 0 ? out[dst - cols + i - 1] : 0;
      let v;
      if (t === 0) v = x; else if (t === 1) v = x + a; else if (t === 2) v = x + b; else if (t === 3) v = x + ((a + b) >> 1);
      else { const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c); v = x + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c); }
      out[dst + i] = v & 255;
    }
  }
  return out;
}
/* 원래 PDF를 읽어 새 꼬리(고쳐 쓴 부분)를 만들어요. 안 되면 오류를 내고, 그때는 원래대로 열어요. */
async function gdMakeTail(fileId, size) {
  const rd = (a, b) => gdRange(fileId, size, Math.max(0, a), Math.min(size, b));
  const end = gdLat(await rd(size - 2048, size));
  const sx = end.lastIndexOf('startxref'); if (sx < 0) throw new Error('startxref 없음');
  const start = +((end.slice(sx + 9).match(/\d+/) || [])[0]); if (!(start > 0 && start < size)) throw new Error('startxref 값 오류');
  const xr = new Map(); let trailer = null; const seen = new Set();
  const readAt = async (off, need) => { // off에서 객체 하나 읽기(필요하면 더 넓게)
    for (let len = 4096; ; len *= 4) {
      const s = gdLat(await rd(off, off + len));
      try { const L = new GdLex(s, 0); return need(L, s, len); }
      catch (e) { if (e.message !== 'eof' || off + len >= size || len > 64 * 1048576) throw e; }
    }
  };
  const objAt = (off) => readAt(off, (L, s) => {
    L.ws(); const n = +L.word(); L.ws(); L.word(); L.ws(); if (L.word() !== 'obj') throw new Error('obj 아님 @' + off);
    const v = L.val(); L.ws(); const body = { n, v };
    if (v.t === 'd' && s.startsWith('stream', L.i)) { let i = L.i + 6; if (s[i] === '\r') i++; if (s[i] === '\n') i++; body.data = off + i; }
    return body;
  });
  const streamBytes = async (o) => {
    let len = o.v.m.Length; if (len && len.t === 'r') len = (await getObj(len.n)).v; if (!len || len.t !== '#') throw new Error('Length 없음');
    let u = await rd(o.data, o.data + len.v);
    const f = o.v.m.Filter, fn = f ? (f.t === 'a' ? f.v.map((x) => x.v) : [f.v]) : [];
    if (fn.length > 1 || (fn[0] && fn[0] !== 'FlateDecode')) throw new Error('filter ' + fn.join());
    if (fn[0]) u = gdUnpredict(await gdInflate(u), o.v.m.DecodeParms && o.v.m.DecodeParms.t === 'd' ? o.v.m.DecodeParms : null);
    return u;
  };
  const readXrefStream = async (o) => {
    const m = o.v.m, W = m.W.v.map((x) => x.v), u = await streamBytes(o), rl = W[0] + W[1] + W[2];
    const idx = m.Index ? m.Index.v.map((x) => x.v) : [0, m.Size.v];
    let p = 0;
    const num = (w) => { let v = 0; for (let k = 0; k < w; k++) v = v * 256 + u[p++]; return v; };
    for (let j = 0; j < idx.length; j += 2) for (let n = idx[j]; n < idx[j] + idx[j + 1]; n++) {
      if (p + rl > u.length) break;
      const t = W[0] ? num(W[0]) : 1, a = num(W[1]), b = num(W[2]);
      if (!xr.has(n) && t !== 0) xr.set(n, t === 1 ? { off: a } : { stm: a, i: b });
    }
  };
  const queue = [start];
  while (queue.length) {
    const off = queue.shift(); if (seen.has(off) || seen.size > 50) continue; seen.add(off);
    const head = gdLat(await rd(off, off + 64));
    let dict;
    if (/^\s*xref/.test(head)) {
      const r = await readAt(off, (L, s) => {
        L.ws(); L.word(); const ents = [];
        for (;;) {
          L.ws(); if (s.startsWith('trailer', L.i)) { L.i += 7; return { ents, d: L.val() }; }
          const first = +L.word(); L.ws(); const cnt = +L.word();
          for (let k = 0; k < cnt; k++) { L.ws(); const o = +L.word(); L.ws(); L.word(); L.ws(); const ty = L.word(); ents.push([first + k, o, ty]); }
        }
      });
      r.ents.forEach(([n, o, ty]) => { if (ty === 'n' && !xr.has(n)) xr.set(n, { off: o }); });
      dict = r.d;
      if (dict.m.XRefStm) { const xo = await objAt(dict.m.XRefStm.v); await readXrefStream(xo); }
    } else {
      const o = await objAt(off); if (!o.v.m || !o.v.m.Type || o.v.m.Type.v !== 'XRef') throw new Error('xref 아님');
      await readXrefStream(o); dict = o.v;
    }
    if (!trailer) trailer = dict;
    if (dict.m.Prev) queue.push(dict.m.Prev.v);
  }
  if (!trailer) throw new Error('trailer 없음');
  if (trailer.m.Encrypt) throw new Error('암호 걸린 PDF');
  const stmCache = {};
  async function getObj(n) {
    const e = xr.get(n); if (!e) throw new Error('객체 없음 ' + n);
    if (e.off != null) return objAt(e.off);
    if (!stmCache[e.stm]) stmCache[e.stm] = (async () => {
      const so = await getObj(e.stm), s = gdLat(await streamBytes(so)), L = new GdLex(s, 0), N = so.v.m.N.v, first = so.v.m.First.v, offs = [];
      for (let k = 0; k < N; k++) { L.ws(); const on = +L.word(); L.ws(); offs.push([on, +L.word()]); }
      return { s, first, offs };
    })();
    const st = await stmCache[e.stm], it = st.offs[e.i]; if (!it || it[0] !== n) throw new Error('객체 스트림 순서 ' + n);
    return { n, v: new GdLex(st.s + ' ', st.first + it[1]).val() };
  }
  const deref = async (v) => (v && v.t === 'r' ? (await getObj(v.n)).v : v);
  const catRef = trailer.m.Root; if (!catRef || catRef.t !== 'r') throw new Error('Root 없음');
  const cat = await deref(catRef); if (!cat || cat.t !== 'd' || !cat.m.Pages) throw new Error('목차 없음');
  /* 원래 쪽 나무를 따라가 쪽 참조를 순서대로 모아요(쪽 자체는 읽지 않아요) */
  const leaves = [];
  const INH = ['Resources', 'MediaBox', 'CropBox', 'Rotate'];
  const walk = async (ref, depth, up) => {
    if (depth > 30) throw new Error('나무가 너무 깊어요');
    const node = await deref(ref); if (!node || node.t !== 'd') throw new Error('쪽 나무 오류');
    const inh = Object.assign({}, up); INH.forEach((k) => { if (node.m[k]) inh[k] = node.m[k]; });
    const sig = INH.filter((k) => inh[k]).map((k) => '/' + k + ' ' + gdSer(inh[k])).join(' ');
    let kids = await deref(node.m.Kids); kids = kids && kids.t === 'a' ? kids.v : [];
    const cnt = node.m.Count ? (await deref(node.m.Count)).v : kids.length;
    if (kids.every((k) => k.t === 'r') && cnt === kids.length) { kids.forEach((k) => leaves.push({ ref: k, sig })); return; }
    const subs = await Promise.all(kids.map((k) => deref(k)));
    for (let j = 0; j < kids.length; j++) {
      const d = subs[j]; if (!d || d.t !== 'd') continue;
      const ty = d.m.Type && d.m.Type.v;
      if (ty === 'Page' || !d.m.Kids) leaves.push({ ref: kids[j], sig }); else await walk(kids[j], depth + 1, inh);
    }
  };
  await walk(cat.m.Pages, 0, {});
  if (!leaves.length) throw new Error('쪽이 없어요');
  /* 새 꼬리: 두 갈래 쪽 나무 + 새 목차 + 교차 참조 표 + trailer */
  let next = trailer.m.Size ? trailer.m.Size.v : 0; xr.forEach((_, k) => { if (k + 1 > next) next = k + 1; });
  const first = next, objs = [];
  const node = (lo, hi) => {
    const me = next++, slot = objs.length; objs.push(null);
    let kids, sig = '';
    // 원래 부모에게서 물려받던 것(Resources 등)은 맨 아래 묶음에 다시 달아 줘요(다른 보기 프로그램도 같게)
    if (hi - lo === 1 || (hi - lo === 2 && leaves[lo].sig === leaves[lo + 1].sig)) { kids = leaves.slice(lo, hi).map((l) => gdSer(l.ref)); sig = leaves[lo].sig; }
    else { const mid = hi - lo === 2 ? lo + 1 : (lo + hi) >> 1; kids = [node(lo, mid), node(mid, hi)].map((k) => k + ' 0 R'); }
    objs[slot] = [me, `<</Type /Pages /Count ${hi - lo} /Kids [${kids.join(' ')}]${sig ? ' ' + sig : ''}>>`];
    return me;
  };
  const rootN = node(0, leaves.length), catN = next++;
  const cm = Object.assign({}, cat.m, { Pages: { t: 'r', n: rootN, g: 0 } });
  objs.push([catN, gdSer({ t: 'd', m: cm })]);
  objs.sort((a, b) => a[0] - b[0]);
  let txt = '\n', offs = [];
  objs.forEach(([n, body]) => { offs.push(size + txt.length); txt += `${n} 0 obj\n${body}\nendobj\n`; });
  const xo = size + txt.length;
  txt += `xref\n${first} ${objs.length}\n` + offs.map((o) => String(o).padStart(10, '0') + ' 00000 n\r\n').join('');
  const tm = { Size: { t: '#', raw: String(next) }, Root: { t: 'r', n: catN, g: 0 }, Prev: { t: '#', raw: String(start) } };
  if (trailer.m.Info) tm.Info = trailer.m.Info;
  if (trailer.m.ID) tm.ID = trailer.m.ID;
  txt += `trailer\n${gdSer({ t: 'd', m: tm })}\nstartxref\n${xo}\n%%EOF\n`;
  const tail = new Uint8Array(txt.length); for (let i = 0; i < txt.length; i++) tail[i] = txt.charCodeAt(i) & 255;
  return { tail, pages: leaves.length };
}
const gdDocs = {};
async function gdWholeBytes(f) {
  const k = f.fileId + ':whole';
  const hit = await gdCacheGet(k);
  if (hit && hit.b && hit.s === f.size) return new Uint8Array(hit.b);
  gdMark('서버에 파일 요청');
  const d = await api.call('guidePdf', { fileId: f.fileId, start: 0, end: 16 * 1048576 });
  gdMark('서버 응답 받음');
  gdStat.calls++;
  const bytes = b64bytes(d.data || '');
  if (bytes.length < +d.size) throw new Error('차시 파일이 커서 한 번에 받지 못했어요');
  gdCachePut({ k, s: +d.size, b: bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) });
  return bytes;
}
function gdDocWhole(f) {
  if (!gdDocs[f.fileId]) {
    gdDocs[f.fileId] = (async () => {
      gdMark('PDF 도구 불러오기');
      const lib = await loadPdfJs();
      gdMark('PDF 도구 준비됨');
      const bytes = await gdWholeBytes(f);
      return lib.getDocument({ data: bytes.slice(), verbosity: 1 }).promise;
    })();
    gdDocs[f.fileId].catch(() => { delete gdDocs[f.fileId]; });
  }
  return gdDocs[f.fileId];
}
/* 앞뒤 차시 파일을 미리 받아 둬서 넘길 때 바로 열리게 해요 */
let gdPrefetching = false;
async function gdPrefetchNeighbors() {
  if (gdPrefetching || GD_TEST) return;
  gdPrefetching = true;
  try {
    for (const dir of [1, -1]) {
      const nb = gdNeighbor(dir);
      const lf = nb && gdLessonFile(nb.book, nb.unit, nb.key);
      if (lf && lf.size <= 12 * 1048576) { try { await gdWholeBytes(lf); } catch (e) {} }
    }
  } finally { gdPrefetching = false; }
}
function gdDoc(fileId, unitFile) {
  if (!gdDocs[fileId]) {
    gdDocs[fileId] = (async () => {
      const lib = await loadPdfJs();
      const first = await gdPiece(fileId, 0, gdSizes[fileId] || 0);
      const size = gdSizes[fileId] || 0;
      if (!size) throw new Error('지도서 PDF 크기를 알지 못했어요');
      if (!GD_TEST) { gdSizes[fileId] = size; store.set('lexio-gd-sizes', gdSizes); }
      // 1.12.1: PDF.js는 처음 조각을 작업자에게 '넘겨 버려서'(transfer) 원래 조각이 비어요. 그래서 복사본을 줘요.
      const init = first.slice(0, Math.min(first.length, size));
      const open = (tail) => {
        const vsize = size + (tail ? tail.length : 0);
        const vrange = async (b, e) => {
          if (!tail || e <= size) return gdRange(fileId, size, b, e);
          const out = new Uint8Array(e - b); if (b < size) out.set(await gdRange(fileId, size, b, size), 0);
          const tb = Math.max(b, size); out.set(tail.subarray(tb - size, e - size), tb - b); return out;
        };
        class Range extends lib.PDFDataRangeTransport {
          requestDataRange(b, e) { if (GD_TEST) gdStat.reqs.push(Math.round(b / 1024) + '-' + Math.round(e / 1024)); vrange(b, e).then((buf) => this.onDataRange(b, buf)).catch((err) => { gdFail(err); }); }
        }
        return lib.getDocument({ range: new Range(vsize, init), length: vsize, disableAutoFetch: true, disableStream: true, rangeChunkSize: 65536, verbosity: GD_TEST && GD_Q('gddbg') ? 5 : 1 }).promise;
      };
      let tail = null;
      if (!GD_OLD && !unitFile) { try { tail = (await gdMakeTail(fileId, size)).tail; gdStat.tail = tail.length; } catch (e) { gdNote('빠르게 열기를 못 해서 원래대로 열어요: ' + e.message); } }
      if (!tail) return open(null);
      try { return await open(tail); } catch (e) { gdNote('새 쪽 나무로 못 열어서 원래대로 열어요: ' + e.message); return open(null); }
    })();
    gdDocs[fileId].catch(() => { delete gdDocs[fileId]; });
  }
  return gdDocs[fileId];
}
function gdFail(err) { const m = $('#gdMsg'); if (m) { m.hidden = false; m.classList.add('bad'); m.innerHTML = `${icon('info')}<span>${esc((err && err.message) || '지도서를 받지 못했어요')} <button class="lnk" data-gd="retry">다시 해 보기</button></span>`; } }

/* --- 화면 --- */
function gdEnter(opt = {}) {
  if (opt.book) { gd.book = opt.book; gd.unit = opt.unit != null ? +opt.unit : null; gd.key = opt.key != null ? String(opt.key) : null; const b = bookById(gd.book); if (b && b.sem) gd.sem = b.sem; }
  else if (!opt.keep) { gd.book = null; gd.unit = null; gd.key = null; }
  if (api.live() && !liveGuides && !GD_TEST) loadGuides().then(() => { if (view === 'guide' && gd.key != null) gdPaint(); });
  gdPaint(opt.push !== false);
}
/* 다음 단계로: 브라우저 '뒤로'로 한 단계씩 돌아오게 */
function gdGo(st, push = true) {
  gd.book = st.book || null; gd.unit = st.unit != null ? +st.unit : null; gd.key = st.key != null ? String(st.key) : null;
  if (view !== 'guide') return show('guide', { keep: true, push });
  gdPaint(push); window.scrollTo({ top: 0, behavior: 'auto' });
}
function gdState() { return { book: gd.book, unit: gd.unit, key: gd.key }; }
function gdPaint(push) {
  gd.gen++;
  const st = gdState();
  if (push) { try { history.pushState({ gd: st }, ''); } catch (e) {} }
  const b = bookById(gd.book), u = b && gdUnit(gd.book, gd.unit), it = u && gd.key != null ? gdItem(u, gd.key) : null;
  if (gd.key != null && !it) gd.key = null;
  if (gd.unit != null && !u) gd.unit = null;
  if (gd.book && !b) gd.book = null;
  const cr = (act, t, last) => last ? `<span class="crumb now">${t}</span>` : `<button class="crumb" data-gd="${act}">${t}</button>`;
  const crumbs = [cr('home', '지도서', !b)];
  if (b) crumbs.push(cr('book', esc(b.name), !u));
  if (u) crumbs.push(cr('unit', u.no + '단원', !it));
  if (it) crumbs.push(cr('', esc(it.label), true));
  $('#gdCrumb').innerHTML = crumbs.join(`<span class="crumb-s">${icon('next')}</span>`);
  $('#gdCrumb').hidden = !b;
  $('#gdSem').hidden = !!b;
  $$('#gdSem button').forEach((x) => x.classList.toggle('on', +x.dataset.sem === gd.sem));
  $('#gdH').textContent = it ? '지도서 보기' : u ? `${u.no}. ${u.n}` : b ? b.name + ' 지도서' : '지도서';
  const body = $('#gdBody');
  if (!b) body.innerHTML = gdBooksHtml();
  else if (!u) body.innerHTML = gdUnitsHtml(b);
  else if (!it) body.innerHTML = gdItemsHtml(b, u);
  else { body.innerHTML = gdViewerHtml(b, u, it); gdOpen(b, u, it); }
  paintIcons(body); iconize(body);
}
function gdRecent() { return store.get('lexio-gd-recent', []).filter((r) => { const u = gdUnit(r.book, r.unit); return u && gdItem(u, r.key); }); }
function gdRecentHtml(n) {
  const rs = gdRecent().slice(0, n);
  if (!rs.length) return '';
  return `<div class="gd-recent">${rs.map((r) => { const b = bookById(r.book), u = gdUnit(r.book, r.unit), it = gdItem(u, r.key);
    return `<button class="gd-rc" data-gd-open="${esc(r.book)}|${r.unit}|${esc(r.key)}"><img class="cvs" src="${cover(r.book)}" alt=""><span class="gd-t"><b>${esc(it.label ? it.label + ' · ' : '')}${esc(it.title)}</b><small>${esc(b.name)} · ${u.no}단원 · ${it.from}~${it.to}쪽</small></span>${icon('next')}</button>`; }).join('')}</div>`;
}
function gdBooksHtml() {
  const rc = gdRecentHtml(4);
  return (rc ? `<div class="tile"><div class="h2"><span class="h2-ic">${icon('clock')}</span>최근 본 지도서</div>${rc}</div>` : '')
    + `<div class="tile"><div class="h2"><span class="h2-ic">${icon('book')}</span>교과서를 골라 주세요</div><div class="books">${gdBooks(gd.sem).map((b) => gdCoverBtn(b)).join('')}</div></div>`;
}
function gdCoverBtn(b) { return `<button class="bk" data-gb="${b.id}" aria-label="${esc(b.name)} 지도서 보기"><span class="cv"><img src="${cover(b.id)}" alt="" loading="lazy" decoding="async"></span><b>${esc(b.name)}</b></button>`; }
function gdUnitsHtml(b) {
  const us = gdUnits(b.id).filter((u) => !u.s || !b.sem || u.s === b.sem);
  return `<div class="tile"><div class="gd-hd"><img class="cvs" src="${cover(b.id)}" alt=""><span class="gd-t"><b>${esc(b.name)}</b><small>단원을 골라 주세요 · ${us.length}개 단원</small></span></div>
    <div class="gd-list">${us.map((u) => `<button class="gd-row" data-gu="${u.no}"><span class="gd-no">${u.no}</span><span class="gd-t"><b>${esc(u.n)}</b><small>${u.s ? u.s + '학기 · ' : ''}${(u.ls || []).length ? (u.ls || []).length + '개 차시 · ' : ''}${u.a}~${u.b}쪽</small></span>${icon('next')}</button>`).join('')}</div></div>`;
}
function gdItemsHtml(b, u) {
  const its = gdItems(u);
  return `<div class="tile"><div class="gd-hd"><img class="cvs" src="${cover(b.id)}" alt=""><span class="gd-t"><b>${esc(b.name)} · ${u.no}단원</b><small>차시를 고르면 그 차시 지도서가 바로 열려요</small></span></div>
    <div class="gd-list">${its.map((x) => `<button class="gd-row${x.key === 'i' ? ' intro' : ''}" data-gk="${esc(x.key)}"><span class="gd-no${String(x.no).length > 3 ? ' sm' : ''}">${esc(x.no)}</span><span class="gd-t"><b>${esc(x.title)}</b><small>${x.label && x.key !== 'i' ? esc(x.label) + ' · ' : ''}${x.whole ? '쪽을 못 찾아 단원 전체 · ' : ''}${x.from}~${x.to}쪽</small></span>${icon('next')}</button>`).join('')}</div></div>`;
}
function gdViewerHtml(b, u, it) {
  const z = GD_ZOOMS.indexOf(gd.zoom);
  return `<div class="gd-bar" id="gdBar">
      <div class="gd-ttl"><b>${esc(it.label && it.key !== 'i' && it.key !== 'all' ? it.label + ' · ' : '')}${esc(it.title)}</b><small>${esc(b.name)} · ${u.no}. ${esc(u.n)} · ${it.from}~${it.to}쪽</small></div>
      <div class="gd-ctl">
        <div class="seg gd-mode" role="group" aria-label="보는 방법"><button data-gm="pdf" class="${gd.mode === 'pdf' ? 'on' : ''}">PDF</button><button data-gm="text" class="${gd.mode === 'text' ? 'on' : ''}">글</button></div>
        <span class="gd-tb">
          <button class="btn icon ghost" data-gd="prev" aria-label="앞 차시" title="앞 차시">${icon('back')}</button>
          <button class="btn icon ghost" data-gd="next" aria-label="다음 차시" title="다음 차시">${icon('next')}</button>
          <button class="btn icon ghost" data-gd="zout" aria-label="작게 보기" title="작게 보기" ${z <= 0 ? 'disabled' : ''}>${icon('minus')}</button>
          <button class="btn icon ghost" data-gd="zin" aria-label="크게 보기" title="크게 보기" ${z >= GD_ZOOMS.length - 1 ? 'disabled' : ''}>${icon('plus')}</button>
          <button class="btn icon ghost" data-gd="full" aria-label="전체 화면" title="전체 화면">${icon('full')}</button>
        </span>
      </div>
    </div>
    ${it.whole ? `<p class="note gd-note">${icon('info')}<span>이 차시는 쪽 번호를 찾지 못해 단원 전체(${it.from}~${it.to}쪽)를 보여 줘요</span></p>` : ''}
    <p class="note gd-note" id="gdMsg" hidden></p>
    <div class="gd-stage" id="gdStage"><div class="gd-fbar"><button class="btn icon" data-gd="zout" aria-label="작게 보기" title="작게 보기" ${z <= 0 ? 'disabled' : ''}>${icon('minus')}</button><button class="btn icon" data-gd="zin" aria-label="크게 보기" title="크게 보기" ${z >= GD_ZOOMS.length - 1 ? 'disabled' : ''}>${icon('plus')}</button><button class="btn icon" data-gd="full" aria-label="전체 화면 닫기" title="닫기">${icon('x')}</button></div><div class="gd-view" id="gdView"></div></div>`;
}
function gdNeighbor(dir) {
  const units = gdUnits(gd.book).filter((u) => { const b = bookById(gd.book); return !u.s || !b.sem || u.s === b.sem; });
  let ui = units.findIndex((u) => u.no === gd.unit); if (ui < 0) return null;
  let its = gdItems(units[ui]), ii = its.findIndex((x) => x.key === gd.key) + dir;
  while (ii < 0 || ii >= its.length) {
    ui += dir; if (ui < 0 || ui >= units.length) return null;
    its = gdItems(units[ui]); ii = dir > 0 ? 0 : its.length - 1;
  }
  return { book: gd.book, unit: units[ui].no, key: its[ii].key };
}
async function gdOpen(b, u, it) {
  gd.from = it.from; gd.to = it.to;
  const rs = store.get('lexio-gd-recent', []).filter((r) => !(r.book === b.id && r.unit === u.no && r.key === it.key));
  rs.unshift({ book: b.id, unit: u.no, key: it.key }); store.set('lexio-gd-recent', rs.slice(0, 8));
  $('[data-gd="prev"]').disabled = !gdNeighbor(-1); $('[data-gd="next"]').disabled = !gdNeighbor(1);
  gdShow();
}
function gdMsg(html, bad) { const m = $('#gdMsg'); if (!m) return; m.hidden = !html; m.classList.toggle('bad', !!bad); m.innerHTML = html ? `${icon('info')}<span>${html}</span>` : ''; }
/* 지금 고른 방법(PDF·글)으로 그리기 */
function gdShow() {
  const gen = ++gd.gen, v = $('#gdView'); if (!v) return;
  const b = bookById(gd.book), f = gd.mode === 'pdf' ? gdFile(gd.book, gd.unit, gd.key) : gdFile(gd.book);
  gdMsg('');
  v.innerHTML = '';
  if (!api.live() && !GD_TEST) { gdMsg('지도서는 서버에 연결해야 볼 수 있어요. 설정에서 서버 주소를 확인해 주세요.', true); return; }
  if (!f) {
    if (api.live() && !liveGuides) { gdMsg('드라이브 지도서 목록을 읽는 중이에요…'); return; }
    gdMsg(`드라이브 지도서 폴더에서 ${esc(b.name)} 지도서 PDF를 찾지 못했어요.`, true); return;
  }
  if (gd.mode === 'text') return gdShowText(f, gen);
  gdShowPdf(f, gen);
}
let gdIO = null;
const gdRendered = new Map(); // 쪽 상자 → 그린 폭
function gdLayout() {
  const v = $('#gdView'); if (!v) return { w: 600, cols: 1 };
  const avail = Math.max(240, v.clientWidth), gap = 16;
  const wide = avail >= 900, cols = wide && gd.zoom <= 1 ? 2 : 1;
  const base = wide ? (avail - gap) / 2 : avail; // 넓은 화면: 두 쪽 너비를 기준으로 키워서 크게 보기가 한 단계씩 자연스럽게 커지게
  const w = Math.floor(base * gd.zoom);
  v.style.setProperty('--gp-w', w + 'px'); v.style.setProperty('--gp-cols', cols);
  return { w, cols };
}
function gdPageBox(p) { return `<figure class="gd-pg" data-p="${p}"><div class="gd-cv"><span class="spin"></span><canvas></canvas></div><figcaption>${p + (gd.pdfOffset || 0)}쪽</figcaption></figure>`; }
async function gdShowPdf(f, gen) {
  const v = $('#gdView');
  v.innerHTML = `<button class="btn sm keep gd-more" data-gd="before">${icon('up')}앞 쪽 더 보기</button><div class="gd-pages"><div class="gd-grid" id="gdGrid"></div></div><button class="btn sm keep gd-more" data-gd="after">${icon('dn')}뒤 쪽 더 보기</button>`;
  const grid = $('#gdGrid');
  /* 1.13.0: 단원별 파일이면 쪽 번호를 단원 안 번호로 바꿔요(gd.from/to는 합본 쪽 그대로 둬요: 글 보기·최근 본 지도서용) */
  const unit = gdUnit(gd.book, gd.unit);
  const setRange = (file) => {
    gd.pdfFileId = file.fileId;
    gd.pdfOffset = file.lessonFile ? gd.from - 1 : file.unitFile && unit ? unit.a - 1 : 0;
    gd.pdfFrom = Math.max(1, gd.from - gd.pdfOffset);
    gd.pdfTo = Math.max(gd.pdfFrom, gd.to - gd.pdfOffset);
    grid.innerHTML = '';
    for (let p = gd.pdfFrom; p <= gd.pdfTo; p++) grid.insertAdjacentHTML('beforeend', gdPageBox(p));
  };
  setRange(f);
  gdLayout(); gdRendered.clear();
  if (gdIO) gdIO.disconnect();
  gdIO = 'IntersectionObserver' in window ? new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) gdDraw(e.target, gen); }), { rootMargin: '900px 0px' }) : null;
  gdTimingStart(); gdMsg('지도서 PDF를 여는 중이에요…');
  if (!gdStat.t0) gdStat.t0 = performance.now();
  let doc;
  try { doc = f.lessonFile && f.size <= 12 * 1048576 && !GD_TEST ? await gdDocWhole(f) : await gdDoc(f.fileId, f.unitFile); }
  catch (e) {
    /* 단원별 파일을 못 받으면(서버가 아직 단원별 폴더를 허용하지 않으면) 합본으로 열어요 */
    const fb = f.unitFile ? (f.lessonFile && gdUnitFile(gd.book, gd.unit)) || gdFile(gd.book) : null;
    if (!fb || fb.fileId === f.fileId) { if (gen === gd.gen) gdFail(e); return; }
    gdNote('단원별 지도서를 못 받아 합본으로 열어요: ' + e.message);
    if (gen !== gd.gen) return;
    setRange(fb); gdLayout(); gdRendered.clear();
    try { doc = await gdDoc(fb.fileId); } catch (e2) { if (gen === gd.gen) gdFail(e2); return; }
  }
  if (gen !== gd.gen) return;
  gdMark('PDF 열림');
  gd.n = doc.numPages;
  if (gd.pdfFrom > doc.numPages) { gdMsg(`이 PDF는 ${doc.numPages}쪽까지 있어요. 쪽 번호가 맞지 않아요.`, true); return; }
  $$('.gd-pg', grid).forEach((el) => { if (+el.dataset.p > doc.numPages) el.remove(); });
  gdMoreState();
  $$('.gd-pg', grid).forEach((el) => (gdIO ? gdIO.observe(el) : gdDraw(el, gen)));
  setTimeout(gdPrefetchNeighbors, 1500);
}
function gdMoreState() { const a = $('[data-gd="before"]'), z = $('[data-gd="after"]'); if (a) a.hidden = (gd.pdfFrom || gd.from) <= 1; if (z) z.hidden = !!gd.n && (gd.pdfTo || gd.to) >= gd.n; }
const gdDrawQ = []; let gdDrawing = 0;
/* 손가락으로 확대해도 흐려지지 않게 쪽을 넉넉한 해상도로 그려요 */
let gdBoost = 1.5;
function gdRenderKey() { return gdLayout().w + ':' + gdBoost.toFixed(1); }
if (window.visualViewport) {
  let gdVvT = 0;
  visualViewport.addEventListener('resize', () => {
    clearTimeout(gdVvT);
    gdVvT = setTimeout(() => {
      const b = Math.max(1.5, Math.min(3, (visualViewport.scale || 1) * 1.2));
      if (Math.abs(b - gdBoost) < 0.4 || view !== 'guide' || !$('#gdGrid')) return;
      gdBoost = b;
      const gen = gd.gen;
      $$('.gd-pg', $('#gdGrid')).forEach((el) => { const r = el.getBoundingClientRect(); if (r.bottom > -900 && r.top < innerHeight + 900) gdDraw(el, gen); });
    }, 250);
  });
}
function gdDraw(el, gen) {
  if (gdRendered.get(el) === gdRenderKey() || el.dataset.q) return;
  el.dataset.q = '1'; gdDrawQ.push([el, gen]); gdPump();
}
async function gdPump() {
  while (gdDrawing < 2 && gdDrawQ.length) {
    const [el, gen] = gdDrawQ.shift(); delete el.dataset.q;
    if (gen !== gd.gen || !el.isConnected) continue;
    gdDrawing++;
    gdDrawOne(el, gen).catch(() => {}).finally(() => { gdDrawing--; gdPump(); });
  }
}
async function gdDrawOne(el, gen) {
  const fileId = gd.pdfFileId || (gdFile(gd.book, gd.unit) || {}).fileId; if (!fileId) return;
  const doc = await gdDoc(fileId), page = await doc.getPage(+el.dataset.p);
  if (gen !== gd.gen) return;
  const { w } = gdLayout(), v1 = page.getViewport({ scale: 1 });
  const box = $('.gd-cv', el); box.style.aspectRatio = `${v1.width} / ${v1.height}`;
  const dpr = Math.min(window.devicePixelRatio || 1, 2) * gdBoost, vp = page.getViewport({ scale: (w * dpr) / v1.width });
  const cv = document.createElement('canvas'); cv.width = Math.floor(vp.width); cv.height = Math.floor(vp.height);
  await page.render({ canvasContext: cv.getContext('2d'), viewport: vp }).promise;
  if (gen !== gd.gen) return;
  $('canvas', box).replaceWith(cv); box.classList.add('ok'); gdRendered.set(el, gdRenderKey());
  if (gdTiming.t0 && !gdTiming.done) { gdTiming.done = true; gdMark('첫 쪽 그림'); gdTimingDone(); }
  if (!gdStat.first && gdStat.t0) {
    gdStat.first = performance.now() - gdStat.t0;
    if (GD_MEASURE) gdMsg(`시험 재기: ${GD_OLD ? '예전 방식' : '새 방식'} · 조각 ${gdStat.calls}번 받음 · 첫 쪽까지 ${(gdStat.first / 1000).toFixed(1)}초${GD_Q('gddbg') ? ' · 꼬리 ' + gdStat.tail + ' · 요청 ' + gdStat.reqs.length + ' [' + gdStat.reqs.slice(0, 8).join(',') + ']' : ''}${gdStat.notes.length ? ' · ' + esc(gdStat.notes.join(' / ')) : ''}`);
  }
}
function gdMore(dir) {
  const grid = $('#gdGrid'); if (!grid) return;
  const gen = gd.gen;
  if (dir < 0) { const a = Math.max(1, gd.pdfFrom - 2); const first = grid.firstElementChild; for (let p = gd.pdfFrom - 1; p >= a; p--) grid.insertAdjacentHTML('afterbegin', gdPageBox(p)); gd.pdfFrom = a; if (first) first.scrollIntoView({ block: 'start' }); }
  else { const z = gd.n ? Math.min(gd.n, gd.pdfTo + 2) : gd.pdfTo + 2; for (let p = gd.pdfTo + 1; p <= z; p++) grid.insertAdjacentHTML('beforeend', gdPageBox(p)); gd.pdfTo = z; }
  gdMoreState();
  $$('.gd-pg', grid).forEach((el) => { if (!gdRendered.has(el)) (gdIO ? gdIO.observe(el) : gdDraw(el, gen)); });
}
async function gdShowText(f, gen) {
  const v = $('#gdView');
  v.innerHTML = `<div class="gd-txt" id="gdTxt"><p class="empty"><span class="spin"></span> 지도서 글을 읽는 중이에요…</p></div>`;
  let d;
  try {
    d = GD_TEST ? { pages: Array.from({ length: gd.to - gd.from + 1 }, (_, i) => ({ p: gd.from + i, text: `시험용 글이에요 (${gd.from + i}쪽)\n\n실제 지도서 글은 서버의 '텍스트_지도서' 폴더에서 이 쪽만 받아 와요.\n학습 목표, 주요 활동, 지도상의 유의점이 여기에 나와요.` })) }
      : await api.call('guideText', { fileId: f.fileId, from: gd.from, to: gd.to });
  } catch (e) { if (gen === gd.gen) { $('#gdTxt').innerHTML = ''; gdMsg(esc(e.message || '지도서 글을 읽지 못했어요'), true); } return; }
  if (gen !== gd.gen) return;
  const ps = (d && d.pages) || null;
  if (!ps) { $('#gdTxt').innerHTML = ''; gdMsg('이 교과서는 글로 된 지도서가 아직 없어요. PDF로 봐 주세요.', true); return; }
  $('#gdTxt').innerHTML = ps.length ? ps.map((x) => `<article class="gd-tp"><div class="gd-pl">${x.p}쪽</div><div class="gd-tt">${esc(String(x.text || '').trim()) || '<span class="muted">이 쪽에는 글이 없어요(그림이나 표만 있는 쪽일 수 있어요)</span>'}</div></article>`).join('') : '<p class="empty">이 쪽의 글을 찾지 못했어요</p>';
}
function gdZoom(dir) {
  const i = Math.max(0, Math.min(GD_ZOOMS.length - 1, GD_ZOOMS.indexOf(gd.zoom) + dir));
  gd.zoom = GD_ZOOMS[i]; store.set('lexio-gd-zoom', gd.zoom);
  $$('[data-gd="zout"]').forEach((b) => (b.disabled = i <= 0)); $$('[data-gd="zin"]').forEach((b) => (b.disabled = i >= GD_ZOOMS.length - 1));
  gdApplyZoom();
}
function gdApplyZoom() {
  const v = $('#gdView'); if (!v) return;
  v.style.setProperty('--gt-z', gd.zoom);
  if (gd.mode !== 'pdf' || !$('#gdGrid')) return;
  gdLayout(); gd.redraw = (gd.redraw || 0) + 1;
  const gen = gd.gen;
  $$('.gd-pg', v).forEach((el) => { const r = el.getBoundingClientRect(); if (r.bottom > -900 && r.top < innerHeight + 900) gdDraw(el, gen); });
}
let gdRz = 0;
window.addEventListener('resize', () => { clearTimeout(gdRz); gdRz = setTimeout(() => { if (view === 'guide' && $('#gdGrid')) gdApplyZoom(); setHdrH(); }, 200); });
function setHdrH() { const h = $('#hdr'); if (h) document.documentElement.style.setProperty('--hdr-h', h.offsetHeight + 'px'); }
function gdFull() {
  const st = $('#gdStage'); if (!st) return;
  const on = !document.body.classList.contains('gd-full');
  document.body.classList.toggle('gd-full', on);
  try {
    if (on && st.requestFullscreen) st.requestFullscreen().catch(() => {});
    else if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  } catch (e) {}
  setTimeout(gdApplyZoom, 120);
}
document.addEventListener('fullscreenchange', () => { if (!document.fullscreenElement && document.body.classList.contains('gd-full')) { document.body.classList.remove('gd-full'); setTimeout(gdApplyZoom, 120); } });
document.addEventListener('keydown', (e) => {
  if (view !== 'guide' || gd.key == null || $('.ov.open') || /INPUT|TEXTAREA|SELECT/.test((document.activeElement || {}).tagName || '')) return;
  if (e.key === 'Escape' && document.body.classList.contains('gd-full')) { gdFull(); return; }
  if (e.altKey || e.ctrlKey || e.metaKey) return;
  if (e.key === '+' || e.key === '=') gdZoom(1);
  if (e.key === '-') gdZoom(-1);
});
document.addEventListener('click', (e) => {
  const gb = e.target.closest('[data-gb]'); if (gb) return askLeave(() => gdGo({ book: gb.dataset.gb }));
  const ro = e.target.closest('[data-gd-open]'); if (ro) { const [bk, un, ky] = ro.dataset.gdOpen.split('|'); return askLeave(() => gdGo({ book: bk, unit: +un, key: ky })); }
  if (view !== 'guide') return;
  const gu = e.target.closest('[data-gu]'); if (gu) return gdGo({ book: gd.book, unit: +gu.dataset.gu });
  const gk = e.target.closest('[data-gk]'); if (gk) return gdGo({ book: gd.book, unit: gd.unit, key: gk.dataset.gk });
  const gm = e.target.closest('[data-gm]');
  if (gm) { if (gm.dataset.gm === gd.mode) return; gd.mode = gm.dataset.gm; store.set('lexio-gd-mode', gd.mode); $$('[data-gm]').forEach((x) => x.classList.toggle('on', x === gm)); const it = gdItem(gdUnit(gd.book, gd.unit), gd.key); if (it) { gd.from = it.from; gd.to = it.to; } return gdShow(); }
  const sm = e.target.closest('#gdSem [data-sem]'); if (sm) { gd.sem = +sm.dataset.sem; return gdPaint(false); }
  const a = e.target.closest('[data-gd]'); if (!a) return;
  const k = a.dataset.gd;
  if (k === 'home') gdGo({});
  else if (k === 'book') gdGo({ book: gd.book });
  else if (k === 'unit') gdGo({ book: gd.book, unit: gd.unit });
  else if (k === 'prev' || k === 'next') { const nb = gdNeighbor(k === 'prev' ? -1 : 1); if (nb) gdGo(nb); }
  else if (k === 'zin' || k === 'zout') gdZoom(k === 'zin' ? 1 : -1);
  else if (k === 'full') gdFull();
  else if (k === 'before' || k === 'after') gdMore(k === 'before' ? -1 : 1);
  else if (k === 'retry') gdShow();
});
window.addEventListener('popstate', (e) => {
  const st = e.state && e.state.gd;
  if (document.body.classList.contains('gd-full')) document.body.classList.remove('gd-full');
  if (st) { if (view === 'make' && dirty) return; gd.book = st.book || null; gd.unit = st.unit != null ? +st.unit : null; gd.key = st.key != null ? String(st.key) : null; if (view !== 'guide') show('guide', { keep: true, push: false }); else gdPaint(false); }
  else if (view === 'guide' && gd.book) { gd.book = null; gd.unit = null; gd.key = null; gdPaint(false); }
});
/* 처음 화면: 최근 본 지도서 */
function renderHomeGuide() {
  const box = $('#homeGd'); if (!box) return;
  const h = gdRecentHtml(3);
  $('#homeGdSec').hidden = !h; box.innerHTML = h;
}

/* --- 슬라이드 만들기: 설정에서 켜고 꺼요(끄면 메뉴에서 숨김, 만든 수업은 그대로) --- */
const slidesOn = () => store.get('lexio-slides', false) === true;
function applySlides() { document.body.classList.toggle('slides-on', slidesOn()); const c = $('#setSlides'); if (c) c.checked = slidesOn(); }
applySlides();
$('#setSlides').addEventListener('change', (e) => {
  store.set('lexio-slides', !!e.target.checked); applySlides();
  toast(e.target.checked ? '슬라이드 만들기를 켰어요. 메뉴에 다시 나와요' : '슬라이드 만들기를 메뉴에서 숨겼어요');
  if (!e.target.checked && ['make', 'library', 'feedback'].indexOf(view) >= 0) { dirty = false; show('home'); }
  else if (view === 'home') renderHome();
});
setHdrH();

/* ---------- PWA: 실제 배포 주소에서만 서비스 워커 등록 ---------- */
function registerSW() {
  try {
    if (!('serviceWorker' in navigator) || location.protocol !== 'https:') return;
    if (/claude\.ai|claudeusercontent|anthropic/.test(location.hostname)) return;
    navigator.serviceWorker.register('sw.js').then((r) => r.update()).catch(() => {});
    // 1.5.6: 새 버전이 깔리면 한 번 새로 고쳐 바로 새 화면을 보여 줘요(처음 깔릴 때는 빼고)
    // 1.5.7: 여는 화면이 도는 중이면 끝난 뒤에 새로 고치고, 새로 고친 뒤에는 여는 화면을 한 번 건너뛰어요
    if (navigator.serviceWorker.controller) { let done = false; navigator.serviceWorker.addEventListener('controllerchange', () => { if (done || dirty) return; done = true; if (opRunning) swPending = true; else swReloadNow(); }); }
  } catch (e) {}
}

iconize();
seed(); opening(); registerSW(); bindLogin();
if (sess.get()) {
  enterApp();
  /* 서버 모드면 이름·관리자 여부를 서버에서 새로 읽어요 (로그인이 끝났으면 로그인 화면으로) */
  if (api.live()) api.call('me').then((d) => { const m = d && d.me ? d.me : d, s = sess.get(); if (s && m && m.id && m.name) { sess.set(Object.assign(s, { me: m })); refreshAcct(); } }).catch(() => {}); // 서버는 { me: {...} } 로 보내요 (1.5.5)
} else showLogin();
}
