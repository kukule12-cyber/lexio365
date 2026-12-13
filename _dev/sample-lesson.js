/* 렉시오 365 시험판 샘플 생성 결과
 * Claude API가 돌려주는 '수업 JSON'의 예시입니다. 실제 앱에서는 Apps Script가 지도서 PDF를 읽고
 * 이 모양 그대로 돌려주면, render.js가 슬라이드와 활동지 HTML로 바꿉니다.
 * 근거: 6-2 수학 6단원 5차시 「원뿔을 알아볼까요」(교과서 128~129쪽, [6수03-07]),
 *       직각삼각형 6·8·10 cm → 지름 12, 모선 10, 높이 8 cm는 지도서 수치(AI 클래스룸 HQ 수업설계_검수.md 기록).
 */
(function (g) {
  g.LEXIO_SAMPLE = {
    id: 'sample-math-6-6-5',
    version: '1.0.0',
    meta: {
      grade: 6, semester: 2, subject: '수학',
      unit: '6. 원기둥, 원뿔, 구', lessonNo: 5, lessonTitle: '원뿔을 알아볼까요',
      standard: '[6수03-07]', pages: '교과서 128~129쪽, 수학 익힘 82~83쪽',
      goal: '원뿔을 알고, 원뿔의 구성 요소와 성질을 이해할 수 있다.',
      minutes: 40, point: '#3182F6', classSize: 18,
      guideFile: '6_2_수학_6_원기둥원뿔구_지도서.pdf'
    },
    plan: {
      flow: [
        { step: '도입', min: 5, what: '뾰족한 물건 살펴보기, 학습 문제 확인', slides: '1~2' },
        { step: '전개', min: 12, what: '원뿔 찾기(끌어서 나누기), 구성 요소 돌려 보며 찾기', slides: '3~4' },
        { step: '전개', min: 18, what: '모선과 높이 비교, 직각삼각형 돌려 원뿔 만들기, 짝 설명 활동', slides: '5~6, 8' },
        { step: '정리', min: 5, what: 'OX·객관식 퀴즈, 생활 속 원뿔 찾기', slides: '7, 9' }
      ],
      questions: [
        '고깔모자와 러버콘은 무엇이 닮았을까요?',
        '원뿔의 모선은 몇 개나 그을 수 있을까요?',
        '직각삼각형의 다른 변을 축으로 돌리면 어떤 원뿔이 생길까요?'
      ],
      tools: ['끌어서 나누기', '3D 원뿔 돌려 보기', '직각삼각형 돌려 만들기', 'OX·객관식 퀴즈', '타이머', '발표자 뽑기'],
      materials: [
        { slide: 2, kind: '그림', from: '렉시오가 그린 SVG', why: '고깔모자·러버콘·아이스크림콘을 한 장면에' },
        { slide: 9, kind: '그림 3장', from: '렉시오가 그린 SVG', why: '시험판이라 사진 대신 그림(실제 앱은 Unsplash·Pixabay 사진)' }
      ]
    },
    slides: [
      { type: 'cover', label: '6학년 수학 · 6단원 원기둥, 원뿔, 구 · 5차시',
        title: '원뿔은 어떻게 생겼을까요?', hl: '어떻게', sub: '고깔모자 친구와 함께 알아봐요', character: 'happy' },
      { type: 'hook', label: '생각 열기',
        title: '뾰족한 물건들은 무엇이 닮았을까요?', hl: '무엇이',
        body: '고깔모자, 러버콘, 아이스크림콘을 잘 살펴보세요.',
        scene: 'cone-things',
        reveal: { button: '생각해 볼까요', text: '밑면이 동그란 원이고, 위로 갈수록 좁아지다가 한 점에서 뾰족하게 만나요.' } },
      { type: 'sort', label: '직접 해 보기 · 끌어서 나누기',
        title: '어떤 도형이 원뿔일까요?', hl: '원뿔',
        bins: ['원뿔이에요', '원뿔이 아니에요'],
        items: [
          { shape: 'cone', bin: 0 }, { shape: 'cylinder', bin: 1 }, { shape: 'cone-wide', bin: 0 },
          { shape: 'pyramid4', bin: 1 }, { shape: 'cone-side', bin: 0 }, { shape: 'sphere', bin: 1 }
        ],
        hint: '밑면이 원 하나이고, 옆면이 굽은 면이며, 뾰족한 점이 있는지 살펴봐요.' },
      { type: 'parts3d', label: '직접 해 보기 · 돌려 보기',
        title: '원뿔은 어떤 부분으로 되어 있을까요?', hl: '어떤 부분',
        body: '원뿔을 손가락으로 돌려 보고, 이름을 눌러 찾아보세요.',
        parts: [
          { key: 'base', name: '밑면', text: '평평한 면이에요. 모양은 원이에요.' },
          { key: 'side', name: '옆면', text: '옆을 둘러싼 굽은 면이에요.' },
          { key: 'apex', name: '원뿔의 꼭짓점', text: '뾰족한 부분의 점이에요.' },
          { key: 'gen', name: '모선', text: '꼭짓점과 밑면 둘레의 한 점을 이은 선분이에요.' },
          { key: 'height', name: '높이', text: '꼭짓점에서 밑면에 수직인 선분의 길이예요.' }
        ] },
      { type: 'concept', label: '개념 정리',
        title: '모선과 높이는 어떻게 다를까요?', hl: '어떻게',
        diagram: 'cone-gen-height',
        points: [
          '모선은 셀 수 없이 많고, 길이가 모두 같아요.',
          '높이는 꼭짓점에서 밑면에 수직인 선분의 길이예요.',
          '같은 원뿔에서 모선은 높이보다 길어요.'
        ],
        conclusion: '모선은 비스듬히, 높이는 곧게 내려와요.' },
      { type: 'revolve', label: '직접 해 보기 · 돌려 만들기',
        title: '직각삼각형을 돌리면 무엇이 생길까요?', hl: '무엇이',
        body: '8 cm 변을 축으로 삼각형을 한 바퀴 돌려 보세요.',
        tri: { axis: 8, base: 6, slant: 10 },
        reveal: { button: '길이를 알아볼까요', rows: [['밑면의 지름', '12 cm'], ['모선의 길이', '10 cm'], ['높이', '8 cm']],
          note: '밑면의 반지름이 6 cm라서 지름은 12 cm예요.' } },
      { type: 'quiz', label: '얼마나 알고 있을까요?',
        questions: [
          { kind: 'ox', q: '원뿔의 모선은 하나뿐일까요?', a: false, explain: '모선은 셀 수 없이 많이 그을 수 있어요.' },
          { kind: 'mc', q: '원뿔에서 뾰족한 부분의 점은 무엇일까요?', options: ['밑면', '모선', '원뿔의 꼭짓점', '높이'], a: 2, explain: '뾰족한 부분의 점을 원뿔의 꼭짓점이라고 해요.' },
          { kind: 'ox', q: '같은 원뿔에서 모선은 높이보다 길까요?', a: true, explain: '모선은 비스듬히 내려오니까 높이보다 길어요.' },
          { kind: 'mc', q: '8 cm 변을 축으로 돌려 만든 원뿔의 밑면 지름은 몇 cm일까요?', options: ['6 cm', '8 cm', '10 cm', '12 cm'], a: 3, explain: '반지름이 6 cm이므로 지름은 12 cm예요.' },
          { kind: 'ox', q: '원뿔의 밑면은 2개일까요?', a: false, explain: '원뿔의 밑면은 1개예요. 밑면이 2개인 것은 원기둥이에요.' }
        ] },
      { type: 'activity', label: '함께 해 보기 · 5분',
        title: '친구에게 원뿔을 어떻게 설명할까요?', hl: '어떻게',
        tasks: ['짝과 함께 원뿔 모양 물건을 하나 떠올려요.', '밑면, 꼭짓점, 모선, 높이를 넣어 설명해요.', '설명한 내용을 활동지에 적어요.'],
        minutes: 5 },
      { type: 'cases', label: '생활 속 원뿔',
        title: '우리 주변의 원뿔은 어디에 있을까요?', hl: '어디에',
        body: '그림을 누르면 크게 볼 수 있어요.',
        photos: [
          { scene: 'case-cone-road', caption: '도로 공사장', q: '어디가 원뿔과 닮았을까요?', answer: '러버콘의 몸통이 뾰족한 원뿔과 닮았어요.' },
          { scene: 'case-party', caption: '생일 파티', q: '고깔모자는 원뿔과 무엇이 다를까요?', answer: '고깔모자는 옆면만 있고 밑면이 뚫려 있어요.' },
          { scene: 'case-icecream', caption: '아이스크림 가게', q: '어느 부분이 원뿔 모양일까요?', answer: '아래쪽 과자 콘이 원뿔 모양이에요.' }
        ],
        credit: '그림: 렉시오가 그린 그림' }
    ],
    worksheet: {
      problem: '원뿔을 알고, 원뿔의 구성 요소를 설명해 볼까요?',
      acts: [
        { title: '활동 1. 원뿔을 모두 찾아볼까요?', guide: '원뿔인 것에 ○표 하세요.', kind: 'circle-shapes',
          shapes: ['cone', 'cylinder', 'cone-wide', 'pyramid4', 'cone-side', 'sphere'] },
        { title: '활동 2. 원뿔의 각 부분은 이름이 무엇일까요?', guide: '빈칸에 알맞은 이름을 써넣으세요.', kind: 'label-diagram', diagram: 'cone-parts-blank',
          blanks: ['①', '②', '③', '④'] },
        { title: '활동 3. 직각삼각형을 돌리면 어떤 원뿔이 생길까요?', guide: '8 cm 변을 축으로 한 바퀴 돌렸어요. 빈칸을 채우세요.', kind: 'blanks', diagram: 'revolve-tri',
          rows: ['밑면의 지름: (        ) cm', '모선의 길이: (        ) cm', '높이: (        ) cm'] },
        { title: '생각 넓히기. 6 cm 변을 축으로 돌리면 무엇이 달라질까요?', guide: '달라지는 점을 써 보세요.', kind: 'lines', lines: 3 }
      ],
      self: ['원뿔을 찾고, 원뿔의 구성 요소를 말할 수 있어요.', '원뿔의 모선과 높이를 비교해 설명할 수 있어요.']
    },
    sources: [
      { what: '차시 목표·발문·수치', from: '6-2 수학 지도서 6단원 5차시(교과서 128~129쪽)' },
      { what: '그림', from: '렉시오가 직접 그린 SVG' }
    ]
  };
})(typeof window !== 'undefined' ? window : globalThis);
