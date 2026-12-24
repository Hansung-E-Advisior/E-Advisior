// 선택한 메뉴로 한 번만 이동하고 통합 화면으로 돌아갈 위치를 유지한다.
(() => {
  const top = document.createElement('a');
  top.id = 'backToStudio';
  top.href = sessionStorage.getItem('boogi-return')?.match(/^#[abc]\//)?.input || '#a/home';
  top.href = '../index.html' + top.getAttribute('href');
  top.textContent = '←  부기’s Road로 돌아가기';
  document.body.prepend(top);
  const target = new URLSearchParams(location.search).get('menu');
  if (!/^\d,\d$/.test(target)) return;
  const observer = new MutationObserver(openPage);
  function openPage() {
    const el = document.querySelector('header button[data-a="go"][data-v="' + target + '"]');
    if (!el) return;
    observer.disconnect();
    el.click();
    if (target === '1,5') {
      const control = document.querySelector('select#semester');
      const value = sessionStorage.getItem('studio-term');
      if (control && Array.from(control.options).some((o) => o.value === value)) {
        control.value = value;
        control.dispatchEvent(new Event('change', { bubbles: true }));
        if (new URLSearchParams(location.search).get('basket') === account.id && ui.bags[term]?.length) {
          document.querySelector('main [data-a="sim"][data-v="2"]')?.click();
        }
      }
    }
  }
  observer.observe(document.querySelector('header'), { childList: true, subtree: true });
  openPage();
})();

// 시간표 모듈의 자동 저장과 별개로, 사용자가 이름을 붙인 시점의 후보를 보존한다.
(() => {
  const main = document.querySelector('main');
  const escape = (value) =>
    String(value).replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
    );
  const snapshot = (s) => ({
    codes: [...s.codes],
    off: [...s.off],
    part: s.part,
    locks: { ...s.locks },
    index: s.index,
    signature: s.signature,
    shared: [],
  });
  const notes = (text) => {
    main.querySelector('.studioStatus').textContent = text;
  };
  const names = () => ui.namedSchedules?.[term] || [];
  function archive() {
    // 상세 편집 화면에서 이동하거나 지운 과목도 원래 학기의 계획과 대조할 수 있게 한다.
    if (ui?.demo && !ui.demo.loggedOut) {
      const log = (ui.intent ??= []);
      const before = log.length;
      for (const { code, t, status } of ui.items)
        if (status === 'planned' && !log.some((x) => x.code === code && x.t === t)) log.push({ code, t });
      if (log.length !== before) save();
    }
    if (main.querySelector('.studioArchive')) return;
    const add = main.querySelector('[data-a="simAdd"]');
    const home = main.querySelector('[data-a="sim"][data-v="2"]');
    const title = (add || home)?.closest('.content')?.querySelector('h2')?.closest('.line');
    if (!title || !ui.demo?.sims) return;
    const sim = ui.demo.sims[term];
    const box = document.createElement('section');
    box.className = 'studioArchive';
    box.innerHTML = `<div><strong>${terms[term]} 보관함</strong>
      ${add && sim?.codes.length ? '<form><input type="text" maxlength="36" placeholder="예: 금요일 공강" aria-label="시간표 이름" required><button type="submit">이 후보 저장</button></form>' : ''}
      </div><div class="studioVersions"></div><small role="status" class="studioStatus"></small>`;
    title.after(box);
    function list() {
      const saved = names();
      box.querySelector('.studioVersions').innerHTML =
        saved
          .map(
            ({ name, summary }, j) =>
              `<span><button type="button" data-load="${j}" aria-label="${escape(name)} 불러오기">${escape(name)} <small>${escape(summary)}</small></button><button type="button" aria-label="${escape(name)} 삭제" data-remove="${j}">×</button></span>`,
          )
          .join('') || '<small>시간표를 만든 뒤 원하는 후보에 이름을 붙여 보관하세요.</small>';
    }
    function store(next) {
      const prev = ui.namedSchedules;
      ui.namedSchedules = { ...prev, [term]: next };
      if (!save()) {
        ui.namedSchedules = prev;
        notes('저장 공간이 부족해요. 기존 시간표는 유지했어요.');
        return false;
      }
      list();
      return true;
    }
    box.querySelector('form')?.addEventListener('submit', (event) => {
      event.preventDefault();
      event.stopPropagation();
      const input = box.querySelector('input');
      const name = input.value.trim();
      if (!name) return notes('시간표 이름을 입력하세요.');
      if (names().some((row) => row.name === name))
        return notes('같은 이름이 있어요. 다른 이름을 입력하세요.');
      const chosen = sim.rows.filter((r) => sim.codes.includes(r.code));
      if (!chosen.length) return notes('분반을 배치한 다음 저장하세요.');
      const summary = chosen.length + '/' + sim.codes.length + '과목';
      if (store([{ name, summary, model: snapshot(sim) }, ...names()])) {
        input.value = '';
        notes('시간표를 저장했어요. 이름을 누르면 다시 열려요.');
      }
    });
    box.addEventListener('click', (event) => {
      const button = event.target.closest('button');
      if (!button) return;
      if (button.hasAttribute('data-remove')) {
        const idx = +button.dataset.remove;
        if (button.textContent !== '삭제') {
          button.textContent = '삭제';
          return;
        }
        if (store(names().filter((_, j) => j !== idx))) notes('보관함에서 삭제했어요.');
        return;
      }
      if (!button.hasAttribute('data-load')) return;
      const entry = names()[+button.dataset.load];
      const next = snapshot(entry.model);
      const conflict = next.codes.find((c) => {
        const item = used(c);
        return !catalog.has(c) || (item && (item.status !== 'planned' || item.t !== term));
      });
      if (conflict)
        return notes(
          (catalog.get(conflict)?.name || conflict) + '의 이수 또는 계획이 달라져 불러올 수 없어요.',
        );
      const fixed = ui.items
        .filter(
          (x) => x.t === term && x.section && !next.codes.some((c) => c === x.code || equivalent(c, x.code)),
        )
        .map((x) => x.section);
      const result = solve(next.codes, { only: true, locks: next.locks, off: next.off, part: next.part });
      next.index = result.variants.findIndex(
        (v) => [...fixed, ...v.rows].map((r) => r.code + sectionKey(r)).join('|') === next.signature,
      );
      if (next.index < 0)
        return notes('고정 분반이나 개설 정보가 달라졌어요. 현재 시간표는 그대로 두었어요.');
      const previous = ui.demo.sims[term];
      if (previous?.token) return notes('공유 중인 시간표는 유지했어요. 새 후보를 만든 뒤 불러오세요.');
      ui.demo.sims[term] = next;
      // 기존 모듈의 복원 동작을 그대로 사용한다. 학업계획 반영은 별도다.
      const restore = document.createElement('button');
      restore.type = 'button';
      restore.dataset.a = 'restoreSim';
      restore.hidden = true;
      box.append(restore);
      restore.click();
      archive();
      notes(entry.name + ' 시간표를 불러왔어요.');
    });
    list();
  }
  new MutationObserver(archive).observe(main, { childList: true });
  archive();
})();
