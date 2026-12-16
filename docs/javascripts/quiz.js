(function () {
  /* вопрос, правильный ответ, два неверных */
  var Q = {
    "01-basics/02-number-systems": [["Чему равно двоичное 11000000?", "192", "128", "224"], ["Сколько бит в одном байте?", "8", "4", "16"]],
    "02-networking/02-osi-tcpip": [["На каком уровне OSI работает IP?", "Сетевом", "Канальном", "Транспортном"], ["Сколько уровней в модели OSI?", "7", "4", "5"]],
    "02-networking/03-ip-addressing": [["Какой адрес частный?", "10.1.2.3", "8.8.8.8", "172.32.0.1"], ["Сколько бит в IPv4-адресе?", "32", "48", "128"]],
    "02-networking/04-subnetting": [["Сколько хостов в сети /26?", "62", "64", "30"], ["Какая маска у /28?", "255.255.255.240", "255.255.255.224", "255.255.255.248"]],
    "02-networking/06-arp-icmp": [["Что узнаёт ARP по IP-адресу?", "MAC-адрес", "Имя хоста", "Номер порта"], ["Какой протокол использует ping?", "ICMP", "TCP", "UDP"]],
    "02-networking/08-vlan": [["Что такое trunk-порт?", "Порт, передающий несколько VLAN", "Порт только для одного ПК", "Отключённый порт"], ["Какой стандарт тегирует кадры VLAN?", "802.1Q", "802.11", "802.3af"]],
    "02-networking/09-nat": [["Чем PAT отличает соединения за одним адресом?", "Номерами портов", "MAC-адресами", "Именами хостов"]],
    "06-services/01-dns": [["Какая запись переводит адрес в имя?", "PTR", "A", "CNAME"], ["Какой порт использует DNS?", "53", "67", "22"]],
    "06-services/02-dhcp": [["Какой пакет DHCP клиент шлёт первым?", "Discover", "Offer", "Request"], ["На каком порту слушает DHCP-сервер?", "67", "53", "80"]]
  };

  function make(tag, cls, text) {
    var e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e;
  }

  function header(art) {
    var h1 = art.querySelector("h1");
    if (!h1 || art.querySelector(".hero, .page-meta")) return;
    var minutes = Math.max(1, Math.round(art.textContent.split(/\s+/).length / 160));
    var tab = document.querySelector(".md-tabs__item--active .md-tabs__link");
    var meta = make("div", "page-meta");
    if (tab) meta.appendChild(make("strong", "", tab.textContent.trim()));
    meta.appendChild(make("span", "", "Чтение: около " + minutes + " мин"));
    h1.parentNode.insertBefore(meta, h1.nextSibling);
  }

  function quiz(art) {
    var key = Object.keys(Q).filter(function (k) { return location.pathname.indexOf(k) > -1; })[0];
    if (!key || art.querySelector(".quiz")) return;
    var box = make("section", "quiz"), score = 0, done = 0;
    box.appendChild(make("p", "quiz-title", "Проверь себя"));
    var total = make("p", "quiz-score");
    Q[key].forEach(function (q) {
      box.appendChild(make("p", "quiz-q", q[0]));
      var row = make("div", "quiz-row");
      q.slice(1).map(function (t, i) { return { t: t, ok: i === 0, r: Math.random() }; })
        .sort(function (a, b) { return a.r - b.r; })
        .forEach(function (o) {
          var b = make("button", "", o.t); b.type = "button"; if (o.ok) b.dataset.ok = "1";
          b.addEventListener("click", function () {
            row.querySelectorAll("button").forEach(function (x) { x.disabled = true; if (x.dataset.ok) x.className = "right"; });
            if (o.ok) score++; else b.className = "wrong";
            total.textContent = ++done === Q[key].length ? "Правильно: " + score + " из " + done : "";
          });
          row.appendChild(b);
        });
      box.appendChild(row);
    });
    total.setAttribute("aria-live", "polite");
    box.appendChild(total);
    art.insertBefore(box, art.querySelector(".read-btn"));
  }

  function init() {
    var art = document.querySelector("article.md-content__inner");
    if (art) { header(art); quiz(art); }
  }
  if (typeof document$ !== "undefined") document$.subscribe(init);
  else document.addEventListener("DOMContentLoaded", init);
})();
