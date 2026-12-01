/* 기준본의 핵심 루프 카드에서 사례 탭으로 이어지는 전환을 이식한다. */
if(!/[?&]print=1\b/.test(location.search)){
  (() => {
    const list = document.querySelector("#systems .ctablist"), rootEl = document.querySelector("#systems .ctabs"), stage = rootEl.firstElementChild, btns = [...list.children];
    const lis = [...document.querySelectorAll(".core-loop > li")];
    const pairs = btns.map(b => ({ b, li: lis.find(li => li.querySelector("[data-case]")?.dataset.case === b.id.replace("case-tab-", "")) })).filter(p => p.li);
    const rest = lis.filter(li => !pairs.some(p => p.li === li));
    const reduce = matchMedia("(prefers-reduced-motion: reduce)"), wide = matchMedia("(min-width: 761px)");
    const layer = document.createElement("div"); layer.className = "morph"; layer.setAttribute("aria-hidden", "true"); layer.style.display = "none";
    const ghosts = pairs.map((p, i) => {
      const g = document.createElement("div"); g.className = "mg";
      const a = p.li.querySelector(".cl-c").cloneNode(true); a.classList.add("mg-a");
      const b = document.createElement("div"); b.className = "ctablist shown mg-b"; const bt = p.b.cloneNode(true); bt.removeAttribute("id"); bt.tabIndex = -1; bt.classList.toggle("on", i === 0); b.append(bt);
      g.append(a, b); layer.append(g); return g;
    });
    document.body.append(layer);
    const ease = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
    let tick = false;
    function frame(){
      tick = false;
      if (document.documentElement.classList.contains("paged")) { layer.remove(); return; }
      if (document.documentElement.classList.contains("flat")) { list.classList.add("shown"); layer.style.display = "none"; lis.forEach(li => { li.style.opacity = ""; li.inert = false; li.querySelectorAll(".cl-c,.hook").forEach(x => { x.style.visibility = ""; x.style.opacity = ""; }); }); return; }
      const stickyTop = parseFloat(getComputedStyle(stage).top) || 0;
      const y0 = scrollY + lis[0].getBoundingClientRect().top - innerHeight * .6, y1 = scrollY + rootEl.getBoundingClientRect().top - stickyTop;
      const t = Math.max(0, Math.min(1, (scrollY - y0) / Math.max(1, y1 - y0)));
      list.classList.toggle("shown", t >= 1);
      const morph = wide.matches && !reduce.matches && t > 0 && t < 1;
      layer.style.display = morph ? "" : "none";
      if (!morph) {
        const completed = wide.matches && !reduce.matches && t >= 1;
        lis.forEach(li => {
          li.style.opacity = completed ? "0" : "";
          li.inert = completed;
          li.querySelectorAll(".cl-c,.hook").forEach(x => { x.style.visibility = ""; x.style.opacity = ""; });
        });
        return;
      }
      lis.forEach(li => { li.style.opacity = ""; li.inert = false; });
      const e = ease(t), sr = stage.getBoundingClientRect();
      pairs.forEach((p, i) => {
        const card = p.li.querySelector(".cl-c"), hook = p.li.querySelector(".hook"), a = card.getBoundingClientRect(), br = p.b.getBoundingClientRect(), bt = stickyTop + (br.top - sr.top);
        const L = a.left + (br.left - a.left) * e, T = a.top + (bt - a.top) * e, W = a.width + (br.width - a.width) * e, H = a.height + (br.height - a.height) * e;
        const g = ghosts[i];
        g.style.cssText = `left:${L}px;top:${T}px;width:${W}px;height:${H}px;--a:${Math.max(0, 1 - e * 1.7)};--b:${Math.max(0, (e - .5) / .5)};--f:${Math.min(1, e * 2.5)}`;
        g.firstElementChild.style.width = a.width + "px"; g.firstElementChild.style.height = a.height + "px";
        card.style.visibility = "hidden"; if (hook) hook.style.opacity = String(Math.max(0, 1 - e * 2.2));
      });
      rest.forEach(li => li.style.opacity = String(Math.max(0, 1 - e * 1.6)));
    }
    const req = () => { if (!tick) { tick = true; requestAnimationFrame(frame); } };
    addEventListener("scroll", req, { passive: true });
    addEventListener("resize", req);
    frame();
  })();

}