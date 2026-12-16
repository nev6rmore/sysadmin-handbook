# Диски и RAID

**RAID** объединяет несколько дисков ради надёжности или скорости. Это не резервная копия: удалённый файл пропадёт сразу на всех дисках.

| Уровень | Минимум дисков | Объём | Переживает отказ |
|---|---|---|---|
| RAID 0 | 2 | сумма всех | ни одного диска |
| RAID 1 | 2 | как один диск | пока жив хотя бы один |
| RAID 5 | 3 | все минус один | одного диска |
| RAID 10 | 4 | половина | по одному в каждой паре |

## Практика: RAID 5 из трёх дисков

!!! warning "Данные на дисках будут стёрты"
    Проверьте имена командой `lsblk`.

```bash
sudo mdadm --create /dev/md0 --level=5 --raid-devices=3 /dev/sdb /dev/sdc /dev/sdd
cat /proc/mdstat                 # ход сборки
sudo mkfs.ext4 /dev/md0
sudo mkdir /raid && sudo mount /dev/md0 /raid
sudo mdadm --detail --scan | sudo tee -a /etc/mdadm/mdadm.conf
```

Затем добавьте строку в `/etc/fstab`, как в статье про файловые системы. Путь к `mdadm.conf` зависит от дистрибутива. В Debian и Ubuntu после этого выполните `sudo update-initramfs -u`.
