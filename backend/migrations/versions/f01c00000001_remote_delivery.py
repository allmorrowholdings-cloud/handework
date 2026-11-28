"""Explicit remote delivery, preserving on-site defaults for existing records."""
from alembic import op
import sqlalchemy as sa

revision = "f01c00000001"
down_revision = "a42f9b01c723"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("artisan_profiles", sa.Column("remote_enabled", sa.Boolean(), nullable=False, server_default=sa.false()))
    op.add_column("bookings", sa.Column("delivery_mode", sa.String(12), nullable=False, server_default="onsite"))


def downgrade():
    # Do not erase the meaning of existing remote bookings.
    connection = op.get_bind()
    if connection.execute(sa.text("SELECT COUNT(*) FROM bookings WHERE delivery_mode = 'remote'")).scalar():
        raise RuntimeError("Remote bookings exist; downgrade requires an explicit data preservation plan.")
    op.drop_column("bookings", "delivery_mode")
    op.drop_column("artisan_profiles", "remote_enabled")
