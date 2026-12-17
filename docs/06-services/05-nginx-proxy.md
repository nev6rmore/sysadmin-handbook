# Обратный прокси Nginx и HTTP-аутентификация

**Обратный прокси** принимает запросы клиентов и пересылает их на внутренние серверы. Клиент видит один адрес, а за ним могут стоять несколько приложений.

```mermaid
flowchart LR
  U[Клиент] -->|web.au-team.irpo| P[ISP: Nginx]
  U -->|docker.au-team.irpo| P
  P --> H[Веб-приложение HQ-SRV]
  P --> B[testapp на BR-SRV]
```

| Что даёт прокси | Пример |
|---|---|
| Одна точка входа | несколько сайтов на одном адресе |
| Выбор сайта по имени | `web.au-team.irpo` и `docker.au-team.irpo` идут на разные серверы |
| Защита | пароль на входе, шифрование HTTPS |

## Установка

```bash
sudo apt install nginx apache2-utils      # apache2-utils содержит htpasswd
sudo systemctl enable --now nginx
```

## Настройка

Файл `/etc/nginx/conf.d/proxy.conf`:

```nginx
server {
    listen 80;
    server_name web.au-team.irpo;

    auth_basic "Restricted";
    auth_basic_user_file /etc/nginx/.htpasswd;

    location / {
        proxy_pass http://172.16.1.2:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

server {
    listen 80;
    server_name docker.au-team.irpo;

    location / {
        proxy_pass http://172.16.2.2:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

!!! note "Почему в `proxy_pass` внешние адреса роутеров"
    ISP не знает внутренних сетей офисов. Поэтому прокси обращается к **внешним** адресам HQ-RTR и BR-RTR на порт 8080, а роутеры пробрасывают этот порт на внутренние серверы (см. [NAT и проброс портов](../02-networking/13-nat-iptables.md)). Адреса в примере условные, подставьте свои.

Если в каталоге `/etc/nginx/sites-enabled/` остался сайт `default`, удалите ссылку на него, иначе он может перехватывать запросы.

## Пароль на входе

```bash
sudo htpasswd -c /etc/nginx/.htpasswd WEB      # -c создаёт файл, только при первом пользователе
sudo nginx -t && sudo systemctl reload nginx
```

Логин и пароль берите из задания. Ключ `-c` для второго и следующих пользователей не указывают, иначе файл будет создан заново.

## Проверка

```bash
curl -I http://web.au-team.irpo                             # ожидается 401
curl -I -u WEB:ПАРОЛЬ http://web.au-team.irpo               # ожидается 200
curl -I -H "Host: docker.au-team.irpo" http://127.0.0.1     # проверка без DNS
```

Имена `web.au-team.irpo` и `docker.au-team.irpo` должны разрешаться в DNS (см. [DNS-сервер](01-dns.md)).

## Перевод на HTTPS

Сертификаты выпускаются по инструкции [Центр сертификации и HTTPS](../07-security/04-pki-ca.md). Затем:

```nginx
server {
    listen 80;
    server_name web.au-team.irpo;
    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl;
    server_name web.au-team.irpo;

    ssl_certificate     /etc/nginx/ssl/web.crt;
    ssl_certificate_key /etc/nginx/ssl/web.key;

    auth_basic "Restricted";
    auth_basic_user_file /etc/nginx/.htpasswd;

    location / {
        proxy_pass http://172.16.1.2:8080;
        proxy_set_header Host $host;
    }
}
```

## Типичные ошибки

| Симптом | Причина |
|---|---|
| 502 Bad Gateway | прокси не достучался до приложения: неверный адрес или порт, нет проброса порта |
| 401 Unauthorized | нужно ввести логин и пароль, или файл `.htpasswd` неверный |
| Открывается не тот сайт | `server_name` не совпадает с именем в запросе, или мешает сайт `default` |
| `nginx -t` сообщает об ошибке | пропущена `;` или `}`, неверный путь к сертификату |
| Браузер ругается на сертификат | клиент не доверяет CA или имя в сертификате не совпадает |
