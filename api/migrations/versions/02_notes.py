from alembic import op

revision = "02"
down_revision = "01"


def upgrade():
    op.execute("""CREATE TABLE notes (
    id SERIAL PRIMARY KEY, fixture VARCHAR UNIQUE,
    patient_id INTEGER NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
    timestamp TIMESTAMPTZ NOT NULL, text VARCHAR NOT NULL)""")
    op.create_index("history", "notes", ["patient_id", "timestamp", "id"])


def downgrade():
    op.drop_table("notes")
