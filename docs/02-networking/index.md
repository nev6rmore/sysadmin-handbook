# Сети

Сначала теория: как устроена сеть, как передаются данные, как работают адреса, маршрутизация, VLAN и NAT. Потом практика: настройка на реальных примерах.

## Теория

<div class="grid cards" markdown>

-   :material-lan:{ .lg .middle } __Что такое компьютерная сеть__

    ---

    Виды сетей, устройства, топологии

    [:octicons-arrow-right-24: Открыть](01-what-is-network.md)

-   :material-layers-triple-outline:{ .lg .middle } __Модели OSI и TCP/IP__

    ---

    Уровни, инкапсуляция, TCP и UDP, порты

    [:octicons-arrow-right-24: Открыть](02-osi-tcpip.md)

-   :material-ip-network-outline:{ .lg .middle } __IP-адресация и маски__

    ---

    IPv4, маски, частные адреса, MAC и ARP

    [:octicons-arrow-right-24: Открыть](03-ip-addressing.md)

-   :material-call-split:{ .lg .middle } __Подсети: расчёт__

    ---

    Алгоритм расчёта и упражнения

    [:octicons-arrow-right-24: Открыть](04-subnetting.md)

-   :material-view-grid-outline:{ .lg .middle } __VLSM: план адресации__

    ---

    Сети разного размера, пример плана

    [:octicons-arrow-right-24: Открыть](05-vlsm.md)

-   :material-radar:{ .lg .middle } __ARP, ICMP и диагностика__

    ---

    ping, traceroute, алгоритм поиска неисправностей

    [:octicons-arrow-right-24: Открыть](06-arp-icmp.md)

-   :material-router-network:{ .lg .middle } __Маршрутизация__

    ---

    Таблица маршрутов, статика, основы OSPF

    [:octicons-arrow-right-24: Открыть](07-routing.md)

-   :material-lan-connect:{ .lg .middle } __VLAN__

    ---

    Access и trunk, 802.1Q, маршрутизация между VLAN

    [:octicons-arrow-right-24: Открыть](08-vlan.md)

-   :material-swap-horizontal:{ .lg .middle } __NAT и PAT__

    ---

    SNAT, DNAT, проброс портов

    [:octicons-arrow-right-24: Открыть](09-nat.md)

</div>

## Практика

<div class="grid cards" markdown>

-   :material-tunnel-outline:{ .lg .middle } __GRE-туннель__

    ---

    Туннель между HQ-RTR и BR-RTR

    [:octicons-arrow-right-24: Открыть](10-gre-tunnel.md)

-   :material-graph-outline:{ .lg .middle } __OSPF через FRR__

    ---

    Динамическая маршрутизация с MD5-аутентификацией

    [:octicons-arrow-right-24: Открыть](11-ospf-frr.md)

-   :material-source-branch:{ .lg .middle } __VLAN на одном интерфейсе__

    ---

    Подинтерфейсы на роутере, настройка коммутатора

    [:octicons-arrow-right-24: Открыть](12-vlan-router-on-a-stick.md)

-   :material-fire:{ .lg .middle } __NAT и проброс портов__

    ---

    iptables и nftables, сохранение правил

    [:octicons-arrow-right-24: Открыть](13-nat-iptables.md)

</div>

## Смежные темы в других разделах

<div class="grid cards" markdown>

-   :material-dns-outline:{ .lg .middle } __DNS-сервер__

    ---

    Теория и настройка BIND9

    [:octicons-arrow-right-24: Открыть](../06-services/01-dns.md)

-   :material-ip-network-outline:{ .lg .middle } __DHCP-сервер__

    ---

    Теория и настройка на роутере

    [:octicons-arrow-right-24: Открыть](../06-services/02-dhcp.md)

-   :material-flask-outline:{ .lg .middle } __Лабораторная__

    ---

    VLAN, маршрутизация и NAT на стенде

    [:octicons-arrow-right-24: Открыть](14-lab.md)

-   :material-content-save-cog-outline:{ .lg .middle } __Постоянная настройка сети__

    ---

    Debian и ALT: чтобы пережило перезагрузку

    [:octicons-arrow-right-24: Открыть](15-persistent.md)

</div>

## Планируется

- [ ] Статическая маршрутизация на практике
- [ ] Коммутация: STP, агрегация каналов
- [ ] Маршрутизаторы EcoRouter (вариант вместо Linux)
