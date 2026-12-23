const dated = (n = 0) => {
  const t = new Date(year, month - 1, day + n, 12);
  return [t.getFullYear(), t.getMonth() + 1, t.getDate()]
    .map((x) => ('0' + x).slice(x > 99 ? 1 : -2))
    .join('-');
};
const dow = () => (new Date(year, month - 1, day).getDay() + 6) % 7;
function liveRows(offset = 0) {
  const assigned = new Set(),
    rows = [];
  for (const [i, c] of today().entries()) {
    let r = optionsFor(c, nowTerm)
      .filter((o) => o.slots && !blockedSection(o) && !o.slots.some((k) => assigned.has(k)))
      .sort((a, b) => (a.slots[0] >> 0) - (b.slots[0] >> 0))[offset];
    if (!r) {
      const seed = Array.from({ length: 20 }, (_, j) => (j + 4 * offset) % 20)
        .map((t) => (t % 5) * 50 + 2 + Math.floor(t / 5) * 5)
        .find((s) => [s, s + 1, s + 2].every((k) => !assigned.has(k)));
      if (seed === undefined) continue;
      r = {
        code: c,
        slots: [seed, seed + 1, seed + 2],
        time: days[Math.floor(seed / 50)] + ' ' + Math.floor((seed % 50) / 2) + '교시',
        room: '가상 강의실 ' + (i + 1),
      };
    }
    rows.push(r);
    for (const k of r.slots) assigned.add(k);
  }
  return rows;
}
function taskList(limit = 100, code = '', date = when()) {
  const arr = d.todos.filter((t) => (!date || t.date === date) && (!code || t.code === code));
  return (
    arr
      .slice(0, limit)
      .map(
        (t) =>
          `<div class="todo">${b(ic(t.done ? 'CircleCheck' : 'Circle'), 'done', t.id, '', '완료 상태 변경') + b('<span><small>' + h(t.type) + ' · ' + h(t.code ? name(t.code) : t.date) + '</small><br>' + h(t.title) + '</span>', 'editTask', t.id, t.done ? 'done' : '') + b(ic('Trash2', 15), 'delTodo', t.id, '', '할 일 삭제')}</div>`,
      )
      .join('') || empty('등록된 할 일이 없습니다.')
  );
}
act.done = (id) => {
  const t = d.todos.find((x) => x.id === id);
  t.done = !t.done;
  update();
};
act.delTodo = (id) => {
  d.todos = d.todos.filter((x) => x.id !== id);
  update();
};
function taskEditor(code = '', x = {}) {
  popup(
    '할 일 등록',
    form(
      'task',
      choose('code', [['', '개인 일정'], ...today().map((c) => [c, name(c)])], x.code || code, '과목') +
        choose('type', options(['개인', '과제', '평가', '퀴즈', '토론', '수업']), x.type || '과제', '유형') +
        input('title', '할 일', x.title) +
        input('date', '날짜', x.date || when(), 'date'),
      '저장',
      x.id || '',
    ),
  );
}
act.editTask = (id) =>
  taskEditor(
    '',
    d.todos.find((x) => x.id === id),
  );
act.task = (v) => taskEditor(v);
act.fromPlan = (v) => taskEditor('', { title: v });
forms.task = (o, id) => {
  if (id)
    Object.assign(
      d.todos.find((t) => t.id === id),
      o,
    );
  else d.todos.unshift({ ...o, id: uid(), done: false });
  [year, month, day] = o.date.split('-').map(Number);
  finish('할 일을 저장했습니다.');
};
function cards(all = false) {
  const list = liveRows().filter(
    (r) =>
      all ||
      (r.slots.some((s) => Math.floor(s / 50) === dow()) &&
        year === 2026 &&
        (nowTerm % 2 ? [9, 10, 11, 12] : [3, 4, 5, 6]).includes(month)),
  );
  return list.length
    ? `<div class="cards">${list
        .map(({ code: c, time, room, teacher }, i) => {
          const ts = d.todos.filter((t) => t.code === c),
            pending = ts.filter((t) => !t.done);
          return `<article style="--ink:${colors[i % 4]}">${line('<strong>' + h(resolve(me().find((x) => x.code === c)).kind) + '</strong>', noteBtn(c))}${b(h(name(c)), 'course', today().indexOf(c), 'courseTitle')}<small>${h(time)}<br>${h(room)}　${h(teacher)}</small><div class="marks"><div>진행 과제<br><strong>${pending.length}건</strong></div><div>미출석<br><strong>${i % 2}회</strong></div></div>${['과제', '평가'].map((type) => line(type, ts.filter((t) => t.type === type && t.done).length + ' / ' + ts.filter((t) => t.type === type).length)).join('')}${g === 1 ? actions(btn('할 일 추가', 'task', c), btn('자료 보기', 'info', c)) : ''}</article>`;
        })
        .join('')}</div>`
    : empty('이날은 등록된 수업이 없습니다.');
}
function classes() {
  return `<section>${line(tabs(['오늘의 수업', '강의노트', '수업시간표'], tab, 'tab'), b(ic('CirclePlus', 15) + ' 친구는 뭐하지?', 'go', '1,2', 'muted'))}${!tab ? cards() : tab === 1 ? noteList() : schedule(liveRows(), true)}</section>`;
}
function reminders(single = false) {
  const main = `<section class="tasks">${line('<h3>' + ic('Bell') + ' 주요 일정</h3>', b(ic('ChevronLeft'), 'move', -1, '', '전날') + b(ic('ChevronRight'), 'move', 1, '', '다음 날'))}${b(month + '.' + day + '　' + h(calRows().join(' · ') || '등록된 일정이 없습니다.'), 'go', '1,1', 'event')}</section>`;
  const tasks = `<section>${line('<h3>' + ic('CalendarCheck') + ' To Do List</h3>', b('more 〉', 'go', '1,1', 'muted'))}${taskList(3)}</section>`;
  return single ? tasks + main : '<div>' + main + tasks + '</div>';
}
function home() {
  const job = `<div class="hero grad">${overview()}${line('<b>평점　' + (averageGrade(ui.items.filter(actual))?.toFixed(2) ?? '이수 전') + '</b>', btn('졸업관리', 'graduation'))}<div class="strip">${areaGoals()
    .map((goal, i) => {
      const gap = left(goal, tally(ui.items.filter(actual)).buckets[i]);
      return (
        '<span>' +
        labels()[i] +
        '　' +
        (i < 2 && !ui.pair[i] ? '트랙 선택 전' : gap ? gap + '학점 부족' : '학점 충족') +
        '</span>'
      );
    })
    .join(
      '',
    )}</div></div><div class="jobgrid"><section><h3>나의 포트폴리오</h3>${historyList(3)}<h3>최근 이력서</h3>${d.reports[0] ? b(h(d.reports[0].title), 'preview', d.reports[0].id) : btn('이력서 작성', 'newReport')}</section>${calendar()}${reminders(true)}</div>`;
  const now = `<section>${tabs(['교과현황', '비교과현황'], prog, 'prog')}${
    prog
      ? d.extras
          .filter((x) => x.term === nowTerm)
          .map((x) => line(h(x.title), x.date || '계획'))
          .join('') || empty('이번 학기 비교과 활동이 없습니다.') + btn('계획 추가', 'extra')
      : cards(true)
  }</section>`;
  const banner = `<div class="banner">${b('My Planning　<b>' + ui.items.filter(actual).length + ' / ' + ui.items.length + '</b> 과목 이수', 'go', '0') + b('이수학점　<b>' + total() + '</b>', 'go', '0,1') + b('Major Map 추천 →', 'go', '0,2') + b(robot + ' 내 프로필 분석 →', 'go', '3')}</div>`;
  return (
    (d.mode === 2
      ? job
      : `<div class="split hero">${d.mode ? classes() : mapPane()}${calendar()}</div><div class="split body">${d.mode ? now : classes()}${reminders()}</div>${d.mode ? banner : ''}`) +
    bottom()
  );
}
function study() {
  const c = today()[course],
    ts = d.todos.filter((t) => t.code === c);
  return `<div class="trio"><section>${title('2026년 ' + ((nowTerm % 2) + 1) + '학기')}${panel('수강 현황', line('교과목', today().length + '개') + line('수강 학점', tally(me()).total + '학점') + line('남은 할 일', d.todos.filter((t) => !t.done).length + '건'))}<h3>학습 요소별 진행</h3>${['과제', '퀴즈', '평가', '토론'].map((type) => line(type, d.todos.filter((x) => x.type === type && x.done).length + ' / ' + d.todos.filter((x) => x.type === type).length)).join('')}</section>
 <section>${classMenu()}</section><section>${line('<h2>' + h(name(c)) + '</h2>', noteBtn(c))}${tip(h(liveRows().find((x) => x.code === c)?.time) + ' · 가상 출석 기록')}${gauge(6, 7, '출석 6 / 7회', 3)}
 ${line('<h3>학습 할 일</h3>', btn('＋ 등록', 'task', c))}${taskList(20, c, '')}${actions(btn('강의노트 ' + d.journal.filter((x) => x.code === c).length, 'courseNotes', c), btn('교과별 분석', 'analysis', course))}</section></div>`;
}
act.graduation = () => {
  go(0, 1);
  view.grad = 1;
  draw();
};
function agenda() {
  const weekStart = -dow();
  return (
    line('<h2>' + when() + ' ' + days[dow()] + '요일</h2>', optionTabs('time', ['TO-DO LIST', 'TIMELINE'])) +
    (view.time
      ? `<div class="week">${Array.from(days, (t, i) => b(t + ' ' + dated(i + weekStart).slice(5), 'pickDate', dated(i + weekStart), i === dow() ? 'primary' : '')).join('')}</div>${schedule(liveRows(), true)}${Array.from(
          days,
          (t, i) => {
            const date = dated(i + weekStart),
              arr = [
                ...(d.events[date] || []),
                ...d.todos.filter((x) => x.date === date).map((x) => x.title),
              ];
            return arr.length ? line(b(date, 'pickDate', date), h(arr.join(' · '))) : '';
          },
        ).join('')}`
      : `<div class="todayLayout"><section>${title('오늘의 수업', actions(btn('〈', 'move', -1), btn('〉', 'move', 1)))}${cards()}</section><section>${line('<h3>오늘의 할 일</h3>', mainBtn('＋ 등록', 'task'))}${taskList()}</section></div>`) +
    `<div class="agenda"><div>${calendar()}</div><section><h3>개인 일정</h3>${calRows()
      .map((r, i) =>
        line(h(r), i < (d.events[when()] || []).length ? btn('삭제', 'delEvent', i) : '학사일정 예시'),
      )
      .join(
        '',
      )}${inline('event', '일정 추가')}<h3>미완료 계획</h3>${[...newItems().map((x) => name(x.code)), ...d.extras.filter((x) => !x.date).map((x) => x.title)].map((t) => line(h(t), btn('＋', 'fromPlan', t))).join('') || empty('미완료 계획 없음')}</section></div>`
  );
}
act.timeline = () => {
  go(1, 1);
  view.time = 1;
  draw();
};
act.pickDate = (v) => {
  [year, month, day] = v.split('-').map(Number);
  view.time = 0;
  draw();
};
forms.event = (o) => {
  (d.events[when()] ??= []).unshift(o.text);
  update();
};
act.delEvent = (v) => {
  d.events[when()].splice(+v, 1);
  update();
};
act.course = (v) => {
  course = +v;
  if (g < 0) {
    go(1);
    course = +v;
  }
  draw();
};
act.analysis = (v) => {
  go(2, 1);
  course = +v;
  draw();
};
function friendPanel() {
  const t = view.fr || 0;
  return (
    tabs(['친구요청현황', '친구목록', '친구검색'], t, 'friendTab') +
    (t === 2
      ? check('visible', '친구 검색에 나를 표시', d.visible) +
        inline('friendSearch', '이름 검색', '', view.friendQ || '')
      : '') +
    friends
      .map((f, i) => {
        const detail = tip(f + ' · 가상 학생 2026-0' + (i + 1));
        if (t === 0)
          return d.requests.includes(i)
            ? line(detail, btn('수락', 'accept', i) + btn('거절', 'reject', i))
            : d.sent.includes(i)
              ? line(detail, btn('요청 취소', 'cancelFriend', i))
              : '';
        if (t === 1)
          return d.friends.includes(i)
            ? line(detail, btn('공유 범위', 'accept', i) + btn('삭제', 'unfriend', i))
            : '';
        return f.includes(view.friendQ || '')
          ? line(
              detail,
              d.friends.includes(i)
                ? '친구'
                : d.sent.includes(i)
                  ? '요청 중'
                  : d.requests.includes(i)
                    ? btn('요청 확인', 'friendTab', 0)
                    : btn('친구 요청', 'sendFriend', i),
            )
          : '';
      })
      .join('') +
    tip('친구와 공유는 현재 브라우저에서만 시연합니다.')
  );
}
act.friends = () => {
  view.my = 1;
  view.fr = 1;
  my();
};
act.friendTab = (v) => {
  view.fr = +v;
  my();
};
forms.friendSearch = (o) => {
  view.friendQ = o.text;
  my();
};
act.accept = (v) =>
  popup(
    friends[v] + ' · 공유 범위',
    form(
      'accept',
      check('time', '수업시간표', d.access[v]?.time) +
        check('notes', '강의노트', d.access[v]?.notes) +
        check('plan', '학업계획', d.access[v]?.plan),
      '저장',
      v,
    ),
  );
forms.accept = (o, v) => {
  if (!d.friends.includes(+v)) d.friends.push(+v);
  d.requests = d.requests.filter((i) => i !== +v);
  d.access[v] = { time: !!o.time, notes: !!o.notes, plan: !!o.plan };
  update();
  act.friends();
};
act.sendFriend = (v) => {
  d.sent.push(+v);
  save();
  my();
};
act.reject = (v) => {
  d.requests = d.requests.filter((i) => i !== +v);
  save();
  my();
};
act.cancelFriend = (v) => {
  d.sent = d.sent.filter((i) => i !== +v);
  save();
  my();
};
act.unfriend = (v) => {
  d.friends = d.friends.filter((i) => i !== +v);
  delete d.access[v];
  view.friend = null;
  for (const x of [...d.journal, ...Object.values(d.sims)])
    x.shared = (x.shared || []).filter((i) => i !== +v);
  update();
  my();
};
const friendTabs = () =>
  actions(
    btn('내 시간표', 'selectFriend', ''),
    ...d.friends.map((i) => b(friends[i], 'selectFriend', i, view.friend === i ? 'primary' : 'outline')),
    btn('친구관리', 'friends'),
  );
function friendSchedules() {
  const i = view.friend;
  return (
    friendTabs() +
    (!d.friends.includes(i)
      ? `<div class="two"><section>${today()
          .map((c) => line(b(h(name(c)), 'info', c, 'courseTitle'), btn('약칭', 'nick', c)))
          .join(
            '',
          )}${mainBtn('친구에게 공유하기', 'share', 'time')}</section>${schedule(liveRows(), true)}</div>`
      : `<div class="two"><section><h3>${friends[i]}의 시간표 · 예시</h3>${schedule(liveRows(i + 1))}</section><section><h3>나의 시간표</h3>${schedule(liveRows(), true)}</section></div>`)
  );
}
act.selectFriend = (v) => {
  view.friend = v === '' ? null : +v;
  if (dlg.open) act.simFriend();
  else draw();
};
act.nick = (c) =>
  popup(
    '나의 시간표에만 표시할 약칭',
    form('nick', input('text', '약칭', d.nick[c] || name(c), 'text', false), '저장', c),
  );
forms.nick = (o, c) => {
  d.nick[c] = o.text;
  finish();
};
function shareTargets(id) {
  if (id === 'sim') return view.model.shared;
  if (id === 'time') return d.friends.filter((i) => d.access[i]?.time);
  return d.journal.find((x) => x.id === id)?.shared || [];
}
act.share = (id) =>
  popup(
    '친구에게 공유하기',
    form(
      'share',
      d.friends.map((i) => check('person', friends[i], shareTargets(id).includes(i), i)).join('') +
        (id === 'time' ? check('notes', '강의노트 함께 공유') : '') +
        tip('선택을 해제해 공유를 중단합니다. 실제로 전송되지 않습니다.'),
      '공유 설정 저장',
      id,
    ),
  );
forms.share = (o, id, fd) => {
  const people = fd.getAll('person').map(Number);
  if (id === 'time')
    for (const i of d.friends) {
      d.access[i].time = people.includes(i);
      if (o.notes && people.includes(i)) d.access[i].notes = true;
    }
  else if (id === 'sim') view.model.shared = people;
  else d.journal.find((x) => x.id === id).shared = people;
  finish('공유 범위를 저장했습니다.');
};

function noteCourses() {
  return ui.items
    .filter((i) => stage(i) !== '계획' && i.t === Number(view.noteTerm ?? nowTerm))
    .map((i) => i.code);
}
fields.noteTerm = (v) => {
  view.noteTerm = +v;
  view.noteCode = '';
  draw();
};
act.filterNotes = (v) => {
  view.noteCode = v;
  draw();
};
function noteList() {
  const notes = d.journal
    .filter(
      (x) =>
        g !== 1 ||
        p !== 3 ||
        ((x.term ?? ui.items.find((i) => i.code === x.code)?.t ?? nowTerm) === (view.noteTerm ?? nowTerm) &&
          (!view.noteCode || x.code === view.noteCode)),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  return (
    notes
      .map((x) =>
        line(
          b(h(x.title), 'readNote', x.id, 'courseTitle'),
          h(name(x.code)) + ' · ' + x.date + (x.draft ? ' · 임시저장' : ''),
        ),
      )
      .join('') || empty('작성한 노트가 없습니다.') + btn('강의노트 작성', 'note')
  );
}
function notes() {
  return (
    line(
      '<h2>강의노트</h2>',
      actions(
        sel(
          'noteTerm',
          terms
            .map((s, i) => [i, s])
            .filter(([i]) => ui.items.some((x) => x.t === i && stage(x) !== '계획'))
            .reverse(),
          view.noteTerm ?? nowTerm,
          '수강 학기',
        ),
        mainBtn('노트 작성', 'note', view.noteCode || ''),
      ),
    ) +
    optionTabs('nt', ['과목별 보기', 'TIMELINE 보기', '친구 강의노트 보기']) +
    (view.nt === 2
      ? actions(...d.friends.map((i) => btn(friends[i], 'noteFriend', i))) +
        (d.friends.includes(view.noteFriend)
          ? noteCourses()
              .map((c) => line(b(h(name(c)) + ' 수업 정리', 'friendNote', c), when()))
              .join('')
          : empty('친구를 선택하세요.'))
      : (view.nt !== 1
          ? '<div class="cards noteCards">' +
            noteCourses()
              .map(
                (c, i) =>
                  `<article style="--ink:${colors[i % 4]}">${line(chip(resolve(ui.items.find((x) => x.code === c)).kind), btn('✎ 작성', 'note', c))}${b(h(name(c)), 'filterNotes', c, 'courseTitle')}<small>${d.journal.filter((x) => x.code === c && (x.term ?? ui.items.find((j) => j.code === c)?.t) === (view.noteTerm ?? nowTerm)).length}개 노트</small></article>`,
              )
              .join('') +
            '</div>' +
            line(
              '<h3>' + h(view.noteCode ? name(view.noteCode) : '학기 전체') + '</h3>',
              view.noteCode ? btn('전체 보기', 'filterNotes') : '',
            )
          : '') + noteList())
  );
}
act.noteFriend = (v) => {
  view.noteFriend = +v;
  draw();
};
act.friendNote = (c) =>
  popup(
    friends[view.noteFriend] + '의 노트',
    panel(h(name(c)), tip('실습 예제 다시 풀기 · 다음 시간에 팀별로 풀이 발표하기. 가상 공유 노트입니다.')),
  );
act.courseNotes = (c) => {
  go(1, 3);
  view.noteCode = c;
  draw();
};
act.note = (code, x = {}) => {
  const codes = x.id
    ? ui.items
        .filter(
          (i) =>
            stage(i) !== '계획' && i.t === (x.term ?? ui.items.find((j) => j.code === x.code)?.t ?? nowTerm),
        )
        .map((i) => i.code)
    : noteCourses();
  code = code || view.noteCode || codes[0];
  if (code && !codes.includes(code)) codes.push(code);
  popup(
    '강의노트 작성',
    form(
      'note',
      choose(
        'code',
        codes.map((c) => [c, name(c)]),
        code,
        '과목',
      ) +
        input(
          'date',
          '수업일',
          x.date ||
            (view.noteTerm != null && view.noteTerm !== nowTerm
              ? account.year + Math.floor(view.noteTerm / 2) + (view.noteTerm % 2 ? '-09-01' : '-03-01')
              : when()),
          'date',
        ) +
        input('title', '제목', x.title || name(code || today()[0])) +
        area('text', '강의 내용', x.text) +
        input('task', '수업 할 일 추가 (선택)', x.pending || '', 'text', false) +
        btn('임시저장', 'draft'),
      '저장',
      x.id || '',
    ),
    'wide',
  );
};
function writeNote(o, id, draft) {
  const x = d.journal.find((x) => x.id === id) || { id: uid(), shared: [] };
  Object.assign(x, {
    code: o.code,
    term: x.term ?? view.noteTerm ?? ui.items.find((i) => i.code === o.code)?.t ?? nowTerm,
    title: o.title,
    date: o.date,
    text: o.text,
    draft,
    pending: draft ? o.task : '',
  });
  if (!d.journal.includes(x)) d.journal.unshift(x);
  if (!draft && o.task)
    d.todos.unshift({ id: uid(), title: o.task, code: o.code, date: o.date, type: '수업', done: false });
  if (!draft && g === 1 && p === 3 && view.noteCode) view.noteCode = o.code;
  if (draft) {
    const f = dlg.querySelector('form');
    f.dataset.v = x.id;
    f.querySelector('button[type=button]').textContent = '임시저장 완료';
    update();
  } else finish('강의노트를 저장했습니다.');
}
act.draft = () => {
  const f = dlg.querySelector('form');
  if (f.reportValidity()) writeNote(Object.fromEntries(new FormData(f)), f.dataset.v, true);
};
forms.note = (o, id) => writeNote(o, id, false);
act.readNote = (id) => {
  const x = d.journal.find((x) => x.id === id);
  popup(
    h(x.title),
    tip(h(name(x.code)) + ' · ' + x.date) +
      panel(
        '수업일',
        actions(
          ...d.journal
            .filter((t) => t.code === x.code && (t.term ?? x.term) === x.term)
            .map((t) => btn(t.date, 'readNote', t.id)),
        ),
      ) +
      '<p>' +
      h(x.text) +
      '</p>' +
      actions(
        btn('수정', 'editNote', id),
        btn('삭제', 'delNote', id),
        mainBtn('친구에게 공유하기', 'share', id),
      ),
  );
};
act.editNote = (id) => {
  const x = d.journal.find((x) => x.id === id);
  act.note(x.code, x);
};
act.delNote = (id) => {
  d.journal = d.journal.filter((x) => x.id !== id);
  finish();
};
const sampleBook = (c) => name(c) + ' 수업자료집';
act.bookInfo = (c) =>
  popup(
    h(name(c)),
    panel(
      '강의계획서 · 교재 예시',
      line('주교재', h(sampleBook(c))) +
        line('부교재', '강의별 배포 자료') +
        tip('가상 교재입니다. 실제 강의계획서와 소장·대출 상태는 연동되지 않습니다.'),
    ) +
      (d.books[c] ? panel('직접 등록한 교재', h(d.books[c])) : '') +
      actions(
        btn('도서 등록·수정', 'editBook', c),
        anchor('https://hsel.hansung.ac.kr/data_data.mir', '학술정보관 검색'),
      ),
  );
function books() {
  const t = view.bookTerm ?? nowTerm;
  return (
    line(
      '<h2>강의교재</h2>',
      sel('bookTerm', terms.slice(0, nowTerm + 1), t, '학기') +
        anchor('https://hsel.hansung.ac.kr/data_data.mir', '학술정보관 소장자료 검색'),
    ) +
    tip(
      '학기별 가상 강의계획서에 연결한 예시 교재입니다. 실제 수업에서 확인한 교재를 직접 등록할 수 있습니다.',
    ) +
    '<div class="tiles">' +
    ui.items
      .filter((x) => x.t === t && stage(x) !== '계획')
      .map(({ code }) =>
        panel(
          h(name(code)),
          b(h(d.books[code] || sampleBook(code)), 'bookInfo', code, 'courseTitle') +
            tip(d.books[code] ? '직접 등록' : '가상 강의계획서 · 예시') +
            (d.books[code] ? anchor('https://hsel.hansung.ac.kr/data_data.mir', '도서관 검색') + '　' : '') +
            btn('도서 등록·수정', 'editBook', code),
        ),
      )
      .join('') +
    '</div>'
  );
}
act.editBook = (c) =>
  popup(h(name(c)), form('book', input('text', '주교재와 부교재', d.books[c] || ''), '저장', c));
forms.book = (o, c) => {
  d.books[c] = o.text;
  finish();
};
const programState = (r) =>
  r.apply.slice(0, 10) > research.programAsOf
    ? '신청 예정'
    : r.apply.slice(-10) < research.programAsOf
      ? '신청 마감'
      : '신청 중';
const programType = (r) =>
  /취업|직무|진로|창업|면접|기업/.test(r.title)
    ? '진로·취업'
    : /공모|대회|경진/.test(r.title)
      ? '공모·대회'
      : /어학|영어|외국|글로벌/.test(r.title)
        ? '글로벌'
        : '기타 활동';
act.searchProgram = (v) => {
  view.pq = v;
  draw();
};
function curriculum() {
  const progs = research.programs
    .map((r, i) => ({ ...r, i }))
    .filter((r) => !view.saved || d.activities.includes(r.url))
    .filter(
      (r) =>
        (r.title + r.organizer).includes(view.pq || '') &&
        (!view.org || view.org === r.organizer) &&
        (!view.programState || programState(r) === view.programState) &&
        (!view.programType || programType(r) === view.programType),
    );
  return (
    line('<h2>교육과정 조회</h2>', optionTabs('catalog', ['비교과 프로그램', '개설과목'])) +
    (view.catalog
      ? line(
          tmSel(),
          btn('학업계획 보기', 'go', '0') + mainBtn('시간표 시뮬레이션 (' + bag().length + ')', 'go', '1,5'),
        ) + searchPanel()
      : actions(
          sel(
            'org',
            [['', '전체 주관 부서'], ...options([...new Set(research.programs.map((r) => r.organizer))])],
            view.org,
            '주관 부서',
          ),
          sel(
            'programState',
            [['', '전체 신청상태'], ...options(['신청 중', '신청 예정', '신청 마감'])],
            view.programState,
            '신청상태',
          ),
          sel(
            'programType',
            [['', '전체 유형'], ...options([...new Set(research.programs.map(programType))])],
            view.programType,
            '유형',
          ),
          check('saved', '관심만', view.saved),
        ) +
        form('pq', input('text', '프로그램 검색', view.pq || '', 'search', false), '조회', '', 'inline') +
        actions(
          '추천 키워드',
          ...['진로', '취업', '공모', '창업', '학습', '특강', '교육', '영어', '상담', '멘토링']
            .filter((k) => research.programs.some((r) => r.title.includes(k)))
            .slice(0, 5)
            .map((k) => btn(k, 'searchProgram', k)),
          btn('전체', 'searchProgram'),
        ) +
        tip(
          research.programAsOf +
            ' 기준 · 제목으로 유형을 분류한 예시입니다. 신청기간과 자격은 원문에서 확인하세요.',
        ) +
        panel('추천 프로그램 · 트랙 연계 예시', programBtn(pathOf.get(d.track).program)) +
        table(
          ['프로그램', '주관', '유형', '신청상태', '신청기간', '포인트'],
          progs.map((r) => [
            programBtn(research.programs[r.i]),
            h(r.organizer),
            programType(r),
            programState(r),
            h(r.apply),
            r.points,
          ]),
        ))
  );
}
const programBtn = (r) => (r ? b(h(r.title), 'post', research.programs.indexOf(r), 'courseTitle') : '');
act.post = (i) => {
  const r = research.programs[i];
  popup(
    '비교과 프로그램',
    panel(
      h(r.title),
      tip(h(r.organizer) + ' · ' + r.points + 'pt') +
        tip('신청 ' + h(r.apply) + '<br>운영 ' + h(r.run)) +
        anchor(r.url, '한성대 원문 확인'),
    ) +
      actions(
        btn(d.activities.includes(r.url) ? '관심 해제' : '관심 등록', 'star', i),
        mainBtn('비교과 계획 추가', 'extra', i),
      ),
  );
};
act.star = (i) => {
  const url = research.programs[i].url;
  d.activities = d.activities.includes(url)
    ? d.activities.filter((x) => x !== url)
    : d.activities.concat(url);
  update();
  act.post(i);
};
forms.pq = (o) => {
  view.pq = o.text;
  draw();
};
act.qCourse = (v) => {
  view.qCourse = v;
  draw();
};
function qna() {
  const list = d.qa.filter(
    (q) =>
      (!view.qCourse || view.qCourse === q.code) &&
      (!view.questions || today().includes(q.code) === (view.questions === 1)),
  );
  const section = (title, rows) =>
    panel(
      title,
      rows
        .map((q) =>
          line(
            b(h(q.title), 'readQ', q.id, 'courseTitle'),
            h(name(q.code)) + ' · 조회 ' + q.views + ' · 답변 ' + q.answers.length,
          ),
        )
        .join('') || empty('등록된 질문이 없습니다.'),
    );
  const courses = ui.items.filter(
    (x) =>
      stage(x) !== '계획' && (!view.questions || stage(x) === (view.questions === 1 ? '수강 중' : '이수')),
  );
  return (
    title('묻고 답하기', mainBtn('질문하기', 'question')) +
    tip('가상 익명 게시판 · 첨부는 파일명만 기록됩니다.') +
    tabs(['전체', '수강 중인 수업', '과거 수업'], view.questions || 0, 'qPeriod') +
    actions(
      btn('전체 과목', 'qCourse'),
      ...courses.map((x) =>
        b(h(name(x.code)), 'qCourse', x.code, x.code === view.qCourse ? 'primary' : 'outline'),
      ),
    ) +
    section(
      '내가 한 질문',
      list.filter((q) => !q.sample),
    ) +
    '<div class="two">' +
    section('많이 본 질문', [...list].sort((a, b) => b.views - a.views).slice(0, 5)) +
    section('최신 질문', list.slice(0, 5)) +
    '</div>'
  );
}
act.qPeriod = (v) => {
  view.questions = +v;
  view.qCourse = '';
  draw();
};
act.question = (id) => {
  const q = d.qa.find((q) => q.id === id) || {};
  popup(
    '질문 작성',
    form(
      'question',
      choose(
        'code',
        ui.items.filter((i) => stage(i) !== '계획').map((i) => [i.code, name(i.code)]),
        q.code || view.qCourse,
        '수업',
      ) +
        input('title', '제목', q.title) +
        area('text', '질문 내용', q.text) +
        '<input name="file" type="file" aria-label="파일명 첨부">',
      '저장',
      id,
    ),
  );
};
forms.question = (o, id) => {
  const q = d.qa.find((x) => x.id === id) || { id: uid(), answers: [], comments: [], views: 0 };
  Object.assign(q, { title: o.title, code: o.code, text: o.text, file: o.file?.name || q.file || '' });
  if (!id) d.qa.unshift(q);
  finish();
};
act.readQ = (id) => {
  const q = d.qa.find((x) => x.id === id);
  q.views++;
  save();
  popup(
    h(q.title),
    tip(h(name(q.code)) + ' · 익명') +
      '<p>' +
      h(q.text) +
      '</p>' +
      tip(h(q.file)) +
      (q.sample
        ? tip('가상 학생의 예시 질문입니다.')
        : actions(btn('수정', 'question', id), btn('삭제', 'delQ', id))) +
      panel(
        '답변',
        q.answers.map((t) => '<p>' + h(t) + '</p>').join('') + inline('answer', '답변 작성', id),
      ) +
      panel(
        '댓글',
        q.comments.map((t) => '<p>' + h(t) + '</p>').join('') + inline('comment', '댓글 남기기', id),
      ),
  );
};
act.delQ = (id) => {
  d.qa = d.qa.filter((x) => x.id !== id);
  finish();
};
for (const [key, slot] of [
  ['answer', 'answers'],
  ['comment', 'comments'],
])
  forms[key] = (o, id) => {
    const q = d.qa.find((x) => x.id === id);
    q[slot].push(o.text);
    q.views--;
    update();
    act.readQ(id);
  };
function support() {
  return [study, agenda, friendSchedules, notes, books, simulator, curriculum, qna][p]();
}
