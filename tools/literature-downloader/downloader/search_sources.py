import json
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET

from downloader.models import CandidateRecord


PMC_ARTICLE_URL = "https://pmc.ncbi.nlm.nih.gov/articles/{pmcid}/"
PMC_ESEARCH_URL = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi"
PMC_EFETCH_URL = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi"


def _read_url(url: str, timeout: float = 20.0) -> str:
    with urllib.request.urlopen(url, timeout=timeout) as response:
        return response.read().decode("utf-8", errors="replace")


def _text(element) -> str:
    if element is None:
        return ""
    return " ".join("".join(element.itertext()).split())


def parse_pmc_search_xml(xml_text: str, matched_query: str) -> list[CandidateRecord]:
    root = ET.fromstring(xml_text)
    records: list[CandidateRecord] = []
    for article in root.findall(".//article"):
        title = _text(article.find(".//article-title"))
        pmcid = _text(article.find(".//article-id[@pub-id-type='pmcid']"))
        pmid = _text(article.find(".//article-id[@pub-id-type='pmid']"))
        year = _text(article.find(".//pub-date/year"))
        abstract = _text(article.find(".//abstract"))
        authors = []
        for contrib in article.findall(".//contrib[@contrib-type='author']"):
            surname = _text(contrib.find(".//surname"))
            given = _text(contrib.find(".//given-names"))
            full = " ".join(part for part in [surname, given] if part)
            if full:
                authors.append(full)
        if not pmcid or not title:
            continue
        records.append(
            CandidateRecord(
                source="pmc",
                title=title,
                authors=authors,
                year=year,
                pmid=pmid,
                pmcid=pmcid,
                abstract=abstract,
                landing_page_url=PMC_ARTICLE_URL.format(pmcid=pmcid),
                candidate_xml_url=(
                    f"{PMC_EFETCH_URL}?db=pmc&id={pmcid.replace('PMC', '')}&retmode=xml"
                ),
                matched_queries=[matched_query],
            )
        )
    return records


def _query_variants(query: str) -> list[str]:
    variants = [query]
    stripped = query.replace("[tiab]", "")
    stripped = " ".join(stripped.split())
    if stripped and stripped not in variants:
        variants.append(stripped)
    return variants


def search_pmc_candidates(query_plan, limit: int) -> list[CandidateRecord]:
    records: list[CandidateRecord] = []
    seen_queries: set[str] = set()
    for base_query in query_plan.pmc_queries:
        for query in _query_variants(base_query):
            if query in seen_queries:
                continue
            seen_queries.add(query)
            esearch_url = (
                f"{PMC_ESEARCH_URL}?db=pmc&term={urllib.parse.quote(query)}"
                f"&retmode=json&retmax={max(limit, 1)}"
            )
            try:
                esearch_payload = json.loads(_read_url(esearch_url))
            except Exception:
                continue
            id_list = esearch_payload.get("esearchresult", {}).get("idlist", [])
            if not id_list:
                continue
            efetch_url = (
                f"{PMC_EFETCH_URL}?db=pmc&id={','.join(id_list)}&retmode=xml"
            )
            try:
                xml_text = _read_url(efetch_url)
            except Exception:
                continue
            records.extend(parse_pmc_search_xml(xml_text, matched_query=query))
            records = deduplicate_candidates(records)
            if len(records) >= limit:
                return records[:limit]
    return deduplicate_candidates(records)[:limit]


def candidate_identities(candidate: CandidateRecord) -> list[tuple[str, str]]:
    identities: list[tuple[str, str]] = []
    if candidate.doi:
        identities.append(("doi", candidate.doi.lower()))
    if candidate.pmcid:
        identities.append(("pmcid", candidate.pmcid.lower()))
    if candidate.pmid:
        identities.append(("pmid", candidate.pmid.lower()))
    if identities:
        return identities
    normalized_title = " ".join(candidate.title.lower().split())
    if normalized_title:
        identities.append(("title", normalized_title))
    return identities


def deduplicate_candidates(candidates: list[CandidateRecord]) -> list[CandidateRecord]:
    seen: set[tuple[str, str]] = set()
    result: list[CandidateRecord] = []
    for candidate in candidates:
        identities = candidate_identities(candidate)
        if not identities:
            result.append(candidate)
            continue
        if any(identity in seen for identity in identities):
            seen.update(identities)
            continue
        seen.update(identities)
        result.append(candidate)
    return result
