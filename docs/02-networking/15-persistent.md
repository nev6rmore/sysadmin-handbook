# Постоянная настройка сети

Команды `ip` и `sysctl -w` действуют до перезагрузки. Чтобы настройки остались, их записывают в файлы. Ниже пример роутера из [лабораторной](14-lab.md). Имена интерфейсов и адреса замените на свои.

!!! warning "Есть консоль ВМ?"
    Ошибка в настройках сети обрывает SSH. Меняйте из консоли и сделайте снимок.

=== "Debian (ifupdown)"

    Файл `/etc/network/interfaces`:

    ```
    auto lo
    iface lo inet loopback

    auto ens18
    iface ens18 inet dhcp

    auto ens19
    iface ens19 inet manual

    auto ens19.100
    iface ens19.100 inet static
        address 192.168.100.1/27
        vlan-raw-device ens19

    auto ens19.200
    iface ens19.200 inet static
        address 192.168.200.1/28
        vlan-raw-device ens19
    ```

    Маршрутизация и NAT:

    ```bash
    echo "net.ipv4.ip_forward=1" | sudo tee /etc/sysctl.d/99-router.conf
    sudo sysctl --system
    sudo apt install iptables-persistent
    sudo netfilter-persistent save
    sudo systemctl restart networking
    ```

=== "ALT (etcnet)"

    Каждому интерфейсу соответствует папка в `/etc/net/ifaces/`. Команды ниже выполняйте от root.

    ```bash
    mkdir -p /etc/net/ifaces/{ens19,ens19.100,ens19.200}
    printf "TYPE=eth\nBOOTPROTO=static\n" > /etc/net/ifaces/ens19/options
    printf "TYPE=vlan\nHOST=ens19\nVID=100\nBOOTPROTO=static\n" > /etc/net/ifaces/ens19.100/options
    printf "TYPE=vlan\nHOST=ens19\nVID=200\nBOOTPROTO=static\n" > /etc/net/ifaces/ens19.200/options
    echo "192.168.100.1/27" > /etc/net/ifaces/ens19.100/ipv4address
    echo "192.168.200.1/28" > /etc/net/ifaces/ens19.200/ipv4address
    ```

    В `/etc/net/sysctl.conf` задайте `net.ipv4.ip_forward = 1`. Затем NAT:

    ```bash
    iptables -t nat -A POSTROUTING -o ens18 -j MASQUERADE
    iptables-save > /etc/sysconfig/iptables
    systemctl enable --now iptables
    systemctl restart network
    ```

    На обычном узле шлюз пишут в файл `ipv4route` его интерфейса: `default via 192.168.100.1`.

## Проверка после перезагрузки

```bash
sudo reboot
# после входа:
ip -br a
sysctl net.ipv4.ip_forward
sudo iptables -t nat -L -n
```
