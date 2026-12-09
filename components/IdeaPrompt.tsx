"use client";

import { Suspense, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { IDEAS, nextIdea, useIdeaOrder } from "./Ideas";
import { IdeaCard, IdeaReopen } from "./IdeaCard";

/**
 * The idea card on the sharing screens. A chosen idea lives in the address (?idea=N),
 * so it survives a reload and goes to the thank-you screen.
 */
function Prompt() {
  const router = useRouter();
  const path = usePathname();
  const param = useSearchParams().get("idea");
  const n = param === null ? NaN : Number(param);
  const fromUrl = Number.isInteger(n) && IDEAS[n] ? n : null;

  const { order, ready } = useIdeaOrder();
  const [browsing, setBrowsing] = useState<number | null>(null);
  const [hidden, setHidden] = useState(false);

  const chosen = fromUrl !== null;
  const idea = fromUrl ?? browsing ?? order[0];
  const setUrl = (i: number | null) => router.replace(i === null ? path : `${path}?idea=${i}`, { scroll: false });

  if (hidden) return <IdeaReopen onClick={() => setHidden(false)} />;

  return (
    <IdeaCard
      className="idea-prompt"
      nextStep={false}
      label="Need a starting point?"
      idea={idea}
      chosen={chosen}
      ready={chosen || ready}
      onNext={() => {
        const next = nextIdea(order, idea);
        if (chosen) setUrl(next);
        else setBrowsing(next);
      }}
      onToggle={() => {
        if (chosen) {
          setBrowsing(idea);
          setUrl(null);
        } else setUrl(idea);
      }}
      onHide={() => {
        setHidden(true);
        setBrowsing(null);
        if (chosen) setUrl(null);
      }}
    />
  );
}

export default function IdeaPrompt() {
  return (
    <Suspense fallback={null}>
      <Prompt />
    </Suspense>
  );
}
