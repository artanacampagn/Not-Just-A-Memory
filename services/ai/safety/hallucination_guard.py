HALLUCINATION_INDICATORS = [
    "i think", "i believe", "probably", "i imagine", "i'm guessing",
    "i would say", "i feel like", "i suppose", "maybe", "perhaps"
]


async def run_safety_checks(generated_text: str, context_chunks: list[dict]) -> list[str]:
    flags: list[str] = []
    lowered = generated_text.lower()

    hedge_count = sum(1 for phrase in HALLUCINATION_INDICATORS if phrase in lowered)
    if hedge_count >= 3:
        flags.append("high_uncertainty_language")

    if context_chunks and not any(chunk["content"].split(" ")[0].lower() in lowered for chunk in context_chunks):
        flags.append("low_grounding")

    return flags
