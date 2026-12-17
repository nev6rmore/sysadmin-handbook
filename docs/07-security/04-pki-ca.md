# Центр сертификации и HTTPS

**PKI** (инфраструктура открытых ключей) позволяет клиенту убедиться, что он говорит именно с нужным сервером. Для этого сервер предъявляет **сертификат**, подписанный **центром сертификации (CA)**, которому клиент доверяет.

```mermaid
flowchart LR
  K[Закрытый ключ сервера] --> R[Запрос CSR]
  R --> CA[Центр сертификации]
  CA --> C[Сертификат сервера]
  CA -.->|корневой сертификат ca.crt| T[Доверенные сертификаты клиента]
```

| Файл | Что это | Кому показывать |
|---|---|---|
| `ca.key` | закрытый ключ центра сертификации | **никому**, хранить в безопасном месте |
| `ca.crt` | корневой сертификат центра | устанавливается на всех клиентах |
| `web.key` | закрытый ключ сервера | только самому серверу |
| `web.csr` | запрос на сертификат | передаётся центру сертификации |
| `web.crt` | сертификат сервера | отдаётся клиентам, лежит на сервере |

Важные поля сертификата: **CN** (имя), **SAN** (список имён, для которых он действителен; современные браузеры проверяют именно его), **срок действия** и **издатель**.

## Создание центра сертификации

```bash
sudo mkdir -p /opt/ca && cd /opt/ca
sudo openssl genrsa -out ca.key 4096
sudo openssl req -x509 -new -nodes -key ca.key -sha256 -days 3650 \
  -subj "/C=RU/O=AU-TEAM/CN=AU-TEAM Root CA" -out ca.crt
sudo chmod 600 ca.key
```

## Выпуск сертификата для сайта

Файл `web.cnf` с именем сайта:

```ini
[req]
distinguished_name = dn
req_extensions = v3
prompt = no

[dn]
CN = web.au-team.irpo

[v3]
subjectAltName = DNS:web.au-team.irpo
```

```bash
sudo openssl genrsa -out web.key 2048
sudo openssl req -new -key web.key -config web.cnf -out web.csr
sudo openssl x509 -req -in web.csr -CA ca.crt -CAkey ca.key -CAcreateserial \
  -out web.crt -days 30 -sha256 -extfile web.cnf -extensions v3
```

Для второго сайта повторите те же команды с именем `docker.au-team.irpo` (свой `.cnf`, ключ и сертификат). Срок `-days 30` соответствует требованию задания.

Проверка:

```bash
openssl verify -CAfile ca.crt web.crt
openssl x509 -in web.crt -noout -subject -issuer -dates -ext subjectAltName
```

Совпадают ли ключ и сертификат:

```bash
openssl x509 -noout -modulus -in web.crt | md5sum
openssl rsa  -noout -modulus -in web.key | md5sum      # суммы должны совпасть
```

## Доверие на клиенте

=== "Debian и Ubuntu"

    ```bash
    sudo cp ca.crt /usr/local/share/ca-certificates/au-team-ca.crt
    sudo update-ca-certificates
    ```

=== "RHEL, Alma, Rocky, ALT"

    ```bash
    sudo cp ca.crt /etc/pki/ca-trust/source/anchors/au-team-ca.crt
    sudo update-ca-trust
    ```

!!! note "Браузеры используют свои хранилища"
    Firefox хранит доверенные центры отдельно: **Настройки → Приватность и защита → Сертификаты → Центры сертификации → Импортировать**. Браузеры на основе Chromium в Linux часто берут сертификаты из базы NSS: `certutil -d sql:$HOME/.pki/nssdb -A -t "C,," -n AU-TEAM -i ca.crt` (пакет `libnss3-tools`). Если после установки в систему браузер всё равно ругается, добавьте сертификат ещё и в браузер.

## Подключение к серверу

Файлы кладут на сервер, который будет шифровать трафик (в задании это прокси на ISP):

```bash
sudo mkdir -p /etc/nginx/ssl
sudo cp web.crt web.key /etc/nginx/ssl/
sudo chmod 600 /etc/nginx/ssl/web.key
```

Настройка `listen 443 ssl` показана на странице [Обратный прокси Nginx](../06-services/05-nginx-proxy.md).

Проверка:

```bash
curl --cacert ca.crt https://web.au-team.irpo
openssl s_client -connect web.au-team.irpo:443 -servername web.au-team.irpo </dev/null | head -20
```

## Отечественные алгоритмы (ГОСТ)

Для ГОСТ нужен модуль `gost-engine` для OpenSSL. Последовательность действий та же (ключ, запрос, подпись центром), меняется тип ключа и алгоритм подписи. Точные команды зависят от версии OpenSSL и дистрибутива, смотрите документацию модуля. На учебном стенде достаточно понимать схему, а проверку браузером удобнее сначала сделать на RSA.

## Типичные ошибки

!!! warning "Если браузер предупреждает о сертификате"
    - Корневой сертификат центра не добавлен в доверенные (ни в систему, ни в браузер).
    - Имя в адресной строке не входит в SAN сертификата.
    - Срок сертификата истёк или на клиенте неверное время.
    - Ключ не соответствует сертификату (проверьте суммы `modulus`).
    - Сервер отдаёт старый сертификат: после замены файлов не выполнен `systemctl reload nginx`.
