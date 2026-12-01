/* DollEye v6의 스크롤 탭 제어를 공통 원고에 연결한다. */
(()=>{if(/[?&]print=1\b/.test(location.search))return;
const paged=()=>false,flatMQ=matchMedia("(max-width:900px), (prefers-reduced-motion:reduce)"),isFlat=()=>flatMQ.matches;
const setFlat=()=>document.documentElement.classList.toggle("flat",isFlat());setFlat();flatMQ.addEventListener("change",setFlat);
  const scrollTabs = (rootEl, list, view, opts) => {
    const stageEl = rootEl.firstElementChild, btns = [...list.children], tps = [...view.children], tins = tps.map(p => p.firstElementChild);
    let extras = [], starts = [], dwell = 0, act = -1, tick = false;
    function setTab(i){
      if (i === act) return; act = i;
      btns.forEach((b, j) => { const on = j === i; b.setAttribute("aria-selected", on); b.tabIndex = on ? 0 : -1; b.classList.toggle("on", on); });
      tps.forEach((p, j) => { const on = j === i; p.classList.toggle("on", on); p.classList.toggle("up", j < i); p.inert = !on; });
      if (isFlat()) tps.forEach(p => { p.classList.add("on"); p.classList.remove("up"); p.inert = false; const x = p.querySelector(".bs"); if (x) x.classList.add("in"); });
      const b = btns[i]; if (list.scrollWidth > list.clientWidth) list.scrollTo({ left: b.offsetLeft - 16, behavior: "smooth" });
      if (opts.onTab) opts.onTab(i);
    }
    function update(){
      tick = false;
      if (isFlat()) { let i = 0; tps.forEach((p, j) => { if (p.getBoundingClientRect().top < innerHeight * .4) i = j; }); btns.forEach((b, j) => { b.classList.toggle("on", j === i); b.setAttribute("aria-selected", j === i); }); return; }
      if (!starts.length) return;
      const y = (parseFloat(getComputedStyle(stageEl).top) || 0) - rootEl.getBoundingClientRect().top;
      let i = 0; starts.forEach((s, j) => { if (y >= s) i = j; });
      tins.forEach((n, j) => {
        const off = j < i ? extras[j] : j > i ? 0 : Math.min(extras[j], Math.max(0, y - starts[j] - dwell * .2));
        n.style.transform = `translateY(${-off}px)`;
        btns[j].style.setProperty("--p", j < i ? 1 : j > i ? 0 : extras[j] ? off / extras[j] : 1);
      });
      setTab(i);
      if (opts.phases) {
        // 지금 읽는 단계(배경, 구현, 결과)를 탭 카드에 표시한다. 패널 끝까지 올라오면 마지막 단계를 표시한다.
        const vt = view.getBoundingClientRect().top + view.clientHeight * .35, phs = [...tins[i].querySelectorAll(".ph")];
        let cur = null;
        phs.forEach(ph => { if (!cur || ph.getBoundingClientRect().top <= vt) cur = ph.dataset.phase; });
        if (phs.length && y - starts[i] - dwell * .2 >= extras[i] - 2) cur = phs[phs.length - 1].dataset.phase;
        btns.forEach((b, j) => b.querySelectorAll(".tph i").forEach(x => x.classList.toggle("on", j === i && x.dataset.k === cur)));
      }
    }
    function measure(){
      if (paged()) return;
      if (isFlat()) { rootEl.style.height = ""; tins.forEach(n => { n.style.transform = ""; n.style.paddingTop = ""; }); act = -1; setTab(0); update(); return; }
      if (opts.pad) opts.pad(tins);
      const avail = view.clientHeight;
      dwell = Math.round(innerHeight * .35);
      extras = tins.map((n, j) => Math.max(0, n.scrollHeight - avail + (opts.lastFlush && j === tins.length - 1 ? 0 : 40)));
      starts = []; let acc = 0;
      extras.forEach(e => { starts.push(acc); acc += e + dwell * .2 + dwell; });
      rootEl.style.height = (stageEl.offsetHeight + starts[starts.length - 1] + extras[extras.length - 1] + dwell * .25) + "px";
      update();
    }
    const go = i => {
      if (isFlat()) { tps[i].scrollIntoView({ block: "start" }); btns[i].focus({ preventScroll: true }); return; }
      const top = scrollY + rootEl.getBoundingClientRect().top - (parseFloat(getComputedStyle(stageEl).top) || 0);
      scrollTo({ top: top + starts[i] + 1, behavior: "instant" });
      update(); btns[i].focus({ preventScroll: true });
    };
    btns.forEach((b, i) => {
      b.onclick = () => go(i);
      b.onkeydown = e => {
        const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
        if (k) { e.preventDefault(); go(Math.max(0, Math.min(btns.length - 1, i + k))); }
      };
    });
    new ResizeObserver(measure).observe(view);
    tins.forEach(n => new ResizeObserver(measure).observe(n));
    addEventListener("scroll", () => { if (!tick) { tick = true; requestAnimationFrame(update); } }, { passive: true });
    addEventListener("resize", measure);
    addEventListener("load", measure);
    flatMQ.addEventListener("change", measure);
    if (document.fonts) document.fonts.ready.then(measure);
    setTab(0); measure();
    return { go, measure };
  };

document.querySelectorAll(".op-scroll").forEach(root=>scrollTabs(root,root.querySelector(".op-tablist"),root.querySelector(".op-view"),{phases:root.classList.contains('tabs'),lastFlush:root.classList.contains('ctabs'),pad:root.classList.contains('tabs')?tins=>{const stage=root.firstElementChild,list=root.querySelector('.op-tablist'),view=root.querySelector('.op-view'),side=getComputedStyle(stage).gridTemplateColumns.split(' ').length>1;tins.forEach(n=>n.style.paddingTop=side?Math.max(0,list.firstElementChild.offsetTop-view.offsetTop)+'px':'')}:undefined}));
})();