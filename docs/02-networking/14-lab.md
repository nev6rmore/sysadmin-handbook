# Лабораторная: VLAN, маршрутизация и NAT

## Стенд

```mermaid
flowchart LR
 I((Интернет)) --- R[Роутер] ---|trunk| S[Мост VLAN aware]
 S ---|VLAN 100| A[Сервер]
 S ---|VLAN 200| B[Клиент]
```

Три ВМ с Debian в Proxmox. У моста включите **VLAN aware**. Адаптеру сервера задайте тег 100, клиента 200, внутреннему адаптеру роутера тег не задавайте.

| Устройство | Адрес | Шлюз |
|---|---|---|
| Роутер, VLAN 100 | 192.168.100.1/27 | |
| Роутер, VLAN 200 | 192.168.200.1/28 | |
| Сервер | 192.168.100.2/27 | 192.168.100.1 |
| Клиент | 192.168.200.2/28 | 192.168.200.1 |

В примерах `ens18` смотрит в интернет, `ens19` во внутреннюю сеть. Свои имена узнайте через `ip link`. Команды `ip` действуют до перезагрузки.

## 1. Подинтерфейсы на роутере

??? success "Решение"
    ```bash
    sudo ip link set ens19 up
    sudo ip link add link ens19 name ens19.100 type vlan id 100
    sudo ip link add link ens19 name ens19.200 type vlan id 200
    sudo ip addr add 192.168.100.1/27 dev ens19.100
    sudo ip addr add 192.168.200.1/28 dev ens19.200
    sudo ip link set ens19.100 up
    sudo ip link set ens19.200 up
    ```

## 2. Адреса на сервере и клиенте

??? success "Решение (сервер, для клиента замените адреса)"
    ```bash
    sudo ip addr flush dev ens18
    sudo ip addr add 192.168.100.2/27 dev ens18
    sudo ip link set ens18 up
    sudo ip route add default via 192.168.100.1
    ```

## 3. Маршрутизация

??? success "Решение и проверка"
    На роутере:
    ```bash
    sudo sysctl -w net.ipv4.ip_forward=1
    ```
    С клиента: `ping 192.168.100.2`.

## 4. NAT в интернет

??? success "Решение и проверка"
    На роутере:
    ```bash
    sudo iptables -t nat -A POSTROUTING -o ens18 -j MASQUERADE
    sudo iptables -t nat -L -n -v
    ```
    С клиента: `ping 8.8.8.8`.

## Если не работает

| Симптом | Что проверить |
|---|---|
| Не пингуется свой шлюз | тег VLAN на адаптере ВМ, `ip -d link show` на роутере |
| Шлюз есть, соседняя VLAN нет | `ip_forward`, шлюз на втором устройстве |
| Соседняя VLAN есть, интернета нет | NAT, маршрут по умолчанию на роутере |
