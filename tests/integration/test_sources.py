"""Integration tests for sources seed."""
import pytest
from sqlalchemy import create_engine, text


class TestSources:
    def test_sources_count(self, db_url):
        engine = create_engine(db_url)
        with engine.connect() as conn:
            count = conn.execute(text("SELECT COUNT(*) FROM sources")).scalar()
        assert count >= 100, f"Expected at least 100 sources, got {count}"

    def test_all_producers_have_sources(self, db_url):
        engine = create_engine(db_url)
        with engine.connect() as conn:
            rows = conn.execute(text(
                "SELECT p.pdna_id FROM producers p "
                "WHERE NOT EXISTS (SELECT 1 FROM sources s WHERE s.producer_id = p.id)"
            )).fetchall()
        assert len(rows) == 0, f"Producers with no sources: {[r[0] for r in rows]}"

    def test_j_dilla_has_book_source(self, db_url):
        engine = create_engine(db_url)
        with engine.connect() as conn:
            count = conn.execute(text(
                "SELECT COUNT(*) FROM sources s "
                "JOIN producers p ON p.id = s.producer_id "
                "WHERE p.pdna_id = 'PDNA-000013' AND s.source_type = 'book'"
            )).scalar()
        assert count >= 1, "J Dilla should have at least one book source"

    def test_reliability_distribution(self, db_url):
        engine = create_engine(db_url)
        with engine.connect() as conn:
            rows = conn.execute(text(
                "SELECT reliability, COUNT(*) FROM sources GROUP BY reliability"
            )).fetchall()
        rel_map = {r[0]: r[1] for r in rows}
        assert "A" in rel_map, "Should have tier-A sources"
        assert "B" in rel_map, "Should have tier-B sources"
        assert "C" in rel_map, "Should have tier-C (MusicBrainz) sources"
