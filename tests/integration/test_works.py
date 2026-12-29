"""Integration tests for works/credits seed and CLI."""
import pytest
from click.testing import CliRunner
from sqlalchemy import create_engine, text

from pdna.cli.main import cli


@pytest.fixture
def runner():
    return CliRunner()


class TestWorks:
    def test_works_count_at_least_150(self, db_url):
        engine = create_engine(db_url)
        with engine.connect() as conn:
            count = conn.execute(text("SELECT COUNT(*) FROM works")).scalar()
        assert count >= 150, f"Expected >= 150 works, got {count}"

    def test_all_producers_have_credits(self, db_url):
        engine = create_engine(db_url)
        with engine.connect() as conn:
            total = conn.execute(text("SELECT COUNT(*) FROM producers")).scalar()
            with_credits = conn.execute(
                text("SELECT COUNT(DISTINCT producer_id) FROM credits")
            ).scalar()
        assert with_credits == total, (
            f"Only {with_credits}/{total} producers have credits"
        )

    def test_j_dilla_has_donuts(self, db_url):
        engine = create_engine(db_url)
        with engine.connect() as conn:
            count = conn.execute(
                text(
                    "SELECT COUNT(*) FROM credits c "
                    "JOIN works w ON w.id = c.work_id "
                    "JOIN producers p ON p.id = c.producer_id "
                    "WHERE p.pdna_id = 'PDNA-000013' AND w.title ILIKE '%Donuts%'"
                )
            ).scalar()
        assert count >= 1, "J Dilla should have a credit for Donuts"

    def test_works_cli(self, runner, db_url):
        result = runner.invoke(cli, ["--db-url", db_url, "dna", "works", "PDNA-000013"])
        assert result.exit_code == 0, result.output
        assert "Donuts" in result.output or "Common" in result.output or "Dilla" in result.output
