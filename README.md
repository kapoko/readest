# Readest

This module runs a self-hosted Readest backend for shared reader settings and books. Generate production configuration with `READEST_PUBLIC_URL=https://<reader-host> READEST_S3_PUBLIC_URL=https://<storage-host> ./init.sh`.

The `readest` submodule and base client image track the same stable release. The client image is built locally on top of v0.12.26 to fix a bundled Node stream import that hangs KOReader Sync and other outbound proxies. When a newer upstream image passes the `/api/kosync` auth check, switch `client` back to the official `image:` and remove `docker/client/`. The [upstream v0.12.26 Compose file](https://github.com/readest/readest/blob/v0.12.26/docker/compose.yaml) uses the same PostgreSQL, Kong, GoTrue, and PostgREST image versions as v0.12.20. This stack keeps PGSTY Silo for both the object store and the bucket setup job because the upstream MinIO images are unavailable.

## Upgrade an existing deployment to v0.12.26

1. Stop the old stack with `docker compose --profile readest down` (use your deployment's profile and project name if customized). Back up `data/` while it is stopped, including `data/postgres`, `data/minio`, and `data/.env`. Keep the old deployment revision for rollback.
2. Deploy the new revision and run `git submodule update --init readest`. Keep the existing `data/` and credentials. This release needs no PostgreSQL major-version upgrade, S3 data copy, or `.env` changes.
3. Pull and start the updated stack:

   ```sh
   docker compose --profile readest pull --ignore-buildable
   docker compose --profile readest up -d --build --wait
   docker compose --profile readest logs migrate
   ```

The `migrate` job waits for GoTrue to initialize its auth schema, then applies pending SQL on both fresh installs and upgrades. From v0.12.20, it applies `034_gift_cards.sql` and `035_user_sessions.sql`, which add gift-card storage and functions for listing and revoking sign-in sessions. It records completed files in `readest_meta.migrations`, skips them on reruns, and tells PostgREST to reload its schema. The client waits for both database migrations and Silo bucket setup to succeed.

If migration fails, resolve the error and rerun `up` before putting the service back into use. To roll back to the exact pre-upgrade state, stop the stack, restore the backup, and start the old revision with its matching submodule.
