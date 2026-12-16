# DNS-сервер

## Что такое DNS

**DNS** (Domain Name System) переводит понятные имена (`hq-srv.au-team.irpo`) в IP-адреса и обратно. Без него пришлось бы запоминать адреса.

```mermaid
sequenceDiagram
 participant C as Клиент
 participant D as DNS-сервер
 participant F as Forwarder
 C->>D: какой IP у имени?
 D->>F: если не знает сам
 F-->>D: ответ
 D-->>C: IP-адрес
```

## Как устроено

Пространство имён иерархическое. Читается справа налево:

```
hq-srv . au-team . irpo .
 хост    домен     зона верхнего уровня  корень
```

| Роль | Что делает |
|---|---|
| Рекурсивный сервер (резолвер) | принимает запросы клиентов и ищет ответ, кэширует результат |
| Авторитетный сервер | хранит записи своей зоны и отвечает за неё |
| Сервер пересылки (forwarder) | запрос отправляется вышестоящему серверу, а не решается самостоятельно |

Как клиент узнаёт адрес: запрос идёт на настроенный DNS-сервер. Если у сервера нет ответа в кэше или в своей зоне, он спрашивает вышестоящий (forwarder) или обходит иерархию начиная с корневых серверов. Ответ кэшируется на время **TTL**.

## Типы записей

| Запись | Назначение | Пример |
|---|---|---|
| A | имя в адрес IPv4 | `hq-srv  A  192.168.100.2` |
| AAAA | имя в адрес IPv6 | |
| CNAME | псевдоним на другое имя | `www  CNAME  web` |
| NS | сервер, отвечающий за зону | |
| MX | почтовый сервер домена | |
| PTR | адрес в имя (обратная запись) | `2  PTR  hq-srv.au-team.irpo.` |
| SOA | служебная запись о зоне | |
| TXT | произвольный текст | |

## Прямая и обратная зоны

- **Прямая зона** (`au-team.irpo`): имя в адрес.
- **Обратная зона** (`100.168.192.in-addr.arpa`): адрес в имя. Адрес записывается наоборот: для сети `192.168.100.0/24` зона называется `100.168.192.in-addr.arpa`.

## Клиентская сторона

| Файл или команда | Роль |
|---|---|
| `/etc/hosts` | локальные соответствия имя-адрес, проверяются первыми |
| `/etc/resolv.conf` | адреса DNS-серверов и домен поиска |
| `resolvectl status` | настройки DNS в systemd-resolved |
| `dig имя`, `nslookup имя`, `host имя` | проверка разрешения имён |

---

## Практика: BIND9 на HQ-SRV

Задача: основной DNS-сервер офиса. Он разрешает имена устройств по таблице и обратно (PTR для серверов), а остальные запросы пересылает на публичный DNS.

Устройства и адреса из примера на странице [VLSM: план адресации](../02-networking/05-vlsm.md). В вашей работе адреса могут быть другими.

### Установка (Debian и Ubuntu)

```bash
sudo apt install bind9 bind9-utils
```

### Параметры сервера

`/etc/bind/named.conf.options`

```
options {
    directory "/var/cache/bind";
    listen-on { any; };
    recursion yes;
    allow-recursion { 127.0.0.0/8; 192.168.0.0/16; 10.0.0.0/8; 172.16.0.0/12; };
    forwarders { 77.88.8.7; 77.88.8.3; };
    dnssec-validation no;
};
```

!!! note "Про параметры"
    `forwarders` это публичные DNS, на которые пересылаются внешние запросы. `allow-recursion` ограничивает, кому сервер ищет ответы. `dnssec-validation no` часто отключают в учебных стендах, чтобы проверка подписей не мешала.

### Зоны

`/etc/bind/named.conf.local`

```
zone "au-team.irpo" {
    type master;
    file "/etc/bind/zones/db.au-team.irpo";
};

zone "100.168.192.in-addr.arpa" {
    type master;
    file "/etc/bind/zones/db.192.168.100";
};

zone "200.168.192.in-addr.arpa" {
    type master;
    file "/etc/bind/zones/db.192.168.200";
};
```

### Файл прямой зоны

```bash
sudo mkdir -p /etc/bind/zones
```

`/etc/bind/zones/db.au-team.irpo`

```
$TTL 1h
@   IN  SOA hq-srv.au-team.irpo. admin.au-team.irpo. (
            2026121501  ; serial
            1h          ; refresh
            15m         ; retry
            1w          ; expire
            1h )        ; negative cache TTL
    IN  NS  hq-srv.au-team.irpo.

hq-rtr  IN  A   192.168.100.1
hq-srv  IN  A   192.168.100.2
hq-cli  IN  A   192.168.100.34
br-rtr  IN  A   192.168.200.17
br-fw   IN  A   192.168.200.18
br-srv  IN  A   192.168.200.2
docker  IN  A   172.16.1.1
web     IN  A   172.16.2.1
```

!!! warning "Точка в конце имени"
    В полных именах внутри файла зоны точка в конце обязательна (`hq-srv.au-team.irpo.`). Без неё сервер допишет к имени ещё и имя зоны.

!!! note "Серийный номер"
    После каждого изменения файла зоны **увеличивайте serial**, иначе вторичные серверы не заметят изменений.

### Файлы обратных зон

`/etc/bind/zones/db.192.168.100`

```
$TTL 1h
@   IN  SOA hq-srv.au-team.irpo. admin.au-team.irpo. (
            2026121501 1h 15m 1w 1h )
    IN  NS  hq-srv.au-team.irpo.

2   IN  PTR hq-srv.au-team.irpo.
```

`/etc/bind/zones/db.192.168.200`

```
$TTL 1h
@   IN  SOA hq-srv.au-team.irpo. admin.au-team.irpo. (
            2026121501 1h 15m 1w 1h )
    IN  NS  hq-srv.au-team.irpo.

2   IN  PTR br-srv.au-team.irpo.
```

### Запуск и проверка

```bash
sudo chown -R root:bind /etc/bind/zones
sudo named-checkconf
sudo named-checkzone au-team.irpo /etc/bind/zones/db.au-team.irpo
sudo systemctl restart bind9
sudo systemctl enable bind9
```

```bash
dig @127.0.0.1 hq-srv.au-team.irpo        # прямое разрешение
dig @127.0.0.1 -x 192.168.100.2           # обратное разрешение
dig @127.0.0.1 ya.ru                      # пересылка на публичный DNS
```

Пути и названия службы на других дистрибутивах отличаются (например, в ALT Linux служба называется `bind`). Структура настройки та же.

## Типичные ошибки

!!! warning "Если не работает"
    - Ошибка в файле зоны (нет точки в конце имени, неправильные скобки): смотрите вывод `named-checkzone`.
    - Не увеличен serial после правки.
    - Порт 53 (UDP и TCP) закрыт файрволом.
    - У клиента в настройках другой DNS-сервер.
    - Не работает внешнее разрешение: у сервера нет выхода в интернет (NAT, маршрут по умолчанию).
