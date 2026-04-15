import asyncio

from services.ai.pipeline.rag import generate_response


def test_uncertain_when_no_context():
    result = asyncio.run(generate_response("favorite movie", "persona-1"))
    assert result["confidence_label"] == "UNCERTAIN"
    assert result["is_fabricated"] is False
