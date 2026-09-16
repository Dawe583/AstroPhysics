import { useState } from "react";
import { createRoot } from "react-dom/client";
import { NeuButton } from "../../src/components/ui/NeuButton";
import "../../src/index.css";

function Harness() {
  const [normal, setNormal] = useState(0);
  const [disabled, setDisabled] = useState(0);
  const [loading, setLoading] = useState(0);
  return (
    <main className="flex min-h-screen flex-col items-start gap-4 p-8">
      <NeuButton ariaLabel="Normal action" onClick={() => setNormal((value) => value + 1)}>Normal action</NeuButton>
      <span data-testid="normal-count">{normal}</span>
      <NeuButton ariaLabel="Disabled action" disabled onClick={() => setDisabled((value) => value + 1)}>Disabled action</NeuButton>
      <span data-testid="disabled-count">{disabled}</span>
      <NeuButton ariaLabel="Loading action" loading onClick={() => setLoading((value) => value + 1)}>Loading action</NeuButton>
      <span data-testid="loading-count">{loading}</span>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<Harness />);
