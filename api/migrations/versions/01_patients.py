from alembic import op

revision = "01"
down_revision = None


def upgrade():
    op.execute("""CREATE TABLE patients (
    id SERIAL PRIMARY KEY, fixture VARCHAR UNIQUE, name VARCHAR NOT NULL,
    dob DATE NOT NULL, contact VARCHAR NOT NULL, address VARCHAR NOT NULL,
    blood VARCHAR NOT NULL, allergies VARCHAR NOT NULL, conditions VARCHAR NOT NULL,
    status VARCHAR NOT NULL CHECK(status IN ('Active','Inactive')), visit DATE)""")
    op.execute("CREATE TABLE initialization (dataset VARCHAR PRIMARY KEY)")


def downgrade():
    op.drop_table("initialization")
    op.drop_table("patients")
