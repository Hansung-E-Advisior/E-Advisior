// 가상 학생의 게시글과 쪽지에 같은 규칙을 적용한다.
function createCommunityStore(catalog, randomUUID) {
  const tracks = Object.values(catalog);
  const courses = new Set(tracks.flatMap((t) => t.courses.map((c) => c.code)));
  // Five fictional students. Tags describe the subject of a post, never admission or eligibility.
  function seed() {
    const users = {
      first: { name: '이새봄', intro: '아직 트랙을 고르는 중이에요.', mentor: false, tracks: [] },
      design: { name: '한유진', intro: '그래픽 작업을 영상으로 옮기는 방법', mentor: true, tracks: [26, 28] },
      engineering: {
        name: '김지우',
        intro: '웹과 앱을 연결한 팀 프로젝트 경험',
        mentor: true,
        tracks: [37, 34],
      },
      business: {
        name: '박도윤',
        intro: '경영과 회계 수업을 나눠 듣는 방법',
        mentor: true,
        tracks: [20, 22],
      },
      culture: {
        name: '최가을',
        intro: '웹소설 기획과 이야기의 갈림길 설계',
        mentor: true,
        tracks: [37, 44],
      },
    };
    for (const u of Object.values(users))
      Object.assign(u, {
        saved: [],
        follows: [],
        listed: u !== users.first,
        stage: [users.first, users.culture].includes(u) ? '탐색 중' : '이수 중',
        read: 0,
      });
    const posts = [],
      ago = (m) => Date.now() - m * 60000;
    function post(author, kind, tags, title, body, min, more = {}) {
      const row = {
        id: 'sample' + posts.length,
        author,
        kind,
        tags,
        title,
        body,
        time: ago(min),
        likes: [],
        replies: [],
        steps: [],
        applicants: [],
        closed: false,
        ...more,
      };
      posts.push(row);
      return (author, body, delay) =>
        row.replies.push({ id: 'r' + row.replies.length, author, body, time: ago(min - delay) });
    }
    let reply = post(
      'culture',
      'team',
      [37, 44],
      '독자가 결말을 고르는 웹소설, 같이 만들어요',
      '저는 갈림길이 세 번 나오는 짧은 소설을 써 놨어요. 선택에 따라 다음 장면이 바뀌는 웹 페이지를 만들고 싶어요. 4주 동안 주 1회 온라인으로 만나요.',
      42,
      { role: '웹 개발', limit: 2 },
    );
    reply(
      'engineering',
      '결말까지 걸리는 시간이 얼마나 될까요? 모바일에서도 읽을 수 있게 만들면 좋겠어요.',
      13,
    );
    reply('culture', '한 갈래에 5분 정도예요. 휴대폰에서 읽는 걸 먼저 생각하고 있어요!', 20);
    post(
      'engineering',
      'road',
      [37, 34],
      '두 기기에서 주문이 이어지기까지',
      '주문 버튼을 누르면 매장 화면에 메뉴가 뜨는 작은 앱을 만들었어요. 첫 학기부터 모든 기능을 만들기보다 화면, 데이터, 서버 순서로 실험했어요.',
      100,
      {
        steps: [
          [0, 'CTE0002', '주문할 메뉴를 고르는 화면을 만들었어요.'],
          [2, 'V020002', '여러 주문이 들어오는 순서를 정리했어요.'],
          [4, 'V024004', '앱에서 보낸 주문을 매장 화면에 전달했어요.'],
        ],
      },
    );
    reply = post(
      'design',
      'ask',
      [37, 32],
      'UX 시안을 직접 구현하려면 어디서 시작할까요?',
      '피그마에서 예약 화면까지 만들었어요. 사용자가 날짜를 바꾸는 동작 하나를 직접 구현해 보고 싶어요. 처음 들을 수업이 궁금해요.',
      175,
    );
    reply(
      'engineering',
      '저는 웹프로그래밍기초에서 버튼을 누르면 선택한 날짜가 바뀌는 작은 화면부터 연습했어요.',
      44,
    );
    post(
      'business',
      'talk',
      [20, 22],
      '회계랑 경영, 같은 사례를 보는데 질문이 달라요',
      '캠퍼스 카페를 같이 분석했어요. 경영 수업에서는 누가 다시 올지, 회계 수업에서는 한 잔을 팔면 얼마가 남는지 먼저 생각하게 되더라고요.',
      268,
    );
    post(
      'design',
      'road',
      [26, 28],
      '포스터 한 장을 15초 영상으로 바꾼 과정',
      '시각디자인 수업의 포스터를 다시 꺼내서 글자와 배경을 따로 움직여 봤어요. 학기마다 같은 소재를 써서 작업 사이의 연결이 더 잘 보였어요.',
      403,
      {
        steps: [
          [0, 'CTA0017', '전시 포스터의 구도를 잡았어요.'],
          [2, 'T020078', '글자 크기로 읽는 순서를 만들었어요.'],
          [3, 'T020076', '시선이 움직이는 방향에 맞춰 영상으로 편집했어요.'],
        ],
      },
    );
    post(
      'culture',
      'ask',
      [37, 44],
      '기획과 개발을 한 학기에 같이 해 본 분 있나요?',
      '웹소설을 기획할 때 원고를 어느 정도 완성하고 화면 구현을 시작하면 좋을까요?',
      766,
    );
    post(
      'engineering',
      'team',
      [35, 19],
      '등교 시간 버스 혼잡도를 지도에 표시해요',
      '시간대별 승하차 자료를 정리하고 있어요. 노선별로 차이가 생기는 이유를 같이 살펴볼 분을 찾아요.',
      1100,
      { role: '교통 데이터 분석', limit: 1 },
    );
    post(
      'business',
      'ask',
      [20, 24],
      '옷을 직접 만들면서 판매까지 해 본 경험이 궁금해요',
      '교내 행사에서 작은 팝업을 열고 싶은데 처음에는 샘플을 몇 종류나 준비하셨나요?',
      1590,
    );
    post(
      'culture',
      'talk',
      [0, 4],
      '동네 옛 사진으로 작은 전시를 열었어요',
      '사료를 읽을 때와 관람객에게 이야기를 건넬 때 필요한 말이 달랐어요. 외국인 관람객을 위해 쓴 짧은 소개 문구가 가장 오래 걸렸어요.',
      2040,
    );
    return { users, posts, chats: [] };
  }
  function check(ok, message = '입력 내용을 다시 확인해 주세요.') {
    if (!ok) throw Object.assign(new Error(message), { invalid: true });
  }
  function str(s, max) {
    check(typeof s === 'string' && s.trim() && s.trim().length <= max, '빈칸과 글자 수를 확인해 주세요.');
    return s.trim();
  }
  function tags(list, min = 1) {
    check(
      Array.isArray(list) &&
        list.length >= min &&
        list.length <= 2 &&
        list.every((n) => Number.isInteger(n) && tracks[n]) &&
        new Set(list).size === list.length,
      '서로 다른 트랙을 선택해 주세요.',
    );
    return list;
  }
  function flip(arr, value) {
    const n = arr.indexOf(value);
    if (n === -1) arr.push(value);
    else arr.splice(n, 1);
  }
  function view(db, who) {
    const users = {};
    for (const [id, u] of Object.entries(db.users))
      users[id] = {
        name: u.name,
        mentor: u.mentor,
        stage: u.listed ? u.stage : undefined,
        tracks: u.listed ? u.tracks : [],
        listed: u.listed,
        intro: u.listed ? u.intro : '',
      };
    return {
      users,
      me: db.users[who],
      posts: db.posts.map((p) => ({
        ...p,
        likes: p.likes.length,
        liked: p.likes.includes(who),
        applicants: p.applicants.filter((a) => p.author === who || a.id === who),
        accepted: p.applicants.filter((a) => a.status === 'yes').length,
      })),
      chats: db.chats.filter((c) => c.from === who || c.to === who),
    };
  }
  function update(s, who, x) {
    const me = s.users[who],
      p = s.posts.find((p) => p.id === x.id),
      owner = p && p.author === who,
      time = Date.now();
    const text = () => str(x.body, 1200);
    const c = s.chats.find((c) => c.id === x.id && [c.from, c.to].includes(who));
    switch (x.op) {
      case 'profile':
        check(['탐색 중', '이수 중', '이수 경험'].includes(x.stage));
        me.stage = x.stage;
        me.listed = !!x.listed;
        me.mentor = me.listed && !!x.mentor;
        me.intro = str(x.intro || '관심 분야를 탐색 중이에요.', 70);
        me.tracks = tags(x.tags, 0);
        return;
      case 'follow':
        flip(
          me.follows,
          tags(x.tags)
            .slice()
            .sort((a, b) => a - b)
            .join('-'),
        );
        return;
      case 'read':
        me.read = time;
        return;
      case 'ask': {
        check(
          Object.hasOwn(s.users, x.to) && s.users[x.to].mentor && x.to !== who,
          '지금은 질문을 받지 않아요.',
        );
        check(
          !s.chats.some((c) => c.from === who && c.to === x.to && c.status === 'pending'),
          '이미 답변을 기다리는 질문이 있어요.',
        );
        const newChat = {
          id: randomUUID(),
          from: who,
          to: x.to,
          status: 'pending',
          messages: [{ author: who, time, body: text() }],
        };
        s.chats.unshift(newChat);
        return newChat.id;
      }
      case 'message':
        check(c && c.status === 'open');
        c.messages.push({ author: who, time, body: text() });
        return;
      case 'decide':
        check(c && c.status === 'pending');
        check(c.to === who ? ['open', 'declined'].includes(x.status) : x.status === 'cancelled');
        c.status = x.status;
        return;
      case 'end':
        check(c && c.status === 'open');
        c.status = 'ended';
        return;
      case 'new':
      case 'edit': {
        const isNew = x.op === 'new';
        check(isNew || owner, '내가 쓴 글만 수정할 수 있어요.');
        const kind = isNew ? x.kind : p.kind;
        check(['ask', 'talk', 'team', 'road'].includes(kind));
        const data = { kind, title: str(x.title, 80), body: str(x.body, 2400), tags: tags(x.tags, 0) };
        if (kind === 'team') {
          data.role = str(x.role, 40);
          data.limit = x.limit;
          check(
            Number.isInteger(x.limit) &&
              x.limit >= 1 &&
              x.limit <= 30 &&
              (isNew || p.applicants.filter((a) => a.status === 'yes').length <= x.limit),
            '모집 인원과 승인 인원을 확인해 주세요.',
          );
        }
        if (kind === 'road') {
          check(
            Array.isArray(x.steps) && x.steps.length > 0 && x.steps.length <= 12,
            '과목을 1개 이상 담아 주세요.',
          );
          data.steps = x.steps
            .map((row) => {
              check(Array.isArray(row));
              const [n, code, note] = row;
              check(
                Number.isInteger(n) && n >= 0 && n < 8 && courses.has(code),
                '학기와 과목을 확인해 주세요.',
              );
              return [n, code, str(note, 120)];
            })
            .sort((a, b) => a[0] - b[0]);
        }
        if (!isNew) {
          Object.assign(p, data);
          return p.id;
        }
        const id = randomUUID();
        s.posts.unshift({
          steps: [],
          ...data,
          id,
          author: who,
          time,
          likes: [],
          replies: [],
          closed: false,
          applicants: [],
        });
        return id;
      }
    }
    check(p, '글이 삭제되었어요.');
    switch (x.op) {
      case 'remove':
        check(owner);
        for (const room of s.chats) if (room.team === p.id) room.status = 'ended';
        s.posts.splice(s.posts.indexOf(p), 1);
        for (const u of Object.values(s.users)) u.saved = u.saved.filter((id) => id !== p.id);
        break;
      case 'like':
        flip(p.likes, who);
        break;
      case 'save':
        flip(me.saved, p.id);
        break;
      case 'reply':
        p.replies.push({ id: randomUUID(), author: who, body: text(), time });
        break;
      case 'unreply': {
        const j = p.replies.findIndex((r) => r.id === x.reply && r.author === who);
        check(j >= 0);
        p.replies.splice(j, 1);
        if (p.answer === x.reply) delete p.answer;
        break;
      }
      case 'answer':
        check(owner && p.kind === 'ask' && p.replies.some((r) => r.id === x.reply && r.author !== who));
        p.answer = p.answer === x.reply ? null : x.reply;
        break;
      case 'close':
        check(owner && p.kind === 'team');
        p.closed = !p.closed;
        break;
      case 'apply':
        check(
          !owner &&
            p.kind === 'team' &&
            !p.closed &&
            !p.applicants.some((a) => a.id === who) &&
            p.applicants.filter((a) => a.status === 'yes').length < p.limit,
          '지금은 신청할 수 없어요.',
        );
        p.applicants.push({ id: who, body: text(), time, status: 'pending' });
        break;
      case 'withdraw':
        check(p.kind === 'team');
        for (const room of s.chats) if (room.team === p.id && room.to === who) room.status = 'ended';
        p.applicants = p.applicants.filter((a) => a.id !== who);
        break;
      case 'evaluate': {
        const a = p.applicants.find((a) => a.id === x.member);
        check(owner && a && a.status === 'pending' && ['yes', 'no'].includes(x.status));
        check(
          x.status === 'no' || (!p.closed && p.applicants.filter((a) => a.status === 'yes').length < p.limit),
          '모집이 마감됐어요.',
        );
        a.status = x.status;
        a.decided = time;
        if (a.status === 'yes') {
          a.room = randomUUID();
          s.chats.unshift({
            id: a.room,
            team: p.id,
            title: p.title,
            from: who,
            to: a.id,
            status: 'open',
            messages: [
              { author: who, time, system: true, body: '팀 참여가 확정됐어요. 여기서 일정을 조율하세요.' },
            ],
          });
        }
        break;
      }
      default:
        check(false);
    }
  }

  function request(db, who, payload, save) {
    check(Object.hasOwn(db.users, who));
    if (payload === undefined) return view(db, who);
    check(payload && typeof payload === 'object' && JSON.stringify(payload).length <= 16000);
    const next = structuredClone(db);
    const newId = update(next, who, payload);
    save(next);
    return { ...view(next, who), newId };
  }
  return { seed, request };
}
if (typeof module !== 'undefined') module.exports = createCommunityStore;
