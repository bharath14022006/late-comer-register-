#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DB_CONTAINER="latecomer-db"
DB_ROOT_PASS="Bha123"
DB_NAME="late_comer_db"
MYSQL_IMAGE="mysql:8.0"
BACKEND_LOG="$SCRIPT_DIR/logs/backend.log"
FRONTEND_LOG="$SCRIPT_DIR/logs/frontend.log"
PIDS_FILE="$SCRIPT_DIR/.pids"

mkdir -p "$SCRIPT_DIR/logs"

function start_db() {
  if docker ps --filter "name=$DB_CONTAINER" --format '{{.Names}}' | grep -q "^$DB_CONTAINER$"; then
    echo "Database container $DB_CONTAINER already running"
    return
  fi
  echo "Starting MySQL container..."
  docker run -d --name "$DB_CONTAINER" -e MYSQL_ROOT_PASSWORD="$DB_ROOT_PASS" -e MYSQL_DATABASE="$DB_NAME" -p 3306:3306 "$MYSQL_IMAGE"
  echo "Waiting for MySQL to be ready..."
  for i in {1..30}; do
    if docker exec "$DB_CONTAINER" mysql -uroot -p"$DB_ROOT_PASS" -e "SELECT 1" > /dev/null 2>&1; then
      echo "MySQL ready"
      break
    fi
    sleep 2
  done
  if ! docker exec "$DB_CONTAINER" mysql -uroot -p"$DB_ROOT_PASS" -e "SELECT 1" > /dev/null 2>&1; then
    echo "MySQL did not become ready in time" >&2
    exit 1
  fi
  if [ -f "$SCRIPT_DIR/database/schema.sql" ]; then
    echo "Importing schema.sql into database $DB_NAME..."
    docker exec -i "$DB_CONTAINER" mysql -uroot -p"$DB_ROOT_PASS" "$DB_NAME" < "$SCRIPT_DIR/database/schema.sql"
  fi
}

function start_backend() {
  echo "Starting backend (Maven Spring Boot)..."
  nohup mvn -f "$SCRIPT_DIR/backend/pom.xml" spring-boot:run > "$BACKEND_LOG" 2>&1 &
  echo $! >> "$PIDS_FILE"
  echo "Backend started (logs: $BACKEND_LOG)"
}

function start_frontend() {
  echo "Starting frontend static server on port 3000..."
  nohup python3 -m http.server 3000 --directory "$SCRIPT_DIR/frontend" > "$FRONTEND_LOG" 2>&1 &
  echo $! >> "$PIDS_FILE"
  echo "Frontend started (http://localhost:3000, logs: $FRONTEND_LOG)"
}

case "${1-}" in
  start|"")
    : > "$PIDS_FILE"
    start_db
    start_backend
    start_frontend
    echo "All services started. Use '$0 status' to check or '$0 stop' to stop."
    ;;
  stop)
    if [ -f "$PIDS_FILE" ]; then
      while read -r pid; do
        if [ -n "$pid" ]; then
          kill "$pid" 2>/dev/null || true
        fi
      done < "$PIDS_FILE"
      rm -f "$PIDS_FILE"
    fi
    if docker ps -a --format '{{.Names}}' | grep -q "^$DB_CONTAINER$"; then
      echo "Stopping and removing DB container $DB_CONTAINER..."
      docker rm -f "$DB_CONTAINER" >/dev/null 2>&1 || true
    fi
    echo "Stopped services."
    ;;
  status)
    echo "DB container:"
    docker ps --filter "name=$DB_CONTAINER" --format "table {{.Names}}\t{{.Status}}" || true
    echo
    echo "Backend log tail:"
    tail -n 10 "$BACKEND_LOG" || true
    echo
    echo "Frontend log tail:"
    tail -n 10 "$FRONTEND_LOG" || true
    ;;
  *)
    echo "Usage: $0 {start|stop|status}"
    exit 2
    ;;
esac
