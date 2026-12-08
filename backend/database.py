
import sqlite3
from pathlib import Path

PROJECT_FOLDER = Path(__file__).resolve().parent.parent
DATA_FOLDER = PROJECT_FOLDER / "data"
DATA_FOLDER.mkdir(exist_ok=True)

DATABASE_PATH = DATA_FOLDER / "campus.db"


def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def initialize_database():
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        CREATE TABLE IF NOT EXISTS concerns (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            student_name TEXT NOT NULL,
            student_id TEXT NOT NULL DEFAULT '',
            email TEXT NOT NULL,
            office TEXT NOT NULL DEFAULT '',
            subject TEXT NOT NULL DEFAULT '',
            concern TEXT NOT NULL,
            summary TEXT,
            ai_category TEXT,
            status TEXT NOT NULL DEFAULT 'Pending',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    cursor.execute("PRAGMA table_info(concerns)")
    columns = [column["name"] for column in cursor.fetchall()]

    if "ai_category" not in columns:
        cursor.execute("""
            ALTER TABLE concerns ADD COLUMN ai_category TEXT
        """)

    if "summary" not in columns:
        cursor.execute("""
            ALTER TABLE concerns ADD COLUMN summary TEXT
        """)

    connection.commit()
    connection.close()


def create_concern(
    student_name,
    email,
    concern,
    summary=None,
    ai_category=None
):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        INSERT INTO concerns (
            student_name,
            student_id,
            email,
            office,
            subject,
            concern,
            summary,
            ai_category
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        student_name,
        "",
        email,
        "",
        "",
        concern,
        summary,
        ai_category
    ))

    connection.commit()
    concern_id = cursor.lastrowid
    connection.close()

    return concern_id


def get_all_concerns():
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        SELECT * FROM concerns
        ORDER BY created_at DESC
    """)

    concerns = cursor.fetchall()
    connection.close()

    return [dict(concern) for concern in concerns]


def update_concern_status(concern_id, new_status):
    if new_status not in ["Pending", "Resolved"]:
        return False

    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        UPDATE concerns
        SET status = ?
        WHERE id = ?
    """, (new_status, concern_id))

    connection.commit()
    updated = cursor.rowcount > 0
    connection.close()

    return updated


def delete_concern(concern_id):
    connection = get_connection()
    cursor = connection.cursor()

    cursor.execute("""
        DELETE FROM concerns
        WHERE id = ?
    """, (concern_id,))

    connection.commit()
    deleted = cursor.rowcount > 0
    connection.close()

    return deleted
