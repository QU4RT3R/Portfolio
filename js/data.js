/*
 * 사이트에 들어가는 내용. 프로젝트와 툴은 이 파일만 고치면 화면에 나온다.
 *
 * 프로젝트 하나에 적는 것
 *   id       주소에 쓰는 영어 이름. 서로 겹치면 안 된다
 *   title    이름
 *   start    시작한 달 (예: '2025-03'). 모르면 ''
 *   end      끝난 달. 진행 중이면 ''
 *   role     맡은 일
 *   summary  카드에 나오는 한 줄 설명
 *   detail   눌렀을 때 나오는 설명. 줄을 바꾸면 그대로 나온다
 *   cover    대표 그림 (예: 'asset/telody/cover.png'). 가로로 긴 16:9. 비우면 회색 상자가 나온다
 *   images   눌렀을 때 아래에 나오는 그림들
 *   links    [{ label: 'Steam', url: 'https://...' }]
 *   featured true면 첫 화면에 크게 나온다. 1~2개까지
 */
const PROJECTS = [
  {
    id: 'telody',
    title: '테라리움의 멜로디',
    start: '', end: '',
    role: '팀장 · 아트 · 스토리',
    summary: '[한 줄 설명]',
    detail: '[자세한 설명]',
    cover: '', images: ['', ''],
    links: [],
    featured: true,
  },
  // 아래는 배치를 보려고 넣은 예시. 진짜 프로젝트로 바꾼다
  {
    id: 'sample-1', title: '[진행 중 프로젝트]', start: '2026-06', end: '',
    role: '[맡은 일]', summary: '[한 줄 설명]', detail: '[자세한 설명]',
    cover: '', images: ['', ''], links: [], featured: true,
  },
  {
    id: 'sample-2', title: '[완료 프로젝트 1]', start: '2026-01', end: '2026-05',
    role: '[맡은 일]', summary: '[한 줄 설명]', detail: '[자세한 설명]',
    cover: '', images: ['', ''], links: [], featured: false,
  },
  {
    id: 'sample-3', title: '[완료 프로젝트 2]', start: '2025-07', end: '2025-12',
    role: '[맡은 일]', summary: '[한 줄 설명]', detail: '[자세한 설명]',
    cover: '', images: ['', ''], links: [], featured: false,
  },
  {
    id: 'sample-4', title: '[완료 프로젝트 3]', start: '2025-02', end: '2025-04',
    role: '[맡은 일]', summary: '[한 줄 설명]', detail: '[자세한 설명]',
    cover: '', images: ['', ''], links: [], featured: false,
  },
];

// icon이 비어 있으면 회색 상자가 나온다
const TOOLS = [
  { name: 'Aseprite', level: '고급', icon: '' },
  { name: 'Clip Studio Paint', level: '중급', icon: '' },
  { name: 'Unity', level: '중급', icon: '' },
  { name: 'Figma', level: '중급', icon: '' },
  { name: 'Notion', level: '중급', icon: '' },
  { name: 'Blender', level: '초급', icon: '' },
];
