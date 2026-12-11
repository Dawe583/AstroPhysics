import { NeuCard } from "@/components/ui";
import { Link } from "react-router-dom";
import { CaretLeft } from "@/lib/icons";
import { useI18n } from "@/lib/i18n/store";

export default function NotFoundPage() {
  const { t } = useI18n();
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <NeuCard variant="raised-lg" className="flex flex-col items-center gap-4 p-6 sm:p-10">
        <span aria-hidden="true" className="mono nm-gradient-text text-7xl font-black tnum">404</span>
        <h1 className="display text-center text-2xl font-bold">{t("Stránka nenalezena")}</h1>
        <p className="text-[var(--nm-muted)]">Tato stránka je ztracena ve vesmíru.</p>
        <Link to="/" className="nm-btn nm-btn-primary inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold">
          <CaretLeft size={17} weight="bold" aria-hidden="true" /> Zpět na dashboard
        </Link>
      </NeuCard>
    </div>
  );
}
