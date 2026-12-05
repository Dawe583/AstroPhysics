import { memo, useEffect, useState } from "react";
import { DeviceMobile, X, Share } from "@/lib/icons";
import { NeuButton, NeuCard } from "@/components/ui";
import { cn } from "@/lib/cn";

interface PWAInstallBannerProps {
  onDismiss?: () => void;
}

export const PWAInstallBanner = memo(function PWAInstallBanner({ onDismiss }: PWAInstallBannerProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Show only on iOS Safari, not already installed, not standalone
    const nav = navigator as Navigator & { standalone?: boolean };
    const ua = nav.userAgent || "";
    const platform = nav.platform || "";
    const ios = /iPad|iPhone|iPod/.test(platform) || (/Macintosh/.test(ua) && "ontouchend" in document);
    const safari = /Safari/i.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg|OPR|DuckDuckGo/i.test(ua);
    const standalone = Boolean(nav.standalone) || window.matchMedia?.("(display-mode: standalone)").matches === true;
    
    if (ios && safari && !standalone) {
      // Check if user already dismissed
      let dismissed: string | null = null;
      try {
        dismissed = localStorage.getItem("astrolab-pwa-dismissed");
      } catch {
        dismissed = null;
      }
      if (!dismissed) {
        // Delay to avoid blocking initial render
        setTimeout(() => setVisible(true), 3000);
      }
    }
  }, []);

  if (!visible) return null;

  const handleDismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem("astrolab-pwa-dismissed", "1");
    } catch {
      /* storage unavailable */
    }
    onDismiss?.();
  };

  return (
    <NeuCard
      variant="raised-lg"
      className={cn(
        "fixed bottom-4 left-4 right-4 max-w-md mx-auto z-[var(--z-toast)] animate-slide-up",
        "lg:hidden"
      )}
      data-depth={3}
    >
      <div className="flex items-start gap-3 p-4">
        <div className="nm-inset flex size-10 shrink-0 items-center justify-center rounded-xl">
          <DeviceMobile size={22} weight="bold" className="text-[var(--nm-accent)]" aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0 space-y-1">
          <div className="font-semibold text-[var(--nm-text)]">Nainstalovat AstroLab</div>
          <div className="text-sm text-[var(--nm-muted)]">
            Přidej na plochu pro offline přístup a rychlé spuštění.
          </div>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Zavřít"
          className="nm-btn shrink-0 p-2 text-[var(--nm-muted)]"
        >
          <X size={16} weight="bold" aria-hidden="true" />
        </button>
      </div>
      <div className="px-4 pb-4 space-y-2 border-t border-[rgba(163,177,198,0.2)]">
        <NeuButton variant="primary" size="md" className="w-full" onClick={handleDismiss}>
          <Share size={17} weight="bold" aria-hidden="true" className="mr-2" />
          Jak na to: Sdílet → Přidat na plochu
        </NeuButton>
      </div>
    </NeuCard>
  );
});
