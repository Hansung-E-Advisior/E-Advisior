// A post can be found by either track or by their intersection, independent of ordering.
function createCommunity({ btn, i, h, go, pop, toast, modal, norm, byCode, compareSet, savedPairs }) {
  const $ = (s) => document.querySelector(s);
  const kinds = { ask: '질문', talk: '자유', road: '로드맵', team: '팀원 모집' };
  const tabs = { all: '전체', ...kinds, people: '사람 찾기' };
  const ico = (key, n = 16) => i(key, n);
  const b = (key, title, cls = '', label = '') => btn('club:' + key, title, cls, label);
  const nav = (path, t, cls = 'link') => btn('go:community/' + path, t, cls);
  const trackName = (n) => short(tracks[n]);
  const summary = (list) => list.map(trackName).join(' + ');
  const key = (list) => [...list].sort((a, b) => a - b).join('-');
  const valid = (s) =>
    /^\d{1,2}(-\d{1,2})?$/.test(s)
      ? [
          ...new Set(
            s
              .split('-')
              .map(Number)
              .filter((n) => tracks[n]),
          ),
        ]
      : [];
  const choices = [...tracks.keys()];
  const names = (n) =>
    [
      tracks[n],
      DB[tracks[n]].college,
      DB[tracks[n]].dept,
      tracks[n] === '문학문화콘텐츠학과' ? '문문콘' : '',
      DB[tracks[n]].dept === '컴퓨터공학부' ? '컴공' : '',
    ].join(' ');
  const kindText = (p) =>
    p.kind === 'team'
      ? p.closed || p.accepted >= p.limit
        ? '모집 마감'
        : '모집 중'
      : p.answer
        ? '답변 채택'
        : kinds[p.kind];
  const badge = (p) =>
    `<strong class="cm-badge ${p.kind} ${p.answer ? 'solved' : ''}">${kindText(p)}</strong>`;
  const stamp = (t) => {
    const m = Math.max(0, Math.floor((Date.now() - t) / 60000));
    return m < 1
      ? '방금'
      : m < 60
        ? m + '분 전'
        : m < 1440
          ? Math.floor(m / 60) + '시간 전'
          : new Date(t).toLocaleDateString('ko-KR', { month: 'short', day: 'numeric' });
  };
  const bubble = ico('Messages'),
    back = ico('ChevronLeft'),
    next = ico('ChevronRight'),
    plus = ico('Plus');
  const stages = ['탐색 중', '이수 중', '이수 경험'];
  const filters = () => ({ stage: '', kind: 'all', scope: 'all', q: '', order: 'new' });
  let f = filters(),
    data,
    route = '',
    tags = [],
    busy = false,
    epoch = 0,
    lastList = '',
    draftTags = [];
  const mine = () => account.id;
  const author = (id) => data.users[id].name;
  const avatar = (id) => `<span class="cm-face cm-${id}">${h(author(id).slice(1))}</span>`;
  const me = () => data.me;

  const post = (id) => data.posts.find((p) => p.id === id);
  const matches = (list, need = tags) => need.every((t) => list.includes(t));
  const topic = (t, cls = 'cm-track') => b('topic:' + key(t), h(summary(t)), cls);
  const who = (id) => b('user:' + id, avatar(id) + h(author(id)), 'cm-by');
  const formButton = (id, label) => `<button type="submit" class="primary" form="${id}">${label}</button>`;
  const field = (name, label, placeholder = '', value = '', max = 80) =>
    `<label>${label}<input name="${name}" placeholder="${h(placeholder)}" maxlength="${max}" required value="${h(value)}"></label>`;
  const area = (placeholder, value = '', max = 1200) =>
    `<textarea name="body" aria-label="${h(placeholder)}" required maxlength="${max}" placeholder="${h(placeholder)}">${h(value)}</textarea>`;
  const option = (k, v, test) => `<option value="${k}" ${test ? 'selected' : ''}>${h(v)}</option>`;
  const link = (list) =>
    nav(key(list), bubble + (list.length === 2 ? '이 조합 커뮤니티' : '이 트랙 커뮤니티'), 'link cm-entry');
  const homeLink = () =>
    btn(
      'go:community',
      bubble + '트랙 커뮤니티 <span>선배 로드맵과 팀원 모집 글 보기</span>' + next,
      'cm-home',
    );
  const empty = (title, body = '', action = '') =>
    `<div class="cm-empty"><b>${title}</b><p>${body}</p>${action}</div>`;
  function reset() {
    data = null;
    epoch++;
    f = filters();
    tags = [];
    lastList = '';
    route = '';
    draftTags = [];
  }
  const offline = location.protocol === 'file:';
  const store = offline && createCommunityStore(window.HSU_DATA.tracks, () => crypto.randomUUID());
  const storageKey = 'boogi-codex-v2-community';
  async function request(payload) {
    if (offline) {
      const save = (next) => localStorage.setItem(storageKey, JSON.stringify(next));
      const db = JSON.parse(localStorage.getItem(storageKey) || 'null') || store.seed();
      return store.request(db, mine(), payload, save);
    }
    const opts = { headers: { 'X-Demo-Student': mine() } };
    if (payload) {
      opts.method = 'POST';
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(payload);
    }
    const res = await fetch('/api/community', opts);
    if (!res.headers.get('Content-Type')?.includes('application/json'))
      throw Error('커뮤니티 서버를 확인해 주세요.');
    const row = await res.json();
    if (!res.ok) throw Error(row.error);
    return row;
  }
  function error(e) {
    const msg = !offline && e instanceof TypeError ? '서버에 연결하지 못했어요. 입력을 유지했어요.' : e.message;
    if (modal.open) {
      let el = modal.querySelector('.cm-error');
      if (!el) {
        el = document.createElement('p');
        el.className = 'cm-error';
        el.setAttribute('role', 'alert');
        modal.querySelector('.modalHead').after(el);
      }
      el.textContent = msg;
    } else toast(msg);
  }
  function refreshOnFocus() {
    if (
      !busy &&
      $('#cm-root') &&
      !modal.open &&
      !document.activeElement?.matches('input,textarea,select') &&
      !$('.cm-respond textarea')?.value
    )
      void load();
  }
  window.addEventListener('focus', refreshOnFocus);
  async function load() {
    const n = ++epoch;
    try {
      const d = await request(route === 'mail' ? { op: 'read' } : undefined);
      if (n === epoch) {
        data = d;
        draw();
      }
    } catch (e) {
      if (n === epoch && $('#cm-root'))
        $('#cm-root').innerHTML = empty(
          '글을 불러오지 못했어요.',
          offline ? '브라우저 저장 공간을 확인해 주세요.' : '로컬 서버 연결을 확인해 주세요.',
          b('refresh', '다시 시도', 'soft'),
        );
    }
  }
  async function change(payload, done) {
    if (busy) return;
    const n = ++epoch;
    busy = true;
    try {
      const d = await request(payload);
      if (n !== epoch) return;
      data = d;
      if (!$('#cm-root')) return;
      const draft = $('.cm-respond textarea')?.value;
      modal.close();
      draw();
      if (draft && !['reply', 'message'].includes(payload.op) && $('.cm-respond textarea'))
        $('.cm-respond textarea').value = draft;
      if (done) done(d);
    } catch (e) {
      if (n === epoch) error(e);
    } finally {
      busy = false;
    }
  }
  function page(arg = '') {
    route = arg;
    if (!arg.startsWith('p-') && !arg.startsWith('chat-') && arg !== 'mail') {
      if (arg !== lastList) f = filters();
      lastList = arg;
      tags = valid(arg);
    }
    void load();
    return '<section id="cm-root" aria-label="트랙 커뮤니티"><p role="status">커뮤니티를 불러오는 중…</p></section>';
  }
  function draw() {
    const root = $('#cm-root');
    if (!root || !data) return;
    const body = route.startsWith('p-')
      ? thread(post(route.slice(2)))
      : route === 'mail'
        ? mailbox()
        : route.startsWith('chat-')
          ? chatroom(data.chats.find((c) => c.id === route.slice(5)))
          : feed();
    root.innerHTML = body;
  }
  function drawList() {
    const el = $('#cm-list');
    if (el) el.innerHTML = listing();
  }
  const scopeTitle = { all: '모든 글', following: '관심 트랙', saved: '저장한 글', mine: '내 활동' };
  function links() {
    const unread = data.chats.filter(
      (c) =>
        c.messages.at(-1).author !== mine() &&
        c.messages.at(-1).time > me().read &&
        !['ended', 'declined', 'cancelled'].includes(c.status),
    ).length;
    const pending = data.posts
      .filter((p) => p.author === mine())
      .reduce((sum, p) => sum + p.applicants.filter((a) => a.status === 'pending').length, 0);
    return `<div class="cm-tools">${nav('mail', bubble + '쪽지' + (unread ? '<b>' + unread + '</b>' : ''), 'cm-pill')}${b('scope:mine', ico('UserRound') + '내 활동' + (pending ? '<b>' + pending + '</b>' : ''), 'cm-pill')}${b('write', ico('Pencil') + '글쓰기', 'primary')}</div>`;
  }
  function feed() {
    const following = me().follows.includes(key(tags));
    const s = f.scope;
    return `<div class="cm-head"><h1>커뮤니티</h1>${links()}</div>
    <div class="cm-layout"><section class="cm-main">
    <div class="cm-filter">${b('filter', ico('Layers', 18) + h(tags.length ? summary(tags) : '모든 트랙') + ico('ChevronDown'), 'cm-pick', '트랙 필터')}
    ${tags.length ? b('follow', (following ? ico('Check') : plus) + (following ? '관심 등록됨' : '관심 등록'), 'cm-follow', following ? '관심 해제' : '관심 등록') + b('unfilter', ico('X'), 'cm-reset', '트랙 필터 해제') : ''}
    <label class="cm-search">${ico('Search', 18)}<input type="search" id="cm-search" aria-label="커뮤니티 검색" placeholder="글, 사람, 과목 검색" value="${h(f.q)}"></label></div>
    <div class="cm-tabs">${Object.entries(tabs)
      .map(([k, v]) => b('kind:' + k, v, k === f.kind ? 'on' : ''))
      .join('')}</div>
    <div class="cm-sort">
    ${
      f.kind === 'people'
        ? `<select aria-label="경험 구분" id="cm-stage"><option value="">모든 학생</option>${stages.map((v) => option(v, v, v === f.stage)).join('')}</select>`
        : `<label><select aria-label="내 글 모아보기" id="cm-scope">${Object.entries(scopeTitle)
            .map(([k, v]) => option(k, v, s === k))
            .join('')}</select></label>`
    }
    ${
      f.kind === 'people'
        ? tags.length
          ? b('join', '이 트랙으로 내 소개 쓰기', 'link')
          : b('profile', '내 공개 설정', 'link')
        : `<select aria-label="정렬 및 상태" id="cm-order">${[
            ['new', '최신순'],
            ['liked', '공감순'],
            ['open', '모집 중'],
            ['pending', '답변 대기'],
          ]
            .map(([k, v]) => option(k, v, f.order === k))
            .join('')}</select>`
    }</div>
    <div id="cm-list">${listing()}</div></section>${side()}</div>`;
  }
  function side() {
    const links = me().follows;
    const recommended = [
      ...new Set([
        ...savedPairs().map(key),
        ...data.posts.filter((p) => p.tags.length === 2 && !p.closed).map((p) => key(p.tags)),
      ]),
    ]
      .filter((t) => !links.includes(t))
      .slice(0, 3);
    const rows = (sets) => sets.map((t) => topic(valid(t), 'cm-rowlink')).join('');
    const users = peers()
      .filter(
        (id) =>
          data.users[id].mentor &&
          id !== mine() &&
          (!tags.length || data.users[id].tracks.some((t) => tags.includes(t))),
      )
      .slice(0, 3);
    return `<div class="cm-side">
   <section><div class="cm-line">${who(mine())}${b('profile', '공개 설정', 'link')}</div>
    <small>가상 계정 · ${me().mentor ? '질문 받는 중' : '질문 받기 꺼짐'}</small>
    <div class="cm-quick">${b('scope:saved', ico('Bookmark') + '저장한 글 ' + me().saved.length)}${b('scope:following', ico('Star') + '관심 트랙 ' + links.length)}</div>
    </section>
    <section><h3>${links.length ? '내 관심 트랙' : '조합 둘러보기'}</h3>${rows(links.length ? links : recommended)}${b('filter', plus + '트랙 직접 찾기', 'cm-follow')}</section>
    <section><div class="cm-line"><h3>질문 받는 학생</h3>${b('kind:people', '더 보기' + next, 'link')}</div>
    ${users.map((id) => b('user:' + id, avatar(id) + `<span>${author(id)}<small>${h(tags.length ? summary(data.users[id].tracks) : data.users[id].intro)}</small></span>`, 'cm-person')).join('') || '<p>현재 질문을 받는 학생이 없어요.</p>'}</section>
    <small>가상 학생의 체험용 글이에요. 학사 기준은 ${btn('go:grad', '졸업요건', 'cm-inline')}에서 확인하세요.</small>
    </div>`;
  }
  function peers() {
    const score = (id) => data.users[id].tracks.filter((t) => tags.includes(t)).length;
    return Object.keys(data.users)
      .filter((id) => data.users[id].listed)
      .sort((a, b) => score(b) - score(a));
  }
  function personCard(id) {
    const u = data.users[id];
    return `<article class="cm-post"><div class="cm-line">${who(id)}${id === mine() ? b('profile', '수정', 'link') : u.mentor ? b('ask:' + id, '질문하기', 'cm-follow') : ''}</div>
  <p>${h(u.intro)}</p><small>${h(u.stage || stages[0])} · ${h(summary(u.tracks) || '탐색 중')}</small></article>`;
  }
  function listing() {
    const q = norm(f.q);
    const hit = (text, list) => norm([text, ...list.map(names)].join(' ')).includes(q);
    const anyInCommon = (l) => l.some((t) => tags.includes(t));
    const followed = (l) => me().follows.some((k) => matches(l, valid(k)));
    const isPeople = f.kind === 'people';
    let list = isPeople
      ? peers().filter((id) => {
          const u = data.users[id];
          return (!f.stage || f.stage === u.stage) && hit(u.name + ' ' + u.intro, u.tracks);
        })
      : data.posts.filter((p) => {
          if (f.scope === 'following' && !followed(p.tags)) return false;
          if (
            f.scope === 'mine' &&
            p.author !== mine() &&
            ![...p.applicants, ...p.replies].some((a) => a.id === mine() || a.author === mine())
          )
            return false;
          if (f.scope === 'saved' && !me().saved.includes(p.id)) return false;
          if (f.order === 'open' && (p.kind !== 'team' || p.closed || p.accepted >= p.limit)) return false;
          if (f.order === 'pending' && (p.kind !== 'ask' || p.replies.some((x) => x.author !== p.author)))
            return false;
          return (
            (f.kind === 'all' || p.kind === f.kind) &&
            hit(
              [
                p.title,
                p.body,
                p.role,
                author(p.author),
                ...p.steps.map((a) => catalog.get(a[1])?.name),
                ...p.replies.map((a) => a.body),
              ].join(' '),
              p.tags,
            )
          );
        });
    if (f.order === 'liked' && !isPeople) list.sort((a, b) => b.likes - a.likes);
    const fields = (p) => (isPeople ? data.users[p].tracks : p.tags);
    const exact = list.filter((x) => matches(fields(x)));
    const partial =
      tags.length === 2 && f.scope === 'all'
        ? list.filter((x) => !matches(fields(x)) && anyInCommon(fields(x)))
        : [];
    const cards = (rows) => rows.map(isPeople ? personCard : card).join('');
    const zero = q
      ? '검색 결과가 없어요'
      : f.scope === 'saved'
        ? '저장한 글이 없어요'
        : f.scope === 'following' && !me().follows.length
          ? '관심 트랙을 먼저 등록해 보세요'
          : isPeople
            ? '이 조건으로 공개한 사람이 없어요'
            : '아직 이 조건에 맞는 글이 없어요';
    return (
      (exact.length
        ? cards(exact)
        : empty(
            zero,
            '',
            q || f.scope !== 'all' || isPeople
              ? b('reset', '전체 보기', 'link')
              : b('write', '첫 글 쓰기', 'soft'),
          )) +
      (partial.length
        ? `<h3 class="cm-related">한 트랙만 겹치는 ${isPeople ? '사람' : '글'}</h3>` + cards(partial)
        : '')
    );
  }
  function reactions(p) {
    return `<div class="cm-react">${b('like:' + p.id, ico('Star') + '공감 ' + p.likes, p.liked ? 'active' : '', p.liked ? '공감 취소' : '공감하기')}${nav('p-' + p.id, bubble + '댓글 ' + p.replies.length, 'cm-count')}${b('save:' + p.id, ico('Bookmark', 18), me().saved.includes(p.id) ? 'active' : '', me().saved.includes(p.id) ? '저장 취소' : '글 저장')}</div>`;
  }
  function metaLine(p) {
    return `<div class="cm-meta">${badge(p)}${p.tags.length ? topic(p.tags) : ''}<time>${stamp(p.time)}</time></div>`;
  }
  function card(p) {
    const detail =
      p.kind === 'team'
        ? `<span class="cm-extra">${ico('UserRound')}${h(p.role)} · ${p.accepted}/${p.limit}명</span>`
        : p.kind === 'road'
          ? `<span class="cm-extra">${ico('Map')}${new Set(p.steps.map((r) => r[0])).size}개 학기 · 과목 ${p.steps.length}개</span>`
          : '';
    return `<article class="cm-post">${metaLine(p)}${nav('p-' + p.id, `<strong>${h(p.title)}</strong><span>${h(p.body)}</span>${detail}`, 'cm-open')}<div class="cm-line">${who(p.author)}${reactions(p)}</div></article>`;
  }

  const returnLink = () => nav(lastList, back + '목록으로');
  function thread(p) {
    if (!p) return returnLink() + empty('삭제되었거나 없는 글이에요.');
    const own = p.author === mine();
    const actions = own
      ? `<div class="cm-actions">${b('edit:' + p.id, '수정', 'link')}${b('remove:' + p.id, '삭제', 'link')}</div>`
      : '';
    return `<div class="cm-reading"><div class="cm-line">${returnLink()}${actions}</div>
    <section class="cm-paper">${metaLine(p)}<h1>${h(p.title)}</h1>${who(p.author)}
    <p class="cm-prose">${h(p.body)}</p>
    ${p.kind === 'road' ? road(p) : p.kind === 'team' ? team(p, own) : ''}
    <div class="cm-line">${p.tags.length === 2 ? b('compare:' + p.id, '이 조합 비교하기' + next, 'cm-follow') : '<span></span>'}${reactions(p)}</div>
    <div class="cm-comments"><h2>댓글 ${p.replies.length}</h2>
    ${[...p.replies]
      .sort((a, b) => Number(b.id === p.answer) - Number(a.id === p.answer))
      .map(
        (r) => `<article class="${p.answer === r.id ? 'cm-best' : ''}">
    <div class="cm-line">${who(r.author)} <small>${stamp(r.time)}</small>
    ${r.author === mine() ? b('unreply:' + p.id + ':' + r.id, '삭제', 'link') : own && p.kind === 'ask' ? b('answer:' + p.id + ':' + r.id, r.id === p.answer ? '채택 취소' : '답변 채택', 'link') : ''}</div>
    ${r.id === p.answer ? '<strong class="cm-badge solved">작성자 채택</strong>' : ''}<p class="cm-prose">${h(r.body)}</p></article>`,
      )
      .join('')}
    ${respond('reply', p.id, '댓글을 남겨 보세요', '등록')}</div></section></div>`;
  }
  function road(p) {
    return `<ol class="cm-road">${p.steps.map(([t, code, note]) => `<li><small>${terms[t]}</small>${btn('course:' + code, h(catalog.get(code)?.name || code) + ico('ChevronRight'), 'cm-follow')}<p>${h(note)}</p></li>`).join('')}</ol><small>학생의 학기별 예시예요. 과목을 누르면 내 계획에 담을 수 있어요.</small>`;
  }
  function team(p, own) {
    const a = p.applicants.find((a) => a.id === mine());
    const full = p.accepted >= p.limit;
    const teamRoom = (row) => (row.room ? nav('chat-' + row.room, '팀 쪽지', 'cm-follow') : '');
    const status = { pending: '신청 확인 중', yes: '참여 확정', no: '미선정' };
    return `<section class="cm-team"><div class="cm-line"><h3>${h(p.role)} · ${p.accepted}/${p.limit}명</h3>
    ${own ? b('close:' + p.id, p.closed ? '모집 재개' : '모집 마감', 'soft') : a ? `<b>${status[a.status]}</b>` : p.closed || full ? '마감' : b('apply:' + p.id, '참여 신청', 'primary')}</div>
    ${own ? p.applicants.map((row) => `<div class="cm-applicant">${who(row.id)}<p>${h(row.body)}</p>${row.status === 'pending' ? (!full && !p.closed ? b('yes:' + p.id + ':' + row.id, '승인하고 쪽지 열기', 'soft') : '') + b('no:' + p.id + ':' + row.id, '거절', 'link') : status[row.status] + teamRoom(row)}</div>`).join('') || '<p>아직 신청자가 없어요.</p>' : a ? `<p>${h(a.body)}</p>` + teamRoom(a) + b('withdraw:' + p.id, a.status === 'yes' ? '참여 취소' : a.status === 'pending' ? '신청 취소' : '신청 내역 지우기', 'link') : ''}</section>`;
  }
  const states = {
    pending: '수락 대기',
    open: '대화 중',
    declined: '거절됨',
    cancelled: '요청 취소',
    ended: '종료',
  };
  const peer = (c) => (c.to === mine() ? c.from : c.to);
  function mailbox() {
    return `<div class="cm-reading">${returnLink()}<div class="cm-head"><h1>쪽지</h1>${b('profile', '질문 수신 설정', 'link')}</div><section class="cm-main">
    ${
      [...data.chats]
        .sort((a, b) => b.messages.at(-1).time - a.messages.at(-1).time)
        .map((c) =>
          nav(
            'chat-' + c.id,
            avatar(peer(c)) +
              `<span><b>${author(peer(c))} · ${c.team ? '팀 쪽지 · ' : ''}${states[c.status]}</b><small>${c.team ? h(c.title) + ' · ' : ''}${h(c.messages.at(-1).body)}</small></span>` +
              next,
            'cm-person cm-mail',
          ),
        )
        .join('') || empty('아직 주고받은 쪽지가 없어요.', '', b('mentors', '질문 받는 학생 찾기', 'soft'))
    }</section></div>`;
  }
  function chatroom(c) {
    const backLink = nav('mail', back + '쪽지 목록');
    if (!c) return backLink + empty('현재 계정의 대화가 아니에요.');
    return `<div class="cm-reading"><div class="cm-line">${backLink}${b('refresh', '새로고침', 'link')}</div><section class="cm-paper"><div class="cm-line">${who(peer(c))}<small>${states[c.status]}</small>${c.status === 'open' ? b('end:' + c.id, '대화 종료', 'link') : ''}</div>${c.team ? `<h3>${h(c.title)}</h3>` : ''}<div class="cm-chat">${c.messages.map((m) => (m.system ? `<small>${h(m.body)}</small>` : `<div class="${m.author === mine() ? 'out' : ''}"><p>${h(m.body)}</p><small>${stamp(m.time)}</small></div>`)).join('')}</div>
   ${c.status === 'pending' ? (c.to === mine() ? b('open:' + c.id, '수락하고 답하기', 'primary') + b('declined:' + c.id, '거절', 'soft') : b('cancelled:' + c.id, '요청 취소', 'soft')) : c.status === 'open' ? respond('message', c.id, '메시지 입력', '보내기') : ''}</section></div>`;
  }
  function respond(op, id, label, send) {
    return `<form class="cm-form cm-respond" data-cm="${op}" data-id="${id}">${area(label)}<button class="primary" type="submit">${send}</button></form>`;
  }

  function selector() {
    return `<div class="cm-selector"><div id="cm-picks"></div><input type="search" id="cm-find" aria-label="트랙 검색" placeholder="트랙 또는 학부 검색 · 최대 2개"><div id="cm-options"></div></div>`;
  }
  function showOptions() {
    $('#cm-picks').innerHTML = draftTags
      .map((n) => b('toggle:' + n, h(trackName(n)) + ico('X', 14), 'cm-chip', trackName(n) + ' 빼기'))
      .join('');
    const q = norm($('#cm-find').value);
    const groups = new Map();
    for (const n of choices) {
      if (!norm(names(n)).includes(q)) continue;
      const t = DB[tracks[n]],
        group = t.dept === '(학과)' ? t.college : t.dept;
      if (!groups.has(group)) groups.set(group, []);
      groups.get(group).push(n);
    }
    $('#cm-options').innerHTML =
      [...groups]
        .map(
          ([g, ids]) =>
            `<h3>${h(g)}</h3>${ids.map((n) => b('toggle:' + n, h(tracks[n]) + (draftTags.includes(n) ? ico('Check') : plus), draftTags.includes(n) ? 'picked' : '')).join('')}`,
        )
        .join('') || '<p>일치하는 트랙이 없어요.</p>';
  }
  function filterDialog() {
    draftTags = [...tags];
    pop('트랙 찾기', selector(), b('clearTags', '초기화', 'link') + b('use', '적용', 'primary'));
    showOptions();
    $('#cm-find').focus();
  }
  function profile(join = false) {
    draftTags = join ? [...tags] : [...me().tracks];
    pop(
      '내 공개 설정',
      `<form class="cm-form" id="cm-profile" data-cm="profile">
     <label class="cm-check"><input type="checkbox" name="listed" ${join || me().listed ? 'checked' : ''}>사람 찾기에 내 가상 프로필 공개</label>
     <label class="cm-check"><input type="checkbox" name="mentor" ${me().mentor ? 'checked' : ''} ${!join && !me().listed ? 'disabled' : ''}>개인 질문 받기</label>
     <small>공개를 꺼도 작성한 글과 댓글에는 이름이 남아요. 관심 등록 목록은 공개되지 않아요.</small>
     ${field('intro', '한 줄 소개', '관심 있거나 도와줄 수 있는 분야', me().intro, 70)}
     <label>경험 구분 · 직접 입력<select name="stage">${stages.map((v) => option(v, v, v === (join ? stages[0] : me().stage))).join('')}</select></label>
     <b>함께 이야기하고 싶은 트랙</b>${selector()}</form>`,
      formButton('cm-profile', '저장'),
    );
    showOptions();
  }
  function member(id) {
    const u = data.users[id];
    const posts = data.posts.filter((p) => p.author === id);
    pop(
      author(id),
      `<section class="cm-member">${u.listed ? `<p>${h(u.intro)}</p><small>${h(u.stage || stages[0])} · 본인 표시</small>${u.tracks.length ? topic(u.tracks) : ''}` : '<p>프로필 비공개</p>'}
  <h3>작성한 글 ${posts.length}</h3>${posts.map((p) => nav('p-' + p.id, h(p.title) + next, 'courseRow')).join('')}</section>`,
      id === mine()
        ? b('profile', '내 공개 설정', 'soft')
        : u.mentor
          ? b('ask:' + id, '개인 질문하기', 'primary')
          : '',
    );
  }
  function compose(p) {
    draftTags = [...(p ? p.tags : tags)];
    const kind =
      p?.kind ||
      (Object.hasOwn(kinds, f.kind)
        ? f.kind
        : f.order === 'open'
          ? 'team'
          : f.order === 'pending'
            ? 'ask'
            : 'talk');
    pop(
      p ? '글 수정' : '글쓰기',
      `<form data-cm="${p ? 'edit' : 'new'}" data-id="${p?.id || ''}" class="cm-form" id="cm-editor">
   <label>종류<select name="kind" ${p ? 'disabled' : ''}>${Object.entries(kinds)
     .map(([k, v]) => option(k, v, k === kind))
     .join('')}</select></label>
   ${field('title', '제목', '어떤 이야기를 나누고 싶나요?', p?.title)}
   ${area('내용을 입력하세요. 개인 연락처는 적지 마세요.', p?.body, 2400)}
   <fieldset id="cm-team">${field('role', '필요한 역할', '예) 웹 개발', p?.role, 40)}
    <label>모집 인원<input type="number" name="limit" min="1" max="30" required value="${p?.limit || 1}"></label></fieldset>
   <fieldset id="cm-steps"><legend>학기별 과목</legend><div id="cm-timeline"></div>${b('step', plus + '과목 추가', 'cm-follow')}</fieldset>
   <b>관련 트랙 <small>선택 사항 · 이 조합과 각 트랙에서 함께 보여요.</small></b>${selector()}</form>`,
      formButton('cm-editor', p ? '수정 완료' : '등록'),
    );
    showOptions();
    editorKind();
    if (p?.steps?.length) {
      $('#cm-timeline').innerHTML = '';
      for (const s of p.steps) addStep(s);
    }
    $('#cm-editor input[name=title]').focus();
  }
  function editorKind() {
    const type = $('#cm-editor select').value;
    for (const [id, k] of [
      ['team', 'team'],
      ['steps', 'road'],
    ]) {
      const el = $('#cm-' + id);
      el.hidden = el.disabled = k !== type;
    }
    if (type === 'road' && !$('#cm-timeline').children.length) addStep();
  }
  function addStep([t, code, note] = []) {
    const wrap = $('#cm-timeline');
    if (wrap.children.length >= 12) return error(Error('최대 12개까지 담을 수 있어요.'));
    const n = wrap.children.length;
    const step = document.createElement('div');
    step.className = 'cm-step';
    step.innerHTML = `<div class="cm-line"><select aria-label="계획 학기">${terms.map((title, j) => option(j, title, j === (t ?? Math.min(n, 7)))).join('')}</select>${b('dropStep', ico('X'), 'icon', '과목 빼기')}</div><input aria-label="과목 검색" class="cm-code" placeholder="과목명 또는 코드 검색" value="${code ? h(catalog.get(code)?.name || code) : ''}" data-code="${code || ''}" required><div class="cm-coursehits"></div><input required aria-label="과목 활용" placeholder="어떤 경험으로 이어졌나요?" maxlength="120" value="${h(note || '')}">`;
    wrap.append(step);
  }
  function askBox(op, id) {
    const message = op === 'ask';
    const old =
      message &&
      data.chats.find(
        (c) => !c.team && c.from === mine() && c.to === id && ['open', 'pending'].includes(c.status),
      );
    if (old) return go('community/chat-' + old.id);
    pop(
      message ? author(id) + '님에게 질문' : '참여 신청',
      `<form class="cm-form" data-cm="${op}" data-id="${id}" id="cm-send">${area(message ? '무엇이 궁금한가요?' : '하고 싶은 역할과 가능한 시간을 알려주세요.')}<small>${message ? '상대방이 수락하면 대화할 수 있어요.' : '내 활동에서 결과를 확인하세요. 승인되면 모집자와 팀 쪽지가 열려요.'} 가상 계정에서만 작동해요. 개인정보는 적지 마세요.</small></form>`,
      formButton('cm-send', message ? '질문 보내기' : '신청하기'),
    );
    $('#cm-send textarea').focus();
  }

  function goList(list, opts = {}) {
    f = { ...filters(), ...opts };
    lastList = key(list);
    tags = list;
    go('community' + (lastList ? '/' + lastList : ''));
  }
  function confirmAction(title, send, label = '삭제') {
    pop(
      title,
      '<p>완료하면 되돌릴 수 없어요.</p>',
      btn('close', '취소', 'link') + b(send, label, 'primary'),
    );
  }
  function act(cmd, button) {
    const [op, id, extra] = cmd.split(':');
    if (op === 'refresh') {
      if ($('.cm-respond textarea')?.value) return toast('작성 중인 메시지를 먼저 보내 주세요.');
      return load();
    }
    if (!data) return;
    switch (op) {
      case 'topic':
        return goList(valid(id), { kind: f.kind === 'people' ? 'people' : 'all' });
      case 'filter':
        return filterDialog();
      case 'toggle':
        if (draftTags.includes(+id)) draftTags = draftTags.filter((n) => n !== +id);
        else if (draftTags.length < 2) draftTags.push(+id);
        else {
          if (!$('#cm-picks small'))
            $('#cm-picks').insertAdjacentHTML('beforeend', '<small>선택한 트랙을 먼저 빼주세요.</small>');
          return;
        }
        $('#cm-find').value = '';
        showOptions();
        $('#cm-find').focus({ preventScroll: true });
        $('#cm-options').scrollTop = 0;
        return;
      case 'use':
        return goList([...draftTags], { kind: f.kind, stage: f.stage });
      case 'clearTags':
        draftTags = [];
        $('#cm-find').value = '';
        showOptions();
        return;
      case 'unfilter':
        return goList([], { kind: f.kind, stage: f.stage });
      case 'reset':
        return goList([], { kind: f.kind === 'people' ? 'people' : 'all' });
      case 'scope':
        return goList([], { scope: id });
      case 'kind':
        f.kind = id;
        f.stage = '';
        f.order = 'new';
        if (id === 'people') f.scope = 'all';
        draw();
        return;
      case 'mentors':
        return goList([], { kind: 'people' });
      case 'user':
        return member(id);
      case 'profile':
        return profile();
      case 'join':
        return profile(true);
      case 'write':
        return compose();
      case 'edit':
        return compose(post(id));
      case 'step':
        addStep();
        $('#cm-timeline').lastChild.querySelector('input').focus();
        return;
      case 'dropStep':
        button.closest('.cm-step').remove();
        return;
      case 'course': {
        const hits = button.parentElement,
          input = hits.previousElementSibling;
        input.dataset.code = id;
        input.value = catalog.get(id)?.name || id;
        input.setCustomValidity('');
        hits.replaceChildren();
        hits.nextElementSibling.focus();
        return;
      }
      case 'ask':
      case 'apply':
        return askBox(op, id);
      case 'compare':
        return compareSet(...post(id).tags);
      case 'follow':
        return change({ op, tags });
      case 'remove':
        return confirmAction('글과 댓글을 모두 삭제할까요?', 'delete:' + id);
      case 'delete':
        return change({ op: 'remove', id }, () => go('community/' + lastList));
      case 'unreply':
        return confirmAction('댓글을 삭제할까요?', 'forget:' + id + ':' + extra);
      case 'forget':
        return change({ op: 'unreply', id, reply: extra });
      case 'answer':
        return change({ op, id, reply: extra });
      case 'yes':
      case 'no':
        return change({ op: 'evaluate', id, member: extra, status: op });
      case 'open':
      case 'declined':
      case 'cancelled':
        return change({ op: 'decide', id, status: op });
      case 'end':
        return confirmAction('대화를 종료할까요?', 'finish:' + id, '종료');
      case 'finish':
        return change({ op: 'end', id });
      case 'like':
      case 'save':
      case 'close':
      case 'withdraw':
        return change({ op, id });
    }
  }
  document.addEventListener('input', (e) => {
    const input = e.target;
    if (input.id === 'cm-search') {
      f.q = input.value;
      drawList();
    }
    if (input.id === 'cm-find') showOptions();
    if (input.classList.contains('cm-code')) {
      input.dataset.code = '';
      const q = norm(input.value);
      const found = q
        ? [...byCode].filter(([code, rows]) => norm(code + rows[0].name).includes(q)).slice(0, 9)
        : [];
      input.nextElementSibling.innerHTML =
        found
          .map(([code, rows]) => b('course:' + code, h(rows[0].name) + ' <small>' + h(code) + '</small>'))
          .join('') || (q ? '<p>과목을 찾지 못했어요.</p>' : '');
      input.setCustomValidity('목록에서 과목을 선택해 주세요.');
    }
    if (input.matches('.cm-form input,.cm-form textarea') && !input.classList.contains('cm-code'))
      input.setCustomValidity('');
  });
  document.addEventListener('change', (e) => {
    const el = e.target;
    if (el.id === 'cm-stage') {
      f.stage = el.value;
      drawList();
    }
    if (el.id === 'cm-scope') {
      f.scope = el.value;
      if (f.kind === 'people') f.kind = 'all';
      draw();
    }
    if (el.id === 'cm-order') {
      f.order = el.value;
      if (['open', 'pending'].includes(el.value)) f.kind = 'all';
      draw();
    }
    if (el.matches('#cm-editor [name=kind]')) editorKind();
    if (el.matches('#cm-profile [name=listed]')) {
      const box = $('#cm-profile [name=mentor]');
      box.disabled = !el.checked;
      if (!el.checked) box.checked = false;
    }
  });
  document.addEventListener('submit', (e) => {
    const form = e.target,
      op = form.dataset.cm;
    if (!op) return;
    e.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(form));
    const id = form.dataset.id;
    for (const el of form.querySelectorAll('input[required]:enabled,textarea[required]:enabled')) {
      if (!el.value.trim()) {
        el.setCustomValidity('내용을 입력해 주세요.');
        el.reportValidity();
        return;
      }
    }
    if (op === 'new' || op === 'edit') {
      const steps = [...form.querySelectorAll('.cm-step')].map((row) => [
        +row.querySelector('select').value,
        row.querySelector('.cm-code').dataset.code,
        row.querySelector('input:last-child').value,
      ]);
      if (!$('#cm-steps').disabled && !steps.length) return error(Error('로드맵에 과목을 추가해 주세요.'));
      return change({ op, id, ...fields, tags: draftTags, limit: +fields.limit, steps }, (d) => {
        if (op === 'new') {
          f = filters();
          lastList = key(draftTags);
          tags = [...draftTags];
        }
        go('community/p-' + d.newId);
      });
    }
    if (op === 'profile')
      return change({ op, ...fields, tags: draftTags }, () => toast('공개 설정을 저장했어요.'));
    if (op === 'ask') return change({ op, to: id, ...fields }, (d) => go('community/chat-' + d.newId));
    return change({ op, id, ...fields }, () => {
      if (op === 'apply') toast('참여를 신청했어요.');
      if (op === 'message' || op === 'reply') $('.cm-respond')?.scrollIntoView({ block: 'nearest' });
    });
  });
  return { page, act, link, homeLink, reset };
}
