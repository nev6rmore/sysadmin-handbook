(function () {
  var reduced = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ===== Полоса прогресса чтения ===== */
  var bar = document.createElement("div");
  bar.id = "read-progress";
  function mountBar() {
    if (!document.getElementById("read-progress")) {
      document.body.appendChild(bar);
    }
  }
  if (document.body) { mountBar(); }
  else { document.addEventListener("DOMContentLoaded", mountBar); }

  function updateBar() {
    var h = document.documentElement;
    var max = h.scrollHeight - h.clientHeight;
    var p = max > 0 ? (h.scrollTop / max) * 100 : 0;
    bar.style.width = p + "%";
  }
  window.addEventListener("scroll", updateBar, { passive: true });
  window.addEventListener("resize", updateBar);

  /* ===== Подсветка карточек за курсором ===== */
  document.addEventListener("mousemove", function (e) {
    var t = e.target;
    var li = t && t.closest ? t.closest(".md-typeset .grid.cards > ul > li") : null;
    if (!li) return;
    var r = li.getBoundingClientRect();
    li.style.setProperty("--mx", (e.clientX - r.left) + "px");
    li.style.setProperty("--my", (e.clientY - r.top) + "px");
  }, { passive: true });

  /* ===== Появление блоков при прокрутке ===== */
  function initReveal() {
    if (reduced || !("IntersectionObserver" in window)) return;
    var sel = [
      ".md-typeset > h2",
      ".md-typeset > h3",
      ".md-typeset .md-typeset__scrollwrap",
      ".md-typeset .admonition",
      ".md-typeset details",
      ".md-typeset .highlight",
      ".md-typeset .tabbed-set",
      ".md-typeset .grid.cards > ul > li"
    ].join(",");
    var items = document.querySelectorAll(sel);

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        io.unobserve(el);
        el.classList.add("reveal-in");
        var d = parseFloat(el.style.getPropertyValue("--d")) || 0;
        setTimeout(function () {
          el.classList.remove("reveal", "reveal-in");
          el.style.removeProperty("--d");
        }, 900 + d * 1000);
      });
    }, { threshold: 0.06, rootMargin: "0px 0px -30px 0px" });

    Array.prototype.forEach.call(items, function (el) {
      if (el.classList.contains("reveal")) return;
      var idx = el.parentNode ? Array.prototype.indexOf.call(el.parentNode.children, el) : 0;
      el.style.setProperty("--d", (Math.min(idx, 8) * 0.06) + "s");
      el.classList.add("reveal");
      io.observe(el);
    });
  }

  /* ===== Печатающийся терминал на главной ===== */
  function initTyper() {
    var el = document.getElementById("typed");
    if (!el || el.getAttribute("data-typing")) return;
    el.setAttribute("data-typing", "1");
    var cmds = [
      "ip a",
      "ping -c 4 8.8.8.8",
      "systemctl status ssh",
      "iptables -t nat -L -n -v",
      "vtysh -c 'show ip ospf neighbor'",
      "ansible all -m ping",
      "lsblk && df -h",
      "named-checkconf && echo OK"
    ];
    if (reduced) { el.textContent = cmds[0]; return; }
    var ci = 0, pos = 0, erasing = false;
    function tick() {
      if (!document.body.contains(el)) return;
      var cmd = cmds[ci];
      if (!erasing) {
        pos++;
        el.textContent = cmd.slice(0, pos);
        if (pos === cmd.length) { erasing = true; setTimeout(tick, 1700); return; }
        setTimeout(tick, 50 + Math.random() * 70);
      } else {
        pos--;
        el.textContent = cmd.slice(0, pos);
        if (pos === 0) { erasing = false; ci = (ci + 1) % cmds.length; setTimeout(tick, 400); return; }
        setTimeout(tick, 22);
      }
    }
    tick();
  }

  /* ===== Анимированная сеть узлов в баннере ===== */
  function initNetwork() {
    var hero = document.querySelector(".hero");
    if (!hero || hero.querySelector(".hero-canvas")) return;

    var canvas = document.createElement("canvas");
    canvas.className = "hero-canvas";
    hero.insertBefore(canvas, hero.firstChild);
    var ctx = canvas.getContext("2d");
    if (!ctx) return;

    var w = 0, h = 0, nodes = [];
    var mouse = { x: -9999, y: -9999 };

    function resize() {
      var dpr = window.devicePixelRatio || 1;
      w = hero.clientWidth;
      h = hero.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.max(16, Math.min(58, Math.round((w * h) / 9000)));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          r: 1.2 + Math.random() * 1.8
        });
      }
      if (reduced) draw(false);
    }

    function draw(move) {
      ctx.clearRect(0, 0, w, h);
      var link = 130, mlink = 170, i, j, n, m, dx, dy, d, a;

      for (i = 0; i < nodes.length; i++) {
        n = nodes[i];
        if (move) {
          n.x += n.vx; n.y += n.vy;
          if (n.x < 0 || n.x > w) n.vx *= -1;
          if (n.y < 0 || n.y > h) n.vy *= -1;
          dx = mouse.x - n.x; dy = mouse.y - n.y;
          d = Math.sqrt(dx * dx + dy * dy);
          if (d < 140 && d > 1) { n.x += (dx / d) * 0.35; n.y += (dy / d) * 0.35; }
        }
      }

      for (i = 0; i < nodes.length; i++) {
        n = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          m = nodes[j];
          dx = n.x - m.x; dy = n.y - m.y;
          d = Math.sqrt(dx * dx + dy * dy);
          if (d < link) {
            a = (1 - d / link) * 0.45;
            ctx.strokeStyle = "rgba(255,59,59," + a.toFixed(3) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(m.x, m.y); ctx.stroke();
          }
        }
        dx = n.x - mouse.x; dy = n.y - mouse.y;
        d = Math.sqrt(dx * dx + dy * dy);
        if (d < mlink) {
          a = (1 - d / mlink) * 0.8;
          ctx.strokeStyle = "rgba(255,122,127," + a.toFixed(3) + ")";
          ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(n.x, n.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
      }

      for (i = 0; i < nodes.length; i++) {
        n = nodes[i];
        ctx.fillStyle = "rgba(255,90,95,0.9)";
        ctx.beginPath(); ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); ctx.fill();
      }
    }

    function frame() {
      if (!document.body.contains(canvas)) return;
      draw(true);
      requestAnimationFrame(frame);
    }

    hero.addEventListener("mousemove", function (e) {
      var r = hero.getBoundingClientRect();
      mouse.x = e.clientX - r.left;
      mouse.y = e.clientY - r.top;
    });
    hero.addEventListener("mouseleave", function () { mouse.x = -9999; mouse.y = -9999; });

    resize();
    if ("ResizeObserver" in window) { new ResizeObserver(resize).observe(hero); }
    else { window.addEventListener("resize", resize); }
    if (!reduced) frame();
  }

  function initAll() {
    initReveal();
    initTyper();
    initNetwork();
    updateBar();
  }

  if (typeof document$ !== "undefined") {
    document$.subscribe(initAll);
  } else {
    document.addEventListener("DOMContentLoaded", initAll);
  }
})();
