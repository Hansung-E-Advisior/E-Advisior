const { chromium } = require('playwright-core'),
  assert = require('node:assert/strict');
(async () => {
  const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, headless: true });
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } }),
    page = await ctx.newPage(),
    errors = [];
  const watch = (p) => {
    p.setDefaultTimeout(2300);
    p.on('pageerror', (e) => {
      console.error(e.stack?.slice(0, 430));
      errors.push(e.message);
    });
    p.on('console', (m) => {
      if (m.type() === 'error') {
        errors.push(m.text());
        console.log(m.text().slice(0, 350));
      }
    });
    p.on('response', (r) => {
      if (!r.ok()) errors.push(r.url());
    });
  };
  watch(page);
  const find = (a, v, scope = '') =>
    page
      .locator(scope + ' [data-a="' + a + '"]' + (v === undefined ? '' : '[data-v="' + v + '"]') + ':visible')
      .first();
  const act = (...x) => find(...x).click(),
    close = () => act('close');
  const form = (k) => 'form[data-id="' + k + '"]';
  const submit = (k) => page.locator(form(k) + ' button.primary:not([type])').click();
  const set = (k, name, v) => page.fill(form(k) + ' [name="' + name + '"]', v);
  const go = async (i, j = 0) => {
    await page.mouse.move(1, 1);
    await page.locator('header .navitem>button').nth(i).click();
    await page.mouse.move(1, 1);
    await page.locator('.subnav button').nth(j).click();
  };
  const expect = async (s, selector = 'main') =>
    assert((await page.innerText(selector)).includes(s), 'Missing ' + s);
  const check = async (label) => {
    assert.deepEqual(errors, []);
    const [width, limit, s] = await page.evaluate(() => [
      document.documentElement.scrollWidth,
      innerWidth,
      document.querySelector('main').innerText,
    ]);
    assert(
      s && !/undefined|NaN|\[object Object\]/.test(s),
      label + ' text ' + s.match(/.{0,28}(?:undefined|NaN|\[object Object\]).{0,28}/)?.[0],
    );
    assert(width <= limit + 1, label + ' ' + width + ' > ' + limit);
  };
  try {
    const localPage = require('node:url').pathToFileURL(require('node:path').join(__dirname, 'index.html')).href;
    await page.goto(process.env.APP_URL || localPage);
    await check('login');
    assert.equal(await page.title(), '중앙대 코덱스');
    await page.selectOption('#loginUser', 'first');
    await submit('login');
    await expect('자료 이용 동의');
    await page.check('[name=agree]');
    await submit('sign');
    await check('home');
    assert.equal(await page.textContent('header .brand'), 'HSU e-Advisor');
    const checkTrackCards = async (scope) => {
      const cards = await page.locator(scope + ' .trackTile').evaluateAll((nodes) =>
        nodes.map((node) => {
          const main = node.querySelector('.tileMain').getBoundingClientRect();
          const tools = node.querySelector('.tileActions').getBoundingClientRect();
          return {
            height: node.offsetHeight,
            beside: tools.left >= main.right - 1 && Math.abs(tools.top - main.top) <= 1,
            fits: node.scrollWidth <= node.clientWidth + 1,
          };
        }),
      );
      const heights = cards.map((x) => x.height);
      console.log(scope, cards.length, 'cards', Math.min(...heights), Math.max(...heights), 'px');
      assert(cards.length && cards.every((x) => x.beside && x.fits), '트랙 설명과 버튼 가로 배치');
      assert(
        cards.every((x) => x.height < 150),
        '짧은 트랙 카드에 과도한 빈 공간',
      );
    };
    await act('browse', 'local', '.discoHome');
    await checkTrackCards('#exploreResults');
    await act('closeDiscovery');
    await checkTrackCards('.discoHome');
    for (const id of ['first', 'design', 'engineering', 'business', 'culture', 'first']) {
      await act('my');
      await act('mytab', 2);
      await act('account', id);
      for (const i of [1, 2, 0]) {
        await act('my');
        await act('mode', i);
        await check(id + ' ' + i);
      }
      for (const [idx, cnt] of [4, 8, 2, 5, 5].entries())
        for (let k = 0; k < cnt; k++) {
          await page.locator('header .fly [data-v="' + idx + ',' + k + '"]').evaluate((e) => e.click());
          await check(id + ' ' + idx + ' ' + k);
          if (idx === 4 && k === 4 && (await page.locator('dialog[open]').count())) await close();
          assert.equal(await page.locator('.subnav button').count(), cnt);
        }
      if (id === 'engineering') {
        await go(0);
        await act('ai', 6);
        const board = '.sheet .adviceBoard',
          selected = '.sheet .adviceAside';
        const rec = (code) => page.locator('[data-code-row="' + code + '"]');
        await expect('졸업 필수 요건', '[data-code-row=V024008]');
        await expect('학부 확인', '[data-code-row=V020026]');
        await act('inspectAdvice', 'V020026');
        await expect('IPP', selected);
        await act('adviceProfile');
        await page.locator('.jobTrigger').click();
        const box = await page.locator('.jobList:popover-open').boundingBox();
        assert(box && box.y >= 0 && box.y + box.height <= 900);
        await page.press('#jobLookup', 'Escape');
        assert(await page.locator('.jobTrigger:focus').count());
        await page.locator('.jobTrigger').click();
        await page.fill('#jobLookup', '아무도없는직무');
        await expect('일치하는 직무가 없어요', '.jobOptions');
        await page.fill('#jobLookup', '백 엔 드');
        await page.press('#jobLookup', 'ArrowDown');
        await page.keyboard.press('Enter');
        assert.equal(await page.inputValue('[name=goal]'), '백엔드 개발자');
        await set('adviceProfile', 'words', '데이터베이스, 클라우드');
        await submit('adviceProfile');
        await page.selectOption('#adviceTerm', '4');
        const code = 'V020012';
        await act('inspectAdvice', code);
        for (const label of ['진로 중요', '흥미 적합', '학업 연계'])
          await expect(label, '[data-code-row=' + code + ']');
        assert(!(await rec(code).innerText()).includes('졸업 필수'));
        await expect('MDN', selected);
        await expect('위시스트', selected);
        await expect('데이터 분석가', selected);
        await expect('평균', selected);
        await expect('수강 전 준비', selected);
        const originalOrder = await page
          .locator('.adviceRow')
          .evaluateAll((items) => items.map((el) => el.dataset.codeRow));
        // 같은 가상 기록에 학점만 달라지는 상태를 만들기 위해 테스트 프로필의 성적 배정 위치를 변경한다.
        const savedPosition = await page.evaluate(() => {
          const swap = (a, b) => {
            [ui.items[a], ui.items[b]] = [ui.items[b], ui.items[a]];
          };
          const pos = ui.items.findIndex((x) => x.code === 'V020001');
          if (pos < 0) throw Error('V020001 이수 기록이 없습니다');
          swap(pos, 3);
          return pos;
        });
        await page.selectOption('#adviceTerm', '5');
        await page.selectOption('#adviceTerm', '4');
        assert.deepEqual(
          await page.locator('.adviceRow').evaluateAll((items) => items.map((el) => el.dataset.codeRow)),
          originalOrder,
        );
        await expect('보완 권장', '[data-code-row=V020012]');
        await expect('진로 중요', '[data-code-row=V020012]');
        await page.evaluate((pos) => {
          const i = ui.items.findIndex((x) => x.code === 'V020001');
          [ui.items[i], ui.items[pos]] = [ui.items[pos], ui.items[i]];
        }, savedPosition);
        for (const mode of [1, 2, 3, 4, 5, 0]) {
          await act('criterion', mode);
          assert.equal(await page.locator('.adviceRow').count(), originalOrder.length);
          assert(!/undefined|NaN/.test(await page.innerText(board)));
        }
        await page.selectOption('#adviceTerm', '6');
        await expect('권장 3학년 1학기', '[data-code-row=V020012]');
        assert.equal(await rec('V020012').count(), 1);
        await act('criterion', 4);
        await expect('졸업 필수 요건', '[data-code-row=V024008]');
        await act('criterion', 0);
        for (const width of [1440, 1024, 390]) {
          await page.setViewportSize({ width, height: 900 });
          assert(
            await page.locator('.sheet').evaluate((s) => s.scrollWidth <= s.clientWidth + 1),
            'advice width ' + width,
          );
        }
        await page.setViewportSize({ width: 1440, height: 900 });
        await act('adviceSections');
        await expect('분반 자료', 'dialog[open]:not(.sheet)');
        await close();
        await page.reload();
        await go(0);
        await act('ai', 6);
        await expect('백엔드 개발자', board);
        await page.keyboard.press('Escape');
        await go(1, 5);
        await act('sim', 1);
        await expect('데이터베이스');
        await expect('진로 중요');
        await act('info', 'V020012');
        await expect('데이터 분석가', 'dialog[open] .workInfo');
        await expect('위시스트', 'dialog[open] .workSources');
        await page.locator('dialog[open] .inlineEvidence summary').click();
        await expect('백엔드 개발자', 'dialog[open] .inlineEvidence');
        await close();
        console.log('추천 다섯 기준, 성적 독립성, 직무 저장, 반응형 OK');
      }
      console.log(id + ' OK');
    }
    await act('home');
    await expect('전공마다 무엇을 배울까?');
    await act('homeDept', '기계전자공학부');
    await expect('전자트랙', '.discoHome');
    await act('homeDept', '컴퓨터공학부');
    const web = '웹공학트랙',
      mobile = '모바일소프트웨어트랙';
    const fit = async (selector, label) => {
      const layout = await page
        .locator(selector)
        .first()
        .evaluate((node) => {
          const r = node.getBoundingClientRect();
          return [
            Math.round(r.left),
            Math.round(r.right),
            Math.round(r.top),
            Math.round(r.bottom),
            node.clientWidth,
            node.scrollWidth,
            innerWidth,
            innerHeight,
          ];
        });
      const [left, right, top, bottom, w, scroll, vw, vh] = layout;
      assert(left >= -1 && right <= vw + 1 && w > 0 && scroll <= w + 1, label + ' ' + layout);
      if (selector.includes('popover')) assert(top >= -1 && bottom <= vh + 1, label + ' ' + layout);
    };
    const size = (width) => page.setViewportSize({ width, height: width === 1024 ? 670 : 850 });
    await page.locator('header .navitem>button').first().focus();
    await page.keyboard.press('ArrowDown');
    assert(await page.locator('.fly button:focus').count());
    await page.keyboard.press('Escape');
    assert(!(await page.locator('header .navitem:first-child .fly').isVisible()));
    await act('browse', 'find', '.discoHome');
    assert(await page.locator('#exploreSearch:focus').count());
    await page.fill('#exploreSearch', '없는과목찾기');
    await expect('검색 결과가 없어요', '#exploreResults');
    await page.press('#exploreSearch', 'Escape');
    assert.equal(await page.inputValue('#exploreSearch'), '');
    await page.fill('#exploreSearch', 'V020012');
    await expect('과목 · 데이터베이스', '#exploreResults');
    await act('resetSearch', 'exploreSearch', '.sheet');
    await page.fill('#exploreSearch', '웹 공학 트랙');
    await page.press('#exploreSearch', 'Enter');
    await expect('웹공학트랙', '.discoProfile');
    await expect('글로벌비즈니스트랙', '.storySide');
    for (const width of [1440, 1024, 768, 390, 320]) {
      await size(width);
      await fit('.sheet', '과목별 직무');
      await fit('.workTools', '직무 검색');
      await fit('.workFilters', '과목 필터');
      assert(
        await page
          .locator('.workFilters button')
          .evaluateAll((els) =>
            els.every((el) => el.scrollWidth <= el.clientWidth + 1 && el.scrollHeight <= el.clientHeight + 1),
          ),
        '학년 필터 ' + width,
      );
      await fit('.yearPath', '학년별 직무');
      assert(
        await page
          .locator('.yearPath .discoSubject')
          .evaluateAll((items) => items.every((el) => el.scrollWidth <= el.clientWidth + 1)),
        '직무 너비 ' + width,
      );
    }
    await size(1440);
    await act('discoveryBack');
    assert.equal(await page.inputValue('#exploreSearch'), '웹 공학 트랙');
    await act('closeDiscovery');
    for (const width of [1440, 1024, 768, 390, 320]) {
      await size(width);
      await fit('.discoHome', '홈');
      await checkTrackCards('.discoHome');
      await act('comparePick', web, '.discoHome');
      await act('comparePick', mobile, '.discoHome');
      await act('compareNow', undefined, '.discoHome');
      await fit('.sheet', '비교');
      await fit('.matchTable', '비교 열');
      await act('compareMode', 'courses');
      await fit('.sheet', '과목표');
      await fit('.courseMatrix', '과목표');
      await page.fill('#courseFilter', 'V024004');
      await expect('상호인정', '.courseMatrix');
      await expect('전공필수', '.courseMatrix');
      await act('exploreCourse', 'V024004|3|1', '.courseMatrix');
      await fit('.coursePopup', '과목 정보');
      await close();
      await act('compareMode', 'graduation');
      await fit('.sheet', '졸업');
      await page.keyboard.press('Escape');
      assert(!(await page.locator('dialog.sheet[open]').count()));
      await act('comparePick', web, '.discoHome');
      await act('comparePick', mobile, '.discoHome');
    }
    await size(1440);
    console.log('메뉴 키보드, 트랙 찾기, 비교 화면과 과목·졸업 상세 320~1440 OK');
    await act('saveTrack', web, '.discoHome');
    await page.reload();
    await act('browse', 'saved', '.discoHome');
    await expect(web, '.sheet');
    await act('browse', 'all', '.sheet');
    const allTracks = await page
      .locator('.sheet .tileMain')
      .evaluateAll((nodes) => nodes.map((x) => x.dataset.v));
    assert.equal(new Set(allTracks).size, 49);
    await checkTrackCards('#exploreResults');
    const workCodes = new Set(),
      adCodes = new Set();
    for (const t of allTracks) {
      await page.locator('#exploreResults .tileMain[data-v="' + t + '"]').evaluate((el) => el.click());
      const detail = await page.innerText('.discoProfile');
      assert(
        detail.includes(t) &&
          detail.includes('트랙가이드') &&
          detail.includes('프로젝트 예시') &&
          !/undefined|NaN|\[object Object\]/.test(detail),
        t,
      );
      assert.equal(await page.locator('.yearPath>div').count(), 4);
      const rows = await page.evaluate((t) => {
        const expected = window.HSU_DATA.tracks[t].courses.filter((x) => !x.mutual);
        const items = [...document.querySelectorAll('.yearPath .discoSubject')];
        return {
          expected: [...new Set(expected.map((x) => x.year + '|' + x.code))].sort(),
          actual: items
            .map((el) => el.dataset.v.split('|'))
            .map(([code, y]) => y + '|' + code)
            .sort(),
          links: items.filter((el) => el.querySelector('.workLink')).map((el) => el.dataset.v.split('|')[0]),
          ok: items.every(
            (el) =>
              el.offsetHeight &&
              el.querySelector('.workLine strong')?.textContent &&
              el.querySelector('.workLine').lastChild.textContent.trim() &&
              el.scrollWidth <= el.clientWidth + 1,
          ),
        };
      }, t);
      assert.deepEqual(rows.actual, rows.expected, t);
      assert(rows.ok && !detail.includes('나머지 '), t);
      rows.actual.forEach((k) => workCodes.add(k.split('|')[1]));
      rows.links.forEach((k) => adCodes.add(k));
      await page.locator('.discoHead [data-a=discoveryBack]').evaluate((el) => el.click());
    }
    assert.equal(workCodes.size, 780);
    assert.equal(adCodes.size, 90);
    console.log('49개 트랙 상세 · 780개 과목 직무 · 공고 연결 90과목 OK');
    await act('browse', 'local', '.sheet');
    assert.equal(await page.locator('.sheet .trackTile').count(), 10);
    await page.fill('#exploreSearch', '서버');
    await expect(web, '#exploreResults');
    await page.fill('#exploreSearch', '');
    await act('comparePick', web, '.sheet .trackTiles');
    await act('comparePick', mobile, '.sheet .trackTiles');
    await act('comparePick', '빅데이터트랙', '.sheet .trackTiles');
    await act('comparePick', '전자트랙', '.sheet .trackTiles');
    await expect('3/3', '.compareBar');
    await act('compareNow', undefined, '.sheet');
    await expect('빅데이터트랙', '.matchTable');
    assert.equal(await page.locator('.matchTable section').count(), 3);
    await act('compareMode', 'courses');
    await expect('전공필수', '.courseMatrix');
    await page.fill('#courseFilter', '데이터마이닝');
    await expect('전공선택', '.courseMatrix');
    await act('diffOnly');
    await expect('데이터마이닝', '.courseMatrix');
    await page.fill('#courseFilter', '데이터베이스');
    await expect('데이터베이스설계', '.courseMatrix');
    await page.fill('#courseFilter', 'V020012');
    await expect('조건에 맞는 과목이 없어요', '#courseComparison');
    await act('clearCompare');
    await expect('데이터베이스', '.courseMatrix');
    await act('compareMode', 'graduation');
    await expect('캡스톤', '.requirements');
    await act('discoveryBack');
    await act('comparePick', '빅데이터트랙', '.sheet .compareBar');
    await act('compareNow', undefined, '.sheet');
    await expect('스터디룸', '.matchSummary');
    await expect('안드로이드프로그래밍', '.matchTable');
    await act('compareMode', 'courses');
    await expect('상호인정', '.courseMatrix');
    await expect('자료구조', '.courseMatrix');
    await act('diffOnly');
    assert(!(await page.innerText('.courseMatrix')).includes('자료구조'));
    await act('diffOnly');
    await act('exploreCourse', 'V020002|2|1', '.sheet');
    await expect('2학년 1학기 계획에 담기', 'dialog[open]:not(.sheet)');
    await close();
    await act('compareMode', 'story');
    await act('trackDetail', web, '.sheet');
    await expect('스터디룸', '.sheet');
    await act('workYear', '3');
    await act('workAds');
    await expect('5과목', '#workCount');
    assert.equal(await page.locator('.yearPath [data-year="3"] .discoSubject:visible').count(), 5);
    await page.fill('#workFilter', '위시스트');
    await expect('위시스트 공고', '.yearPath');
    await act('workYear', '1');
    await expect('일치하는 과목이 없어요', '#workCount');
    await act('resetWork');
    await expect('35과목', '#workCount');
    await page.fill('#workFilter', '없는직무없음');
    await expect('일치하는 과목이 없어요', '#workCount');
    await page.press('#workFilter', 'Escape');
    await page.fill('#workFilter', 'V020012');
    await expect('1과목', '#workCount');
    await page.press('#workFilter', 'Enter');
    const workPopup = 'dialog[open]:not(.sheet) .workInfo';
    await expect('예약 정보를 저장', workPopup);
    await expect('데이터 분석가', workPopup);
    await expect('자격요건', workPopup);
    assert.equal(await page.locator(workPopup + ' a[href="https://www.wanted.co.kr/wd/356003"]').count(), 1);
    await close();
    await act('resetSearch', 'workFilter');
    await page.fill('#workFilter', '백엔드 개발자');
    assert.equal(
      await page
        .locator('.yearPath .workLine:visible')
        .evaluateAll((els) => els.every((el) => el.innerText.includes('백엔드 개발자'))),
      true,
    );
    assert((await page.locator('.yearPath .discoSubject:visible').count()) > 1);
    await act('resetSearch', 'workFilter');
    await act('discoveryBack');
    await act('roadmap', mobile, '.sheet');
    await act('backToTracks');
    await expect('웹공학트랙', '.matchTable');
    await act('roadmap', mobile, '.sheet');
    await expect('자료 부족', '.sheet .adviceAside');
    await expect('트랙 선택 전', '.sheet .adviceAside');
    assert.equal(await page.locator('.adviceBoard .reason2').count(), 0);
    await expect('희망 직무·관심어 설정', '.adviceTools');
    await act('hideList');
    await act('pin', 2, '.sheet');
    await act('direct', 'V020002', '.sheet');
    await act('go', '0', '.sheet');
    await expect('계획 3학점');
    await act('moreItem', 'V020002');
    await act('startMove');
    if (await page.locator(form('replaceMove')).count()) await submit('replaceMove');
    await act('moveTo', 4);
    assert(await page.locator('.term').nth(4).locator('[data-v="V020002"]').count());
    await act('moreItem', 'V020002');
    await act('startMove');
    if (await page.locator(form('replaceMove')).count()) await submit('replaceMove');
    await act('moveTo', 2);
    await act('ai', 2);
    await act('trackDetail', mobile, '.sheet');
    await act('roadmap', mobile, '.sheet');
    await expect('자료구조', '.sheet .aiList');
    await act('hideList');
    assert.equal(await page.locator('.aiList').count(), 0);
    await act('pin', 2, '.sheet');
    for (const n of [1, 2, 0]) {
      await act('mapTab', n);
      if (!n) await act('hideList');
      await act('pin', 2, 'dialog.sheet');
      await expect('교육과정', 'dialog.sheet');
    }
    await act('go', '0', '.sheet');
    await act('searchTerm', 2);
    await page.fill('#query', '없는과목찾기');
    await expect('조건에 맞는 과목이 없어요', '#results');
    await act('clearCourses');
    assert.equal(await page.inputValue('#query'), '');
    await page.fill('#query', 'R010019');
    await expect('경제학원론', '#results');
    await act('courseScope');
    await expect('조건에 맞는 과목이 없어요', '#results');
    await act('courseScope');
    await expect('경제학원론', '#results');
    await act('plan', 'R010019');
    await act('go', '0', '.sheet');
    await expect('경제학원론');
    await act('moreItem', 'R010019');
    await act('remove');
    await go(0);
    const code = await page.evaluate(() =>
      [...catalog.keys()].find(
        (c) =>
          !used(c) &&
          optionsFor(c, 2).length &&
          [...catalog.keys()].some((v) => equivalent(c, v) && !used(v) && optionsFor(v, 4).length),
      ),
    );
    assert(code);
    await act('searchTerm', 2);
    await page.fill('#query', code);
    await act('plan', code);
    await act('go', '0', '.sheet');
    await act('moreItem', code);
    await act('startMove');
    await expect('동일·대체과목 선택', 'dialog[open]');
    await page.selectOption('select[name=replacement]', { index: 1 });
    const substitute = await page.inputValue('select[name=replacement]');
    await submit('replaceMove');
    await act('moveTo');
    assert(await page.locator('.plan .paper [data-a=moreItem][data-v="' + substitute + '"]').count());
    await act('moreItem', substitute);
    await act('remove');
    console.log('동일교과목 이동 OK', code, substitute);
    await act('extra');
    await set('extra', 'title', '동아리실습');
    await submit('extra');
    await act('complete');
    await submit('complete');
    await go(3, 1);
    for (let i = 0; i < 7; i++) {
      await act('tab-pf', i);
      await check('profile' + i);
    }
    await expect('동아리실습');
    await go(3, 2);
    await act('essay');
    await set('essay', 'title', '테스트');
    await set('essay', 'text', '자기소개 본문');
    await submit('essay');
    await act('newReport');
    await set('report', 'title', '인턴 지원');
    await page.uncheck('[name=bio][value="3"]');
    await page.selectOption('select[name=essay]', { index: 1 });
    await submit('report');
    await act('preview');
    await expect('동아리실습', 'dialog[open]');
    assert(!(await page.innerText('dialog .resume')).includes('학번'));
    await expect('자기소개 본문', 'dialog[open]');
    await page.emulateMedia({ media: 'print' });
    assert(await page.locator('dialog .resume').isVisible());
    assert(!(await page.locator('main').isVisible()));
    await page.emulateMedia({ media: 'screen' });
    await close();
    const share = async (s) => {
      await act('link');
      const url = await page.inputValue('#url');
      await close();
      const other = await ctx.newPage();
      watch(other);
      await other.goto(url);
      assert((await other.innerText('main')).includes(s));
      await act('visibility');
      await other.waitForFunction((s) => !document.querySelector('main').innerText.includes(s), s);
      await other.close();
    };
    await share('인턴 지원');
    await act('newReport', '');
    await page.selectOption('[name=source]', { index: 1 });
    await act('loadReport');
    assert(!(await page.locator('[name=bio][value="3"]').isChecked()));
    await page.uncheck('[name=field][value="2"]');
    assert(!(await page.locator('[name=activity]').isVisible()));
    await close();
    console.log('plan & report OK');
    await go(1, 5);
    await page.selectOption('#semester', '2');
    await act('sim', 0);
    await submit('selectCourses');
    await submit('conditions');
    await act('variant', 1);
    await act('simFriend');
    await act('selectFriend', 0, 'dialog');
    await expect('자료구조', 'dialog .mineSim');
    assert(!(await page.innerText('dialog .mineSim')).includes('웹프로그래밍기초'));
    await close();
    await page.locator('[data-code=V020002]').first().check();
    await act('unlock');
    await act('simAdd');
    await page.locator('dialog[open] .trackTrigger').click();
    await page.fill('.trackMenu:popover-open input', '컴공');
    assert.equal(await page.locator('.trackMenu:popover-open [data-track]').count(), 4);
    await page.locator('.trackMenu:popover-open [data-track="웹공학트랙"]').click();
    await expect('웹공학트랙', 'dialog[open] .trackTrigger');
    await page.fill('#query', 'R010019');
    await act('simPut');
    await check('sim');
    await act('changeDemo');
    await act('share');
    await page.check('[name=person]');
    await submit('share');
    await share('자료구조');
    await act('apply');
    await expect('자료구조');
    console.log('sim OK');
    await act('my');
    await act('mytab', 1);
    await act('friendTab', 0);
    await act('accept', 2);
    await page.check('[name=time]');
    await submit('accept');
    await close();
    await go(1, 2);
    await act('selectFriend', 2);
    assert.equal(await page.locator('.tabletime').count(), 2);
    await go(1, 3);
    await act('note');
    await set('note', 'title', '임시노트');
    await set('note', 'text', '테스트 본문');
    await act('draft');
    await close();
    await act('readNote');
    await act('editNote');
    await submit('note');
    await page.reload();
    await go(1, 3);
    await expect('임시노트');
    await act('home');
    await act('day', 10);
    await act('timeline');
    await act('tab-time', 0);
    await set('event', 'text', '스터디 테스트');
    await submit('event');
    await expect('스터디 테스트');
    await go(4, 4);
    await act('preset', 1, 'dialog[open]');
    await check('alerts');
    console.log('notes, calendar, friends OK');
    await act('my');
    await act('photo');
    const img = await page.evaluate(() => document.createElement('canvas').toDataURL().split(',')[1]);
    await page.setInputFiles('input[name=picture]', {
      name: 'test.png',
      mimeType: 'image/png',
      buffer: Buffer.from(img, 'base64'),
    });
    await submit('photo');
    await page.waitForFunction(() => document.querySelector('dialog .face')?.naturalWidth === 160);
    await close();
    await go(2, 1);
    for (let j = 0; j < 6; j++) {
      await act('tab-an', j);
      await check('analytics ' + j);
      if (j === 4) {
        await act('topic', 2);
        await act('discussionWord', 1);
        await expect('토론 관련 발언');
      }
    }
    await go(1, 7);
    await act('question');
    await set('question', 'title', '질문 제목');
    await set('question', 'text', '질문 내용');
    await submit('question');
    await act('readQ');
    for (const k of ['answer', 'comment']) {
      await set(k, 'text', '답변 ' + k);
      await submit(k);
      await expect('답변 ' + k, 'dialog[open]');
    }
    await close();
    await go(1, 6);
    await page.selectOption('#programState', '신청 중');
    await page.selectOption('#programType', { index: 1 });
    await act('searchProgram');
    await check('program filters');
    await act('post');
    await act('star');
    await close();
    await go(1, 5);
    await act('sim', 1);
    await act('rec', 1);
    await act('rec', 2);
    await act('sim', 2);
    await submit('conditions');
    await act('simAdd');
    await page.fill('#query', 'R010019');
    await close();
    await act('chat');
    await act('ask');
    await act('favorite');
    await act('botTab', 1);
    await close();
    await check('chat');
    console.log('photo, analytics, Q&A, chat OK');
    await go(3, 3);
    await act('valueStep', 0);
    await set('step', 'text', '계획과 도전');
    await submit('step');
    await expect('1건');
    await go(3, 4);
    await page.selectOption('#period', '1');
    await expect('60건');
    for (const n of [1, 2, 0]) {
      await act('tab-survey', n);
      await check('survey' + n);
    }
    await act('tab-jobs', 1);
    await expect('공시 수치 미연동');
    await go(3, 0);
    await act('quickRecord', '수상');
    assert.equal(await page.inputValue('[name=kind]'), '수상');
    await close();
    await go(3, 1);
    await act('tab-profileView', 1);
    await expect('동아리실습');
    await go(4, 1);
    assert.equal(await page.locator('.noticeBoards>.panel').count(), 4);
    await act('boardMore', 0);
    await act('boardMore', '');
    await go(4, 2);
    assert.equal(await page.locator('.noticeBoards>.panel').count(), 6);
    await act('boardMore', 1);
    await expect('주거정보');
    await go(4, 3);
    await page.selectOption('#job', { index: 1 });
    await check('채용');
    await act('channel', 9);
    await set('channel', 'words', '기획');
    await submit('channel');
    await page.check('[name=mine]');
    await check('관심어');
    await go(4, 0);
    await act('tab-alertKind', 1);
    await check('유형별 알림');
    await act('tab-alerts', 1);
    await set('msg', 'text', '면담 희망');
    await submit('msg');
    await expect('면담 희망');
    await go(1, 4);
    await act('bookInfo');
    await expect('가상 교재', 'dialog[open]');
    await close();
    await act('editBook');
    await set('book', 'text', '자료구조 교재');
    await submit('book');
    await expect('자료구조 교재');
    await go(0, 1);
    await act('tab-inc', 1);
    await act('tab-grad', 1);
    await expect('전공기초');
    await act('audit', 0);
    await close();
    await act('bucket', 4);
    await expect('자료구조', 'dialog[open]');
    await close();
    await go(0, 2);
    const paths = await page.evaluate(() => tracks.filter((t) => !pathOf.get(t)?.u));
    assert.deepEqual(paths, []);
    await page.selectOption('#college', { index: 0 });
    await act('mapSearch');
    await close();
    await act('selectedMap');
    await act('mapTab', 1);
    const pool = await page.evaluate(() => tracks.map((t) => [t, DB[t].college, DB[t].dept]));
    const openMenu = async () => {
      await page.locator('dialog.sheet .trackTrigger').click();
      await page.locator('.trackMenu:popover-open input').waitFor();
    };
    await openMenu();
    const searchTrack = page.locator('.trackMenu:popover-open input');
    await searchTrack.fill('없는 트랙');
    await expect('검색 결과가 없습니다', '.trackMenu:popover-open');
    await searchTrack.fill('전자트랙');
    await searchTrack.press('Enter');
    await expect('기계전자공학부', 'dialog.sheet .trackTrigger');
    await openMenu();
    assert.deepEqual(await page.locator('.trackMenu:popover-open h4').allTextContents(), [
      '컴퓨터공학부',
      '기계전자공학부',
      '산업시스템공학부',
    ]);
    assert.equal(await page.locator('.trackMenu:popover-open [data-track]').count(), 10);
    await page.keyboard.press('Escape');
    assert(await page.locator('.sheet[open]').count());
    for (const [t, college, dept] of pool) {
      await openMenu();
      await page.locator('.trackMenu:popover-open [data-college="' + college + '"]').click();
      const target = page.locator('.trackMenu:popover-open [data-track="' + t + '"]');
      const group = await target.evaluate((el) => el.closest('section').querySelector('h4').textContent);
      assert.equal(group, dept === '(학과)' ? '학과·독립 트랙' : dept);
      await target.click();
      await expect(t, '.sheet .trackTrigger');
      await expect(t, '.sheet .aiList');
      await check('track ' + t);
    }
    await page.setViewportSize({ width: 390, height: 790 });
    await openMenu();
    await searchTrack.fill('디자인학부');
    const menuBox = await page.locator('.trackMenu:popover-open').boundingBox();
    assert(
      menuBox.x >= 0 &&
        menuBox.x + menuBox.width <= 390 &&
        menuBox.y >= 0 &&
        menuBox.y + menuBox.height <= 790,
    );
    await searchTrack.press('ArrowDown');
    await page.keyboard.press('Enter');
    await expect('ICT디자인학부', '.sheet .trackTrigger');
    await page.setViewportSize({ width: 1440, height: 900 });
    console.log('value, survey, job, notice, book, grades and ' + pool.length + ' tracks OK');
    await page.keyboard.press('Escape');
    await act('my');
    await act('logout');
    await expect('가상 학생 로그인');
    await submit('login');
    await check('login again');
    await go(3, 2);
    await expect('인턴 지원');
    await act('my');
    await act('mytab', 2);
    await act('account', 'design');
    await go(0);
    await act('browse', 'local');
    await act('browse', 'saved', '.sheet');
    await expect('찜한 트랙이 없어요', '.sheet');
    await act('closeDiscovery');
    await act('ai', 4);
    await expect('맞춤 추천', '.sheet');
    await page.keyboard.press('Escape');
    await go(3, 2);
    assert(!(await page.innerText('main')).includes('인턴 지원'));
    await go(0, 1);
    await act('tab-grad', 1);
    await expect('미디어디자인');
    await check('design graduation');
    await act('audit', 1);
    await close();
    await go(1, 3);
    await page.selectOption('#noteTerm', '0');
    await act('note', undefined, '.noteCards');
    await set('note', 'title', '1학년 노트');
    await set('note', 'text', '지난 수업');
    await submit('note');
    await expect('1학년 노트');
    await page.selectOption('#noteTerm', '3');
    assert(!(await page.innerText('main')).includes('1학년 노트'));
    await go(3, 2);
    await act('newReport');
    await set('report', 'title', '디자인 이력서');
    await act('reportNone', 1);
    await page.uncheck('[name=field][value="0"]');
    await submit('report');
    await act('preview');
    assert(!(await page.innerText('.resume')).includes('한유진'));
    assert.equal(await page.locator('.resume tbody tr').count(), 0);
    await close();
    await act('my');
    await act('mytab', 2);
    await act('account', 'first');
    await go(2);
    await act('tab-metric', 7);
    await page.selectOption('#week', '9');
    await expect('9주차 · 게시글');
    await go(1, 5);
    await page.selectOption('#semester', '2');
    await act('restoreSim');
    await expect('자료구조');
    await act('conditions');
    await page.locator('[name=off]').evaluateAll((arr) => arr.forEach((el) => el.click()));
    await submit('conditions');
    assert.equal(await page.locator('[data-a=apply]').count(), 0);
    await act('conditions');
    await page.locator('[name=off]').evaluateAll((arr) => arr.forEach((el) => el.click()));
    await submit('conditions');
    assert.equal(await page.locator('[data-a=apply]').count(), 1);
    await go(1, 6);
    await act('tab-catalog', 1);
    await page.selectOption('#semester', '3');
    const bagTest = await page.evaluate(() => {
      const codes = Array.from(catalog.keys()).filter(
        (code) => optionsFor(code).some((r) => r.slots) && !used(code),
      );
      for (const code of codes) {
        if (bag().length === 10) break;
        addBag(code);
      }
      const spare = codes.find((c) => bag().every((v) => v !== c && !equivalent(c, v)));
      return [bag().length, addBag(spare), bag().length];
    });
    assert.equal(bagTest[0], 10);
    assert.match(bagTest[1], /10개/);
    assert.equal(bagTest[2], 10);
    console.log('retention, isolation, chart, weekday exclusion and basket cap OK');
    for (const width of [1280, 1024, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await act('home');
      await check('home' + width);
      await act('browse', 'local', '.discoHome');
      await act('trackDetail', web, '.sheet');
      if (!(await page.locator('.partnerBlock[open]').count()))
        await page.locator('.partnerBlock summary').click();
      await act('comparePair', mobile);
      assert(
        await page.locator('.explorer').evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
        'explorer overflow ' + width,
      );
      await act('closeDiscovery');
      for (const [idx, cnt] of [4, 8, 2, 5, 5].entries())
        for (let k = 0; k < cnt; k++) {
          await page.locator('header .fly [data-v="' + idx + ',' + k + '"]').evaluate((e) => e.click());
          await check(width + ' ' + idx + ',' + k);
        }
      console.log(width + ' OK');
    }
  } catch (e) {
    console.log((await page.locator('dialog[open],main').allInnerTexts()).map((t) => t.slice(0, 210)));
    throw e;
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
