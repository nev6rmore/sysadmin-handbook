# Контейнеры и Docker

**Контейнер** изолирует приложение, но использует ядро хоста, поэтому он легче и быстрее виртуальной машины.

| Понятие | Что это |
|---|---|
| Образ | шаблон с приложением и зависимостями |
| Контейнер | запущенный экземпляр образа |
| Том | данные, которые переживают удаление контейнера |

```bash
docker run -d --name web -p 8080:80 nginx   # порт 8080 хоста ведёт в 80 контейнера
docker ps                                   # что запущено
docker logs web                             # журнал
docker stop web && docker rm web
```

## Docker Compose

Файл `compose.yaml` описывает приложение целиком:

```yaml
services:
  web:
    image: nginx
    ports:
      - "8080:80"
    volumes:
      - ./site:/usr/share/nginx/html:ro
```

```bash
docker compose up -d
docker compose down
```
