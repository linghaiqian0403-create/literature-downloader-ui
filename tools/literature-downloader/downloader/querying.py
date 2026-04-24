from dataclasses import dataclass, field


DEFAULT_INTENT_TERMS = ["treatment", "therapy", "review", "guideline"]


@dataclass(slots=True)
class QueryPlan:
    raw_query: str
    topic_variants: list[str] = field(default_factory=list)
    intent_variants: list[str] = field(default_factory=list)
    pmc_queries: list[str] = field(default_factory=list)
    arxiv_queries: list[str] = field(default_factory=list)


def build_query_plan(topic: str) -> QueryPlan:
    normalized = " ".join(topic.split())
    topic_variants = [normalized]
    intent_variants = [f"{normalized} {term}" for term in DEFAULT_INTENT_TERMS]
    pmc_queries = [f"{normalized}[tiab]"] + [
        f"{normalized}[tiab] AND {term}[tiab]" for term in DEFAULT_INTENT_TERMS[:3]
    ]
    arxiv_queries = [normalized] + intent_variants[:2]
    return QueryPlan(
        raw_query=normalized,
        topic_variants=topic_variants,
        intent_variants=intent_variants,
        pmc_queries=pmc_queries,
        arxiv_queries=arxiv_queries,
    )
