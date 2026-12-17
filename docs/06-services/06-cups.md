# Принт-сервер CUPS

**CUPS** управляет печатью в Linux. Он принимает задания, ставит их в очередь и передаёт принтеру. Клиенты общаются с ним по протоколу **IPP** (порт **631**). Веб-интерфейс доступен по адресу `https://сервер:631`.

**Виртуальный PDF-принтер** вместо бумаги сохраняет документ в PDF-файл. Он удобен для проверки: печать работает, а устройство не нужно.

## Сервер

```bash
sudo apt install cups cups-client printer-driver-cups-pdf
sudo systemctl enable --now cups
sudo usermod -aG lpadmin sshuser          # право управлять через веб-интерфейс
```

Откройте доступ с других узлов сети и опубликуйте принтеры:

```bash
sudo cupsctl --remote-any --share-printers
sudo lpadmin -p PDF -o printer-is-shared=true
sudo systemctl restart cups
```

Проверка:

```bash
lpstat -t                                  # принтеры, очереди, состояние
sudo ss -tlnp | grep 631                   # CUPS слушает не только localhost
```

!!! note "Куда сохраняются файлы"
    Принтер `cups-pdf` кладёт готовые PDF в каталог вывода (по умолчанию `/var/spool/cups-pdf/имя-пользователя`). Настройки лежат в `/etc/cups/cups-pdf.conf`.

Порт 631 должен быть разрешён в файрволе сервера.

## Клиент (HQ-CLI)

```bash
sudo apt install cups-client
sudo lpadmin -p PDF-HQ -E -v ipp://hq-srv.au-team.irpo:631/printers/PDF -m everywhere
sudo lpadmin -d PDF-HQ                     # принтер по умолчанию
lpstat -p -d
```

Пробная печать:

```bash
echo "Проверка печати" | lp
lpq                                        # очередь печати
```

Если драйвер `everywhere` не подходит, замените `-m everywhere` на `-m raw`.

## Команды

| Команда | Что делает |
|---|---|
| `lpstat -t` | вся информация о печати |
| `lpstat -p -d` | принтеры и принтер по умолчанию |
| `lp -d имя файл` | напечатать файл на указанный принтер |
| `lpq`, `lprm номер` | очередь и удаление задания |
| `cancel -a` | отменить все задания |
| `cupsenable PDF` | включить остановленный принтер |
| `cupsctl` | показать параметры сервера |

## Типичные ошибки

!!! warning "Если не работает"
    - Клиент не видит принтер: CUPS слушает только `localhost` (не выполнен `cupsctl --remote-any`) или закрыт порт 631.
    - В веб-интерфейсе «Запрещено»: пользователь не в группе `lpadmin`.
    - Принтер остановлен: `cupsenable PDF`.
    - Задание ушло, но файла нет: проверьте каталог вывода и `sudo tail /var/log/cups/error_log`.
    - Ошибка при добавлении принтера: проверьте адрес `ipp://...:631/printers/ИМЯ`. Имя принтера на сервере смотрите в `lpstat -p`.
