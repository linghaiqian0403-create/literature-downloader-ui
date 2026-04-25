from downloader.querying import build_query_plan
from downloader.search_sources import search_pmc_candidates


def test_search_pmc_candidates_fetches_and_parses_pmc_records(monkeypatch):
    esearch_payload = '{"esearchresult": {"idlist": ["12345"]}}'
    efetch_payload = """
    <pmc-articleset>
      <article>
        <front>
          <article-meta>
            <article-id pub-id-type='pmcid'>PMC12345</article-id>
            <article-id pub-id-type='pmid'>987654</article-id>
            <title-group>
              <article-title>Perioperative Osteoporosis Management</article-title>
            </title-group>
            <pub-date><year>2024</year></pub-date>
            <abstract><p>Management strategies for perioperative osteoporosis.</p></abstract>
            <contrib-group>
              <contrib contrib-type='author'>
                <name><surname>Smith</surname><given-names>Jane</given-names></name>
              </contrib>
            </contrib-group>
          </article-meta>
        </front>
      </article>
    </pmc-articleset>
    """

    class FakeResponse:
        def __init__(self, text):
            self._text = text

        def __enter__(self):
            return self

        def __exit__(self, exc_type, exc, tb):
            return False

        def read(self):
            return self._text.encode("utf-8")

    def fake_urlopen(url, timeout=20.0):
        if "esearch.fcgi" in url:
            return FakeResponse(esearch_payload)
        if "efetch.fcgi" in url:
            return FakeResponse(efetch_payload)
        raise AssertionError(url)

    monkeypatch.setattr("urllib.request.urlopen", fake_urlopen)

    records = search_pmc_candidates(build_query_plan("perioperative osteoporosis"), limit=1)

    assert len(records) == 1
    assert records[0].pmcid == "PMC12345"
    assert records[0].pmid == "987654"
    assert records[0].title == "Perioperative Osteoporosis Management"
    assert records[0].candidate_xml_url.endswith("db=pmc&id=12345&retmode=xml")
