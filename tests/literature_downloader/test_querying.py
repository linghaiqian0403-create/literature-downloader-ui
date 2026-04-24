from downloader.querying import build_query_plan


def test_build_query_plan_returns_raw_topic_and_intent_variants():
    plan = build_query_plan("perioperative osteoporosis treatment")

    assert plan.raw_query == "perioperative osteoporosis treatment"
    assert any("treatment" in query for query in plan.intent_variants)
    assert any("therapy" in query for query in plan.intent_variants)
    assert len(plan.pmc_queries) >= 2
    assert len(plan.arxiv_queries) >= 1
