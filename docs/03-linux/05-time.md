# Время и часовой пояс

Точное время нужно для журналов, сертификатов и входа в домен.

## Часовой пояс

```bash
timedatectl                                  # что настроено сейчас
timedatectl list-timezones | grep Europe
sudo timedatectl set-timezone Europe/Moscow  # укажите свой пояс
```

## Синхронизация по NTP

Служба **chrony** сверяет часы с сервером времени.

```bash
sudo apt install chrony
```

В `/etc/chrony/chrony.conf` на клиенте:

```
server адрес-ntp-сервера iburst
```

```bash
sudo systemctl restart chrony    # в ALT и RHEL: chronyd
chronyc sources                  # знак ^* отмечает выбранный источник
```

Чтобы раздавать время своей сети, на сервере добавьте `allow 192.168.0.0/16` (подставьте свою сеть).
