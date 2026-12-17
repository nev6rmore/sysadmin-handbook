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
    "06-services/02-dhcp": [["Какой пакет DHCP клиент шлёт первым?", "Discover", "Offer", "Request"], ["На каком порту слушает DHCP-сервер?", "67", "53", "80"]],
    "01-basics/05-filesystems": [["Какой файл отвечает за монтирование при загрузке?", "/etc/fstab", "/etc/passwd", "/etc/hosts"]],
    "01-basics/06-processes": [["Какая команда включает автозапуск службы?", "systemctl enable", "systemctl start", "systemctl status"]],
    "01-basics/07-terminal": [["Что делает знак | между командами?", "Передаёт вывод следующей команде", "Запускает их одновременно в фоне", "Записывает вывод в файл"]],
    "01-basics/08-troubleshooting": [["Пинг по IP есть, по имени нет. Что проверять?", "DNS", "Кабель", "Маску подсети"]],
    "03-linux/01-users": [["Что задаёт ключ -u у useradd?", "UID", "Имя группы", "Пароль"]],
    "03-linux/02-ssh": [["Какая команда проверяет конфигурацию sshd?", "sshd -t", "ssh -v", "ss -tlnp"]],
    "03-linux/03-raid": [["Сколько дисков минимум нужно для RAID 5?", "3", "2", "4"]],
    "03-linux/04-nfs": [["В каком файле описывают общие папки NFS?", "/etc/exports", "/etc/fstab", "/etc/nfs.share"]],
    "03-linux/05-time": [["Какая служба синхронизирует время в статье?", "chrony", "cron", "rsync"]],
    "04-virtualization/01-basics": [["Где работает гипервизор 1 типа?", "Прямо на железе", "Внутри обычной ОС", "В браузере"]],
    "04-virtualization/02-proxmox": [["На каком порту веб-интерфейс Proxmox?", "8006", "8080", "443"]],
    "04-virtualization/03-docker": [["Что сохраняет данные после удаления контейнера?", "Том", "Образ", "Порт"]],
    "05-windows-server/01-ad": [["Что хранит каталог и проверяет вход в домен?", "Контроллер домена", "OU", "DHCP-сервер"]],
    "05-windows-server/02-dns-dhcp": [["Какой DNS указывать клиентам домена?", "Контроллер домена", "Любой публичный", "Шлюз провайдера"]],
    "05-windows-server/03-gpo": [["Какая команда обновляет политики на клиенте?", "gpupdate /force", "gpresult /r", "ipconfig /renew"]],
    "07-security/01-firewall": [["Какая цепочка обрабатывает проходящий трафик?", "FORWARD", "INPUT", "OUTPUT"]],
    "07-security/02-hardening": [["Что делает fail2ban?", "Блокирует адреса, подбирающие пароль", "Шифрует диск", "Обновляет систему"]],
    "07-security/03-certificates-vpn": [["Шифрует ли GRE трафик сам по себе?", "Нет", "Да, всегда", "Только по UDP"]],
    "08-monitoring-backup/01-logs": [["Какая команда следит за журналом в реальном времени?", "journalctl -f", "journalctl -b", "journalctl -p err"]],
    "08-monitoring-backup/02-monitoring": [["Какая команда показывает занятое место на дисках?", "df -h", "free -h", "uptime"]],
    "08-monitoring-backup/03-backup": [["Что значит «1» в правиле 3-2-1?", "Одна копия в другом месте", "Один носитель", "Одна копия в год"]],
    "09-automation/01-bash": [["Как сделать скрипт исполняемым?", "chmod +x", "chown +x", "bash -n"]],
    "09-automation/02-ansible": [["Что нельзя использовать для отступов в YAML?", "Табы", "Пробелы", "Дефисы"]],
    "06-services/03-samba-dc": [["Какой командой создают пользователя в домене Samba?", "samba-tool user create", "useradd", "smbpasswd --new"], ["Что должно совпадать на клиенте и контроллере домена для работы Kerberos?", "Время", "Версия ядра", "Объём диска"]],
    "06-services/04-web-apache-mariadb": [["Почему вместо index.php открывается стандартная страница?", "Файл index.html имеет приоритет", "Закрыт порт 22", "Не создан пользователь Linux"], ["Какая команда проверяет настройки Apache?", "apache2ctl configtest", "nginx -t", "sshd -t"]],
    "06-services/05-nginx-proxy": [["Что означает ошибка 502 Bad Gateway?", "Прокси не достучался до приложения", "Нужен пароль", "Страница перенесена"], ["Какая команда проверяет конфигурацию Nginx?", "nginx -t", "nginx -v", "nginx -s stop"]],
    "06-services/06-cups": [["Какой порт использует CUPS?", "631", "80", "53"], ["Какая команда показывает принтеры и очереди?", "lpstat -t", "lsblk", "ss -tulpn"]],
    "07-security/04-pki-ca": [["Почему клиент доверяет сертификату сервера?", "Корневой сертификат CA есть в доверенных", "Сертификат большого размера", "Сервер знает пароль клиента"], ["Какой файл нельзя передавать другим?", "Закрытый ключ (.key)", "Сертификат (.crt)", "Запрос (.csr)"]],
    "08-monitoring-backup/04-atop": [["Сколько секунд в интервале 7 минут?", "420", "70", "700"], ["Как открыть сохранённый журнал atop?", "atop -r файл", "atop -w файл", "top -f файл"]]
  };

  function make(tag, cls, text) {
    var e = document.createElement(tag); e.className = cls; if (text) e.textContent = text; return e;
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
    if (art) quiz(art);
  }
  if (typeof document$ !== "undefined") document$.subscribe(init);
  else document.addEventListener("DOMContentLoaded", init);
})();
