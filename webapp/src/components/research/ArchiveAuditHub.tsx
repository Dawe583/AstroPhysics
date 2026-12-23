import { useMemo, useState } from "react";
import { SpotlightCard } from "@/components/atlas/SpotlightCard";
import { SortableCatalogue } from "@/components/atlas/SortableCatalogue";
import { SegmentedTabs } from "@/components/atlas/SegmentedTabs";
import { ARCHIVE_FINDINGS, type ArchiveKind } from "@/lib/research/archiveFindings";
import { useI18n } from "@/lib/i18n/store";
import { AtlasIcon } from "@/components/layout/AtlasIcon";

const KINDS: Array<ArchiveKind | "all"> = ["all", "audit", "timing", "astrometry", "geometry"];

export function ArchiveAuditHub({ compact = false }: { compact?: boolean }) {
  const { t, language } = useI18n();
  const [kind, setKind] = useState<ArchiveKind | "all">("all");
  const en = language === "en";
  const rows = useMemo(
    () => ARCHIVE_FINDINGS.filter((item) => kind === "all" || item.kind === kind).map((item) => ({
      id: item.id,
      title: en ? item.titleEn : item.titleCs,
      kind: item.kind,
      value: item.values.map((value) => value.value).join(" · "),
      source: en ? item.sourceEn : item.sourceCs,
    })),
    [kind, en],
  );

  return (
    <section className="science-lab" aria-labelledby="archive-hub-title">
      <p className="atlas-kicker"><AtlasIcon.pulsar size={16} /> {t("Prosinec 2026 · nálezy z výzkumného archivu")}</p>
      <h2 id="archive-hub-title">{t("Archiv a audit")}</h2>
      <p className="science-note">{t("Karty citují čísla z prosincového archivu. Žádný nález netvrdí novou planetu, biosignaturu ani novou fyziku.")}</p>
      <SegmentedTabs
        layoutId={compact ? "archive-kind-compact" : "archive-kind"}
        label={t("Druh")}
        active={kind}
        onChange={(id) => setKind(id as ArchiveKind | "all")}
        tabs={KINDS.map((item) => ({ id: item, label: item === "all" ? t("Vše") : t(item) }))}
      />
      <div className="archive-grid">
        {ARCHIVE_FINDINGS.filter((item) => kind === "all" || item.kind === kind).map((item) => (
          <SpotlightCard key={item.id} className="archive-card">
            <h3>{en ? item.titleEn : item.titleCs}</h3>
            <p className="science-note">{en ? item.summaryEn : item.summaryCs}</p>
            <div className="archive-values">
              {item.values.map((value) => (
                <span key={value.labelEn}>
                  <small>{en ? value.labelEn : value.labelCs}</small>
                  <strong>{value.value}</strong>
                </span>
              ))}
            </div>
            <p className="science-note">{en ? item.sourceEn : item.sourceCs}</p>
          </SpotlightCard>
        ))}
      </div>
      {!compact && (
        <div style={{ marginTop: "1.2rem" }}>
          <SortableCatalogue
            rows={rows}
            label={t("Archiv a audit")}
            filterLabel={t("Filtrovat nálezy")}
            filterPlaceholder={t("Hledat v názvu nebo čísle…")}
            columns={[
              { key: "title", label: t("Nález"), render: (row) => row.title },
              { key: "kind", label: t("Druh"), render: (row) => t(row.kind) },
              { key: "value", label: t("Hodnota"), render: (row) => row.value },
              { key: "source", label: t("Zdroj"), render: (row) => row.source },
            ]}
          />
        </div>
      )}
    </section>
  );
}
