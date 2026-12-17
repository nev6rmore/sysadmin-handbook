(function () {
  var NODES = { "isp": [300, 45], "hq-rtr": [140, 140], "br-rtr": [460, 140], "hq-srv": [65, 255], "hq-cli": [215, 255], "br-srv": [460, 255] };
  var LINKS = [["isp", "hq-rtr"], ["isp", "br-rtr"], ["hq-rtr", "hq-srv"], ["hq-rtr", "hq-cli"], ["br-rtr", "br-srv"]];
  var DIRS = [["basics", "01-basics/"], ["networking", "02-networking/"], ["linux", "03-linux/"], ["virtualization", "04-virtualization/"], ["windows", "05-windows-server/"], ["services", "06-services/"], ["security", "07-security/"], ["monitoring", "08-monitoring-backup/"], ["automation", "09-automation/"], ["exam", "10-demo-exam/"]];

  function drawNet(box, onPick) {
    var still = matchMedia("(prefers-reduced-motion: reduce)").matches, svg = '<svg viewBox="0 0 600 300" aria-label="Схема учебной сети">';
    LINKS.forEach(function (l, i) {
      var a = NODES[l[0]], b = NODES[l[1]], d = "M" + a + "L" + b;
      svg += '<path class="wire" d="' + d + '"/>';
      if (!still) svg += '<circle class="pkt" r="4"><animateMotion dur="' + (1.8 + i * 0.35) + 's" repeatCount="indefinite" path="' + d + '"/></circle>' +
        '<circle class="pkt back" r="3"><animateMotion dur="' + (2.6 + i * 0.2) + 's" repeatCount="indefinite" path="M' + b + 'L' + a + '"/></circle>';
    });
    Object.keys(NODES).forEach(function (n) {
      var p = NODES[n];
      svg += '<g class="node" tabindex="0" role="button" data-n="' + n + '" transform="translate(' + p + ')"><rect x="-44" y="-18" width="88" height="36" rx="10"/><text y="5">' + n.toUpperCase() + "</text></g>";
    });
    box.innerHTML = svg + "</svg>";
    box.querySelectorAll(".node").forEach(function (g) {
      function go() {
        box.querySelectorAll(".node").forEach(function (x) { x.classList.remove("on"); });
        g.classList.add("on"); onPick(g.getAttribute("data-n"));
      }
      g.addEventListener("click", go);
      g.addEventListener("keydown", function (e) { if (e.key === "Enter") go(); });
    });
  }

  function terminal(box) {
    box.innerHTML = '<div class="t-bar"><i></i><i></i><i></i><span>admin@handbook (симулятор)</span></div><div class="t-out" aria-live="polite"></div>' +
      '<label class="t-line"><span>$</span><input aria-label="Команда" placeholder="напиши help" autocapitalize="off" autocomplete="off" spellcheck="false"></label><div class="t-chips"></div>';
    var out = box.querySelector(".t-out"), input = box.querySelector("input"), hist = [], pos = 0;
    function print(text, cls) {
      var d = document.createElement("div"); d.textContent = text; if (cls) d.className = cls;
      out.appendChild(d); out.scrollTop = out.scrollHeight;
    }
    function run(raw) {
      var cmd = raw.trim(); if (!cmd) return;
      hist.push(cmd); pos = hist.length; print("$ " + cmd, "t-cmd");
      var a = cmd.toLowerCase().split(/\s+/);
      if (a[0] === "help") print("ls — разделы курса\ncd <раздел> — открыть раздел\nping <узел> — проверить узел на схеме\nneofetch, whoami, clear");
      else if (a[0] === "ls") print(DIRS.map(function (d) { return d[0] + "/"; }).join("  "));
      else if (a[0] === "cd") {
        var hit = DIRS.filter(function (d) { return d[0] === (a[1] || "").replace("/", ""); })[0];
        if (hit) location.href = new URL(hit[1], location.href).href; else print("нет такого раздела, смотри ls", "t-err");
      } else if (a[0] === "ping") {
        if (!NODES[a[1]]) { print("узлы: " + Object.keys(NODES).join(", "), "t-err"); return; }
        [1, 2, 3].forEach(function (i) {
          setTimeout(function () { print("64 bytes from " + a[1] + ": icmp_seq=" + i + " time=" + (Math.random() * 3 + 0.4).toFixed(2) + " ms"); }, i * 350);
        });
      } else if (a[0] === "whoami") print("будущий системный администратор");
      else if (a[0] === "neofetch") print("   .--.      OS: Методичка Linux\n  |o_o |     Shell: bash\n  |:_/ |     Разделов: " + DIRS.length + "\n //   \\ \\    Uptime: пока не сдашь экзамен");
      else if (a[0] === "sudo") print("Хорошая попытка. Инцидент будет записан в лог.", "t-err");
      else if (a[0] === "clear") out.textContent = "";
      else print(a[0] + ": command not found", "t-err");
    }
    input.addEventListener("keydown", function (e) {
      if (e.key === "Enter") { run(input.value); input.value = ""; }
      else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        pos = Math.max(0, Math.min(hist.length, pos + (e.key === "ArrowUp" ? -1 : 1)));
        input.value = hist[pos] || "";
      }
    });
    ["help", "ls", "ping hq-srv", "neofetch", "cd networking"].forEach(function (c) {
      var b = document.createElement("button"); b.type = "button"; b.textContent = c;
      b.onclick = function () { run(c); }; box.querySelector(".t-chips").appendChild(b);
    });
    ["[ OK ] Сеть поднята", "[ OK ] Курс смонтирован в /home/you", "Нажми на узел схемы или напиши help"].forEach(function (l, i) {
      setTimeout(function () { print(l, "t-ok"); }, 400 + i * 500);
    });
    return run;
  }

  function init() {
    var net = document.getElementById("net"), term = document.getElementById("term");
    document.body.classList.toggle("is-home", !!net);
    if (!net || net.firstChild) return;
    var run = terminal(term);
    drawNet(net, function (n) { run("ping " + n); });
  }
  if (typeof document$ !== "undefined") document$.subscribe(init);
  else document.addEventListener("DOMContentLoaded", init);
})();
