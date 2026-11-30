// 웹 원고는 그대로 두고, PDF에서는 고정된 글/자료 두 열로 의미 단위마다 쪽을 만든다.
(function () {
  if (!/[?&]print=1\b/.test(location.search)) return;
  const q = (s, r = document) => r.querySelector(s);
  const qa = (s, r = document) => [...r.querySelectorAll(s)];
  // 공용 PDF 생성기는 article 수로 쪽을 세므로 숨겨 둔 웹 사례는 div로 구별한다.
  qa('body article').forEach(n=>{
    const d=document.createElement('div');
    for(const a of n.attributes)d.setAttribute(a.name,a.value);
    d.append(...n.childNodes);n.replaceWith(d);
  });
  const W = 1123, H = 794, URL = 'https://mohodu.github.io/netmarble/overdrive/';
  const S = window.SIM;
  const NAME = {golem:'골렘 도약','snake-turn':'뱀 가장자리 왕복','snake-stop':'뱀 연속 이동'};
  const sec = n => n.toFixed(2) + '초';
  const el = (tag, cls, children = []) => {
    const n = document.createElement(tag); n.className = cls;
    for (const c of children.filter(Boolean)) n.append(c);
    return n;
  };
  const txt = (tag, text, cls = '') => { const n = el(tag, cls); n.textContent = text; return n; };
  const sourceParagraphs = new Set();
  const usedParagraphs = new Set();
  qa('main > .chapter p').filter(p => !p.closest('.ref,.identity,.scenario,.callout,.web-only,.print-only') && !p.matches('.web-only,.print-only')).forEach(p => sourceParagraphs.add(p));
  const copy = n => {
    if (!n) throw Error('PDF 원고 참조가 없습니다.');
    if (sourceParagraphs.has(n)) {
      if (usedParagraphs.has(n)) throw Error('PDF 본문 중복: ' + n.textContent.slice(0,40));
      usedParagraphs.add(n);
    }
    const out = n.cloneNode(true);
    qa('.web-only', out).forEach(x => x.remove());
    [out, ...qa('[id],.print-only',out)].forEach(x => {x.removeAttribute('id');x.classList.remove('print-only');});
    qa('.image-zoom',out).forEach(b => b.replaceWith(...b.childNodes));
    qa('br.wide',out).forEach(b => b.replaceWith(' '));
    // 영상은 자동 poster 변환하지 않는다. 각 영상의 핵심/과정을 아래 쪽 구성에서 명시한다.
    if (out.matches('video') || q('video',out)) throw Error('영상의 PDF 대체를 지정해야 합니다.');
    qa('img',out).forEach(i => i.loading = 'eager');
    qa('.summon-track',out).forEach(track=>{track.style.setProperty('--elapsed','100%');qa('li',track).forEach(li=>li.classList.add('reached'));});
    return out;
  };
  const copies = nodes => nodes.map(copy);
  const paras = parent => [...parent.children].filter(n => n.matches('p:not(.web-only):not(.print-only)'));
  const chunks = id => {
    const ch = q('#'+id), list = []; let current;
    for (const n of ch.children) {
      if (n.matches('.chapterhead')) continue;
      if (n.matches('h3')) {current = {head:n,nodes:[]};list.push(current);continue;}
      if (current) current.nodes.push(n);
    }
    return list;
  };
  const pof = b => b.nodes.filter(n => n.matches('p:not(.web-only):not(.print-only)'));
  const info = id => ({no:q('#'+id+' .chapterhead>span').textContent,name:q('#'+id+' .chapterhead h2').textContent});
  const media = (src, alt) => {const i = el('img','');i.src=src;i.alt=alt;i.loading='eager';return i;};
  const reference = (title, nodes, cls='') => el('div','ref pdf-reference '+cls,[txt('p',title,'ref-title'),...nodes]);
  const filmstrip = (title, frames, note) => reference(title,[
    el('div','pdf-frames',frames.map(([src,time,alt]) => el('figure','', [media(src,alt),txt('figcaption',time)]))),
    txt('p',note,'ref-caption')
  ],'filmstrip');
  const table = (headers, rows, cls='') => el('table',cls,[
    el('thead','',[el('tr','',headers.map(h => txt('th',h)))]),
    el('tbody','',rows.map(row => el('tr','',row.map((v,i) => txt(i?'td':'th',v)))))
  ]);
  const ruleRows = rows => el('div','pdf-rules',rows.map(([a,b])=>el('div','pdf-rule',[txt('b',a),txt('span',b)])));

  // PDF에서 모든 설명 쪽은 동일한 380px 글 / 595px 자료 / 36px 간격을 쓴다.
  document.documentElement.classList.add('paged');
  document.body.dataset.theme = 'light';
  const style = el('style','');
  style.textContent = `
@page{size:1123px 794px;margin:0}
html.paged,html.paged body{margin:0;background:#fff}
html.paged *,html.paged *::before,html.paged *::after{box-sizing:border-box;transition:none!important;animation:none!important}
html.paged body>:not(.pages){display:none!important}
.pg{position:relative;width:1123px;height:794px;overflow:hidden;background:var(--bg);color:var(--ink);break-after:page;page-break-after:always}
.pdf-head{position:absolute;left:56px;right:56px;top:40px;height:80px;display:flex;align-items:center;gap:18px;border-bottom:1px solid var(--line);padding-bottom:14px}
.pdf-head .chapter-number{font-size:23px;font-weight:650;line-height:1;color:var(--vio)}
.pdf-head h2{font-size:22px;line-height:1.3;font-weight:740;margin:0}
.chapter-start .pdf-head{border-top:4px solid var(--vio);border-bottom:0;border-radius:10px;background:var(--wash);padding:12px 20px}
.chapter-start .chapter-number{font-size:40px;font-weight:750}
.chapter-start .pdf-head h2{font-size:30px}
.pg-in{position:absolute;left:56px;right:56px;top:144px;height:590px;display:flex;align-items:center}
.pdf-spread{display:grid;grid-template-columns:380px 595px;gap:36px;width:1011px;align-items:start}
.pdf-stack{display:flex;flex-direction:column;gap:28px;width:1011px}
.pdf-text,.pdf-evidence{min-width:0;display:flex;flex-direction:column;gap:14px}
.pg h3{font-size:23px;line-height:1.4;margin:0 0 6px;font-weight:740}
.pg p{font-size:17px;line-height:1.75;margin:0;max-width:none}
.pg .question{font-size:17px;font-weight:650;line-height:1.75;margin:0}
.pdf-evidence{align-items:center}
.pg .ref{margin:0;padding:14px;border-radius:10px;width:fit-content;max-width:100%;overflow:visible}
.pg .ref:has(table),.pg .game-intro,.pg .tips,.pg .field-compare,.pg .timing,.pg .battle-frames,.pg .cooldowns{width:100%}
.pg .ref-title{font-size:16px;line-height:1.5;font-weight:700;margin:0 0 12px;color:var(--ink)}
.pg .ref-caption,.pg figcaption{font-size:12.5px;line-height:1.5;color:var(--muted);margin:6px 0 0}
.pg figure{margin:0;min-width:0}
.pg img{display:block;width:100%;height:auto;max-width:100%;object-fit:contain;aspect-ratio:auto}
.pg .ref-portrait{width:fit-content;text-align:center}
.pg .ref-portrait img{height:480px;max-height:480px;width:auto;max-width:100%;margin:auto}
.pg .ref-portrait figcaption{max-width:none}
.pg .game-intro{display:flex;flex-direction:column;gap:12px}
.pg .game-intro img{width:100%;height:auto;aspect-ratio:auto}
.pg table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:14px;line-height:1.65}
.pg th,.pg td{vertical-align:middle;padding:9px 7px;overflow-wrap:anywhere}
.pg .game-intro th{width:85px}
.pg .ref-table{overflow:visible}
.pg .grade-table th:first-child{width:90px}
.pg .grade-table th:nth-child(2){width:108px}
.pg .grade-table th,.pg .grade-table td{font-size:13px;padding:8px 5px}
.pg .grade-table .same td{font-size:12.5px}
.pg .old-effects th:first-child{width:43px}
.pg .old-effects th:nth-child(2){width:58px}
.pg .old-effects td{font-size:14px;line-height:1.65}
.pg .callout{margin:0;padding:12px 14px}
.pg .callout b{font-size:13px}
.pg .callout p{font-size:16px;line-height:1.7;margin:4px 0 0}
.pg .ref-grid.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
.pg .ref-grid.three{display:grid;grid-template-columns:1fr;gap:12px}
.pg .ref-grid.three>.ref-title{grid-column:auto}
.pg .ref-grid.three>figure{display:grid;grid-template-columns:max-content minmax(125px,170px);gap:12px;align-items:center;padding:6px;background:var(--bg);border:1px solid var(--line);border-radius:8px}
.pg .ref-grid.three>figure img{width:auto;height:auto;max-width:260px;max-height:145px;object-fit:contain}
.pg .sequence .meters .meter-pair{width:210px;aspect-ratio:auto;padding:12px;gap:12px}
.pg .ref-grid.three .meter-pair img{width:100%;max-width:100%;height:auto;max-height:none}
.pg .ref-grid.three>figure figcaption{margin:0;font-size:14px;line-height:1.6;padding:10px 9px;border-left:3px solid var(--vio);background:var(--wash);border-radius:0 6px 6px 0;color:var(--ink)}
.pg .tips img{width:100%;height:310px;max-height:310px;object-fit:contain;aspect-ratio:auto}
.pg .field-compare .ref-grid img{height:auto;aspect-ratio:auto}
.pg .seal-compare{grid-template-columns:1fr 1fr;gap:12px;margin-top:12px}
.pg .seal-twins i,.pg .seal-overlay{height:88px}
.pg .pdf-frames{display:grid;grid-template-columns:1fr;gap:12px}
.pg .pdf-frames figure{display:block;position:relative;width:280px}
.pg .pdf-frames img{width:280px;height:157.5px;object-fit:contain}
.pg .pdf-frames figcaption{position:absolute;top:8px;left:8px;margin:0;padding:4px 9px;border-radius:5px;background:var(--ink);color:var(--bg);font-size:13px;font-weight:650;line-height:1.4}
.pg .battle-frames .pdf-frames figure{width:auto}
.pg .battle-frames .pdf-frames figcaption{position:static;padding:0;background:none;color:var(--muted);font-weight:400}
.pg .battle-frames .pdf-frames{grid-template-columns:repeat(3,1fr);gap:10px}
.pg .battle-frames .pdf-frames figure{display:block}
.pg .battle-frames .pdf-frames img{width:100%;height:auto}
.pg .battle-frames .pdf-frames figcaption{font-size:12px;margin-top:5px;text-align:center}
.pg .battle-frames .ref-caption{font-size:12px}
.pg .pdf-evidence>.filmstrip:not(.battle-frames){padding:12px}
.pg .pdf-rules{display:grid;gap:12px}
.pg .pdf-rule{display:grid;grid-template-columns:145px 1fr;gap:16px;border-bottom:1px solid var(--line);padding:12px 0;font-size:16px;line-height:1.6}
.pg .pdf-rule:last-child{border-bottom:0}
.pg .pdf-rule span{font-weight:500}
.pg .flow{display:grid;grid-auto-flow:row;grid-template-columns:1fr;gap:18px;padding:0 22px;margin:0;list-style:none}
.pg .flow li{display:grid;grid-template-columns:1fr 1fr;align-items:center;gap:16px;text-align:left;min-height:58px;position:relative}
.pg .flow li>b{min-height:58px;font-size:16px;line-height:1.4;padding:10px 12px}
.pg .flow li+li:before{left:25%;top:-16px;width:2px;height:12px}
.pg .flow li+li:after{left:calc(25% - 4px);top:-6px;border:5px solid transparent;border-top:6px solid var(--vio);border-bottom:0}
.pg .flow-effect{font-size:14px;line-height:1.5;padding:0;color:var(--ink)}
.pg .flow-effect:before{display:none}
.pg .ref:has(>.flow):not(.loop){width:360px}
.pg .ref:not(.loop)>.flow{padding:0}
.pg .ref:not(.loop)>.flow li{grid-template-columns:1fr}
.pg .ref:not(.loop)>.flow li+li:before{left:50%}
.pg .ref:not(.loop)>.flow li+li:after{left:calc(50% - 4px)}
.pg .loop{width:510px;position:relative;padding-left:36px}
.pg .loop .flow{padding:0 8px}
.pg .loop .flow li{grid-template-columns:250px 1fr}
.pg .loop .flow li+li:before{left:125px}
.pg .loop .flow li+li:after{left:121px}
.pg .loop-back{margin:12px 8px 0;padding:0;border:0;border-radius:0;text-align:left;font-size:13px}
.pg .loop-back:before,.pg .loop-back:after{display:none}
.pg .return-link{position:absolute;inset:0;pointer-events:none;overflow:visible}
.pg .causes{margin:0;padding-left:20px;font-size:17px;line-height:1.75}
.pg .causes li+li{margin-top:12px}
.pg .identity{display:flex;flex-direction:column;gap:14px;margin:0}
.pg .identity>div{padding:16px;border:1px solid var(--line);border-radius:10px;background:var(--surface)}
.pg .identity>div+div{border:1px solid var(--vio);background:var(--wash)}
.pg .identity h4{font-size:17px;margin:0 0 8px}
.pg .identity p{font-size:16px}
.pg[data-key="warmup-static"] table th,.pg[data-key="warmup-static"] table td{text-align:center}
.pg[data-key="warmup-static"] table thead th{border-bottom:1px solid var(--line)}
.pg[data-key="positioning"] .pdf-evidence>h3{width:100%}
.pg .mat table{font-size:13.5px;line-height:1.65}
.pg .mat th,.pg .mat td{padding:13px 8px}
.pg .mat th:first-child{width:64px}
.pg .answer{font-size:16px}
.pg .answer>b{font-size:16px}
.pg .answer p{font-size:17px;margin-top:14px}
.pdf-case-row{display:flex;flex-direction:column;gap:14px}
.pdf-case-head{width:380px;display:flex;flex-direction:column;gap:14px}
.pdf-case-row .pdf-spread{align-items:stretch}
.pdf-case-row .pdf-text>.callout{height:100%}
.pdf-case-row .pdf-evidence{align-items:stretch}
.pg .pdf-case-row .answer{height:100%;padding:12px 14px;border-left:3px solid transparent;border-radius:0 8px 8px 0;background:var(--surface)}
.pg .pdf-case-row .answer>b{display:block;font-size:13px;line-height:1.5}
.pg .pdf-case-row .answer p{font-size:16px;line-height:1.7;margin:4px 0 0}
.pg .pdf-case-row .answer p+p{margin-top:8px}
.pg .pdf-dot-table{font-size:13px;table-layout:fixed}
.pg .pdf-dot-table th,.pg .pdf-dot-table td{padding:9px 5px}
.pg .pdf-dot-table th:first-child{width:120px}
.pg .pdf-dot-table th:nth-child(3){width:68px}
.pg .pdf-dot-table th:nth-child(4){width:68px}
.pg .dot-track{position:relative;height:18px;width:100%;background:repeating-linear-gradient(90deg,var(--line) 0 1px,transparent 1px calc(100% / 7));border-bottom:1px solid var(--line)}
.pg .dot-track i{position:absolute;top:4px;width:10px;height:10px;transform:translateX(-50%);border-radius:50%;background:var(--vio);box-shadow:0 0 0 2px var(--surface)}
.pg .dot-axis{display:flex;justify-content:space-between;font-size:11px;color:var(--muted);padding:0;margin:0}
.pg .pdf-dot-table thead th{font-size:12px}
.pg .grace-scale{display:grid;grid-template-columns:65px 1fr 75px;gap:12px;align-items:center;margin:24px 0;font-size:16px}
.pg .grace-track{position:relative;height:18px;background:var(--line)}
.pg .grace-track i{position:absolute;left:0;top:0;height:18px;background:var(--vio);border-radius:0 4px 4px 0}
.pg .grace-track.none{background:transparent;border-bottom:1px solid var(--line)}
.pg .time-row{display:grid;grid-template-columns:130px 1fr 48px;gap:12px;align-items:center;margin:20px 0;font-size:15px}
.pg .time-track{height:16px;grid-template-columns:repeat(26,minmax(0,1fr))}
.pg .time-track .speed{background:var(--vio)}
.pg .time-track .plain{background:#92929f}
.pg .legend{display:flex;flex-wrap:wrap;gap:10px;font-size:12px;margin-top:14px}
.pg .legend .sw{margin-right:4px}
.pg .timing .lanes{margin:0}
.pg .summon-lane{margin:18px 0 24px}
.pg .lane-label{font-size:14px;margin-bottom:14px}
.pg .lane-label>span{display:none}
.pg .summon-track{margin:0 12px;height:48px}
.pg .summon-track li b{width:20px;height:20px;font-size:12px}
.pg .summon-track li small{font-size:11px}
.pg .timing .ref-grid.two img{width:100%;height:auto}
.pg .timing .ref-grid.two figcaption{font-size:11px}
.pg>footer{position:absolute;left:56px;right:56px;bottom:14px;height:24px;display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);padding-top:6px;color:var(--muted);font-size:12px;line-height:1.4}
.pg>footer a{color:inherit;text-decoration:none}
.pg.cover{background:#0a0b1d;color:#f6f1fb}
.pg.cover .hero{position:absolute;inset:0 0 64px;min-height:0}
.pg.cover .hero>img{height:100%;width:64%;object-fit:contain}
.pg.cover .herocopy{width:auto;margin:0;padding:0 56px}
.pg.cover .herocopy h1{font-size:104px}
.pg.cover>footer{color:#cfc6dc;border-color:rgba(255,255,255,.25)}
.pg .closing{font-size:17px;line-height:1.75;max-width:none;margin:0;font-weight:400}
`;
  document.head.append(style);
  const holder = el('div','pages'), pages = [], seen = new Set();
  const add = (id, left, right, key) => {
    const ch = info(id), a = el('article','pg'+(seen.has(id)?'':' chapter-start'));
    seen.add(id);a.dataset.chapter=id;a.dataset.layout=right?'split':'closing';a.dataset.key=key;
    a.append(el('header','pdf-head',[txt('span',ch.no,'chapter-number'),txt('h2',ch.name)]));
    const body = el('div','pg-in');
    if (right) {
      const row=(l,r)=>el('div','pdf-spread',[el('div','pdf-text',l),el('div','pdf-evidence',r)]);
      body.append(Array.isArray(left[0])?el('div','pdf-stack',left.map((l,i)=>{
        const situation=l.filter(n=>n.matches('.callout'));
        const heading=l.filter(n=>!n.matches('.callout'));
        return el('div','pdf-case-row',[el('div','pdf-case-head',heading),row(situation,right[i])]);
      })):row(left,right));
    } else {a.classList.add('ending');body.append(...left);}
    a.append(body);holder.append(a);pages.push(a);
  };
  const headCopy = b => copy(b.head);

  const makePages = () => {
    const cover = el('article','pg cover',[copy(q('.hero'))]);cover.dataset.key='cover';holder.append(cover);pages.push(cover);
    // 01: 세 소개 모두 글 왼쪽, 사진과 표 오른쪽이다.
    const intro = chunks('c1');
    intro.forEach((b,i)=>add('c1',[headCopy(b),...copies(pof(b))],[copy(b.nodes.find(n=>n.matches('.ref')))],'intro-'+i));

    // 02: 각 주장 옆에 그 주장을 보여 주는 자료만 둔다.
    const bg=chunks('c2'), old=bg[0], op=pof(old);
    const oldImages=qa('#gear-old .carousel-card[data-copy="false"] img');
    const oldRows=oldImages.map((i,k)=>{const s=i.alt, at=s.indexOf('. ');return [['C','B','A','S'][k],s.match(/공격력 (\d+)/)[1],s.slice(at+2)];});
    add('c2',[headCopy(old),copy(op[0])],[reference('기존 전용 무기 등급별 효과',[table(['등급','공격력','효과'],oldRows,'old-effects')])],'old-weapon');
    add('c2',[txt('h3',"'폭풍부' 이후의 교대 공격"),copy(op[1])],[filmstrip("'폭풍부' 이후의 교대 공격",[
      ['media/pdf-swap-1.jpg','1초',"'폭풍부' 이후 이보라의 공격"],
      ['media/pdf-swap-3.jpg','3초','교대 공격의 진행 장면'],
      ['media/pdf-swap-5.jpg','5초','교대 후 이어지는 공격']
    ],'기존 플레이 영상, 클립 1초부터 2초 간격')],'swap-video');
    add('c2',[headCopy(old),...copies(op.slice(2))],[filmstrip("'봉인부진'을 벗어나는 골렘",[
      ['media/golem-frame-0.jpg','0초',"'봉인부진' 위의 골렘"],
      ['media/golem-frame-3.jpg','3초','도약하는 골렘'],
      ['media/golem-frame-6.jpg','6초','장판 밖으로 이동한 골렘']
    ],'기존 플레이 영상, 3초 간격')],'golem-video');
    const warm=bg[1], wp=pof(warm);
    add('c2',[headCopy(warm),...copies(wp.slice(0,2))],[copy(warm.nodes.find(n=>n.matches('.tips')))],'warmup');
    const theoretical=reference("첫 '환수부'부터 '두목시니'까지",[
      table(['소환','가속 없음','가속이 계속 적중'],[['1회','0초','0초'],['2회','30초','15초'],['3회','60초','30초'],['4회, 두목시니','90초','45초']]),
      txt('p',"'환수부' 재사용 대기시간 30초, '봉인부진' 적중 시 2배 속도",'ref-caption')
    ]);
    add('c2',[headCopy(warm),...copies(wp.slice(2))],[theoretical],'warmup-static');
    const timing=bg[2];
    add('c2',[headCopy(timing),...copies(pof(timing))],[copy(q('#summon-timing'))],'actual-summons');

    // 03: 등급 선택은 네 등급을 동시에 읽는 원고의 표로 대체한다.
    const c3=q('#c3'), top=[...c3.children], firstP=top.filter(n=>n.matches('p'));
    const grade=q(':scope>.ref-table',c3);
    add('c3',[copy(q(':scope>h3',c3)),...copies(firstP)],[copy(grade)],'new-weapon-grades');
    const decisions=qa(':scope>section.decision',c3), battle=decisions.pop();
    decisions.forEach((d,i)=>{
      const left=[copy(q('h3',d)),copy(q('.callout',d)),...copies(paras(d))];
      let ref=q(':scope>.ref',d), right;
      if (ref) right=copy(ref);
      else if(i===2) {
        const rows=[['C',0],['B',.5],['A',1],['S',1.5]].map(([g,t])=>{
          const track=el('div','grace-track'+(t?'':' none'));
          if(t){const mark=el('i','');mark.style.width=(t/1.5*100)+'%';track.append(mark);}
          return el('div','grace-scale',[txt('b',g+'등급'),track,txt('span',t?t+'초':'없음')]);
        });
        right=reference('장판 이탈 후 가속 유지',[
          txt('p','보스가 장판을 벗어난 순간부터 유지되는 시간','ref-caption'),...rows,
          table(['등급','C','B','A','S'],[['유지 시간','없음','0.5초','1초','1.5초']])
        ]);
      } else {
        right=reference('겹쳐 설치해도 배율은 중복되지 않음',[
          ruleRows([["'봉인부진' 1개","'환수부' 재사용 대기시간 2배 가속"],["'봉인부진' 2개 중첩","'환수부' 재사용 대기시간 2배 가속"],["'공격력 감소'",'중첩 설치해도 중복 적용 불가']])
        ]);
      }
      add('c3',left,[right],'rule-'+i);
    });

    // 세 동선의 영상은 과정 프레임, 시뮬레이션은 전 등급 결과 도식으로 따로 대체한다.
    const bp=paras(battle), printP=q(':scope>p.print-only',battle);
    const sceneFrames={
      golem:[['media/pdf-route-golem-20.jpg','20초'],['media/pdf-route-golem-22.jpg','22초'],['media/pdf-route-golem-24.jpg','24초']],
      'snake-turn':[['media/pdf-route-snake-turn-1.jpg','1초'],['media/pdf-route-snake-turn-7.jpg','7초'],['media/pdf-route-snake-turn-13.jpg','13초']],
      'snake-stop':[['media/pdf-route-snake-stop-17.jpg','17초'],['media/pdf-route-snake-stop-19.jpg','19초'],['media/pdf-route-snake-stop-21.jpg','21초']]
    };
    ['golem','snake-turn','snake-stop'].forEach((k,i)=>{
      const left=i===0?[copy(q('h3',battle)),copy(bp[0]),copy(printP)]:[txt('h3',NAME[k]),copy(bp[i])];
      const frames=filmstrip(NAME[k]+', 실제 보스 이동',sceneFrames[k].map(([src,t])=>[src,t,NAME[k]+' '+t]),'기존 플레이 클립 시각, '+(i===1?'6':'2')+'초 간격');frames.classList.add('battle-frames');
      const runs=[['기존',S[k].old],...['C','B','A','S'].map(g=>[g+'등급',S[k].new[g]])];
      const result=el('table','pdf-dot-table');
      result.append(el('thead','',[el('tr','',[txt('th','무기'),el('th','',[el('div','dot-axis',[txt('span','0초'),txt('span','70초')])]),txt('th','소환 시각'),txt('th','단축 시간')])]));
      result.append(el('tbody','',runs.map(([g,r])=>{
        const track=el('div','dot-track'),mark=el('i','');mark.style.left=(r.casts[3]/70*100)+'%';track.append(mark);
        return el('tr','',[txt('th',g),el('td','',[track]),txt('td',sec(r.casts[3])),txt('td',g==='기존'?'기준':(S[k].old.casts[3]-r.casts[3]).toFixed(2)+'초')]);
      })));
      add('c3',left,[frames,reference("'두목시니' 소환 시각, 전 등급 비교",[
        result,txt('p',"기존: '논리적 타당성', C~S: '필연의 인과율'. 첫 '환수부' 사용이 0초. 왼쪽일수록 빠른 소환, 단축 시간은 기존 대비",'ref-caption')
      ])],'simulation-'+k);
    });

    // 04: 구조, 재사용 예시, 소환 장면을 각각 같은 열 경계로 배치한다.
    const c4=q('#c4'), cp=paras(c4), heads=qa(':scope>h3',c4);
    add('c4',[copy(cp[0]),copy(heads[0]),copy(cp[1]),copy(q('.causes',c4)),copy(heads[1]),copy(cp[2])],[copy(q(':scope>.ref',c4)),copy(q('.cooldowns',c4))],'skill-structure');
    add('c4',[copy(heads[1]),...copies(cp.slice(3))],[copy(q('#summon-sequence'))],'skill-summon');

    // 05: 상황 예시 왼쪽, 기대 효과 오른쪽으로 두 쪽 모두 동일하게 구성한다.
    const c5=q('#c5'), scenarios=qa('.scenario',c5);
    add('c5',scenarios.map((s,i)=>[
      ...(i===0?[copy(q(':scope>p',c5))]:[]),copy(q('h3',s)),copy(q('.callout',s))
    ]),scenarios.map(s=>[copy(q('.answer',s))]),'expectations');
    const c6=q('#c6');
    add('c6',[...copies(paras(c6)),copy(q('.identity',c6))],[copy(q('h3',c6)),copy(q('.mat',c6))],'positioning');
    const conclusionFlow=el('ol','flow',[
      "두 번 펼치는 '봉인부진'",'끊긴 가속을 다시 연결',"'두목시니'와 '오버 드라이브'를 더 빨리"
    ].map(s=>el('li','',[txt('b',s)])));
    add('c7',[copy(q('#c7 .closing'))],[reference(q('.dek').textContent,[conclusionFlow])],'conclusion');
    const missing=[...sourceParagraphs].filter(p=>!usedParagraphs.has(p));
    if(missing.length) throw Error('PDF에서 빠진 본문: '+missing.map(p=>p.textContent.slice(0,35)).join(' / '));
    pages.forEach((p,i)=>p.append(el('footer','',[
      txt('span','필연의 인과율 | 모호성 신규 전용 무기 기획'),
      Object.assign(el('a',''),{href:URL,textContent:'mohodu.github.io/netmarble/overdrive'}),
      txt('b',String(i+1).padStart(2,'0')+' / '+pages.length)
    ])));
  };
  window.__pagesReady=false;
  const build=async()=>{
    if(document.fonts)await document.fonts.ready;
    makePages();document.body.append(holder);
    await Promise.all(qa('img',holder).map(i=>i.decode().catch(()=>{})));
    // 마지막 칸에서 첫 칸으로 실제로 이어지는 되돌림 선을 요소 좌표로 그린다.
    qa('.loop',holder).forEach((loop,index)=>{
      const boxes=qa('.flow li>b',loop), first=boxes[0].getBoundingClientRect(), last=boxes.at(-1).getBoundingClientRect(), r=loop.getBoundingClientRect();
      const ns='http://www.w3.org/2000/svg', svg=document.createElementNS(ns,'svg');
      svg.classList.add('return-link');svg.setAttribute('width',r.width);svg.setAttribute('height',r.height);
      svg.setAttribute('viewBox',`0 0 ${r.width} ${r.height}`);svg.setAttribute('aria-hidden','true');
      const defs=document.createElementNS(ns,'defs'), marker=document.createElementNS(ns,'marker'), tip=document.createElementNS(ns,'path');
      const id='pdf-return-'+index;
      for(const [k,v]of Object.entries({id,markerWidth:8,markerHeight:8,refX:8,refY:4,orient:'auto',markerUnits:'userSpaceOnUse'}))marker.setAttribute(k,v);
      tip.setAttribute('d','M0 0 L8 4 L0 8 Z');tip.setAttribute('fill','var(--vio)');marker.append(tip);defs.append(marker);svg.append(defs);
      const path=document.createElementNS(ns,'path');
      const x1=last.left-r.left-1,y1=last.top-r.top+last.height/2,x2=first.left-r.left-1,y2=first.top-r.top+first.height/2;
      path.setAttribute('d',`M ${x1} ${y1} H 14 V ${y2} H ${x2}`);
      path.setAttribute('fill','none');path.setAttribute('stroke','var(--vio)');path.setAttribute('stroke-width',2);path.setAttribute('marker-end',`url(#${id})`);
      svg.append(path);loop.append(svg);
    });
    // 축소나 잘라내기로 감추지 않는다. 넘치면 해당 의미 묶음의 쪽 구성을 다시 고쳐야 한다.
    const failures=[];
    pages.filter(p=>!p.matches('.cover')).forEach(p=>{
      const body=q('.pg-in',p).getBoundingClientRect();
      for(const n of qa('.pdf-text,.pdf-evidence,.closing',p)){
        const r=n.getBoundingClientRect();
        if(r.top<body.top-1||r.bottom>body.bottom+1||r.left<body.left-1||r.right>body.right+1)failures.push(p.dataset.key);
      }
    });
    window.__pdfAudit={pages:pages.length,overflow:[...new Set(failures)],sourceParagraphs:sourceParagraphs.size,usedParagraphs:usedParagraphs.size};
    if(failures.length) console.error('PDF 본문 넘침:',[...new Set(failures)].join(', '));
    window.__pagesReady=true;
  };
  if(document.readyState==='complete')build();else addEventListener('load',build,{once:true});
})();
