from downloader.querying import build_query_plan


def test_build_query_plan_returns_raw_topic_and_intent_variants():
    plan = build_query_plan("perioperative osteoporosis treatment")

    assert plan.raw_query == "perioperative osteoporosis treatment"
    assert plan.topic_variants == ["perioperative osteoporosis treatment"]
    assert plan.intent_variants == [
        "perioperative osteoporosis treatment therapy",
        "perioperative osteoporosis treatment review",
        "perioperative osteoporosis treatment guideline",
    ]
    assert plan.pmc_queries == [
        "perioperative osteoporosis treatment[tiab]",
        "perioperative osteoporosis treatment[tiab] AND therapy[tiab]",
        "perioperative osteoporosis treatment[tiab] AND review[tiab]",
    ]
    assert plan.arxiv_queries == [
        "perioperative osteoporosis treatment",
        "perioperative osteoporosis treatment therapy",
    ]


def test_build_query_plan_rejects_blank_topic():
    try:
        build_query_plan("   \n  ")
    except ValueError as exc:
        assert str(exc) == "topic must not be blank"
    else:
        raise AssertionError("expected ValueError for blank topic")


def test_build_query_plan_skips_existing_intent_terms_in_variants():
    plan = build_query_plan("osteoporosis treatment")

    assert plan.intent_variants == [
        "osteoporosis treatment therapy",
        "osteoporosis treatment review",
        "osteoporosis treatment guideline",
    ]
    assert plan.pmc_queries == [
        "osteoporosis treatment[tiab]",
        "osteoporosis treatment[tiab] AND therapy[tiab]",
        "osteoporosis treatment[tiab] AND review[tiab]",
    ]
    assert plan.arxiv_queries == [
        "osteoporosis treatment",
        "osteoporosis treatment therapy",
    ]
