/*
 * data.js의 내용을 화면에 그리고, 보기 전환과 상세 창을 맡는다.
 *
 * 상세 창은 주소(#project/이름)로 연다. 프로젝트 하나만 링크로 보낼 수 있고,
 * 휴대폰의 뒤로 가기로 창이 닫힌다.
 */
(() => {
  'use strict';

  const PROJECT_HASH = '#project/';
  const $ = selector => document.querySelector(selector);

  // 내용에 <, & 같은 글자가 있어도 화면이 깨지지 않게 바꾼다
  const escape = text => String(text).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

  const isOngoing = project => !project.end;
  const month = value => value.replace('-', '.');
  // 시작과 끝이 같은 달이면 한 번만 적는다
  const period = project => project.start && project.start === project.end
    ? month(project.start)
    : `${project.start ? month(project.start) : '[시작한 달]'} ~ ${isOngoing(project) ? '현재' : month(project.end)}`;
  const badge = project => {
    const text = isOngoing(project) ? '진행 중' : project.status;
    if (!text) return '';
    return `<span class="badge${isOngoing(project) ? '' : ' done'}">${escape(text)}</span>`;
  };

  function picture(src, alt, note) {
    return src
      ? `<img class="picture" src="${escape(src)}" alt="${escape(alt)}" loading="lazy">`
      : `<span class="picture empty">${note}</span>`;
  }

  // 진행 중인 것이 먼저(data.js에 적은 순서대로), 그다음은 최근에 끝난 것부터
  const sorted = [...PROJECTS].sort((a, b) =>
    isOngoing(b) - isOngoing(a) ||
    b.end.localeCompare(a.end));

  const card = project => `
    <a class="card" href="${PROJECT_HASH}${escape(project.id)}">
      ${picture(project.cover, project.title, '대표 그림 16:9')}
      <span class="card-text">
        <strong>${escape(project.title)}</strong>${badge(project)}
        <span class="sub">${escape(project.role)}</span>
      </span>
    </a>`;

  const row = project => `
    <li><a class="row" href="${PROJECT_HASH}${escape(project.id)}">
      ${picture(project.cover, '', '16:9')}
      <span class="row-text">
        <span class="sub">${escape(period(project))}</span>
        <span><strong>${escape(project.title)}</strong>${badge(project)}</span>
        <span class="sub">${escape(project.role)}</span>
      </span>
    </a></li>`;

  function renderTimeline() {
    const groups = new Map();
    for (const project of sorted) {
      const name = isOngoing(project) ? '진행 중' : project.end.slice(0, 4);
      if (!groups.has(name)) groups.set(name, []);
      groups.get(name).push(project);
    }
    return [...groups].map(([name, projects]) => `
      <section class="period">
        <h3>${name}</h3>
        <ul>${projects.map(row).join('')}</ul>
      </section>`).join('');
  }

  function showView(name) {
    for (const button of document.querySelectorAll('[data-view]')) {
      const selected = button.dataset.view === name;
      button.setAttribute('aria-pressed', selected);
      $('#' + button.dataset.view).hidden = !selected;
    }
  }

  //===================== 상세 창 =====================

  const dialog = $('#detail');
  let openedHere = false;  // 이 사이트 안에서 눌러 열었는가. 링크로 바로 들어왔다면 뒤로 갈 곳이 없다

  function renderDetail(project) {
    const links = project.links.map(link =>
      `<a href="${escape(link.url)}" target="_blank" rel="noopener">${escape(link.label)}</a>`).join('');
    $('#detail-body').innerHTML = `
      ${picture(project.cover, project.title, '대표 그림 16:9')}
      <div class="detail-text">
        <h2 id="detail-title">${escape(project.title)}</h2>${badge(project)}
        <dl>
          <div><dt>기간</dt><dd>${escape(period(project))}</dd></div>
          <div><dt>맡은 일</dt><dd>${escape(project.role)}</dd></div>
          ${project.tools && `<div><dt>도구</dt><dd>${escape(project.tools)}</dd></div>`}
        </dl>
        <p class="lead">${escape(project.summary)}</p>
        <p class="description">${escape(project.detail)}</p>
        ${links && `<p class="links">${links}</p>`}
      </div>
      ${project.images.map(src => picture(src, project.title, '추가 그림')).join('')}`;
  }

  // 주소에 맞게 상세 창을 열거나 닫는다
  function sync() {
    const id = location.hash.startsWith(PROJECT_HASH) ? location.hash.slice(PROJECT_HASH.length) : '';
    const project = PROJECTS.find(item => item.id === id);
    if (project) {
      renderDetail(project);
      if (!dialog.open) dialog.showModal();
      dialog.scrollTop = 0;
    } else if (dialog.open) {
      dialog.close();
    }
    if (location.hash === '#timeline') {
      showView('timeline');
      $('#projects').scrollIntoView();
    }
  }

  $('#detail-close').addEventListener('click', () => dialog.close());
  // 창 바깥(어두운 곳)을 누르면 닫는다. 안쪽을 누르면 target이 창 안의 다른 요소다
  dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
  // 버튼, 바깥, Esc 중 무엇으로 닫아도 여기로 온다. 주소를 열기 전으로 돌려놓는다
  dialog.addEventListener('close', () => {
    if (!location.hash.startsWith(PROJECT_HASH)) return;
    if (openedHere) history.back();
    else history.replaceState(null, '', location.pathname + location.search);
    openedHere = false;
  });

  document.addEventListener('click', event => {
    if (event.target.closest(`a[href^="${PROJECT_HASH}"]`)) openedHere = true;
  });
  addEventListener('hashchange', sync);

  //===================== 시작 =====================

  $('#featured').innerHTML = PROJECTS.filter(project => project.featured).slice(0, 2).map(card).join('');
  $('#gallery').innerHTML = sorted.map(card).join('');
  $('#timeline').innerHTML = renderTimeline();
  $('#history-list').innerHTML = HISTORY.map(item => `
    <li>
      <span class="sub">${escape(item.when)}</span>
      <span><strong>${escape(item.title)}</strong><span class="sub">${escape(item.text)}</span></span>
    </li>`).join('');
  $('#tool-list').innerHTML = TOOLS.map(tool => `
    <li>
      ${tool.icon ? `<img class="icon" src="${escape(tool.icon)}" alt="">` : '<span class="icon empty"></span>'}
      <span><strong>${escape(tool.name)}</strong><span class="sub">${escape(tool.level)}</span></span>
    </li>`).join('');

  for (const button of document.querySelectorAll('[data-view]')) {
    button.addEventListener('click', () => showView(button.dataset.view));
  }
  sync();
})();
