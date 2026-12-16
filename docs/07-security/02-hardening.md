# Защита SSH и fail2ban

## Базовые правила

- Вход по ключу, вход по паролю выключить (`PasswordAuthentication no`) после проверки ключа.
- Запретить вход под root: `PermitRootLogin no`.
- Разрешить только нужных пользователей: `AllowUsers`.
- Регулярно ставить обновления.

## fail2ban

**fail2ban** читает журналы и временно блокирует адреса, которые подбирают пароль.

```bash
sudo apt install fail2ban
```

Файл `/etc/fail2ban/jail.local`:

```ini
[sshd]
enabled  = true
port     = 22
maxretry = 3
bantime  = 10m
```

Если SSH на другом порту, укажите его в `port`.

```bash
sudo systemctl restart fail2ban
sudo fail2ban-client status sshd
```
