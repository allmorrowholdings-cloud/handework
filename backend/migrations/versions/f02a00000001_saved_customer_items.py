"""Private account-owned saved addresses and favourite professionals."""
from alembic import op
import sqlalchemy as sa
revision = "f02a00000001"
down_revision = "f01c00000001"
branch_labels = None
depends_on = None


def upgrade():
    op.add_column("artisan_profiles", sa.Column("portable_workproof_enabled", sa.Boolean(), nullable=False, server_default=sa.false()))
    op.create_table("saved_customer_items",
        sa.Column("id", sa.String(36), primary_key=True),
        sa.Column("created_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("user_id", sa.String(36), sa.ForeignKey("users.id", ondelete="CASCADE"), nullable=False),
        sa.Column("kind", sa.String(16), nullable=False),
        sa.Column("label", sa.String(100), nullable=False),
        sa.Column("address", sa.String(255)), sa.Column("area", sa.String(140)), sa.Column("city", sa.String(100)),
        sa.Column("artisan_id", sa.String(36), sa.ForeignKey("artisan_profiles.id", ondelete="CASCADE")),
        sa.UniqueConstraint("user_id", "artisan_id", name="uq_saved_customer_artisan"))
    op.create_index("ix_saved_customer_items_created_at", "saved_customer_items", ["created_at"])
    op.create_index("ix_saved_customer_items_user_id", "saved_customer_items", ["user_id"])


def downgrade():
    if op.get_bind().execute(sa.text("SELECT COUNT(*) FROM saved_customer_items")).scalar():
        raise RuntimeError("Saved customer records exist; preserve them before downgrade.")
    op.drop_index("ix_saved_customer_items_user_id", table_name="saved_customer_items")
    op.drop_table("saved_customer_items")
    op.drop_column("artisan_profiles", "portable_workproof_enabled")
