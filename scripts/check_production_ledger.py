"""Check campaign bookkeeping; not a production or security certification."""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs" / "production-closure"
EXPECTED = {f"{p}{i:02}" for p, n in (("R", 24), ("P", 8), ("W", 19)) for i in range(1, n+1)}
GATES = {f"CP-{i:02}" for i in range(1, 15)}
EXCLUDED = {"W16", "W19"}
STATUSES = {"PASS", "PARTIAL", "BLOCKED", "NOT_VERIFIED", "OUT_OF_SCOPE"}

def validate(data):
    def require(ok, reason):
        if not ok:
            raise ValueError(reason)
    require(data["schema_version"] == 1, "unsupported schema")
    require(data["production_enabled"] is False, "ledger cannot grant production")
    rows = data["capabilities"]
    require(len(rows) == len(EXPECTED) and {r["id"] for r in rows} == EXPECTED, "capability coverage")
    gates = data["gates"]
    require(len(gates) == len(GATES) and {g["id"] for g in gates} == GATES, "gate coverage")
    for row in rows:
        require(row["production"] in STATUSES, "invalid production status")
        require(row["production"] != "PASS", "production requires independent acceptance outside campaign")
        require((row["id"] in EXCLUDED) == (row["export"] == "EXCLUDED"), "lab exclusion")
        require((row["id"] in EXCLUDED) == (row["production"] == "OUT_OF_SCOPE"), "lab scope")
        if row["tests"] in ("PASS", "SYNTHETIC_PASS") or row["export"] == "C8_CANDIDATE":
            require(bool(row["evidence"]), "capability evidence required")
    for gate in gates:
        require(gate["status"] in STATUSES, "invalid gate status")
        if gate["status"] == "PASS":
            require(bool(gate["evidence"]), "gate evidence required")
    blocks = data["blockers"]
    require(len({b["id"] for b in blocks}) == len(blocks), "duplicate blocker")
    for block in blocks:
        require(bool(block["owner"] and block["detail"] and block["next"]), "blocker handoff")
    for report in (DOCS / "reports").glob("MT*.md"):
        require(len(report.read_text(encoding="utf-8").splitlines()) <= 60, "report exceeds 60 lines")
    source = ROOT / "docs/capability-export-c8/MT02-INVENTARIO-CAPACIDADES.md"
    require(set(re.findall(r"^\| ([RPW]\d\d) \|", source.read_text(encoding="utf-8"), re.M)) == EXPECTED, "source inventory drift")
    return {"capabilities": len(rows), "gates": len(gates), "blockers": len(blocks), "scope": "bookkeeping_only"}

if __name__ == "__main__":
    print(json.dumps(validate(json.loads((DOCS / "ledger.json").read_text(encoding="utf-8")))))
