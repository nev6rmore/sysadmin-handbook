# Контроллер домена на Samba

**Samba AD DC** это контроллер домена, совместимый с Active Directory, но работающий на Linux. В нём есть каталог пользователей (LDAP), вход по Kerberos и собственный DNS. К такому домену подключаются и Linux-, и Windows-клиенты.

```mermaid
flowchart LR
  C[Клиент HQ-CLI] -->|DNS: найти домен| DC[(Контроллер домена Samba)]
  C -->|Kerberos: вход| DC
  C -->|LDAP: каталог| DC
```

| Понятие | Пример | Что это |
|---|---|---|
| Realm | `AU-TEAM.IRPO` | имя области Kerberos, пишется заглавными |
| Домен (NetBIOS) | `AU-TEAM` | короткое имя домена |
| Роль | `dc` | сервер работает как контроллер домена |
| DNS-бэкенд | `SAMBA_INTERNAL` | встроенный DNS Samba |

## Что нужно до установки

- Постоянный IP-адрес и имя сервера вида `br-srv.au-team.irpo`.
- Точное время (Kerberos не работает при расхождении больше 5 минут), см. [Время и NTP](../03-linux/05-time.md).
- Сервер указывает на **себя** как на DNS.
- Порт 53 свободен: другой DNS-сервер (например, BIND) на этой машине не запущен.

## Развёртывание домена

!!! note "На экзамене домен уже создан"
    В задании контроллер домена установлен и работает. Раздел ниже нужен, чтобы понимать, как он появляется.

```bash
sudo apt install samba winbind krb5-user smbclient
sudo systemctl disable --now smbd nmbd winbind
sudo systemctl mask smbd nmbd winbind
sudo mv /etc/samba/smb.conf /etc/samba/smb.conf.orig

sudo samba-tool domain provision --use-rfc2307 \
  --realm=AU-TEAM.IRPO --domain=AU-TEAM \
  --server-role=dc --dns-backend=SAMBA_INTERNAL \
  --adminpass='ПАРОЛЬ' --option="dns forwarder=77.88.8.7"

sudo cp /var/lib/samba/private/krb5.conf /etc/krb5.conf
sudo systemctl unmask samba-ad-dc
sudo systemctl enable --now samba-ad-dc
```

Проверка:

```bash
samba-tool domain info 127.0.0.1
host -t SRV _ldap._tcp.au-team.irpo
kinit administrator@AU-TEAM.IRPO && klist
```

## Администрирование: `samba-tool`

| Что сделать | Команда |
|---|---|
| Создать пользователя | `samba-tool user create hquser1` (пароль спросит) |
| Список пользователей | `samba-tool user list` |
| Сменить пароль | `samba-tool user setpassword hquser1` |
| Удалить пользователя | `samba-tool user delete hquser1` |
| Создать группу | `samba-tool group add hq` |
| Добавить в группу | `samba-tool group addmembers hq hquser1,hquser2` |
| Состав группы | `samba-tool group listmembers hq` |

Пять пользователей одной командой:

```bash
for i in 1 2 3 4 5; do samba-tool user create hquser$i 'ПАРОЛЬ'; done
samba-tool group add hq
samba-tool group addmembers hq hquser1,hquser2,hquser3,hquser4,hquser5
```

### Политика паролей

```bash
samba-tool domain passwordsettings show
samba-tool domain passwordsettings set --min-pwd-length=8 --account-lockout-threshold=5
```

| Параметр | Значение |
|---|---|
| `--min-pwd-length` | минимальная длина пароля |
| `--account-lockout-threshold` | сколько неудачных попыток до блокировки |
| `--account-lockout-duration` | на сколько минут блокируется учётная запись |
| `--complexity=off` | отключить требования к сложности пароля |

## Ввод Linux-клиента в домен

Клиент должен получить DNS контроллера домена, иначе он не найдёт домен: `resolvectl status`, `ping br-srv.au-team.irpo`.

=== "Debian и Ubuntu (realmd и sssd)"

    ```bash
    sudo apt install realmd sssd sssd-tools adcli samba-common-bin oddjob oddjob-mkhomedir packagekit
    sudo realm discover au-team.irpo
    sudo realm join -U administrator au-team.irpo
    realm list
    sudo pam-auth-update --enable mkhomedir
    id hquser1@au-team.irpo
    ```

=== "ALT Linux"

    В «Центре управления системой» откройте раздел **Аутентификация**, выберите **Домен Active Directory**, введите домен, имя компьютера и учётную запись администратора. Есть и командный вариант: `system-auth`, подробности через `system-auth --help`. Для HQ-CLI в задании важно, чтобы компьютер появился в домене и пользователи могли войти.

### Кому разрешён вход

```bash
sudo realm permit -g hq@au-team.irpo     # только группа hq
sudo realm permit --all                  # все пользователи домена
```

Чтобы входить коротким именем (`hquser1`, а не `hquser1@au-team.irpo`), в `/etc/sssd/sssd.conf` задайте `use_fully_qualified_names = False` и перезапустите `sssd`.

### sudo для доменной группы

Правила пишутся так же, как для обычных групп, см. [Пользователи, группы и sudo](../03-linux/01-users.md):

```
%hq ALL=(root) /usr/bin/cat, /usr/bin/grep, /usr/bin/id
```

Имя группы в правиле зависит от настройки имён: `%hq` или `%hq@au-team.irpo`. Проверка после входа доменным пользователем: `sudo -l`.

## Типичные ошибки

!!! warning "Если не получается"
    - Клиент не находит домен: DNS клиента указывает не на контроллер.
    - Ошибки Kerberos: расходится время на клиенте и сервере.
    - Служба не стартует: порт 53 занят другим DNS (BIND, `systemd-resolved`).
    - Пользователь создан, но войти не может: он не в разрешённой группе (`realm permit`) или у клиента нет домашнего каталога (`mkhomedir`).
    - `usermod -G` без `-a` на клиенте не относится к доменным группам: состав групп меняется только на контроллере.
