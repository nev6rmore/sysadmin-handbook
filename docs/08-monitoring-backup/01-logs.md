# Логи

**Лог** это журнал событий. С него начинают разбор любой проблемы.

| Где | Что там |
|---|---|
| `journalctl` | журнал systemd |
| `/var/log/auth.log` | входы и sudo (Debian, Ubuntu, если есть rsyslog) |
| `/var/log/syslog` | общие сообщения (там же) |

```bash
journalctl -p err -b               # ошибки с текущей загрузки
journalctl -u ssh --since today    # одна служба за сегодня
journalctl -f                      # следить в реальном времени
```

**logrotate** архивирует и удаляет старые логи, чтобы они не заполнили диск.
