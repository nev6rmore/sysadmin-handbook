# Сервисы

Серверные службы: что это, как работает и как настроить.

## Страницы раздела

<div class="grid cards" markdown>

-   :material-dns-outline:{ .lg .middle } __DNS-сервер__

    ---

    Иерархия, записи, прямые и обратные зоны, BIND9

    [:octicons-arrow-right-24: Открыть](01-dns.md)

-   :material-ip-network-outline:{ .lg .middle } __DHCP-сервер__

    ---

    Схема DORA, опции, настройка на роутере

    [:octicons-arrow-right-24: Открыть](02-dhcp.md)

-   :material-domain:{ .lg .middle } __Контроллер домена Samba__

    ---

    Домен, пользователи, группы, вход клиента

    [:octicons-arrow-right-24: Открыть](03-samba-dc.md)

-   :material-web:{ .lg .middle } __Apache и MariaDB__

    ---

    Веб-приложение, база данных, импорт дампа

    [:octicons-arrow-right-24: Открыть](04-web-apache-mariadb.md)

-   :material-swap-horizontal:{ .lg .middle } __Обратный прокси Nginx__

    ---

    Несколько сайтов за одним адресом, пароль, HTTPS

    [:octicons-arrow-right-24: Открыть](05-nginx-proxy.md)

-   :material-printer:{ .lg .middle } __Принт-сервер CUPS__

    ---

    Виртуальный PDF-принтер и подключение клиента

    [:octicons-arrow-right-24: Открыть](06-cups.md)

</div>

## Планируется

- [x] Контроллер домена на Samba: домен, пользователи, группы, политика паролей, ввод клиента в домен
- [x] Веб-сервер Apache и база данных MariaDB: развёртывание приложения, импорт дампа
- [x] Обратный прокси-сервер (Nginx) и HTTP-аутентификация
- [x] Принт-сервер CUPS и виртуальный PDF-принтер
- [ ] Файловые службы (NFS, Samba)
- [ ] Почта
