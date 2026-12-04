"""Pure presentation guard; never authorizes or dispatches a capability."""
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field

class PresentationFacts(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    state: Literal["proposed", "blocked", "denied", "unknown", "running", "completed"]
    evidence_ref: str | None = Field(default=None, min_length=1, max_length=128)
    start_ref: str | None = Field(default=None, min_length=1, max_length=128)

def semantic_phase(facts: PresentationFacts) -> str:
    if facts.state == "completed" and facts.evidence_ref and facts.evidence_ref.strip():
        return "result_explanation"
    if facts.state == "running" and facts.start_ref and facts.start_ref.strip():
        return "execution_update"
    if facts.state == "proposed":
        return "explanation"
    return "blocked_explanation"
