# Bash-скрипты

**Скрипт** это файл с командами, которые выполняются по порядку. Запуск: `chmod +x script.sh`, затем `./script.sh`.

## Проверка служб

```bash
#!/bin/bash
for s in ssh cron; do
    if systemctl is-active --quiet "$s"; then
        echo "OK   $s"
    else
        echo "FAIL $s"
    fi
done
```

## Бэкап с удалением старых копий

```bash
#!/bin/bash
set -euo pipefail
dir=/var/backups/etc
mkdir -p "$dir"
tar -czf "$dir/etc-$(date +%F).tar.gz" /etc
find "$dir" -name "etc-*.tar.gz" -mtime +7 -delete
```

## Пользователи из списка

В `users.txt` по одному имени в строке. Запускать через `sudo`.

```bash
#!/bin/bash
while read -r name; do
    [ -z "$name" ] && continue
    id "$name" &>/dev/null || useradd -m -s /bin/bash "$name"
done < users.txt
```

Пароли этим скриптом не задаются: назначьте их через `passwd`.
