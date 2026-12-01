/* 웹과 같은 content.js 원고를 A4 가로 쪽으로 나눈다. */
(() => {
  if(!/[?&]print=1\b/.test(location.search))return;
  window.__pagesReady=false;
  const C=window.OP,R=window.OPRender,root=document.documentElement;
  root.dataset.theme='light';root.classList.add('paged');
  const style=document.createElement('style');
  style.textContent=`
@page{size:1123px 794px;margin:0}
html.paged,html.paged body{margin:0;background:white;scroll-behavior:auto}
.paged *, .paged *::before,.paged *::after{animation:none!important;transition:none!important}
.pg{position:relative;width:1123px;height:794px;overflow:hidden;break-after:page;background:var(--bg);color:var(--ink)}
.pg:last-child{break-after:auto}
.pg.ai{background:var(--deep);color:var(--on-deep);--card:#29273F;--muted:#C0BDD4;--line:#4B4764;--accent:#A3A6FF}
.pg>header{position:absolute;top:40px;left:56px;right:56px;height:80px;display:flex;align-items:flex-start;gap:18px}
.pg .pg-tabs{display:flex;gap:6px;margin:0 0 10px}.pg .pg-tabs span{font-size:11px;border:1px solid var(--line);border-radius:999px;padding:3px 10px;color:var(--muted)}.pg .pg-tabs span.on{border-color:var(--accent);color:var(--accent);background:var(--card)}
.pg>header h2{font-family:'Noto Sans KR',sans-serif;font-size:25px;line-height:1.45;letter-spacing:-.02em;margin:0;max-width:870px}
.pg>header .op-phase{white-space:nowrap;font-size:13px;margin-top:6px}
.pg>header .op-chapter{font-size:13px;line-height:1.45;color:var(--muted);margin-bottom:8px}
.pg.ai>header .op-chapter{color:#C7C5DD}
.pg.ai .op-phase[data-kind='bg']{background:#FF8A9B;border-color:#FF8A9B;color:var(--deep)}.pg.ai .op-phase[data-kind='impl']{background:#7CC7CC;border-color:#7CC7CC;color:var(--deep)}.pg.ai .op-phase[data-kind='result']{background:#6FD3A6;border-color:#6FD3A6;color:var(--deep)}
.pg .pg-body{position:absolute;top:170px;left:56px;right:56px;height:558px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:36px;align-content:center;align-items:center}
.pg .pg-body.wide{display:flex;align-items:center}
.pg .op-copy p{font-size:17px;line-height:1.75;margin:0 0 18px}
.pg .op-copy p:last-child{margin-bottom:0}
.pg .op-evidence{min-width:0;width:100%;display:flex;flex-direction:column;gap:16px;align-items:stretch}
.pg .op-photo{width:100%;margin:0;border-radius:12px;overflow:hidden;background:var(--card);color:var(--ink)}
.pg .op-photo img{width:100%;height:auto;max-height:350px;object-fit:contain}
.pg .op-photo figcaption,.pg .op-visual-caption{font-size:12px;line-height:1.6}
.pg .op-photo figcaption{padding:10px 12px}
.pg .op-visual-caption{margin:0}
.pg .print-only{display:block!important}
.pg .web-only{display:none!important}
.pg .op-flow{gap:12px;padding:0}
.pg .op-flow li{padding:13px 16px}
.pg .op-flow li b,.pg .op-notes b{font-size:17px}
.pg .op-flow li span,.pg .op-notes span{font-size:14px;line-height:1.65}
.pg .op-flow li::after{display:none}
.pg .op-notes{gap:12px}
.pg .op-notes>div{padding:15px 17px}
.pg .op-compare{grid-template-columns:1fr;gap:18px}
.pg .op-compare>div{padding:22px}
.pg .op-compare strong{font-size:21px;line-height:1.6}
.pg .op-compare span{font-size:14px}
.pg blockquote{margin:20px 0 0;font-size:20px;line-height:1.6;padding-left:18px}
.pg blockquote cite{font-size:12px}
.pg .op-body-link{font-size:14px}
.pg.ai .op-document pre{color:var(--on-deep)}
.pg .op-document pre{font-size:12px;line-height:1.65;padding:14px}
.pg .op-document figcaption{padding:10px 14px;font-size:12px}
.pg .op-roles{width:100%;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.pg .op-roles>div{padding:25px}
.pg .op-roles h3{font-size:25px;margin-bottom:18px}
.pg .op-roles li{font-size:17px;line-height:1.7;margin-bottom:10px}
.pg>footer{position:absolute;left:56px;right:56px;bottom:14px;height:24px;display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);color:var(--muted);font:400 12px/1.4 'Noto Sans KR',sans-serif;padding-top:6px}
.pg>footer a{color:inherit;text-decoration:underline}
.pg.ai>footer{color:#C7C5DD;border-color:#514D6C}
.pg.cover{background:#121320;color:white}
.pg.cover .op-hero-image,.pg.cover .op-hero-shade{position:absolute;inset:0}
.pg.cover .w{position:absolute;left:56px;right:56px;bottom:100px;z-index:2;padding:0;max-width:none;margin:0;width:auto}
.pg.cover h1{font:800 104px/.98 'Hahmlet',serif;letter-spacing:-.03em;margin:0 0 12px}
.pg.cover .t{font:300 29px/1.5 'Hahmlet',serif;margin:0 0 24px}
.pg.cover dl{display:flex;flex-wrap:wrap;gap:8px 28px;font-size:14px;line-height:1.8;margin:0}
.pg.cover dl div{display:flex;gap:8px}
.pg.cover dt{opacity:.8}.pg.cover dd{margin:0}
.pg.cover .op-play{margin-top:18px;font-size:15px;padding:11px 22px}
.pg-case-steps{display:flex;gap:6px;white-space:nowrap;margin-top:6px}.pg-case-steps span{padding:3px 9px;border-radius:999px;font-size:12px;background:var(--card);color:var(--muted)}.pg-case-steps span.on{background:var(--accent);color:var(--card)}
.pg.case-intro .pg-body{top:40px;height:700px}.case-intro-wrap{width:100%}.case-intro-head{display:flex;align-items:center;gap:22px;padding:20px 24px;border-radius:14px;border-top:4px solid var(--accent);background:var(--card);margin-bottom:24px}.case-intro-head>b{font:700 52px/1 'Hahmlet',serif;color:var(--accent)}.case-intro-head h2{font:700 28px/1.4 'Hahmlet',serif;margin:0}.pg.case-intro .case-k,.pg.case-intro .case-t{display:none}.pg.case-intro .op-rule-preview p{font-size:24px}.pg.case-intro .ba-m{max-height:300px}
.pg.loop-page .pg-body{display:flex;flex-direction:column;justify-content:center;align-items:stretch;gap:24px}.pg.loop-page .op-copy{max-width:720px}.pg .op-loop{grid-template-columns:repeat(4,minmax(0,1fr))}.pg .op-loop .lp-m{aspect-ratio:16/9}.pg .op-loop b{font-size:18px}.pg .op-loop span{font-size:13px}.pg .op-loop figcaption{padding:12px}.pg .op-loop small{font-size:11px}.pg .op-notes{grid-template-columns:1fr}.pg .op-flow li{grid-template-columns:28px minmax(0,1fr);padding:0}.pg .op-flow li::after{display:none}.pg .op-flow li b{font-size:17px}.pg .op-flow li span{font-size:14px}.pg .df{margin-top:0}.pg .cf-next .cf-tag{margin-bottom:8px}
.pg.cover>footer{color:white;z-index:2;border-color:#888894}
`;
  document.head.append(style);
  const pages=document.createElement('main');pages.id='pages';
  const items=[{cover:true}];
  C.chapters.forEach(key=>{if(key==='scope')items.push({key,scope:true});else C.sections[key].pages.forEach(p=>{if(key==='systems'&&p.emotion)items.push({key,p,caseIntro:C.sections[key].groups.findIndex(g=>g.id===p.group)});items.push({key,p})});});
  const url='https://mohodu.github.io/octoplug/';
  items.forEach((item,i)=>{
    const article=document.createElement('article');article.className='pg'+(item.cover?' cover':item.key==='ai'?' ai':'');
    article.dataset.key=item.cover?'cover':item.scope?'scope':item.p.id+(item.caseIntro!==undefined?'-intro':'');
    if(item.p?.flow?.every(x=>x.image))article.classList.add('loop-page');
    if(item.cover)article.innerHTML=R.heroHTML(true);
    else if(item.caseIntro!==undefined){article.classList.add('case-intro');article.innerHTML=`<div class="pg-body wide"><div class="case-intro-wrap"><div class="case-intro-head"><b>${String(item.caseIntro+1).padStart(2,'0')}</b><h2>${R.esc(item.p.title)}</h2></div>${R.comparisonHTML(item.p,item.caseIntro)}</div></div>`;}
    else{const s=C.sections[item.key],p=item.p;
      const title=item.scope?s.title.replace(/\n/g,' '):item.key==='systems'?s.pages.find(x=>x.group===p.group).title:p.title;
      const chapterNo=String(C.chapters.indexOf(item.key)+1).padStart(2,'0');
      const first=item.scope||s.pages[0]===p;
      const tabs=s.groups?`<div class="pg-tabs">${s.groups.map((g,j)=>`<span class="${g.id===p?.group?'on':''}">${String(j+1).padStart(2,'0')} ${R.esc(g.name)}</span>`).join('')}</div>`:'';
      const group=p?.group?s.groups.find(g=>g.id===p.group):null;
      article.innerHTML=`<header><div><div class="op-chapter">${first?chapterNo+' ':''}${R.esc(s.label)}${group?' / '+R.esc(group.name):''}</div>${tabs}<h2>${R.esc(title)}</h2></div>${p?.phase?(item.key==='systems'?`<div class="pg-case-steps">${['문제','설계','결과'].map((name,j)=>`<span class="${name===p.phase?'on':''}">${j+1} ${name}</span>`).join('')}</div>`:`<span class="op-phase" data-kind="${R.phaseKind(p)}">${R.esc(R.phaseLabel(p))}</span>`):''}</header><div class="pg-body${item.scope?' wide':''}">${item.scope?R.roleHTML():`<div class="op-copy">${R.copy(p)}</div><div class="op-evidence">${R.visual(p)}</div>`}</div>`;
    }
    article.insertAdjacentHTML('beforeend',`<footer><span>Octoplug | 모호성 게임 기획 포트폴리오</span><a href="${url}">mohodu.github.io/octoplug/</a><span>${String(i+1).padStart(2,'0')} / ${items.length}</span></footer>`);pages.append(article);
  });
  R.linkProjects(pages);
  document.querySelector('#app').replaceWith(pages);
  Promise.all([document.fonts.ready,...[...pages.querySelectorAll('img[src]')].map(i=>{i.loading='eager';return i.decode()})]).then(()=>{
    const overflow=[...pages.querySelectorAll('.pg-body')].flatMap(body=>{const b=body.getBoundingClientRect();return [...body.querySelectorAll('p,li,img,blockquote,.op-compare>div,.op-notes>div')].filter(el=>{const r=el.getBoundingClientRect();return r.height>0&&(r.bottom>b.bottom+1||r.top<b.top-1||r.right>b.right+1||r.left<b.left-1)}).map(el=>({page:body.closest('article').dataset.key,tag:el.tagName,text:el.textContent.slice(0,60)}))});
    window.__pdfAudit={pages:items.length,overflow,sourceParagraphs:C.chapters.reduce((sum,k)=>sum+C.sections[k].pages.reduce((n,p)=>n+p.paras.length+(p.emotion?1:0),0),0),renderedParagraphs:pages.querySelectorAll('[data-copy]').length};window.__pagesReady=true;
  }).catch(error=>{window.__pdfError=error.message;console.error(error)});
})();
