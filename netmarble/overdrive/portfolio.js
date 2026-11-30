// Interactions for the overdrive weapon proposal. The manuscript lives in index.html,
// the battle replays in sim-data.js (scripts/overdrive-weapon-compare.py).
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Theme */
const themeButton = document.getElementById('theme');
const SUN = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.4M12 19.1v2.4M2.5 12h2.4M19.1 12h2.4M5.3 5.3l1.7 1.7M17 17l1.7 1.7M5.3 18.7 7 17M17 7l1.7-1.7"/></svg>';
const MOON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.6A8 8 0 0 1 9.4 4a8 8 0 1 0 10.6 10.6Z"/></svg>';
function setTheme(t) {
  document.body.dataset.theme = t;
  const dark = t === 'dark';
  themeButton.innerHTML = (dark ? SUN : MOON) + '<span>' + (dark ? '화이트 모드' : '다크 모드') + '</span>';
  themeButton.setAttribute('aria-label', dark ? '화이트 모드로 바꾸기' : '다크 모드로 바꾸기');
  try { localStorage.setItem('od-plan-color', t); } catch {}
}
try { setTheme(localStorage.getItem('od-plan-color') || 'light'); } catch { setTheme('light'); }
themeButton.onclick = () => setTheme(document.body.dataset.theme === 'dark' ? 'light' : 'dark');

/* Image zoom */
const zoom = document.getElementById('zoom');
zoom.querySelector('.close').onclick = () => zoom.close();
zoom.addEventListener('click', e => {
  if (e.target !== zoom) return;
  const r = zoom.getBoundingClientRect();
  if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) zoom.close();
});
document.addEventListener('click', e => {
  const btn = e.target.closest('.image-zoom');
  if (!btn || btn.closest('.carousel-card:not(.centered)')) return;
  const src = btn.querySelector('img'), im = zoom.querySelector('img');
  im.src = src.src; im.alt = src.alt; zoom.showModal();
});

/* Grade cards */
const gradeCards = [
  ['C', 231, 21, 0], ['B', 313, 20, 0.5], ['A', 407, 19, 1], ['S', 530, 18, 1.5]
].map(([g, atk, sec, grace]) => ({
  title: g + '등급',
  src: 'media/tooltip-' + g + '.png',
  alt: g + '등급 필연의 인과율, 공격력 ' + atk + '. 봉인부진 스킬이 최대 2회까지 충전되는 스택형 스킬로 변경됩니다. 봉인부진의 생성 범위가 30% 감소하는 대신, 재사용 대기시간이 ' + sec + '초로 감소합니다. 환수부 스킬로 두목시니 소환 시, 현재 충전 중인 봉인부진 1스택의 재사용 대기시간이 즉시 초기화됩니다. 봉인부진이 중첩 설치되더라도 공격력 감소 디버프와 환수부 재사용 대기시간 감소 배율(2배)은 중복 적용되지 않습니다.' + (grace ? ' 봉인부진을 벗어난 대상에게도 환수부 재사용 대기시간 감소 배율(2배)이 ' + grace + '초 동안 유지됩니다.' : '')
}));
// Existing weapon: crops of the real in-game weapon panel (recording E, hunter weapon crafting).
const oldCards = [
  ['C', 252, '공격력이 증가합니다. 봉인부진 적중 시 대상의 공격력이 감소합니다. 폭풍부 적중 시 보통 확률로 대상에게 악몽 효과를 적용합니다.'],
  ['B', 341, '공격력이 더욱 증가합니다. 봉인부진 적중 시 대상의 공격력이 더욱 감소합니다. 폭풍부 적중 시 높은 확률로 대상에게 악몽 효과를 적용합니다.'],
  ['A', 443, '공격력이 크게 증가합니다. 봉인부진 적중 시 대상의 공격력이 크게 감소합니다. 폭풍부 적중 시 높은 확률로 대상에게 악몽 효과를 적용합니다.'],
  ['S', 577, '공격력이 매우 크게 증가합니다. 봉인부진 적중 시 대상의 공격력이 매우 크게 감소합니다. 폭풍부 적중 시 매우 높은 확률로 대상에게 악몽 효과를 적용합니다.']
].map(([g, atk, text]) => ({ title: g + '등급', src: 'media/old-tooltip-' + g + '.jpg', alt: g + '등급 논리적 타당성, 공격력 ' + atk + '. ' + text }));
function carousel(box, items, label) {
  const count = items.length, pad = 2;
  const slots = Array.from({ length: count + 2 * pad }, (_, slot) => {
    const n = ((slot - pad) % count + count) % count, it = items[n];
    return `<div class="carousel-card" data-index="${n}" data-copy="${slot < pad || slot >= pad + count}"><figure><button class="image-zoom" type="button" aria-label="${esc(it.title)} 카드 확대"><img src="${esc(it.src)}" alt="${esc(it.alt)}" loading="lazy"></button></figure></div>`;
  });
  box.innerHTML = `<div class="media-carousel" role="region" aria-label="${esc(label)}"><div class="carousel-stage"><button type="button" class="carousel-arrow prev" data-step="-1" aria-label="이전 등급"></button><div class="carousel-track" tabindex="0" aria-label="등급 카드 가로 탐색">${slots.join('')}</div><button type="button" class="carousel-arrow next" data-step="1" aria-label="다음 등급"></button></div><p class="ref-caption carousel-caption" aria-live="polite"></p></div>`;
  const track = box.querySelector('.carousel-track'), cards = [...track.children];
  let active = -1, target = null, lastWheel = -Infinity, width = 0;
  function paint(slot) {
    if (active === slot) return;
    active = slot;
    cards.forEach((card, i) => {
      card.classList.toggle('centered', i === slot);
      card.setAttribute('aria-hidden', String(i !== slot));
      card.querySelectorAll('button').forEach(b => b.tabIndex = i === slot ? 0 : -1);
    });
    box.querySelector('.carousel-caption').textContent = items[Number(cards[slot].dataset.index)].title;
  }
  function center(slot, behavior = 'instant') {
    const card = cards[slot];
    track.scrollTo({ left: card.offsetLeft + (card.offsetWidth - track.clientWidth) / 2, behavior });
  }
  function move(slot) {
    target = Math.max(0, Math.min(cards.length - 1, slot));
    center(target, reduceMotion() ? 'instant' : 'smooth');
  }
  const step = d => move((target ?? active) + d);
  function align() { width = track.clientWidth; if (width) center(target ?? active); }
  track.onscroll = () => {
    if (!track.clientWidth) return;
    if (track.clientWidth !== width) { align(); return; }
    const pitch = cards[1].offsetLeft - cards[0].offsetLeft;
    const x = track.scrollLeft + (track.clientWidth - cards[0].offsetWidth) / 2 - cards[0].offsetLeft;
    paint(Math.max(0, Math.min(cards.length - 1, Math.round(x / pitch))));
  };
  track.onscrollend = () => {
    target = null;
    if (cards[active]?.dataset.copy === 'true') { const s = pad + Number(cards[active].dataset.index); paint(s); center(s); }
  };
  paint(pad); align();
  new ResizeObserver(align).observe(track);
  box.querySelectorAll('[data-step]').forEach(b => b.onclick = () => step(Number(b.dataset.step)));
  track.addEventListener('click', e => {
    const slot = cards.indexOf(e.target.closest('.carousel-card'));
    if (slot >= 0 && slot !== active) { e.preventDefault(); e.stopPropagation(); move(slot); }
  }, true);
  track.addEventListener('wheel', e => {
    if (e.ctrlKey || e.shiftKey || Math.abs(e.deltaX) >= Math.abs(e.deltaY)) return;
    e.preventDefault();
    const now = performance.now();
    if (now - lastWheel > 140) step(Math.sign(e.deltaY));
    lastWheel = now;
  }, { passive: false });
  box.onkeydown = e => {
    if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
    e.preventDefault(); step(e.key === 'ArrowLeft' ? -1 : 1);
  };
}
carousel(document.getElementById('gear'), gradeCards, "'필연의 인과율' 등급별 카드");
carousel(document.getElementById('gear-old'), oldCards, "'논리적 타당성' 등급별 카드");

/* Chapter menu */
const chapters = [...document.querySelectorAll('.chapter')], menu = [...document.querySelectorAll('.chapnav a')];
let menuFrame = 0;
function markMenu() {
  menuFrame = 0;
  let chosen = 0;
  chapters.forEach((s, i) => { if (s.getBoundingClientRect().top <= innerHeight * .35) chosen = i; });
  menu.forEach((a, i) => i === chosen ? a.setAttribute('aria-current', 'location') : a.removeAttribute('aria-current'));
  const nav = menu[chosen].parentNode;
  if (nav.scrollWidth > nav.clientWidth) {
    const a = menu[chosen], offset = a.offsetLeft - nav.offsetLeft;
    if (offset < nav.scrollLeft || offset + a.offsetWidth > nav.scrollLeft + nav.clientWidth) nav.scrollLeft = offset - 12;
  }
}
addEventListener('scroll', () => { if (!menuFrame) menuFrame = requestAnimationFrame(markMenu); }, { passive: true });
addEventListener('resize', markMenu);
markMenu();

/* Recorded summon timing: two recordings on one clock */
(() => {
  const box = document.getElementById('summon-timing');
  const clock = box.querySelector('#clock'), play = box.querySelector('#timing-play');
  const lanes = [...box.querySelectorAll('.summon-lane')], clips = [...box.querySelectorAll('video')];
  let lead = null;
  function show() {
    const s = Number(clock.value), words = [];
    box.querySelector('#elapsed').textContent = s + '초';
    for (const lane of lanes) {
      const track = lane.querySelector('.summon-track');
      let n = 0;
      for (const li of track.children) { const hit = Number(li.dataset.at) <= s; li.classList.toggle('reached', hit); if (hit) n++; }
      track.style.setProperty('--elapsed', s / Number(clock.max) * 100 + '%');
      lane.querySelector('.lane-label b').textContent = n + '회';
      words.push(lane.querySelector('strong').textContent + ' ' + n + '회');
    }
    clock.setAttribute('aria-valuetext', s + '초, ' + words.join(', '));
  }
  const seekClip = (v, s) => { if (Number.isFinite(v.duration)) v.currentTime = Math.min(s, v.duration); };
  function stop() { lead = null; clips.forEach(v => v.pause()); play.textContent = '비교 영상 재생'; }
  function scrub() { stop(); clips.forEach(v => seekClip(v, Number(clock.value))); show(); }
  for (const clip of clips) {
    const ready = () => { seekClip(clip, Number(clock.value)); play.hidden = !clips.every(v => Number.isFinite(v.duration)); };
    clip.addEventListener('loadedmetadata', ready);
    if (clip.readyState >= 1) ready();
    clip.addEventListener('timeupdate', () => {
      if (lead !== clip) return;
      const t = clip.currentTime;
      clock.value = Math.min(t, Number(clock.max)).toFixed(1); show();
      if (t >= Number(clock.max)) { stop(); return; }
      for (const o of clips) if (o !== clip && Math.abs(o.currentTime - Math.min(t, o.duration)) > .2) seekClip(o, t);
    });
    clip.addEventListener('ended', () => { if (lead === clip) stop(); });
  }
  play.onclick = async () => {
    if (lead) { stop(); return; }
    const longest = clips.reduce((a, b) => a.duration >= b.duration ? a : b);
    if (Number(clock.value) >= Math.min(Number(clock.max), longest.duration)) clock.value = 0;
    scrub(); lead = longest; play.textContent = '일시 정지';
    try { await Promise.all(clips.filter(v => v.currentTime < v.duration).map(v => v.play())); }
    catch { if (lead === longest) stop(); }
  };
  clock.oninput = scrub;
  show();
})();

/* Weapon comparison on a shared boss route */
(() => {
  const root = document.getElementById('sim'), data = window.SIM;
  if (!root || !data) return;
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const CHARGE = { C: 21, B: 20, A: 19, S: 18 };
  const LIFE = 15, ORDER = ['golem', 'snake-turn', 'snake-stop'];
  const TITLE = { golem: '골렘 도약', 'snake-turn': '뱀 가장자리 왕복', 'snake-stop': '뱀 연속 이동' };
  // Floor positions drawn in the replay (percent of the arena). Only the order and
  // timing of the stops come from the recording; the layout is illustrative.
  const PLACES = {
    golem: { A:[40,57], B:[61,45], C:[77,60], D:[60,68], E:[41,47], F:[60,39], G:[78,46], H:[46,64], I:[66,55], J:[51,43] },
    'snake-turn': { '시작점':[58,55], '왼쪽':[34,52], '문 앞':[67,39], '돌출 지점':[79,55], '전방':[47,61], '기둥 옆':[39,39] },
    'snake-stop': { '시작점':[39,59], '기둥 앞':[57,43], '기둥 옆':[76,48], '두 번째 장판 앞쪽':[67,61], '두 번째 장판 중앙':[52,57], '철로 옆':[37,42], '철로 안쪽':[54,36], '철로 앞쪽':[71,41], '외곽':[80,62], '외곽 전방':[58,67] }
  };
  const sec = n => n.toFixed(2) + '초';
  let scene = 'golem', grade = 'C', frame = 0, startT = 0, startStamp = 0;
  const time = $('[data-time]'), playBtn = $('[data-play]'), speed = $('[data-speed]');
  const weapons = {
    old: { slots: 1, charge: () => 22, size: 1, run: () => data[scene].old },
    new: { slots: 2, charge: () => CHARGE[grade], size: Math.sqrt(.7), run: () => data[scene].new[grade] }
  };
  for (const [key, w] of Object.entries(weapons)) {
    w.col = root.querySelector(`.arena-col[data-weapon="${key}"]`);
    w.fields = [0, 1].map(() => { const i = document.createElement('i'); i.style.setProperty('--size', w.size); w.col.querySelector('.arena-fields').append(i); return i; });
    w.row = root.querySelector(`.tl-row[data-weapon="${key}"]`);
  }
  const fourth = r => r.casts[3];
  const endOf = () => Math.max(fourth(weapons.old.run()), fourth(weapons.new.run()));
  const video = () => root.querySelector(`[data-route="${scene}"]`);

  function stacksAt(w, r, t) {
    // Charges refill one after another; the fourth summon happens at the end of the replay.
    let pending = [];
    for (const [at] of r.installs) {
      if (at > t) break;
      pending = pending.filter(end => end > at);
      const begin = pending.length ? pending[pending.length - 1] : at;
      pending.push(begin + w.charge());
    }
    return w.slots - pending.filter(end => end > t).length;
  }
  function bossAt(t) {
    const moves = data[scene].moves, places = PLACES[scene];
    const i = moves.findLastIndex(([at]) => at <= t), [at, zone] = moves[i];
    if (zone) return places[zone];
    const from = places[moves[i - 1][1]], next = moves[i + 1];
    if (!next) return from;
    const to = places[next[1]], k = Math.min(1, (t - at) / (next[0] - at));
    const p = [from[0] + (to[0] - from[0]) * k, from[1] + (to[1] - from[1]) * k];
    if (scene === 'golem') p[1] -= 8 * Math.sin(Math.PI * k);
    return p;
  }
  const place = (el, [x, y]) => { el.style.left = x + '%'; el.style.top = y + '%'; };

  function drawArena(w, t) {
    const r = w.run(), end = fourth(r), done = t >= end - .001, at = Math.min(t, end);
    const col = w.col;
    place(col.querySelector('.boss'), bossAt(t));
    col.querySelector('.boss').classList.toggle('golem', scene === 'golem');
    const live = r.installs.filter(([when]) => when <= at && at < when + LIFE);
    w.fields.forEach((el, i) => {
      el.hidden = !live[i];
      if (!live[i]) return;
      place(el, PLACES[scene][live[i][1]]);
      const age = at - live[i][0];
      el.style.opacity = String(Math.min(1, .7 + age * 2, .4 + (LIFE - age)));
    });
    const n = r.casts.findLastIndex(c => c <= at + .001), last = r.casts[n], since = at - last;
    const hit = r.accel.some(([a, b]) => a <= at && at < b);
    const bonus = r.accel.reduce((s, [a, b]) => s + Math.max(0, Math.min(b, at) - Math.max(a, last)), 0);
    const summon = col.querySelector('.summon');
    summon.classList.toggle('commander', done);
    summon.hidden = since > 2.5 && !done;
    const od = r.od.some(o => o <= at + .001 && at - o < 2.2);
    col.querySelector('[data-flash]').textContent = done ? "'두목시니' 소환, '오버 드라이브' 사용" : od ? "'어둑시니' 소환, '오버 드라이브' 사용" : since < 1.6 ? "'어둑시니' 소환" : '';
    const lingering = (r.linger || []).some(([a, b]) => a <= at && at < b);
    col.querySelector('[data-accel]').textContent = done ? '네 번째 소환 완료' : lingering ? '이탈 후 가속 유지' : hit ? '장판 적중, 2배 가속' : '가속 없음';
    col.querySelector('[data-accel]').classList.toggle('on', hit && !done);
    const left = stacksAt(w, r, at);
    col.querySelector('[data-stacks]').innerHTML = '스택 ' + Array.from({ length: w.slots }, (_, i) => `<i class="pip${i < left ? ' full' : ''}"></i>`).join('');
    col.querySelector('[data-stacks]').setAttribute('aria-label', "'봉인부진' 스택 " + left + '개');
    col.querySelector('[data-cooldown]').textContent = done ? '사용 완료' : Math.max(0, 30 - since - bonus).toFixed(1) + '초';
    col.querySelector('[data-count]').textContent = '누적 소환 ' + (n + 1) + '회';
  }
  function draw() {
    const t = time.valueAsNumber, end = endOf();
    drawArena(weapons.old, t); drawArena(weapons.new, t);
    $('[data-clock]').textContent = sec(t) + ' / ' + sec(end);
    time.setAttribute('aria-valuetext', sec(t));
    for (const w of Object.values(weapons)) w.row.querySelector('.tl-head').style.left = Math.min(100, 100 * t / end) + '%';
  }

  function wallOffset(t) {
    return t + data[scene].jumps.reduce((s, [at, len]) => s + (at <= t ? len : 0), 0);
  }
  function syncVideo(force) {
    const v = video();
    if (!Number.isFinite(v.duration)) return;
    const want = Math.min(v.duration, wallOffset(time.valueAsNumber));
    if (force || Math.abs(v.currentTime - want) > .35) v.currentTime = want;
  }
  function pause() {
    cancelAnimationFrame(frame); frame = 0;
    video().pause();
    playBtn.textContent = time.valueAsNumber >= Number(time.max) ? '다시 재생' : '재생';
  }
  function tick(stamp) {
    const t = Math.min(startT + (stamp - startStamp) * Number(speed.value) / 1000, Number(time.max));
    time.value = String(t); draw(); syncVideo(false);
    if (t >= Number(time.max)) { pause(); return; }
    frame = requestAnimationFrame(tick);
  }
  playBtn.onclick = () => {
    if (frame) { pause(); return; }
    if (time.valueAsNumber >= Number(time.max)) time.value = '0';
    startT = time.valueAsNumber; startStamp = performance.now();
    playBtn.textContent = '일시 정지';
    const v = video();
    v.playbackRate = Number(speed.value);
    syncVideo(true);
    v.play().catch(() => {});
    frame = requestAnimationFrame(tick);
  };
  speed.onchange = () => { startT = time.valueAsNumber; startStamp = performance.now(); video().playbackRate = Number(speed.value); };
  time.oninput = () => { pause(); draw(); syncVideo(true); };
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  function timeline() {
    const end = endOf();
    for (const w of Object.values(weapons)) {
      const r = w.run(), pct = v => (100 * v / end) + '%';
      const span = cls => ([a, b]) => {
        const i = document.createElement('i'); i.className = cls; i.style.left = pct(a); i.style.width = pct(b - a); return i;
      };
      w.row.querySelector('.tl-accel').replaceChildren(...r.accel.map(span('')), ...(r.linger || []).map(span('linger')));
      const marks = [
        ...r.installs.map(([at]) => `<i class="mk seal" style="left:${pct(at)}" title="'봉인부진' 설치 ${sec(at)}"></i>`),
        ...r.casts.map((at, i) => `<i class="mk cast" style="left:${pct(at)}" title="${i + 1}번째 '환수부' ${sec(at)}">${i + 1}</i>`),
        ...r.od.map(at => `<i class="mk od" style="left:${pct(at)}" title="'오버 드라이브' 사용 ${sec(at)}"></i>`)
      ];
      w.row.querySelector('.tl-marks').innerHTML = marks.join('');
      w.row.querySelector('.tl-end').textContent = sec(fourth(r));
    }
    $('[data-axis-end]').textContent = sec(end);
  }
  function table() {
    const body = document.querySelector('.result-table:not(.all-grades) tbody');
    body.innerHTML = ORDER.map(key => {
      const o = data[key].old, n = data[key].new[grade];
      const d = fourth(o) - fourth(n);
      return `<tr${key === scene ? ' class="current"' : ''}><th scope="row">${TITLE[key]}</th><td>${sec(fourth(o))}</td><td>${sec(fourth(n))}</td><td>${sec(o.gain)}</td><td>${sec(n.gain)}</td><td class="delta">${d.toFixed(2)}초</td></tr>`;
    }).join('');
    document.querySelector('[data-table-caption]').textContent = "'필연의 인과율' " + grade + "등급 기준, 첫 '환수부' 사용이 0초, 네 번째 '환수부'에서 '두목시니' 소환";
  }
  function update() {
    const end = endOf();
    time.max = String(end);
    if (time.valueAsNumber > end) time.value = String(end);
    timeline(); table(); pause(); draw();
  }
  function switchScene(key) {
    pause(); video().pause();
    scene = key;
    $$('[data-route]').forEach(v => { v.hidden = v.dataset.route !== key; if (!v.hidden && v.preload === 'none') v.preload = 'metadata'; });
    $$('[data-scene]').forEach(b => { const on = b.dataset.scene === key; b.setAttribute('aria-selected', String(on)); b.tabIndex = on ? 0 : -1; });
    time.value = '0';
    update(); syncVideo(true);
  }
  for (const v of $$('[data-route]')) v.addEventListener('loadedmetadata', () => { if (v === video()) syncVideo(true); });
  $$('[data-scene]').forEach((b, i, tabs) => {
    b.onclick = () => switchScene(b.dataset.scene);
    b.onkeydown = e => {
      const dest = { ArrowLeft: (i + tabs.length - 1) % tabs.length, ArrowRight: (i + 1) % tabs.length, Home: 0, End: tabs.length - 1 }[e.key];
      if (dest === undefined) return;
      e.preventDefault(); tabs[dest].click(); tabs[dest].focus();
    };
  });
  $('[data-grade]').onchange = e => { grade = e.target.value; update(); };
  switchScene(scene);
})();
