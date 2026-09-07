import { NeuCard, NeuButton } from "@/components/ui";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4">
      <NeuCard variant="raised-lg" className="flex flex-col items-center gap-4 p-10">
        <div className="nm-gradient-text text-7xl font-black">404</div>
        <p className="text-muted-foreground">Tato stránka je ztracena ve vesmíru.</p>
        <Link to="/">
          <NeuButton variant="primary" icon={ArrowLeft}>
            Zpět na dashboard
          </NeuButton>
        </Link>
      </NeuCard>
    </div>
  );
}
