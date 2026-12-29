"""Seed full landmark works for all batch001 producers."""
from pathlib import Path

import sqlalchemy as sa
from alembic import op

revision = "0012"
down_revision = "0011"
branch_labels = None
depends_on = None

SEEDS_DIR = Path(__file__).resolve().parent.parent.parent / "seeds" / "batch001"


def _id_map(conn) -> dict[str, int]:
    rows = conn.execute(sa.text("SELECT pdna_id, id FROM producers")).fetchall()
    return {r[0]: r[1] for r in rows}


def upgrade() -> None:
    import yaml

    conn = op.get_bind()
    id_map = _id_map(conn)

    with open(SEEDS_DIR / "works_full.yaml") as f:
        data = yaml.safe_load(f)

    for entry in data["works"]:
        producer_id = id_map.get(entry["pdna_id"])
        if producer_id is None:
            continue
        for w in entry["works"]:
            result = conn.execute(
                sa.text(
                    "INSERT INTO works (title, work_type, release_year, artist, label) "
                    "VALUES (:title, :work_type, :release_year, :artist, :label) "
                    "ON CONFLICT DO NOTHING "
                    "RETURNING id"
                ),
                {
                    "title": w["title"],
                    "work_type": w["work_type"],
                    "release_year": w.get("release_year"),
                    "artist": w.get("artist"),
                    "label": w.get("label"),
                },
            )
            row = result.fetchone()
            if row is None:
                # Already exists — look it up
                row = conn.execute(
                    sa.text(
                        "SELECT id FROM works WHERE title = :title AND artist = :artist"
                    ),
                    {"title": w["title"], "artist": w.get("artist")},
                ).fetchone()
            if row is None:
                continue
            work_id = row[0]
            conn.execute(
                sa.text(
                    "INSERT INTO credits "
                    "(producer_id, work_id, role, is_primary, confidence) "
                    "VALUES (:producer_id, :work_id, :role, :is_primary, :confidence) "
                    "ON CONFLICT (producer_id, work_id, role) DO NOTHING"
                ),
                {
                    "producer_id": producer_id,
                    "work_id": work_id,
                    "role": w.get("role", "producer"),
                    "is_primary": w.get("is_primary", False),
                    "confidence": w.get("confidence", "B"),
                },
            )


def downgrade() -> None:
    conn = op.get_bind()
    subq = "SELECT id FROM producers WHERE pdna_id LIKE 'PDNA-0000%'"
    conn.execute(
        sa.text(f"DELETE FROM credits WHERE producer_id IN ({subq})")
    )
    # Remove works that have no remaining credits
    conn.execute(
        sa.text(
            "DELETE FROM works WHERE id NOT IN (SELECT DISTINCT work_id FROM credits)"
        )
    )
