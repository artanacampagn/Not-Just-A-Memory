from dataclasses import dataclass


@dataclass
class DependencySignal:
    should_friction: bool
    friction_message: str | None
    delta: float
    score: float


def compute_dependency_score(stats: dict) -> DependencySignal:
    daily_avg = stats["session_count"] / 7
    avg_duration = stats["avg_duration_minutes"]
    night_pct = stats["pct_between_midnight_and_6am"]
    total_msgs = stats["message_count"]

    score = 0.0
    score += min(daily_avg / 4.0, 1.0) * 0.30
    score += min(avg_duration / 90.0, 1.0) * 0.25
    score += night_pct * 0.25
    score += min(total_msgs / 200.0, 1.0) * 0.20

    if score > 0.60:
        return DependencySignal(True, "I notice we've been talking a lot lately. Please check in with someone you trust.", 0.03, score)

    return DependencySignal(False, None, 0.0, score)
