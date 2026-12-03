#!/usr/bin/env bash
# ==============================================================================
# AgriConnect Instance Setup Script
# Located at oci/code/setup.sh in the agriconnect repo (branch: agriconnect-oci-container-compitable).
# Run inside a booted Shellbox MicroVM after adding its public SSH key to GitLab:
#   /var/www/agriconnect/oci/code/setup.sh [--seed]
# ==============================================================================
set -euo pipefail

if [[ "${EUID}" -ne 0 ]]; then
  echo "Error: setup.sh must be run as root (e.g. sudo $0)." >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

ADVISORY_REPO="${ADVISORY_REPO:-git@gitlab.com:mwalikar15/disease-pest-pop-imd-advisory-api-v3.git}"
AGRICONNECT_REPO="${AGRICONNECT_REPO:-git@gitlab.com:mwalikar15/agriconnect.git}"
ADVISORY_BRANCH="${ADVISORY_BRANCH:-pest-and-diseases-uttarpradesh-data-fix}"
AGRICONNECT_BRANCH="${AGRICONNECT_BRANCH:-agriconnect-oci-container-compitable}"

DB_USER="${DB_USER:-agriconnect}"
DB_PASS="${DB_PASS:-agriconnect123}"
DB_NAME="${DB_NAME:-agriconnect}"
SEED=false
[[ "${1:-}" == "--seed" ]] && SEED=true

sync_repo() {
  local repo_url="$1"
  local dest_dir="$2"
  local branch="${3:-}"

  if [[ -d "$dest_dir/.git" ]]; then
    git -c safe.directory="$dest_dir" -C "$dest_dir" fetch --all --prune
    if [[ -n "$branch" ]]; then
      git -c safe.directory="$dest_dir" -C "$dest_dir" checkout "$branch"
      git -c safe.directory="$dest_dir" -C "$dest_dir" pull --ff-only origin "$branch"
    else
      git -c safe.directory="$dest_dir" -C "$dest_dir" pull --ff-only
    fi
  else
    rm -rf "$dest_dir"
    if [[ -n "$branch" ]]; then
      git clone --branch "$branch" "$repo_url" "$dest_dir"
    else
      git clone "$repo_url" "$dest_dir"
    fi
  fi
}

echo "==> 1/6 Creating base directories and trusting GitLab SSH host key..."
mkdir -p /etc/agriconnect/secrets /var/www /var/www/vhosts/htdocs /root/.ssh
chmod 0750 /etc/agriconnect/secrets
chown root:www-data /etc/agriconnect/secrets
chmod 700 /root/.ssh
if ! ssh-keygen -F gitlab.com >/dev/null 2>&1; then
  ssh-keyscan -H gitlab.com >> /root/.ssh/known_hosts 2>/dev/null
fi

echo "==> 2/6 Cloning application repositories..."
sync_repo "$ADVISORY_REPO" "/var/www/advisory-api" "$ADVISORY_BRANCH"
sync_repo "$AGRICONNECT_REPO" "/var/www/agriconnect" "$AGRICONNECT_BRANCH"

echo "==> 3/6 Installing Python & Node.js packages and building Next.js..."
export DEBIAN_FRONTEND=noninteractive
export NODE_ENV=production

pip3 install --no-cache-dir --break-system-packages --ignore-installed -r /var/www/advisory-api/requirements.txt
rm -rf /usr/local/lib/python3.12/dist-packages/googleapiclient/discovery_cache/documents
find /usr/local/lib/python3.12/dist-packages/ -type d \( -name "tests" -o -name "test" -o -name "testing" \) -exec rm -rf {} + 2>/dev/null || true
rm -rf /root/.cache

cd /var/www/agriconnect
rm -rf node_modules .next
npm ci --legacy-peer-deps
npm run build
if [[ -d public ]]; then
  cp -r public .next/standalone/
fi
cp -r .next/static .next/standalone/.next/
rm -rf node_modules /root/.npm .next/cache
ln -s .next/standalone/node_modules ./node_modules

chown -R www-data:www-data /var/www/advisory-api /var/www/agriconnect /var/www/vhosts

echo "==> 4/6 Installing Nginx & systemd configurations..."
if [[ -d "/var/www/agriconnect/oci/nginx" && -d "/var/www/agriconnect/oci/systemd" ]]; then
  OCI_DIR="/var/www/agriconnect/oci"
elif [[ -d "$SCRIPT_DIR/../nginx" && -d "$SCRIPT_DIR/../systemd" ]]; then
  OCI_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
else
  OCI_DIR="$SCRIPT_DIR"
fi

cp "$OCI_DIR/nginx/default.conf" /etc/nginx/sites-available/default
ln -sf /etc/nginx/sites-available/default /etc/nginx/sites-enabled/default
chmod 0644 /etc/nginx/sites-available/default
nginx -t

cp "$OCI_DIR/systemd/advisory-fastapi.service" /etc/systemd/system/advisory-fastapi.service
cp "$OCI_DIR/systemd/agriconnect.service" /etc/systemd/system/agriconnect.service
chmod 0644 /etc/systemd/system/advisory-fastapi.service /etc/systemd/system/agriconnect.service

# Link runtime secrets if already present in /etc/agriconnect/secrets/
if [[ -f /etc/agriconnect/secrets/agriconnect.env ]]; then
  ln -sf /etc/agriconnect/secrets/agriconnect.env /var/www/agriconnect/.env.local
fi

echo "==> 5/6 Creating PostgreSQL + PostGIS database and schema..."
if ! command -v pg_isready >/dev/null 2>&1; then
  echo "Error: pg_isready not found. Ensure postgresql-client is installed." >&2
  exit 1
fi

if command -v pg_lsclusters >/dev/null 2>&1 && [[ -z "$(pg_lsclusters -h)" ]]; then
  PG_VER="$(ls -1 /usr/lib/postgresql 2>/dev/null | sort -V | tail -n 1 || true)"
  if [[ -n "$PG_VER" ]]; then
    echo "   No PostgreSQL cluster found; initializing ${PG_VER}/main..."
    pg_createcluster "$PG_VER" main --start
  fi
fi

# Ensure /etc/hosts resolves localhost and is readable by non-root users (postgres)
grep -qE '^127\.0\.0\.1[[:space:]]+localhost' /etc/hosts 2>/dev/null || echo "127.0.0.1 localhost" >> /etc/hosts
chmod 644 /etc/hosts 2>/dev/null || true

# Ensure PostgreSQL directories and SSL snakeoil key are accessible by postgres
chown -R postgres:postgres /var/lib/postgresql /etc/postgresql /var/log/postgresql 2>/dev/null || true
chmod 700 /var/lib/postgresql/*/main 2>/dev/null || true
if getent group ssl-cert >/dev/null 2>&1; then
  usermod -aG ssl-cert postgres 2>/dev/null || true
  chown root:ssl-cert /etc/ssl/private /etc/ssl/private/ssl-cert-snakeoil.key 2>/dev/null || true
  chmod 710 /etc/ssl/private 2>/dev/null || true
  chmod 640 /etc/ssl/private/ssl-cert-snakeoil.key 2>/dev/null || true
fi

systemctl start postgresql
systemctl start "postgresql@*" 2>/dev/null || true
READY=false
for _ in $(seq 1 30); do
  if pg_isready -h 127.0.0.1 -p 5432 >/dev/null 2>&1; then
    READY=true
    break
  fi
  sleep 1
done
if [[ "$READY" != true ]]; then
  echo "Error: PostgreSQL did not become ready on 127.0.0.1:5432 within 30s." >&2
  pg_lsclusters || true
  journalctl -u "postgresql*" -n 30 --no-pager || true
  exit 1
fi

su - postgres -c "psql -tc \"SELECT 1 FROM pg_roles WHERE rolname='${DB_USER}'\" | grep -q 1" || \
  su - postgres -c "psql -c \"CREATE USER ${DB_USER} WITH PASSWORD '${DB_PASS}';\""

su - postgres -c "psql -tc \"SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'\" | grep -q 1" || \
  su - postgres -c "psql -c \"CREATE DATABASE ${DB_NAME} OWNER ${DB_USER};\""

su - postgres -c "psql -c \"GRANT ALL PRIVILEGES ON DATABASE ${DB_NAME} TO ${DB_USER};\""
su - postgres -c "psql -d ${DB_NAME} -c \"CREATE EXTENSION IF NOT EXISTS postgis;\""

cd /var/www/agriconnect
DATABASE_URL="postgresql://${DB_USER}:${DB_PASS}@127.0.0.1:5432/${DB_NAME}" npm run setup-db
if [[ "$SEED" == true ]]; then
  DATABASE_URL="postgresql://${DB_USER}:${DB_PASS}@127.0.0.1:5432/${DB_NAME}" npm run seed
fi
su - postgres -c "vacuumdb -d ${DB_NAME} -z"

echo "==> 6/6 Enabling and starting systemd services..."
systemctl daemon-reload
systemctl enable postgresql advisory-fastapi.service agriconnect.service nginx
systemctl restart advisory-fastapi.service
systemctl restart agriconnect.service
systemctl reload-or-restart nginx

echo "==> Done! Service status:"
systemctl --no-pager --lines=0 status postgresql advisory-fastapi.service agriconnect.service nginx || true
