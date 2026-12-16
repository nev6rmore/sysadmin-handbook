# Ansible и YAML

**Ansible** настраивает много серверов по SSH из одного места. Агент на них не нужен, нужен Python.

**YAML** задаёт структуру отступами из пробелов. Табы запрещены.

Файл `inventory.ini`:

```ini
[servers]
hq-srv ansible_host=192.168.100.2 ansible_user=sshuser ansible_port=2027
```

Файл `site.yml`:

```yaml
- hosts: servers
  become: true
  tasks:
    - name: Установить chrony
      ansible.builtin.apt:
        name: chrony
        state: present
        update_cache: true
```

```bash
ansible -i inventory.ini servers -m ping       # связь есть?
ansible-playbook -i inventory.ini site.yml --check   # пробный прогон
ansible-playbook -i inventory.ini site.yml
```

Повторный запуск не меняет то, что уже настроено. Это свойство называется **идемпотентностью**.
