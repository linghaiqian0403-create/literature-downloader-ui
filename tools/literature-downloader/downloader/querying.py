from dataclasses import dataclass, field


DEFAULT_INTENT_TERMS = ["treatment", "therapy", "review", "guideline"]
PMC_INTENT_TERMS = ["therapy", "review"]
ARXIV_INTENT_TERMS = ["therapy"]


@dataclass(slots=True)
class QueryPlan:
    raw_query: str
    topic_variants: list[str] = field(default_factory=list)
    intent_variants: list[str] = field(default_factory=list)
    pmc_queries: list[str] = field(default_factory=list)
    arxiv_queries: list[str] = field(default_factory=list)


def build_query_plan(topic: str) -> QueryPlan:
    normalized = " ".join(topic.split())
    if not normalized:
        raise ValueError("topic must not be blank")

    topic_terms = {term.lower() for term in normalized.split()}
    available_intent_terms = [
        term for term in DEFAULT_INTENT_TERMS if term.lower() not in topic_terms
    ]
    topic_variants = [normalized]
    intent_variants = [f"{normalized} {term}" for term in available_intent_terms]
    pmc_queries = [f"{normalized}[tiab]"] + [
        f"{normalized}[tiab] AND {term}[tiab]"
        for term in PMC_INTENT_TERMS
        if term in available_intent_terms
    ]
    arxiv_queries = [normalized] + [
        f"{normalized} {term}"
        for term in ARXIV_INTENT_TERMS
        if term in available_intent_terms
    ]
    return QueryPlan(
        raw_query=normalized,
        topic_variants=topic_variants,
        intent_variants=intent_variants,
        pmc_queries=pmc_queries,
        arxiv_queries=arxiv_queries,
    )
