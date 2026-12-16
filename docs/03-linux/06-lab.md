# Лабораторная: сервер с нуля

Нужна чистая виртуальная машина с Debian и снимок перед началом. Сначала пробуйте сами, решения смотрите потом.

## 1. Имя сервера

Задайте имя `hq-srv.au-team.irpo`.

??? success "Решение и проверка"
    ```bash
    sudo hostnamectl set-hostname hq-srv.au-team.irpo
    hostname -f
    ```
    Если `hostname -f` не показывает полное имя, добавьте его в `/etc/hosts`.

## 2. Пользователь

Создайте `sshuser` с UID 2027 и `sudo` без пароля. Подсказка: [пользователи и sudo](01-users.md).

??? success "Проверка"
    ```bash
    id -u sshuser                 # 2027
    sudo -l -U sshuser            # есть NOPASSWD: ALL
    ```

## 3. SSH

Порт 2027, вход только для `sshuser`, две попытки, баннер. Подсказка: [SSH](02-ssh.md).

??? success "Проверка"
    ```bash
    sudo sshd -T | grep -E "^(port|allowusers|maxauthtries|banner)"
    ssh -p 2027 sshuser@localhost
    ```

## 4. Часовой пояс

??? success "Проверка"
    ```bash
    timedatectl | grep "Time zone"
    ```

## Типичные ошибки

| Симптом | Причина |
|---|---|
| `Connection refused` | служба не запущена или слушает другой порт |
| `Permission denied` | неверный пароль или пользователя нет в `AllowUsers` |
| `sudo` просит пароль | ошибка в файле из `/etc/sudoers.d/` или другое имя пользователя |
