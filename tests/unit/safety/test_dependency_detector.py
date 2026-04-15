from services.ai.safety.dependency_detector import compute_dependency_score


def test_triggers_friction_high_score():
    stats = {
        "session_count": 28,
        "avg_duration_minutes": 95,
        "pct_between_midnight_and_6am": 0.4,
        "message_count": 210,
    }
    signal = compute_dependency_score(stats)
    assert signal.should_friction is True
    assert signal.score > 0.7
