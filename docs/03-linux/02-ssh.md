# SSH: удалённый доступ

**SSH** даёт защищённый терминал на другом компьютере. Сервер слушает порт 22, если не указано иное.

```mermaid
flowchart LR
 A[Клиент: ssh] -->|шифрованный канал| B[Сервер: sshd]
```

## Настройка под задание

Файл `/etc/ssh/sshd_config` (в ALT: `/etc/openssh/sshd_config`):

```
Port 2027
AllowUsers sshuser
MaxAuthTries 2
Banner /etc/ssh/banner
```

```bash
echo "Authorized access only" | sudo tee /etc/ssh/banner
sudo sshd -t                     # проверка конфигурации, тишина значит порядок
sudo systemctl restart ssh       # в ALT и RHEL служба называется sshd
sudo ss -tlnp | grep 2027        # слушает ли порт
```

!!! warning "Частые причины, почему не применилось"
    Файлы в `sshd_config.d/` могут переопределять настройки. В новых Ubuntu после смены порта нужно `sudo systemctl daemon-reload` и `sudo systemctl restart ssh.socket`.

Не закрывайте текущий сеанс, пока не проверили новый вход:

```bash
ssh -p 2027 sshuser@адрес-сервера
```

## Вход по ключу

```bash
ssh-keygen -t ed25519
ssh-copy-id -p 2027 sshuser@адрес-сервера
```

Закрытый ключ остаётся только у вас, на сервер копируется открытый.
