"""tambah kolom deskripsi di matkul

Revision ID: fffd7950f50f
Revises: 52a21abde434
Create Date: 2026-12-09 04:04:04.808736

"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa


# revision identifiers, used by Alembic.
revision: str = 'fffd7950f50f'
down_revision: Union[str, Sequence[str], None] = '52a21abde434'
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Upgrade schema."""
    op.add_column('matkul', sa.Column('deskripsi', sa.Text(), nullable=True))


def downgrade() -> None:
    """Downgrade schema."""
    op.drop_column('matkul', 'deskripsi')
