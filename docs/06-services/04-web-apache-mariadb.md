# Веб-сервер Apache и база данных MariaDB

Типичный стек для сайта: **веб-сервер** принимает запросы, **PHP** выполняет код страниц, **MariaDB** хранит данные.

```mermaid
flowchart LR
  B[Браузер] -->|HTTP, порт 80| A[Apache + PHP]
  A -->|SQL| M[(MariaDB)]
```

## Установка

=== "Debian и Ubuntu"

    ```bash
    sudo apt install apache2 mariadb-server php libapache2-mod-php php-mysql
    sudo systemctl enable --now apache2 mariadb
    ```

=== "RHEL, Alma, Rocky"

    ```bash
    sudo dnf install httpd mariadb-server php php-mysqlnd
    sudo systemctl enable --now httpd mariadb
    ```

В ALT Linux служба Apache обычно называется `httpd2`. Точные имена пакетов ищите через `apt-cache search`.

| | Debian, Ubuntu | RHEL-семейство |
|---|---|---|
| Служба | `apache2` | `httpd` |
| Каталог сайта | `/var/www/html` | `/var/www/html` |
| Настройки | `/etc/apache2/` | `/etc/httpd/` |
| Журнал ошибок | `/var/log/apache2/error.log` | `/var/log/httpd/error_log` |

## База данных

```bash
sudo mariadb -e "CREATE DATABASE webdb CHARACTER SET utf8mb4;"
sudo mariadb -e "CREATE USER 'web'@'localhost' IDENTIFIED BY 'ПАРОЛЬ';"
sudo mariadb -e "GRANT ALL PRIVILEGES ON webdb.* TO 'web'@'localhost'; FLUSH PRIVILEGES;"
sudo mariadb webdb < dump.sql              # импорт схемы и данных из дампа
```

Проверка:

```bash
mariadb -u web -p webdb -e "SHOW TABLES;"
```

| Понятие | Что значит |
|---|---|
| Дамп (`dump.sql`) | текстовый файл с командами, которые воссоздают таблицы и данные |
| Пользователь `'web'@'localhost'` | учётная запись, которая может подключаться только с этого сервера |
| `GRANT ... ON webdb.*` | права только на одну базу |

## Размещение приложения

```bash
sudo cp index.php logo.png /var/www/html/
sudo rm -f /var/www/html/index.html        # иначе откроется стандартная страница
sudo chown -R www-data:www-data /var/www/html
```

В `index.php` найдите строки подключения к базе (`mysqli_connect`, `new PDO` или переменные с именем сервера, пользователя, пароля и базы) и впишите свои значения: сервер `localhost`, база `webdb`, пользователь `web` и его пароль.

!!! tip "Почему открывается не тот файл"
    В списке `DirectoryIndex` файл `index.html` стоит раньше `index.php`. Пока стандартная страница лежит в каталоге, она выигрывает. Удалите её.

## Проверка

```bash
sudo apache2ctl configtest                 # проверка настроек, ожидается Syntax OK
curl -I http://localhost                   # ответ 200 OK
sudo tail -n 30 /var/log/apache2/error.log
```

Если приложение должно открываться снаружи на порту 8080, нужен проброс порта на роутере: [NAT и проброс портов](../02-networking/13-nat-iptables.md).

## Другой порт

```
# /etc/apache2/ports.conf
Listen 8080
```

Также измените `<VirtualHost *:80>` на `<VirtualHost *:8080>` в файле сайта, затем `sudo systemctl restart apache2`.

## Типичные ошибки

!!! warning "Если не работает"
    - В браузере виден исходный код PHP: не установлен или не включён модуль PHP.
    - `Access denied for user`: неверный пароль или пользователь создан не для `localhost`.
    - Пустая страница: смотрите `error.log`.
    - Открывается стандартная страница Apache: не удалён `index.html`.
    - Сайт недоступен с другого узла: файрвол закрывает порт или не настроен проброс порта на роутере.
