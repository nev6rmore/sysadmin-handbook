# OSPF через FRR

## Цель

Чтобы роутеры сами обменивались маршрутами до локальных сетей офисов через GRE-туннель. Туннель описан на странице [GRE-туннель](10-gre-tunnel.md).

## Что анонсируем

| Роутер | Туннель gre1 | LAN (ens19) |
|---|---|---|
| HQ-RTR | 10.10.10.1/30 | 192.168.100.1/24 |
| BR-RTR | 10.10.10.2/30 | 192.168.200.1/24 |

## Установка и запуск

```bash
sudo apt install frr
sudo nano /etc/frr/daemons      # ospfd=yes
sudo systemctl restart frr
sudo vtysh
```

## Настройка (одинаково на обоих роутерах)

```text
configure terminal
router ospf
 passive-interface default
exit

interface gre1
 ip ospf area 0
 no ip ospf passive
 ip ospf authentication message-digest
 ip ospf message-digest-key 1 md5 ВАШ_ПАРОЛЬ
 ip ospf network point-to-point
exit

interface ens19
 ip ospf area 0
exit

end
write memory
```

!!! note "Как это работает"
    `passive-interface default` отключает OSPF на всех интерфейсах, а на `gre1` он включается обратно командой `no ip ospf passive`. LAN-интерфейс остаётся пассивным: его сеть анонсируется, но соседей в ней никто не ищет.

!!! warning "Пароль"
    Ключ MD5 должен быть **одинаковым** на обоих роутерах. Не выкладывайте настоящий пароль в публичный репозиторий.

## Проверка

```text
show ip ospf neighbor
show ip route ospf
show ip ospf interface gre1
```

Сосед должен быть в состоянии `Full`, а в таблице маршрутов должна появиться чужая LAN-сеть. Итоговая проверка: пинг из LAN HQ в LAN BR.

## Типичные ошибки

!!! warning "Сосед не поднимается"
    - Разные пароли или номера ключей MD5.
    - Туннель не работает: сначала проверьте пинг `10.10.10.1` и `10.10.10.2`.
    - На одном из роутеров не включён `ospfd=yes` в `/etc/frr/daemons`.
    - Интерфейс остался пассивным: нет `no ip ospf passive`.
    - Разные типы сети на концах туннеля (на обоих должно быть `point-to-point`).
