from dataclasses import dataclass
from enum import Enum
from typing import Any


class ConfidenceLabel(str, Enum):
    HIGH = "HIGH"
    MEDIUM = "MEDIUM"
    LOW = "LOW"
    UNCERTAIN = "UNCERTAIN"


@dataclass
class RAGResult:
    context_chunks: list[dict[str, Any]]
    aggregate_confidence: float
    confidence_label: ConfidenceLabel
    source_ids: list[str]


def label_confidence(score: float) -> ConfidenceLabel:
    if score > 0.75:
        return ConfidenceLabel.HIGH
    if score > 0.50:
        return ConfidenceLabel.MEDIUM
    if score > 0.25:
        return ConfidenceLabel.LOW
    return ConfidenceLabel.UNCERTAIN


async def retrieve_context(query: str, persona_id: str, top_k: int = 8) -> RAGResult:
    # Placeholder retrieval for scaffolded implementation.
    if "garden" in query.lower():
        chunks = [{
            "id": f"{persona_id}::memory::1",
            "type": "story",
            "content": "She spent Saturday mornings tending roses and called it her thinking time.",
            "confidence": 0.86,
            "similarity": 0.81,
        }]
        score = 0.78
        return RAGResult(chunks, score, label_confidence(score), [chunks[0]["id"]])

    return RAGResult([], 0.0, ConfidenceLabel.UNCERTAIN, [])


def uncertain_response(child_mode: bool) -> str:
    if child_mode:
        return "I don't have a memory of that yet. Maybe someone in your family could share more about it?"
    return "I don't have enough memories about that topic to answer with confidence."


async def generate_response(query: str, persona_id: str, child_mode: bool = False) -> dict[str, Any]:
    rag = await retrieve_context(query, persona_id)
    if rag.confidence_label == ConfidenceLabel.UNCERTAIN:
        return {
            "content": uncertain_response(child_mode),
            "confidence_score": 0.0,
            "confidence_label": "UNCERTAIN",
            "sources": [],
            "safety_flags": [],
            "is_ai_generated": True,
            "is_fabricated": False,
        }

    return {
        "content": "She loved her garden and treated it as peaceful reflection time.",
        "confidence_score": rag.aggregate_confidence,
        "confidence_label": rag.confidence_label.value,
        "sources": rag.source_ids,
        "safety_flags": [],
        "is_ai_generated": True,
        "is_fabricated": False,
    }
