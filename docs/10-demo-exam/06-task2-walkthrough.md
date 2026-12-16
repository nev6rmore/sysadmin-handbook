# Разбор задания 2 по шагам

Требования смотрите в [чек-листе задания 2](03-task2-administration.md). Команды показывают подход: имена, адреса и пути берите из своего задания и стенда.

## 1. Домен Samba (BR-SRV)

```bash
for i in 1 2 3 4 5; do samba-tool user create hquser$i; done
samba-tool group add hq
samba-tool group addmembers hq hquser1,hquser2,hquser3,hquser4,hquser5
samba-tool domain passwordsettings set --min-pwd-length=8 --account-lockout-threshold=5
samba-tool group listmembers hq
```

Ввод HQ-CLI в домен на ALT делается через «Центр управления системой», раздел аутентификации. DNS клиента должен позволять найти домен.

Права группы, `visudo -f /etc/sudoers.d/hq` на HQ-CLI:

```
%hq ALL=(root) /bin/cat, /bin/grep, /usr/bin/id
```

Пути проверьте через `command -v cat grep id`. Войдите пользователем домена и выполните `sudo -l`.

## 2. RAID 0 и NFS (HQ-SRV)

```bash
lsblk
mdadm --create /dev/md0 --level=0 --raid-devices=2 /dev/sdb /dev/sdc
mdadm --detail --scan > /etc/mdadm.conf
fdisk /dev/md0               # n: раздел, w: записать
mkfs.ext4 /dev/md0p1
mkdir /raid
echo "UUID=$(blkid -s UUID -o value /dev/md0p1) /raid ext4 defaults 0 0" >> /etc/fstab
mount -a && df -h /raid
```

Дальше по статье [NFS](../03-linux/04-nfs.md): в `exports` указывайте только сеть HQ-CLI.

## 3. chrony (ISP)

```
local stratum 5
allow сеть-клиентов
```

На клиентах строка `server адрес-ISP iburst`. Проверка: `chronyc sources`.

## 4. Ansible (BR-SRV)

Файл `/etc/ansible/ansible.cfg`:

```ini
[defaults]
inventory = /etc/ansible/hosts
host_key_checking = False
interpreter_python = auto_silent
```

В `hosts` впишите четыре узла с пользователями и портами. Проверка: `ansible all -m ping`. Для маршрутизаторов не на Linux нужны сетевые модули этой системы.

## 5. Веб-приложения

Docker на BR-SRV: загрузите образы с диска (`docker load -i файл.tar`), посмотрите имена в `docker images`, опишите приложение и БД в `compose.yaml`. Переменные окружения возьмите из задания.

Apache на HQ-SRV:

```bash
mariadb -e "CREATE DATABASE webdb; CREATE USER 'web'@'localhost' IDENTIFIED BY 'пароль'; GRANT ALL ON webdb.* TO 'web'@'localhost';"
mariadb webdb < dump.sql
cp index.php logo.png /var/www/html/
```

В `index.php` впишите данные БД и проверьте, что `index.html` не открывается вместо него.

## 6. Проброс портов

```bash
iptables -t nat -A PREROUTING -i внешний-интерфейс -p tcp --dport 8080 -j DNAT --to-destination адрес:порт
```

Так делают все четыре правила. Сохраните их и проверяйте **снаружи**, с другого узла. Если на роутере не Linux, синтаксис будет другим.
