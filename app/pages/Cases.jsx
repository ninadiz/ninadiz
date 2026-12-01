import { localizedHref, t } from "../i18n/index.js";
import { useState } from "react";
import CaseLink from "../components/CaseLink.jsx";
import { useLocation } from "react-router-dom";
import { getCases, coverOf } from "../lib/cases.js";
import UxUiFight from "../components/UxUiFight.jsx";
import PageTitle from "../components/PageTitle.jsx";
import { usePage } from "../lib/page.js";
import "./Page.css";
import "./Cases.css";

const FILTERS = [
  { id: "all", label: "All" },
  { id: "ux", label: "HeavyUX" },
  { id: "ui", label: "NiceUI" },
];

export default function Cases() {
  usePage(t("cases"));
  const { state } = useLocation();
  const [filter, setFilter] = useState(state?.caseReturn?.filter ?? "all");

  // hidden cases (hidden: true in frontmatter) still open by direct link;
  // a case without `focus` shows under every filter
  const list = Object.values(getCases()).filter(
    (item) =>
      !item.hidden &&
      (filter === "all" || item.focus.length === 0 || item.focus.includes(filter))
  );

  return (
    <main className="page-wide">
      <PageTitle>{t("cases").toLowerCase()}</PageTitle>

      <div className="cases-content">
        <div className="cases-switch">
          <div className="cases-filter" role="group" aria-label={t("Filtercases")}>
            {FILTERS.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                className="cases-filter__option"
                aria-pressed={filter === id}
                onClick={() => setFilter(id)}
              >
                {t(label)}
              </button>
            ))}
          </div>

          {filter !== "all" && (
            <div className="cases-fight">
              <UxUiFight mode={filter} />
            </div>
          )}
        </div>

        {list.length === 0 && <p className="cases-empty">{t("CasesMessage")}</p>}

        <ul className="cases-list">
          {list.map((item) => {
            const cover = coverOf(item);
            return (
              <li key={item.slug}>
                <CaseLink filter={filter} className="cases-list__card" data-case-hover="light" to={localizedHref(`/cases/${item.slug}`)}>
                  <div className="cases-list__cover">
                    {cover && <img src={cover} alt="" loading="lazy" />}
                  </div>
                  <p className="cases-list__meta">
                    {[item.client, item.date].filter(Boolean).join(" · ")}
                  </p>
                  <h2 className="cases-list__title">{item.title}</h2>
                </CaseLink>
              </li>
            );
          })}
        </ul>
      </div>
    </main>
  );
}
