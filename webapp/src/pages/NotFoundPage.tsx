import { NeuCard, NeuButton } from "@/components/ui";
import { Link } from "react-router-dom";
import { CaretLeft } from "@/lib/icons";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <NeuCard variant="raised-lg" className="flex flex-col items-center gap-4 p-10">
        <div className="mono nm-gradient-text text-7xl font-black tnum">404</div>
        <p className="text-muted-foreground">Tato stránka je ztracena ve vesmíru.</p>
        <Link to="/">
          <NeuButton variant="primary" icon={CaretLeft}>
            Zpět na dashboard
          </NeuButton>
        </Link>
      </NeuCard>
    </div>
  );
}
