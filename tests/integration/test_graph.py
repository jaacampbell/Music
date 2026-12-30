"""Integration tests for dna graph command."""
import pytest
from click.testing import CliRunner
from pdna.cli.main import cli


class TestGraph:
    def test_graph_exit_code(self, db_url):
        runner = CliRunner()
        result = runner.invoke(cli, ["--db-url", db_url, "dna", "graph", "PDNA-000013"])
        assert result.exit_code == 0, result.output

    def test_graph_shows_producer_name(self, db_url):
        runner = CliRunner()
        result = runner.invoke(cli, ["--db-url", db_url, "dna", "graph", "PDNA-000013"])
        assert "J Dilla" in result.output

    def test_graph_shows_influence_branches(self, db_url):
        runner = CliRunner()
        result = runner.invoke(cli, ["--db-url", db_url, "dna", "graph", "PDNA-000013"])
        # Should show at least one of the relationship direction labels
        assert any(label in result.output for label in ["influenced by", "influenced", "collaborators"])

    def test_graph_depth2_exit_code(self, db_url):
        runner = CliRunner()
        result = runner.invoke(cli, ["--db-url", db_url, "dna", "graph", "--depth", "2", "PDNA-000013"])
        assert result.exit_code == 0, result.output

    def test_graph_not_found(self, db_url):
        runner = CliRunner()
        result = runner.invoke(cli, ["--db-url", db_url, "dna", "graph", "PDNA-ZZZZZZ"])
        assert result.exit_code == 0
        assert "not found" in result.output.lower()
