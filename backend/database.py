"""PostgreSQL connections for the Supabase-hosted JobPortal database."""
from contextlib import contextmanager
import os

import psycopg
from psycopg.rows import dict_row


def get_connection():
    """Connect using the server-side Supabase PostgreSQL connection string."""
    database_url = os.getenv("SUPABASE_DB_URL", "").strip()
    if not database_url:
        raise RuntimeError("SUPABASE_DB_URL is missing. Copy .env.example to .env and add your Supabase PostgreSQL connection string.")
    try:
        return psycopg.connect(database_url, row_factory=dict_row, connect_timeout=10)
    except psycopg.Error as exc:
        raise RuntimeError(f"Could not connect to the Supabase PostgreSQL database: {exc}") from exc


@contextmanager
def db_cursor():
    """Yield a transaction and dictionary cursor; commit on success, rollback on error."""
    conn = get_connection()
    try:
        with conn.cursor() as cursor:
            yield conn, cursor
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()
