
from typing import Any


DOCUMENT_KEYWORDS: dict[str, list[str]] = {
    "MEDICAL_REPORT": [
        "medical report",
        "diagnosis",
        "clinical findings",
        "patient history",
        "treatment summary",
        "discharge summary",
        "medical examination",
    ],
    "HOSPITAL_BILL": [
        "hospital bill",
        "invoice",
        "billing statement",
        "total amount",
        "room charges",
        "consultation charges",
        "payment receipt",
    ],
    "PRESCRIPTION": [
        "prescription",
        "medication",
        "dosage",
        "tablet",
        "capsule",
        "take once daily",
        "doctor's signature",
    ],
    "CLAIM_FORM": [
        "claim form",
        "claim number",
        "policy number",
        "insurance claim",
        "claimant",
        "amount claimed",
    ],
    "POLICY_DOCUMENT": [
        "insurance policy",
        "policy coverage",
        "sum insured",
        "terms and conditions",
        "policyholder",
        "exclusions",
        "premium",
    ],
    "IDENTITY_PROOF": [
        "identity proof",
        "date of birth",
        "government id",
        "passport number",
        "identity card",
    ],
}


def classify_document(text: str) -> dict[str, Any]:
    """
    Classify an insurance document using keyword matching.

    This is a baseline classifier, not an AI/LLM model.
    """

    if not text or not text.strip():
        return {
            "document_type": "OTHER",
            "confidence": 0.0,
            "matched_keywords": [],
            "requires_review": True,
        }

    normalized_text = text.lower()

    scores: dict[str, list[str]] = {}

    for document_type, keywords in DOCUMENT_KEYWORDS.items():
        matched = [
            keyword
            for keyword in keywords
            if keyword in normalized_text
        ]

        if matched:
            scores[document_type] = matched

    if not scores:
        return {
            "document_type": "OTHER",
            "confidence": 0.0,
            "matched_keywords": [],
            "requires_review": True,
        }

    best_type = max(
        scores,
        key=lambda document_type: len(scores[document_type]),
    )

    matched_keywords = scores[best_type]

    # Simple heuristic score, not a calibrated probability.
    confidence = min(
        len(matched_keywords) / 4,
        1.0,
    )

    # Require human verification when the evidence is weak
    # or another category has an equal score.
    highest_score = len(matched_keywords)

    tied_categories = [
        category
        for category, matches in scores.items()
        if len(matches) == highest_score
    ]

    requires_review = (
        confidence < 0.5
        or len(tied_categories) > 1
    )

    return {
        "document_type": best_type,
        "confidence": round(confidence, 2),
        "matched_keywords": matched_keywords,
        "requires_review": requires_review,
    }
