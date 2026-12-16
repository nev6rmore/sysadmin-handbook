# Пользователи, группы и sudo

У каждого пользователя есть имя и номер (**UID**). **root** (UID 0) может всё, поэтому работают под обычным пользователем, а права поднимают через `sudo`.

| Файл | Что хранит |
|---|---|
| `/etc/passwd` | пользователи, UID, домашняя папка, оболочка |
| `/etc/shadow` | хеши паролей |
| `/etc/group` | группы |

## Практика: пользователь для демо-экзамена

```bash
sudo useradd -m -u 2027 -s /bin/bash sshuser   # -m домашняя папка, -u UID
sudo passwd sshuser                            # пароль из задания
id sshuser                                     # проверка
```

`sudo` без пароля задаётся отдельным файлом. `visudo` проверяет синтаксис и не даёт сломать `sudo`:

```bash
sudo visudo -f /etc/sudoers.d/sshuser
```

```
sshuser ALL=(ALL) NOPASSWD: ALL
```

Проверка: `su - sshuser`, затем `sudo -n id`. Должно показать `uid=0(root)`.

## Группы

```bash
sudo groupadd admins
sudo usermod -aG admins sshuser    # без -a прежние дополнительные группы пропадут
```

Право на `sudo` даёт группа `sudo` (Debian, Ubuntu) или `wheel` (ALT, RHEL), если она разрешена в настройках.
