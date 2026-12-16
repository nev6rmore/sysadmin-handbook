# NAT и проброс портов на iptables

Теория: [NAT и PAT](09-nat.md). Настраиваем выход в интернет и проброс портов на Linux-маршрутизаторах.

## Исходные данные

| Устройство | Интерфейс к ISP | Внутренние сети |
|---|---|---|
| ISP | uplink: ens18, к HQ: 172.16.1.1/28, к BR: 172.16.2.1/28 | |
| HQ-RTR | 172.16.1.2/28 | 192.168.100.0/24 (VLAN) |
| BR-RTR | 172.16.2.2/28 | 192.168.200.0/24 |

Имена интерфейсов могут отличаться, проверьте их командой `ip a`.

## Подготовка

На всех трёх маршрутизаторах включите форвардинг:

```bash
echo "net.ipv4.ip_forward=1" | sudo tee /etc/sysctl.d/99-forward.conf
sudo sysctl --system
```

## PAT на ISP

Офисы выходят в интернет через uplink ISP (ens18):

```bash
sudo iptables -t nat -A POSTROUTING -s 172.16.1.0/28 -o ens18 -j MASQUERADE
sudo iptables -t nat -A POSTROUTING -s 172.16.2.0/28 -o ens18 -j MASQUERADE
```

## NAT на HQ-RTR и BR-RTR

Внутренние сети выходят в сторону ISP. Интерфейс к ISP, в этом примере `ens18`:

```bash
sudo iptables -t nat -A POSTROUTING -o ens18 -j MASQUERADE
```

## Проброс портов (DNAT)

=== "HQ-RTR"

    ```bash
    # порт 8080 снаружи -> веб-приложение HQ-SRV (порт из задания, здесь 80)
    sudo iptables -t nat -A PREROUTING -i ens18 -p tcp --dport 8080 \
        -j DNAT --to-destination 192.168.100.2:80

    # порт 2027 снаружи -> SSH на HQ-SRV
    sudo iptables -t nat -A PREROUTING -i ens18 -p tcp --dport 2027 \
        -j DNAT --to-destination 192.168.100.2:2027
    ```

=== "BR-RTR"

    ```bash
    # порт 8080 снаружи -> приложение testapp на BR-SRV
    sudo iptables -t nat -A PREROUTING -i ens18 -p tcp --dport 8080 \
        -j DNAT --to-destination 192.168.200.2:8080

    # порт 2027 снаружи -> SSH на BR-SRV
    sudo iptables -t nat -A PREROUTING -i ens18 -p tcp --dport 2027 \
        -j DNAT --to-destination 192.168.200.2:2027
    ```

!!! note "Если политика FORWARD по умолчанию DROP"
    Пересылаемый трафик нужно разрешить отдельно:
    ```bash
    sudo iptables -A FORWARD -p tcp -d 192.168.100.2 --dport 80 -j ACCEPT
    sudo iptables -A FORWARD -m state --state ESTABLISHED,RELATED -j ACCEPT
    ```

## Сохранение правил

Правила iptables пропадают после перезагрузки.

=== "Debian и Ubuntu"

    ```bash
    sudo apt install iptables-persistent
    sudo netfilter-persistent save
    ```
    Правила хранятся в `/etc/iptables/rules.v4`.

=== "ALT Linux"

    ```bash
    sudo iptables-save | sudo tee /etc/sysconfig/iptables
    sudo systemctl enable --now iptables
    ```

## То же на nftables

```text
table ip nat {
    chain prerouting {
        type nat hook prerouting priority dstnat;
        iifname "ens18" tcp dport 8080 dnat to 192.168.100.2:80
    }
    chain postrouting {
        type nat hook postrouting priority srcnat;
        oifname "ens18" masquerade
    }
}
```

Файл правил `/etc/nftables.conf`, применить: `sudo nft -f /etc/nftables.conf`.

## Проверка

```bash
sudo iptables -t nat -L -n -v      # правила и счётчики
sudo conntrack -L                  # активные трансляции
curl http://адрес-роутера:8080     # проверка проброса снаружи
ssh -p 2027 sshuser@адрес-роутера  # проверка проброса SSH
```

## Типичные ошибки

!!! warning "Если не работает"
    - Не включён `ip_forward`.
    - В правиле указан не тот интерфейс (`-o` или `-i`).
    - У сервера за роутером нет обратного маршрута или шлюз указывает не на этот роутер.
    - Служба на сервере слушает другой порт или недоступна: проверьте `ss -tulpn`.
    - Правила не сохранены, и после перезагрузки их нет.
