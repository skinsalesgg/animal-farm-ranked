import { PageMeta } from "../components/PageMeta";
import { RankPageClient } from "../components/RankPageClient";
import { useTierListContext } from "../hooks/useTierListContext";

export default function RankPage() {
  const { list } = useTierListContext();

  return (
    <div className="tier-page tier-page--rank">
      <PageMeta title={`Rank · ${list.name}`} description={list.rankLead} />
      {list.rankGuide ? (
        <section className="tier-rank-guide" aria-labelledby="tier-rank-guide-title">
          <h2 id="tier-rank-guide-title" className="tier-rank-guide-title">
            How to rank
          </h2>
          <p className="tier-rank-guide-intro">{list.rankGuide.intro}</p>
          <ol className="tier-rank-guide-list">
            {list.rankGuide.criteria.map((criterion) => (
              <li key={criterion}>{criterion}</li>
            ))}
          </ol>
        </section>
      ) : null}
      <RankPageClient key={list.id} />
    </div>
  );
}
