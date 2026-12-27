import { Scene } from "@/components/space/Scene";
import { ObservatoryMark } from "@/components/layout/ObservatoryMark";
import { Link } from "react-router-dom";
import { CaretLeft } from "@/lib/icons";
import { useI18n } from "@/lib/i18n/store";

export default function NotFoundPage() {
  const { t, language } = useI18n();
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <div className="flex max-w-lg flex-col items-center gap-5 px-6 py-10 text-center sm:px-10">
        <Scene />
        <span className="text-[var(--nm-accent)]"><ObservatoryMark /></span>
        <span aria-hidden="true" className="atlas-kicker">404</span>
        <h1 className="display text-4xl font-medium">{t("Stránka nenalezena")}</h1>
        <Link to="/" className="atlas-action">
          <CaretLeft size={17} aria-hidden="true" />
          {language === "cs" ? "Zpět do observatoře" : "Back to the observatory"}
        </Link>
      </div>
    </div>
  );
}
