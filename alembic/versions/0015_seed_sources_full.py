"""seed sources_full — 2-3 sources per producer × 50 producers

Revision ID: 0015
Revises: 0014
Create Date: 2026-12-30
"""
from alembic import op
from sqlalchemy import text
import yaml
from pathlib import Path

revision = "0015"
down_revision = "0012"
branch_labels = None
depends_on = None

_SEED = Path(__file__).parents[2] / "seeds" / "batch001" / "sources_full.yaml"


def upgrade() -> None:
    conn = op.get_bind()

    data = yaml.safe_load(_SEED.read_text())
    id_map: dict[str, int] = {
        row[0]: row[1]
        for row in conn.execute(text("SELECT pdna_id, id FROM producers")).fetchall()
    }

    for block in data["sources"]:
        pdna_id = block["pdna_id"]
        pid = id_map.get(pdna_id)
        if pid is None:
            continue
        for s in block["sources"]:
            conn.execute(text("""
                INSERT INTO sources (
                    producer_id, source_url, source_type,
                    reliability, claim_supported, quote_summary,
                    citation_status, date_accessed
                ) VALUES (
                    :pid, :source_url, :source_type,
                    :reliability, :claim_supported, :quote_summary,
                    :citation_status, CURRENT_DATE
                )
                ON CONFLICT DO NOTHING
            """), {
                "pid": pid,
                "source_url": s.get("source_url"),
                "source_type": s.get("source_type"),
                "reliability": s.get("reliability", "C"),
                "claim_supported": s.get("claim_supported", ""),
                "quote_summary": s.get("quote_summary"),
                "citation_status": s.get("citation_status", "pending"),
            })


def downgrade() -> None:
    op.execute(text(
        "DELETE FROM sources WHERE date_accessed = CURRENT_DATE "
        "AND citation_status IN ('verified', 'pending')"
    ))
