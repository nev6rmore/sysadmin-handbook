(function () {
  function el(html) { var d = document.createElement("div"); d.innerHTML = html.trim(); return d.firstChild; }
  function ip(n) { return [24, 16, 8, 0].map(function (s) { return (n >>> s) & 255; }).join("."); }
  function rows(list) {
    return list.map(function (r) { return "<dt>" + r[0] + "</dt><dd>" + r[1] + "</dd>"; }).join("");
  }

  function subnet(box) {
    box.appendChild(el('<div class="tool"><p class="tool-title">Калькулятор подсетей</p>' +
      '<label>Адрес и префикс<input value="192.168.100.10/26" inputmode="text" autocapitalize="off" spellcheck="false"></label><dl></dl></div>'));
    var input = box.querySelector("input"), out = box.querySelector("dl");
    function run() {
      var m = input.value.trim().match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)\s*\/\s*(\d+)$/);
      if (!m || m.slice(1, 5).some(function (x) { return x > 255; }) || m[5] > 32) {
        out.innerHTML = rows([["Формат", "192.168.1.10/24"]]); return;
      }
      var p = +m[5], a = ((m[1] << 24) | (m[2] << 16) | (m[3] << 8) | +m[4]) >>> 0;
      var mask = p ? (0xffffffff << (32 - p)) >>> 0 : 0;
      var net = (a & mask) >>> 0, last = (net | ~mask) >>> 0, small = p >= 31;
      out.innerHTML = rows([
        ["Маска", ip(mask)], ["Сеть", ip(net) + "/" + p],
        ["Первый хост", ip(small ? net : net + 1)], ["Последний хост", ip(small ? last : last - 1)],
        ["Broadcast", small ? "нет" : ip(last)],
        ["Хостов", p === 32 ? 1 : p === 31 ? 2 : Math.pow(2, 32 - p) - 2]
      ]);
    }
    input.addEventListener("input", run); run();
  }

  function converter(box) {
    var bases = [["Десятичная", 10, /^\d+$/], ["Двоичная", 2, /^[01]+$/], ["Шестнадцатеричная", 16, /^[0-9a-f]+$/i]];
    box.appendChild(el('<div class="tool"><p class="tool-title">Перевод между системами счисления</p>' +
      bases.map(function (b) { return "<label>" + b[0] + '<input autocapitalize="off" spellcheck="false"></label>'; }).join("") + "</div>"));
    var inputs = box.querySelectorAll("input");
    function fill(v, skip) {
      inputs.forEach(function (x, i) { if (i !== skip) x.value = v === null ? "" : v.toString(bases[i][1]).toUpperCase(); });
    }
    inputs.forEach(function (x, i) {
      x.addEventListener("input", function () {
        var s = x.value.replace(/\s/g, "");
        var v = bases[i][2].test(s) ? parseInt(s, bases[i][1]) : null;
        fill(v, i);
      });
    });
    fill(192, -1);
  }

  /* Отметка «Прочитано», хранится в браузере читателя */
  var KEY = "handbook-read";
  function load() { try { return JSON.parse(localStorage.getItem(KEY)) || []; } catch (e) { return []; } }
  function mark() {
    var done = load();
    document.querySelectorAll(".md-nav--primary a.md-nav__link").forEach(function (a) {
      a.classList.toggle("is-read", !a.hash && done.indexOf(a.pathname) > -1);
    });
  }
  function readButton() {
    var art = document.querySelector("article.md-content__inner");
    if (!art || art.querySelector(".hero, .read-btn")) return;
    var b = el('<button type="button" class="read-btn"></button>');
    function paint() {
      var on = load().indexOf(location.pathname) > -1;
      b.textContent = on ? "✓ Прочитано" : "Отметить как прочитанное";
      b.setAttribute("aria-pressed", on);
    }
    b.addEventListener("click", function () {
      var done = load(), i = done.indexOf(location.pathname);
      if (i > -1) done.splice(i, 1); else done.push(location.pathname);
      try { localStorage.setItem(KEY, JSON.stringify(done)); } catch (e) {}
      paint(); mark();
    });
    paint(); art.appendChild(b);
  }

  /* Широкие таблицы на телефоне превращаются в карточки */
  function tables() {
    document.querySelectorAll(".md-typeset table:not([class])").forEach(function (t) {
      var heads = Array.prototype.map.call(t.querySelectorAll("thead th"), function (th) { return th.textContent.trim(); });
      if (heads[0] === "№") { checklist(t); return; }
      var cells = Array.prototype.slice.call(t.querySelectorAll("tbody td"));
      var wordy = cells.some(function (td) { return td.textContent.length > 16; });
      if (heads.length < 2 || !wordy) return;
      t.querySelectorAll("tbody tr").forEach(function (tr) {
        Array.prototype.forEach.call(tr.children, function (td, i) {
          td.setAttribute("data-label", heads[i] || "");
          if (!td.textContent.trim()) td.classList.add("is-empty");
        });
      });
      t.setAttribute("data-cards", "");
    });
  }

  /* Чек-листы заданий: галочки запоминаются в браузере */
  function checklist(t) {
    if (t.hasAttribute("data-tasks")) return;
    t.setAttribute("data-tasks", "");
    t.querySelectorAll("tbody tr").forEach(function (tr) {
      var key = "task:" + location.pathname + ":" + tr.cells[0].textContent.trim();
      var box = el('<input type="checkbox" aria-label="Выполнено">');
      try { box.checked = !!localStorage.getItem(key); } catch (e) {}
      tr.classList.toggle("done", box.checked);
      box.addEventListener("change", function () {
        tr.classList.toggle("done", box.checked);
        try { if (box.checked) localStorage.setItem(key, "1"); else localStorage.removeItem(key); } catch (e) {}
      });
      tr.cells[0].appendChild(box);
    });
  }

  function init() {
    var s = document.getElementById("subnet-calc"), c = document.getElementById("base-conv");
    if (s && !s.firstChild) subnet(s);
    if (c && !c.firstChild) converter(c);
    tables(); readButton(); mark();
  }
  if (typeof document$ !== "undefined") document$.subscribe(init);
  else document.addEventListener("DOMContentLoaded", init);
})();
