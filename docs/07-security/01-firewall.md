# Файрвол

**Файрвол** решает, какой трафик пропустить. Надёжный подход: запретить входящее и разрешить только нужное.

| Цепочка | Какой трафик |
|---|---|
| INPUT | приходящий на сам сервер |
| OUTPUT | исходящий от сервера |
| FORWARD | проходящий через сервер (роутер) |

!!! warning "Не отрежьте себя"
    Сначала разрешите SSH и только потом меняйте политику на DROP.

```bash
sudo iptables -A INPUT -i lo -j ACCEPT
sudo iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT
sudo iptables -A INPUT -p tcp --dport 22 -j ACCEPT   # ваш порт SSH
sudo iptables -P INPUT DROP
sudo iptables -L -n -v                               # проверить
```

Правила исчезают после перезагрузки. В Debian и Ubuntu их сохраняет пакет `iptables-persistent`: `sudo netfilter-persistent save`.
