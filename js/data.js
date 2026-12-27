/*
 * 사이트에 들어가는 내용. 프로젝트, 이력, 툴은 이 파일만 고치면 화면에 나온다.
 *
 * 프로젝트 하나에 적는 것
 *   id       주소에 쓰는 영어 이름. 서로 겹치면 안 된다
 *   title    이름
 *   start    시작한 때 ('2025-03' 또는 '2025'). 모르면 ''
 *   end      끝난 때. 진행 중이면 ''
 *   status   끝난 프로젝트의 결과 (예: '정식 출시'). 없으면 ''
 *   role     맡은 일
 *   tools    만든 도구. 없으면 ''
 *   summary  상세 창의 한 줄 설명
 *   detail   상세 창의 자세한 설명. 줄을 바꾸면 그대로 나온다
 *   cover    대표 그림 (예: 'asset/telody/cover.png'). 가로로 긴 16:9. 비우면 회색 상자가 나온다
 *   images   눌렀을 때 아래에 나오는 그림들
 *   links    [{ label: 'Steam', url: 'https://...' }]
 *   featured true면 첫 화면에 크게 나온다. 1~2개까지
 *
 * [ ] 안의 글은 아직 정하지 않은 자리다
 */
const PROJECTS = [
  {
    id: 'telody', title: '테라리움의 멜로디', start: '2026-01', end: '', status: '',
    role: '팀장 · 아트 · 개발', tools: 'Unity',
    summary: '[한 줄 설명]', detail: '[자세한 설명]',
    cover: '', images: [], links: [], featured: true,
  },
  {
    id: 'guildream', title: '길드림', start: '2025-02', end: '2025-08', status: '',
    role: '메인 아트', tools: '',
    summary: '[한 줄 설명]', detail: '[자세한 설명]',
    cover: '', images: [], links: [], featured: false,
  },
  {
    id: 'pastio', title: '파스티오', start: '2025-02', end: '2025-03', status: '업로드 완료',
    role: '1인 개발', tools: 'Unity',
    summary: '양을 키우며 목장을 지켜보는 방치형 수집 게임',
    detail: `만들래 제2회 10분 게임 콘테스트 방치편 출품작입니다.
기획, 아트, 개발을 혼자 맡아 약 한 달 동안 만들었습니다.

- 양을 소환하고 식물을 심어 먹이면서 새로운 종류의 양을 찾습니다.
- 양마다 이름을 지어 줄 수 있고, 마우스를 올리면 상태가 보입니다.
- 10분 안에 모든 양을 모을 수 있게 밸런스를 맞췄습니다.`,
    cover: 'asset/pastio/cover.png',
    images: ['asset/pastio/play-1.png', 'asset/pastio/play-2.png', 'asset/pastio/play-3.png'],
    links: [
      { label: '플레이하기', url: 'https://playinit.net/games/pastio' },
      { label: '제작 후기', url: 'https://playinit.net/posts/270' },
    ],
    featured: false,
  },
  {
    id: 'dungeon-master', title: '초보자 던전 마스터', start: '2024', end: '2024', status: '정식 출시',
    role: '메인 아트', tools: '',
    summary: '[한 줄 설명]', detail: '[자세한 설명]',
    cover: '', images: [], links: [], featured: false,
  },
  {
    id: 'potion', title: '물약겜', start: '2023', end: '2024', status: '개발 중단',
    role: '캐릭터 아트', tools: '',
    summary: '[한 줄 설명]', detail: '[자세한 설명]',
    cover: '', images: [], links: [], featured: false,
  },
  {
    id: 'homecoming', title: '귀향', start: '2023-08', end: '2023-08', status: '업로드 완료',
    role: '1인 개발', tools: 'RPG Maker',
    summary: '용궁게임잼 출품작', detail: '[자세한 설명]',
    cover: '', images: [], links: [], featured: false,
  },
];

// 위에 적은 것이 먼저 나온다
const HISTORY = [
  { when: '2026', title: '초보자 던전 마스터 (아트 참여)', text: '플레이엑스포 전시, 스팀 정식 버전 출시' },
  { when: '2025', title: '파스티오', text: '만들래 10분 게임 콘테스트 방치편 출품, 26위' },
  { when: '2024', title: '초보자 던전 마스터 (아트 참여)', text: 'BIC 일반부문 전시, 버닝비버 전시, 스팀 얼리 액세스 출시' },
];

// icon이 비어 있으면 회색 상자가 나온다. 로고는 각 회사의 것이라 모양과 색을 바꾸지 않는다
const TOOLS = [
  { name: 'Aseprite', level: '고급', icon: 'asset/tools/aseprite.svg' },
  { name: 'Clip Studio Paint', level: '중급', icon: 'asset/tools/clip-studio-paint.png' },
  { name: 'Unity', level: '중급', icon: 'asset/tools/unity.svg' },
  { name: 'Figma', level: '중급', icon: 'asset/tools/figma.svg' },
  { name: 'Notion', level: '중급', icon: 'asset/tools/notion.svg' },
  { name: 'Blender', level: '초급', icon: 'asset/tools/blender.svg' },
];
