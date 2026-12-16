# GRE-туннель между HQ-RTR и BR-RTR

## Цель

Соединить офисы HQ и BR логическим каналом поверх существующей сети. Поверх туннеля дальше работает OSPF.

```mermaid
flowchart LR
 H[HQ-RTR] --- I((ISP)) --- B[BR-RTR]
 H -. GRE-туннель .- B
```

## Схема

| Роутер | Внешний интерфейс | Адрес туннеля gre1 |
|---|---|---|
| HQ-RTR | ens18, 192.168.10.2/30 | 10.10.10.1/30 |
| BR-RTR | ens18, 192.168.20.2/30 | 10.10.10.2/30 |

## Настройка (systemd-networkd)

=== "HQ-RTR"
    `/etc/systemd/network/gre1.netdev`
    ```ini
    [NetDev]
    Name=gre1
    Kind=gre

    [Tunnel]
    Local=192.168.10.2
    Remote=192.168.20.2
    TTL=255
    ```
    `/etc/systemd/network/gre1.network`
    ```ini
    [Match]
    Name=gre1

    [Network]
    Address=10.10.10.1/30
    ```

=== "BR-RTR"
    `/etc/systemd/network/gre1.netdev`
    ```ini
    [NetDev]
    Name=gre1
    Kind=gre

    [Tunnel]
    Local=192.168.20.2
    Remote=192.168.10.2
    TTL=255
    ```
    `/etc/systemd/network/gre1.network`
    ```ini
    [Match]
    Name=gre1

    [Network]
    Address=10.10.10.2/30
    ```

В `.network`-файл внешнего интерфейса (ens18) добавьте в секцию `[Network]` строку:

```ini
Tunnel=gre1
```

Применить настройки:

```bash
sudo systemctl restart systemd-networkd
```

## Проверка

```bash
ip a show gre1
ping 10.10.10.2     # с HQ-RTR
ping 10.10.10.1     # с BR-RTR
```

## Типичные ошибки

!!! warning "Если пинг через туннель не идёт"
    - Перепутаны `Local` и `Remote` на одном из роутеров.
    - Протокол GRE (номер 47) закрыт файрволом. В iptables его нужно разрешить.
    - В `ens18` не добавлена строка `Tunnel=gre1`.
    - Сначала проверьте, что роутеры пингуют друг друга по внешним адресам.
