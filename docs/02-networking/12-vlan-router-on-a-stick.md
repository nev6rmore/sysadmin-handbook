# VLAN и маршрутизация на одном интерфейсе

Теория: [VLAN](08-vlan.md). Здесь настраиваем маршрутизатор HQ-RTR (Linux) и коммутатор HQ-SW по плану из примера.

## Схема

| VLAN | Сеть | Адрес HQ-RTR (шлюз) |
|---|---|---|
| 100 | 192.168.100.0/27 | 192.168.100.1 |
| 200 | 192.168.100.32/28 | 192.168.100.33 |
| 999 | 192.168.100.48/29 | 192.168.100.49 |

Роутер подключён к коммутатору одним интерфейсом `ens19` (транк).

## Маршрутизатор (systemd-networkd)

Физический интерфейс адреса не получает, на нём создаются VLAN-интерфейсы.

`/etc/systemd/network/ens19.network`

```ini
[Match]
Name=ens19

[Network]
VLAN=ens19.100
VLAN=ens19.200
VLAN=ens19.999
```

Для каждого VLAN два файла. Пример для VLAN 100:

`/etc/systemd/network/ens19.100.netdev`

```ini
[NetDev]
Name=ens19.100
Kind=vlan

[VLAN]
Id=100
```

`/etc/systemd/network/ens19.100.network`

```ini
[Match]
Name=ens19.100

[Network]
Address=192.168.100.1/27
```

Для VLAN 200 и 999 меняются имя, `Id` и адрес (`192.168.100.33/28` и `192.168.100.49/29`).

Включите форвардинг и перезапустите сеть:

```bash
echo "net.ipv4.ip_forward=1" | sudo tee /etc/sysctl.d/99-forward.conf
sudo sysctl --system
sudo systemctl restart systemd-networkd
```

## Коммутатор HQ-SW

Зависит от того, какой коммутатор вы используете. Два распространённых варианта.

=== "Linux bridge"

    Порт `ens18` смотрит на роутер (транк), `ens19` на сервер, `ens20` на клиента.

    ```bash
    ip link add br0 type bridge vlan_filtering 1
    ip link set br0 up
    ip link set ens18 master br0
    ip link set ens19 master br0
    ip link set ens20 master br0
    ip link set ens18 up; ip link set ens19 up; ip link set ens20 up

    # убрать VLAN 1 по умолчанию
    bridge vlan del dev ens18 vid 1
    bridge vlan del dev ens19 vid 1
    bridge vlan del dev ens20 vid 1

    # транк к роутеру
    bridge vlan add dev ens18 vid 100
    bridge vlan add dev ens18 vid 200
    bridge vlan add dev ens18 vid 999

    # access-порты
    bridge vlan add dev ens19 vid 100 pvid untagged
    bridge vlan add dev ens20 vid 200 pvid untagged
    ```

    Адрес управления в VLAN 999 на самом коммутаторе:

    ```bash
    bridge vlan add dev br0 vid 999 self
    ip link add link br0 name br0.999 type vlan id 999
    ip addr add 192.168.100.50/29 dev br0.999
    ip link set br0.999 up
    ```

=== "Open vSwitch"

    ```bash
    ovs-vsctl add-br br0
    ovs-vsctl add-port br0 ens18 trunks=100,200,999
    ovs-vsctl add-port br0 ens19 tag=100
    ovs-vsctl add-port br0 ens20 tag=200
    ```

Команды `ip` и `bridge` действуют до перезагрузки. Для постоянной настройки сохраните их в сетевой конфигурации системы.

## Проверка

```bash
ip -d link show ens19.100      # видно "vlan id 100"
ip a                           # адреса на подинтерфейсах
bridge vlan show               # таблица VLAN на коммутаторе (Linux bridge)
ovs-vsctl show                 # конфигурация Open vSwitch
```

Итоговая проверка: клиент из VLAN 200 пингует сервер из VLAN 100 через шлюз `192.168.100.33`.

## Типичные ошибки

!!! warning "Если не работает"
    - Забыли `vlan_filtering 1` на мосту.
    - Порт сервера настроен как транк, а не access (нет `pvid untagged` или `tag=`).
    - В транке не добавлен один из VLAN.
    - Роутер не пересылает пакеты: нет `ip_forward`.
    - Интерфейс `ens19` на роутере поднят, но подинтерфейсы не созданы: проверьте `.network`-файл (строки `VLAN=`).
