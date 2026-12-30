import unittest
from pydantic import ValidationError
from agntia_ciberseguridad.procedural import PresentationFacts, semantic_phase

class PresentationTests(unittest.TestCase):
    def test_missing_receipts_block(self):
        for state in ("completed", "running", "denied", "unknown", "blocked"):
            self.assertEqual(semantic_phase(PresentationFacts(state=state)), "blocked_explanation")
    def test_receipts(self):
        self.assertEqual(semantic_phase(PresentationFacts(state="completed", evidence_ref="receipt-1")), "result_explanation")
        self.assertEqual(semantic_phase(PresentationFacts(state="running", start_ref="start-1")), "execution_update")
        self.assertEqual(semantic_phase(PresentationFacts(state="completed", evidence_ref=" ")), "blocked_explanation")
        self.assertEqual(semantic_phase(PresentationFacts(state="denied", evidence_ref="receipt-1")), "blocked_explanation")
    def test_extra_authority_rejected(self):
        with self.assertRaises(ValidationError):
            PresentationFacts.model_validate({"state":"proposed","authorized":True})
