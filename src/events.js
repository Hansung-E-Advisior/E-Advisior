function positionTracks(menu) {
  const jobs = menu.classList.contains('jobList');
  const trigger = menu.parentElement.querySelector(jobs ? '.jobTrigger' : '.trackTrigger');
  const rect = trigger.getBoundingClientRect();
  const inset = 12,
    gap = 6;
  if (jobs) menu.style.width = rect.width + 'px';
  const spaceAbove = rect.top - gap - inset,
    spaceBelow = innerHeight - rect.bottom - inset - gap;
  const below = spaceBelow >= Math.min(jobs ? 320 : 390, innerHeight * 0.5) || spaceBelow >= spaceAbove;
  const space = below ? spaceBelow : spaceAbove;
  menu.style.maxHeight = Math.min(innerHeight - inset * 2, Math.max(205, space)) + 'px';
  const left = Math.max(inset, Math.min(rect.left, innerWidth - menu.offsetWidth - inset));
  const top = Math.max(
    inset,
    Math.min(
      below ? rect.bottom + gap : rect.top - menu.offsetHeight - gap,
      innerHeight - menu.offsetHeight - inset,
    ),
  );
  menu.style.left = left + 'px';
  menu.style.top = top + 'px';
}
document.addEventListener(
  'beforetoggle',
  (e) => {
    const menu = e.target;
    if (e.newState !== 'open') return;
    if (menu.matches('.jobList')) {
      const input = menu.querySelector('input');
      input.value = '';
      filterJobs(input);
      requestAnimationFrame(() => {
        if (menu.matches(':popover-open')) {
          positionTracks(menu);
          input.focus({ preventScroll: true });
        }
      });
      return;
    }
    if (!menu.matches('.trackMenu')) return;
    menu.dataset.college = DB[d.track].college;
    menu.querySelector('input').value = '';
    menu.querySelector('.collegeRail').innerHTML = colleges
      .map((c) => `<button type="button" data-college="${h(c)}">${h(c)}${ic('ChevronRight', 14)}</button>`)
      .join('');
    renderTrackOptions(menu);
    requestAnimationFrame(() => {
      if (!menu.matches(':popover-open')) return;
      positionTracks(menu);
      renderTrackOptions(menu);
      menu.querySelector('input').focus({ preventScroll: true });
    });
  },
  true,
);
window.addEventListener('resize', () =>
  document.querySelectorAll('.trackMenu:popover-open,.jobList:popover-open').forEach(positionTracks),
);
document.addEventListener(
  'scroll',
  (e) => {
    if (e.target !== document && e.target !== sheet && e.target !== dlg) return;
    const menu = document.querySelector('.trackMenu:popover-open,.jobList:popover-open');
    if (menu) positionTracks(menu);
  },
  true,
);
document.addEventListener('keydown', (e) => {
  if (e.isComposing || e.keyCode === 229) return;
  const nav = e.target.closest('.navitem');
  if (nav) {
    const items = [...nav.querySelectorAll('button')],
      i = items.indexOf(e.target);
    if (e.key === 'Escape') {
      e.preventDefault();
      items[0].focus();
      nav.classList.add('dismissed');
      return;
    }
    if (['ArrowDown', 'ArrowUp'].includes(e.key)) {
      e.preventDefault();
      nav.classList.remove('dismissed');
      items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length].focus();
      return;
    }
  }
  if (e.key === 'Escape' && e.target.type === 'search' && e.target.value) {
    e.preventDefault();
    e.target.value = '';
    e.target.dispatchEvent(new Event('input', { bubbles: true }));
    return;
  }
  const searchTargets = {
    workFilter: '.yearPath .discoSubject:not([hidden])',
    exploreSearch: '#exploreResults .tileMain',
    courseFilter: '.courseMatrix .discoSubject',
    query: '#results .courseTitle',
  };
  if (Object.hasOwn(searchTargets, e.target.id) && ['ArrowDown', 'Enter'].includes(e.key)) {
    const matches = document.querySelectorAll(searchTargets[e.target.id]);
    if (matches.length) {
      e.preventDefault();
      if (e.key === 'Enter' && matches.length === 1) matches[0].click();
      else matches[0].focus();
    }
    return;
  }
  const menu = e.target.closest('.trackMenu,.jobList');
  if (!menu) return;
  const options = [...menu.querySelectorAll('[data-track],[data-a=pickJob]')];
  const input = menu.querySelector('input');
  if (e.key === 'Escape') {
    e.preventDefault();
    menu.hidePopover();
    menu.parentElement.querySelector('.trackTrigger,.jobTrigger').focus();
    return;
  }
  if (e.key === 'Enter' && e.target === input) {
    e.preventDefault();
    (input.value
      ? options[0]
      : options.find((b) => b.getAttribute('aria-pressed') === 'true') || options[0]
    )?.click();
  } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    const index = options.indexOf(e.target);
    const next =
      e.key === 'ArrowDown'
        ? Math.min(index + 1, options.length - 1)
        : index < 0
          ? options.length - 1
          : index - 1;
    (options[next] || input).focus();
  }
});
document.addEventListener('pointerover', (e) => {
  const nav = e.target.closest('.navitem');
  if (nav && !nav.contains(e.relatedTarget)) nav.classList.remove('dismissed');
});
document.addEventListener('focusout', (e) => {
  const nav = e.target.closest('.navitem');
  if (nav && !nav.contains(e.relatedTarget)) nav.classList.remove('dismissed');
});
function selectTrack(button) {
  const menu = button.closest('.trackMenu');
  const host = menu.closest('dialog') || $('main');
  d.track = button.dataset.track;
  if (host.querySelector('#query') && query.trim()) {
    view.onlyTrack = true;
    more = 40;
  }
  menu.hidePopover();
  if (host === dlg && g === 1 && p === 5) {
    save();
    dlg.querySelector('#results').innerHTML = results();
    dlg.querySelector('.trackTrigger').innerHTML = trackCaption();
  } else {
    if (view.ai) resetAdvice();
    if (g === 1 && p === 5 && sim === 1 && view.step === 1) view.model.codes = suggested().slice(0, 10);
    update();
  }
  host.querySelector('.trackTrigger')?.focus({ preventScroll: true });
}
document.addEventListener('click', (e) => {
  const choice = e.target.closest('.trackMenu [data-track],.trackMenu [data-college]');
  if (choice) {
    if (choice.dataset.track) return selectTrack(choice);
    const menu = choice.closest('.trackMenu');
    menu.dataset.college = choice.dataset.college;
    renderTrackOptions(menu);
    return;
  }
  if (e.target === sheet) {
    const r = sheet.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
      if (view.discover) act.closeDiscovery();
      else go(0);
    }
    return;
  }
  if (e.target === dlg) {
    const r = dlg.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
    return;
  }
  const el = e.target.closest('[data-a]');
  if (!el) return;
  const { a, v = '' } = el.dataset,
    n = Number(v),
    [j, k] = v.split(',').map(Number),
    scroll = $('#results')?.scrollTop;
  switch (a) {
    case 'home':
      return go();
    case 'close':
      return dlg.close();
    case 'chat':
      return chat();
    case 'my':
      return my();
    case 'mode':
      d.mode = n;
      save();
      return go();
    case 'dept':
      d.track = local().find((t) => DB[t].dept === v) || tracks.find((t) => DB[t].dept === v);
      break;
    case 'tab':
      tab = n;
      break;
    case 'lib':
      lib = n;
      break;
    case 'zone':
      zone = n;
      break;
    case 'seat':
      return popup(
        '희망좌석 선택',
        `<p>가상 좌석 · 실제 예약은 진행되지 않습니다.</p>${['제1 열람실', '제2 열람실', '노트북실']
          .filter((l) => !v || l === v)
          .map(
            (l) =>
              '<h3>' +
              l +
              '</h3>' +
              [1, 2, 3, 4, 5].map((i) => b(i, 'pickSeat', l + ' ' + i + '번', 'outline')).join(''),
          )
          .join('')}${b('선택 해제', 'pickSeat', '', 'outline')}`,
      );
    case 'pickSeat':
      d.seat = v;
      dlg.close();
      break;
    case 'prog':
      prog = n;
      break;
    case 'board':
      board = n;
      break;
    case 'month': {
      const dt = new Date(year, month - 1 + n, 1);
      month = dt.getMonth() + 1;
      year = dt.getFullYear();
      day = 1;
      break;
    }
    case 'move': {
      const dt = new Date(year, month - 1, day + n);
      month = dt.getMonth() + 1;
      year = dt.getFullYear();
      day = dt.getDate();
      break;
    }
    case 'day':
      day = n;
      break;
    case 'inspect':
      return popup(terms[n], semesterItems(n) || empty('등록 과목이 없습니다.'));

    case 'go':
      return go(j, k || 0);
    default:
      if (a.startsWith('tab-')) {
        view[a.slice(4)] = n;
        if (a === 'tab-nt') view.noteCode = '';
        draw();
        return;
      }
      if (!act[a]) throw Error('Unknown action ' + a);
      return act[a](v);
  }
  update();
});
document.addEventListener('change', (e) => {
  const x = e.target,
    { value: v, id } = x;
  if (
    id === 'workFilter' ||
    id === 'courseFilter' ||
    id === 'jobLookup' ||
    id === 'exploreSearch' ||
    id === 'query' ||
    id === 'url' ||
    x.closest('.trackMenu')
  )
    return;
  if (x.dataset.code) return lockSection(x.dataset.code, v);
  if (x.name === 'visible') {
    d.visible = x.checked;
    return update();
  }
  if (x.name === 'field' && x.closest('.reportEditor')) {
    x.closest('.reportEditor').querySelector('[data-area="' + v + '"]').hidden = !x.checked;
    return;
  }
  if (x.closest('form')) return;
  if (fields[id]) return fields[id](v);
  if (id === 'track' || id === 'localtrack') {
    d.track = v;
  } else if (id === 'semester') {
    term = +v;
    config = 0;
    sim = -1;
  } else if (id === 'stage') valTab = +v;
  else if (id === 'week') week = +v;
  else if (id === 'bookTerm' || id === 'period') view[id] = +v;
  else if (['saved', 'open', 'mine'].includes(x.name)) view[x.name] = x.checked;
  else if (id) view[id] = v;
  else return;
  update();
});
document.addEventListener('input', (e) => {
  if (e.target.matches('.trackSearch input')) {
    const menu = e.target.closest('.trackMenu');
    renderTrackOptions(menu);
    return;
  }
  if (e.target.id === 'courseFilter') {
    view.courseFilter = e.target.value;
    sheet.scrollTop = 0;
    $('#courseComparison').innerHTML = courseComparison(compareTracks());
    return;
  }
  if (e.target.id === 'workFilter') return filterWork(e.target);
  if (e.target.id === 'jobLookup') return filterJobs(e.target);
  if (e.target.id === 'exploreSearch') {
    sheet.scrollTop = 0;
    view.searchTracks = e.target.value;
    $('#exploreResults').innerHTML = explorerResults();
    return;
  }
  if (e.target.id === 'query') {
    query = e.target.value;
    if (!query.trim()) view.onlyTrack = false;
    more = 40;
    refreshResults();
  }
});
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target,
    fd = new FormData(f);
  for (const x of f.querySelectorAll('input[required],textarea[required]'))
    if (!x.value.trim()) {
      x.focus();
      return;
    }
  try {
    await forms[f.dataset.id](Object.fromEntries(fd), f.dataset.v, fd);
  } catch (error) {
    console.error(error);
    toast('입력값과 저장 공간을 확인해 주세요.');
  }
});
window.addEventListener('hashchange', () => {
  dlg.close();
  sheet.close();
  if (!d && !location.hash.startsWith('#view/')) init();
  draw();
});
window.addEventListener('storage', () => {
  if (location.hash.startsWith('#view/')) sharedPage();
});
if (location.hash.startsWith('#view/')) sharedPage();
else {
  init();
  draw();
}
