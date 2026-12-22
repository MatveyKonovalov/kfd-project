#!/usr/bin/env bash
set -Eeuo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$ROOT_DIR"

EXAMENT_PORT="${EXAMENT_PORT:-8088}"
if ! [[ "$EXAMENT_PORT" =~ ^[0-9]+$ ]] || (( EXAMENT_PORT < 1 || EXAMENT_PORT > 65535 )); then
  echo "Ошибка: EXAMENT_PORT должен быть числом от 1 до 65535." >&2
  exit 2
fi

if ! command -v docker >/dev/null 2>&1; then
  cat >&2 <<'MSG'
Docker не найден.
Установи Docker Engine и плагин Docker Compose, запусти Docker и повтори:
  bash start.sh
Инструкция: https://docs.docker.com/engine/install/
MSG
  exit 127
fi

if docker compose version >/dev/null 2>&1; then
  COMPOSE=(docker compose)
elif command -v docker-compose >/dev/null 2>&1; then
  COMPOSE=(docker-compose)
else
  echo "Не найден Docker Compose. Установи плагин Docker Compose и повтори запуск." >&2
  exit 127
fi

if ! docker info >/dev/null 2>&1; then
  cat >&2 <<'MSG'
Не удалось подключиться к Docker Engine.
Проверь, что Docker запущен и у текущего пользователя есть доступ.
На Linux можно выполнить запуск с правами администратора:
  sudo bash start.sh
MSG
  exit 1
fi

URL="http://localhost:${EXAMENT_PORT}"
HEALTH_URL="http://127.0.0.1:${EXAMENT_PORT}/api/health"

echo "==> Собираю и запускаю Экзамент+..."
EXAMENT_PORT="$EXAMENT_PORT" "${COMPOSE[@]}" up --build --detach --remove-orphans

echo "==> Жду готовности frontend и backend..."
ready=0
for (( attempt=1; attempt<=120; attempt++ )); do
  if command -v curl >/dev/null 2>&1; then
    if curl --silent --show-error --fail --max-time 3 "$HEALTH_URL" >/dev/null 2>&1; then
      ready=1
      break
    fi
  elif command -v python3 >/dev/null 2>&1; then
    if python3 - "$HEALTH_URL" <<'PY' >/dev/null 2>&1
import sys
import urllib.request
try:
    with urllib.request.urlopen(sys.argv[1], timeout=3) as response:
        raise SystemExit(0 if response.status == 200 else 1)
except Exception:
    raise SystemExit(1)
PY
    then
      ready=1
      break
    fi
  else
    echo "Для проверки запуска нужен curl или python3." >&2
    exit 1
  fi
  sleep 2
done

if (( ready == 0 )); then
  echo "Не удалось дождаться API. Последние логи контейнеров:" >&2
  "${COMPOSE[@]}" logs --tail=100 db backend frontend >&2 || true
  echo "Проверь Docker и доступность порта ${EXAMENT_PORT}." >&2
  exit 1
fi

echo
echo "=============================================="
echo "  Экзамент+ успешно запущен"
echo "  Сайт:  ${URL}"
echo "  API:   ${HEALTH_URL}"
echo "=============================================="
echo "Остановка: bash stop.sh"

if [[ "${NO_OPEN:-0}" != "1" ]] && command -v xdg-open >/dev/null 2>&1; then
  xdg-open "$URL" >/dev/null 2>&1 || true
fi
