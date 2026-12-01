/* 웹과 같은 content.js 원고를 A4 가로 쪽으로 나눈다.
   쪽 틀은 DollEye Pinball과 CURTAINCALL 기준본을 따른다.
   일반 쪽은 머리말과 본문 묶음 전체를 세로 중앙에 두고, 사례 쪽은 88px 고정 머리말 아래 본문을 중앙에 둔다. */
(() => {
  if(!/[?&]print=1\b/.test(location.search))return;
  window.__pagesReady=false;
  const C=window.OP,R=window.OPRender,root=document.documentElement,esc=R.esc;
  root.dataset.theme='light';root.classList.add('paged');
  // 인쇄할 때 Chrome은 A4 가로 쪽을 좁은 폭으로 보고 반응형 규칙을 다시 적용한다.
  // 폭 조건 규칙을 데스크톱(1200px) 기준으로 고정해 쪽 보기와 PDF가 같은 배치를 쓰게 한다.
  const DESK=1200;
  const widthOk=t=>(t.match(/\((?:max|min)-width:\s*\d+px\)/g)||[]).every(c=>{const n=+c.match(/\d+/)[0];return c.includes('max')?DESK<=n:DESK>=n});
  const freeze=list=>{for(let i=list.cssRules.length-1;i>=0;i--){const r=list.cssRules[i];if(r.cssRules&&!(r instanceof CSSMediaRule))freeze(r);if(!(r instanceof CSSMediaRule)||!/width/.test(r.conditionText))continue;const keep=widthOk(r.conditionText)?[...r.cssRules].map(x=>x.cssText):[];list.deleteRule(i);keep.reverse().forEach(t=>list.insertRule(t,i));}};
  [...document.styleSheets].forEach(s=>{try{freeze(s)}catch(e){}});
  const style=document.createElement('style');
  style.textContent=`
@page{size:1123px 794px;margin:0}
html.paged,html.paged body{margin:0;background:white;scroll-behavior:auto}
.paged *, .paged *::before,.paged *::after{animation:none!important;transition:none!important}
.pg{position:relative;width:1123px;height:794px;overflow:hidden;break-after:page;background:var(--bg);color:var(--ink)}
.pg:last-child{break-after:auto}
.pg.ai{background:var(--deep);color:var(--on-deep);--card:#29273F;--muted:#C0BDD4;--line:#4B4764;--accent:#A3A6FF}
.pg-in{position:absolute;left:56px;right:56px;top:40px;height:700px;display:flex;align-items:center}
.pg-z{width:1011px;flex:none}
.pg .pg-z>*{flex-shrink:0}
.pg .kicker{margin:0 0 8px;font-size:14px}
.pg h2{font-family:'Hahmlet',serif;font-weight:700;font-size:44px;line-height:1.22;letter-spacing:-.025em;margin:0 0 18px}
.pg .lead{font-size:18px;line-height:1.8;margin:0 0 26px;max-width:46em}
.pg .pg-h3{font:700 24px/1.4 'Hahmlet',serif;margin:0 0 20px}
.pg .pg-cols{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:36px;align-items:center}
.pg .op-copy p{font-size:17px;line-height:1.75;margin:0 0 18px}
.pg .op-copy p:last-child{margin-bottom:0}
.pg .op-evidence{min-width:0;width:100%;display:flex;flex-direction:column;gap:16px;align-items:stretch}
.pg .op-photo{width:100%;margin:0;border-radius:12px;overflow:hidden;background:var(--card);color:var(--ink)}
.pg .op-photo img{width:100%;height:auto;max-height:350px;object-fit:contain}
.pg .op-photo figcaption{font-size:12px;line-height:1.6;padding:10px 12px}
.pg .print-only{display:block!important}
.pg .web-only{display:none!important}
.pg .op-flow{gap:12px;padding:0}
.pg .op-flow li{grid-template-columns:28px minmax(0,1fr);padding:0}
.pg .op-flow li b,.pg .op-notes b{font-size:17px}
.pg .op-flow li span,.pg .op-notes span{font-size:14px;line-height:1.65}
.pg .op-flow li::after{display:none}
.pg .op-notes{grid-template-columns:1fr;gap:12px}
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
.pg .op-roles{width:100%;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:18px;margin-top:30px}
.pg .df{margin-top:0}.pg .cf-next .cf-tag{margin-bottom:8px}
.pg>footer{position:absolute;left:56px;right:56px;bottom:14px;height:24px;display:flex;justify-content:space-between;align-items:center;border-top:1px solid var(--line);color:var(--muted);font:400 12px/1.4 'Noto Sans KR',sans-serif;padding-top:6px}
.pg>footer a{color:inherit;text-decoration:underline}
.pg.ai>footer{color:#C7C5DD;border-color:#514D6C}
/* 표지 */
.pg.cover{background:#121320;color:white}
.pg.cover .op-hero-image,.pg.cover .op-hero-shade{position:absolute;inset:0}
.pg.cover .w{position:absolute;left:56px;right:56px;bottom:100px;z-index:2;padding:0;max-width:none;margin:0;width:auto}
.pg.cover h1{font:800 104px/.98 'Hahmlet',serif;letter-spacing:-.03em;margin:0 0 12px}
.pg.cover .t{font:300 29px/1.5 'Hahmlet',serif;margin:0 0 24px}
.pg.cover dl{display:flex;flex-wrap:wrap;gap:8px 28px;font-size:14px;line-height:1.8;margin:0}
.pg.cover dl div{display:flex;gap:8px}
.pg.cover dt{opacity:.8}.pg.cover dd{margin:0}
.pg.cover .op-play{margin-top:18px;font-size:15px;padding:11px 22px}
.pg.cover>footer{color:white;z-index:2;border-color:#888894}
/* 게임 개요 */
.pg .op-about-intro p{font-size:18px;line-height:1.8;color:var(--muted);margin:0 0 12px;max-width:46em}
.pg .intent{margin:22px 0 0;padding:22px 26px}
.pg .intent .quote{font-size:25px;margin:0}
.pg .op-loop{grid-template-columns:repeat(4,minmax(0,1fr));margin:0 0 22px}.pg .op-loop .lp-m{aspect-ratio:16/9}.pg .op-loop b{font-size:18px}.pg .op-loop span{font-size:13px}.pg .op-loop figcaption{padding:12px}
.pg .op-about-follow p{font-size:16px;line-height:1.75;margin:0 0 10px;max-width:52em}
/* 기획/시스템 도입 */
.pg .core{width:100%}.pg .core-fun{font-size:26px}.pg .core-f>p:last-child{font-size:16px;line-height:1.75;max-width:52em;margin-top:8px}
.pg .core-loop{margin-top:22px;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}.pg .cl-c{padding:16px;min-height:132px}.pg .cl-c b{font-size:18px}.pg .cl-c span{font-size:13px}
.pg .hook{font-size:13px;padding:12px;pointer-events:none}
/* 기획/시스템 도입 쪽: 글자 크기는 유지하고 블록 사이 간격만 줄여 한 쪽에 둔다. */
.pg.systems-overview .lead{margin-bottom:14px}.pg.systems-overview .core{margin-top:18px}.pg.systems-overview .hook{padding:9px 12px}.pg.systems-overview .core-fun{margin:2px 0 6px!important}.pg.systems-overview h2{margin-bottom:14px}.pg.systems-overview .core-loop{margin-top:16px}.pg.systems-overview .cl-c{min-height:118px}.pg .hook-cta{display:none}.pg .core-loop>li+li::before,.pg .core-loop>li+li::after{display:none}
/* 사례 시작 쪽 */
.case-intro-head{display:flex;align-items:center;gap:22px;padding:20px 24px;border-radius:14px;border-top:4px solid var(--accent);background:var(--card);margin-bottom:24px}.case-intro-head>b{font:700 52px/1 'Hahmlet',serif;color:var(--accent)}.case-intro-head .case-k{margin:0 0 6px}.case-intro-head h2{font:700 28px/1.4 'Hahmlet',serif;margin:0}
.pg.case-intro .op-static-comparison>.case-k,.pg.case-intro .op-static-comparison~.case-k,.pg.case-intro .case-z>.case-k,.pg.case-intro .case-z>.case-t{display:none}.pg.case-intro .op-rule-preview p{font-size:24px}.pg.case-intro .ba-m{max-height:300px}
/* 사례 단계 쪽: 위쪽 고정 제목과 단계 표시, 아래 본문 */
.pg.case-page .pg-in{flex-direction:column;align-items:stretch}
.pg.case-page .step-top{flex:none;box-sizing:border-box;height:88px;display:flex;justify-content:space-between;align-items:center;gap:24px;padding:0 0 14px;border-bottom:1px solid var(--line)}
.pg.case-page .step-tt{min-width:0;flex:1}
.pg.case-page .step-tt .case-k{font-size:13px;line-height:1.5;margin:0 0 7px}
.pg.case-page .step-case{font:700 21px/1.4 'Hahmlet',serif;margin:0}
.pg .steps{list-style:none;margin:0;padding:0;display:flex;align-items:center;gap:22px;flex:none}
.pg .steps li{position:relative;display:flex;align-items:center;gap:7px;padding:5px 14px 5px 6px;border-radius:999px;font-size:14px;font-weight:700;color:var(--muted);background:color-mix(in srgb,var(--muted) 12%,transparent)}
.pg .steps li+li::before{content:"→";position:absolute;left:-17px;color:var(--muted);font-weight:400}
.pg .steps li i{font-style:normal;width:21px;height:21px;border-radius:50%;display:grid;place-items:center;font-size:11.5px;background:var(--card);color:var(--muted)}
.pg .steps li.on{background:var(--accent);color:#fff}
.pg .steps li.on i{background:#fff;color:var(--accent)}
.pg.case-page .case-body{flex:1;min-height:0;display:flex;align-items:center;padding:22px 0 12px;box-sizing:border-box}
.pg.case-page .case-body>.pg-z{flex:none}
/* AI 활용: 첫 쪽 탭 카드와 탭 쪽 머리줄 */
.pg .tablist.pg-tablist{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:24px 0 0;padding:0;position:static}
.pg .pg-tablist button{opacity:1;background:var(--card);border-color:var(--line);cursor:default}
.pg .pg-tablist .tph,.pg .pg-tablist .tbar{display:none}
.pg .pg-tablist .row{display:flex}
.pg .pg-tablist .tq{display:none!important}.pg .pg-tablist b{color:var(--on-deep)}
.pg .ai-top{display:flex;justify-content:space-between;align-items:center;gap:20px;margin-bottom:16px;padding-bottom:12px;border-bottom:1px solid var(--line)}
.pg .ai-top .kicker{margin:0}
.pg .tabbar{list-style:none;margin:0;padding:0;display:flex;gap:6px}
.pg .tabbar li{display:flex;align-items:center;gap:6px;padding:4px 11px 4px 5px;border-radius:999px;font-size:12px;font-weight:700;color:var(--muted);background:var(--card);white-space:nowrap}
.pg .tabbar li i{font-style:normal;font-size:10.5px;padding:1px 6px;border-radius:999px;background:#3C3A57;color:#E2E0F2}
.pg .tabbar li.on{background:var(--spot);color:var(--deep)}
.pg .tabbar li.on i{background:var(--deep);color:#fff}
.pg .tp-k{margin:0 0 14px}
.pg .tp-k.tab-first{margin-bottom:22px}
.pg .tp-k.tab-first b{font-size:28px;line-height:1.3}
.pg .tab-no{font:800 28px/1.3 'Hahmlet',serif;color:#8C89A8;margin-right:4px}
.pg .ai-rows{display:flex;flex-direction:column;gap:24px}
.pg .ai-rows .ph{margin:0!important;padding:0 0 8px 18px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.4fr);gap:10px 28px;break-inside:avoid;min-width:0}
.pg .ai-rows .ph-result{padding:16px 18px}.pg .ai-rows .ph-h{grid-column:1/-1;display:flex;align-items:baseline;gap:10px;font:700 20px/1.4 'Hahmlet',serif;margin:0}.pg .ai-rows .ph-tag{font:700 13px/1.35 'Noto Sans KR',sans-serif;border-radius:999px;padding:2px 10px;transform:none}.pg .ai-rows .op-copy{min-width:0}.pg .ai-rows .op-copy p{font-size:16px;line-height:1.7;margin-bottom:10px}.pg .ai-rows .op-evidence{gap:10px}.pg .ai-rows .op-structure,.pg .ai-rows .op-record{padding:12px 14px}.pg .ai-rows .op-structure>figcaption{font-size:13px;margin-bottom:10px}.pg .ai-rows .op-structure-groups{gap:10px}.pg .ai-rows .op-structure dl{gap:5px}.pg .ai-rows .op-structure dl>div{padding:6px 8px}.pg .ai-rows .op-structure h5{font-size:12px;margin-bottom:6px}.pg .ai-rows .op-structure dt{font-size:13px}.pg .ai-rows .op-structure dd{font-size:12px;line-height:1.5;margin-top:2px}.pg .ai-rows .op-document pre{font-size:11px;line-height:1.6;padding:10px 12px}
.pg.ai-bridge .pg-cols .op-copy p{font-size:16px;line-height:1.7;margin-bottom:10px}.pg.ai-bridge h2{font-size:40px;margin-bottom:14px}.pg.ai-bridge .pg-h3{font-size:21px;margin-bottom:14px}.pg.ai-bridge .pg-tablist{margin-top:20px;gap:10px}.pg.ai-bridge .pg-tablist button{padding:12px 16px 14px}
/* 테스트 및 빌드 */
.pg .test-k{margin:0 0 6px}
.pg .op-wall-pair{grid-template-columns:repeat(2,minmax(0,1fr))}.pg .op-wall-svg{height:190px}.pg .op-wall-side figcaption{padding:8px 10px}.pg .op-wall-side figcaption span{font-size:13px}
.pg.wall-page .pg-cols{display:flex;flex-direction:column;align-items:stretch;gap:22px}.pg.wall-page .op-copy{max-width:940px}.pg.wall-page .op-copy p{font-size:16px}
.pg .op-record table{font-size:12px}.pg .op-record caption{font-size:13px}.pg .op-record th,.pg .op-record td{padding:7px 8px}
`;
  document.head.append(style);
  const pages=document.createElement('main');pages.id='pages';
  const no=i=>String(i+1).padStart(2,'0');
  const kick=key=>`<p class="kicker">${esc(C.sections[key].label)}</p>`;
  const head=key=>kick(key)+`<h2>${esc(C.sections[key].title).replace(/\n/g,'<br>')}</h2>`;
  const para=s=>`<p data-copy>${R.lines(s)}</p>`;
  const cols=p=>`<div class="pg-cols"><div class="op-copy">${R.copy(p)}</div><div class="op-evidence">${R.visual(p)}</div></div>`;
  const flow=C.sections.about.pages[1].flow;
  const tabCards=()=>`<div class="tablist pg-tablist">${C.sections.ai.groups.map(g=>`<button type="button" tabindex="-1"><b>${esc(g.name)}</b><span class="tq"><i>문제</i>${esc(g.problem)}</span><span class="tq"><i>해결</i>${esc(g.fix)}</span><span class="row">${g.tags.map(x=>`<em>${esc(x)}</em>`).join('')}</span></button>`).join('')}</div>`;
  const items=[{key:'cover',cover:true}];
  const aiLayout={task:[['task-background'],['task-implementation'],['task-result']],context:[['context-background'],['context-implementation','context-result']],orchestration:[['orchestration-background'],['orchestration-implementation','orchestration-connection'],['orchestration-result']],next:[['next-reflection','next-cause'],['next-result']]};
  C.chapters.forEach(key=>{
    const s=C.sections[key];
    if(key==='scope'){items.push({key,id:'scope',scope:true});return;}
    if(key==='about'){items.push({key,id:s.pages[0].id,aboutIntro:true},{key,id:s.pages[1].id,p:s.pages[1],loop:true});return;}
    if(key==='systems'){
      items.push({key,id:'systems-overview',overview:true});
      s.pages.forEach(p=>{const gi=s.groups.findIndex(g=>g.id===p.group);if(p.emotion)items.push({key,id:p.id+'-intro',p,caseIntro:gi});items.push({key,id:p.id,p,casePage:gi})});
      return;
    }
    if(key==='ai'){
      s.pages.filter(p=>!p.group).forEach(p=>items.push({key,id:p.id,p,bridge:true}));
      s.groups.forEach((group,gi)=>aiLayout[group.id].forEach((ids,index)=>items.push({key,id:ids.join('+'),aiRows:ids.map(id=>s.pages.find(p=>p.id===id)),group,gi,first:index===0})));
      return;
    }
    s.pages.forEach((p,i)=>items.push({key,id:p.id,p,test:i,first:i===0}));
  });
  const url='https://mohodu.github.io/octoplug/';
  items.forEach((item,i)=>{
    const s=C.sections[item.key],p=item.p,article=document.createElement('article');
    article.className='pg'+(item.cover?' cover':item.key==='ai'?' ai':'');
    article.dataset.key=item.id;
    let html='';
    if(item.cover){article.innerHTML=R.heroHTML(true);}
    else if(item.scope)html=head('scope')+R.roleHTML();
    else if(item.aboutIntro){const intro=s.pages[0];html=head('about')+`<div class="op-about-intro">${intro.paras.map(para).join('')}</div><div class="intent"><p class="quote">${esc(intro.quote)}<cite>${esc(intro.quoteSource)}</cite></p></div>`;}
    else if(item.loop){article.classList.add('loop-page');html=kick('about')+`<h3 class="pg-h3">${esc(p.title)}</h3>`+R.visual(p)+`<div class="op-about-follow">${p.paras.map(para).join('')}</div>`;}
    else if(item.overview){article.classList.add('systems-overview');html=head('systems')+R.leadHTML()+R.coreHTML();}
    else if(item.caseIntro!==undefined){article.classList.add('case-intro');const g=s.groups[item.caseIntro];html=`<div class="case-intro-head"><b>${no(item.caseIntro)}</b><div><p class="case-k"><span class="pn">${esc(flow[item.caseIntro].title)}</span>${esc(g.name)}</p><h2>${esc(p.title)}</h2></div></div><div class="case-z">${R.comparisonHTML(p,item.caseIntro)}</div>`;}
    else if(item.casePage!==undefined){
      article.classList.add('case-page');const gi=item.casePage,g=s.groups[gi],first=s.pages.find(x=>x.group===p.group);
      article.innerHTML=`<div class="pg-in"><div class="step-top"><div class="step-tt"><p class="case-k"><span class="pn">${no(gi)} ${esc(flow[gi].title)}</span>${esc(g.name)}</p><p class="step-case">${esc(first.title)}</p></div><ol class="steps">${['문제','설계','결과'].map((name,j)=>`<li class="${name===p.phase?'on':''}"><i>${j+1}</i>${name}</li>`).join('')}</ol></div><div class="case-body"><div class="pg-z">${cols(p)}</div></div></div>`;
    }
    else if(item.bridge){article.classList.add('ai-bridge');html=head('ai')+`<h3 class="pg-h3">${esc(p.title)}</h3>`+cols(p)+tabCards();}
    else if(item.aiRows){
      article.classList.add('ai-stage');if(item.first)article.classList.add('first');
      html=`<div class="ai-top">${kick('ai')}<ol class="tabbar">${s.groups.map((g,j)=>`<li class="${g.id===item.group.id?'on':''}"><i>${no(j)}</i>${esc(g.name)}</li>`).join('')}</ol></div><p class="tp-k${item.first?' tab-first':''}">${item.first?`<span class="tab-no">${no(item.gi)}</span>`:''}<b>${esc(item.group.name)}</b>${item.group.tags.map(x=>`<span class="comp">${esc(x)}</span>`).join('')}</p><div class="ai-rows">${item.aiRows.map(R.aiPageHTML).join('')}</div>`;
    }
    else{if(p.wall)article.classList.add('wall-page');html=(item.first?head(item.key):kick(item.key))+`<p class="case-k test-k"><span class="pn">${no(item.test)}</span></p><h3 class="pg-h3">${esc(p.title)}</h3>`+cols(p);}
    if(html)article.innerHTML=`<div class="pg-in"><div class="pg-z">${html}</div></div>`;
    article.insertAdjacentHTML('beforeend',`<footer><span>Octoplug | 모호성 게임 기획 포트폴리오</span><a href="${url}">mohodu.github.io/octoplug</a><span>${no(i)} / ${items.length}</span></footer>`);
    article.querySelectorAll('a.hook').forEach(a=>{const d=document.createElement('div');d.className=a.className;d.innerHTML=a.innerHTML;a.replaceWith(d)});
    pages.append(article);
  });
  R.linkProjects(pages);
  document.querySelector('#app').replaceWith(pages);
  Promise.all([document.fonts.ready,...[...pages.querySelectorAll('img[src]')].map(i=>{i.loading='eager';return i.decode()})]).then(()=>{
    const overflow=[...pages.querySelectorAll('.pg:not(.cover)')].flatMap(pg=>{
      const box=(pg.querySelector('.case-body')||pg.querySelector('.pg-in')),b=box.getBoundingClientRect(),z=box.querySelector('.pg-z'),out=[];
      if(z&&z.getBoundingClientRect().height>b.height+1)out.push({page:pg.dataset.key,tag:'pg-z',text:Math.round(z.getBoundingClientRect().height)+' > '+Math.round(b.height)});
      box.querySelectorAll('p,li,img,blockquote,figure,table,.ph,.op-wall,.op-compare>div,.op-notes>div,button').forEach(el=>{const r=el.getBoundingClientRect();if(r.height>0&&(r.bottom>b.bottom+1||r.top<b.top-1||r.right>b.right+1||r.left<b.left-1))out.push({page:pg.dataset.key,tag:el.tagName,text:el.textContent.slice(0,60)})});
      return out;
    });
    const requiredContent=[C.sections.systems.title.replace(/\n/g,' '),C.sections.systems.principle,C.sections.systems.loopNote,C.sections.about.title.replace(/\n/g,' '),C.sections.ai.title.replace(/\n/g,' '),C.sections.tests.title.replace(/\n/g,' '),C.tagline.replace(/\n/g,' '),...C.sections.systems.groups.map(g=>g.hook),...flow.flatMap(x=>[x.title,x.text]),...C.sections.ai.groups.flatMap(g=>g.tags),...C.sections.ai.pages.filter(p=>p.group).flatMap(p=>[p.title,R.phaseLabel(p)])];
    const renderedText=pages.textContent.replace(/\s+/g,'');
    const missingContent=requiredContent.filter(text=>!renderedText.includes(text.replace(/\s+/g,'')));
    window.__pdfAudit={pages:items.length,overflow,missingContent,sourceParagraphs:2+C.chapters.reduce((sum,k)=>sum+C.sections[k].pages.reduce((n,p)=>n+p.paras.length+(p.emotion?1:0),0),0),renderedParagraphs:pages.querySelectorAll('[data-copy]').length,sourceAIPhases:C.sections.ai.pages.filter(p=>p.group).length,renderedAIPhases:pages.querySelectorAll('.ph').length};window.__pagesReady=true;
  }).catch(error=>{window.__pdfError=error.message;console.error(error)});
})();
