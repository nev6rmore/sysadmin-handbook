# NFS: общая папка по сети

**NFS** позволяет подключить папку сервера на клиенте так, будто она локальная.

## Сервер

```bash
sudo apt install nfs-kernel-server
sudo mkdir -p /raid/nfs
sudo chown nobody:nogroup /raid/nfs
```

Строка в `/etc/exports` (сеть замените на свою). Между адресом и скобкой пробела нет:

```
/raid/nfs 192.168.200.0/28(rw,sync,no_subtree_check)
```

```bash
sudo exportfs -ra      # применить
sudo exportfs -v       # проверить
```

## Клиент

```bash
sudo apt install nfs-common
sudo mkdir -p /mnt/nfs
sudo mount адрес-сервера:/raid/nfs /mnt/nfs
```

Постоянное подключение, строка в `/etc/fstab`:

```
адрес-сервера:/raid/nfs  /mnt/nfs  nfs  defaults,_netdev  0  0
```

??? question "Папка подключилась, но записать файл нельзя. Что проверить?"
    Параметр `rw` в `/etc/exports` и права на саму папку на сервере.
