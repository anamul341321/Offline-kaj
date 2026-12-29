import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import DailyClaim from "@/pages/DailyClaim";
import { Button } from "@/components/ui/button";
import GasLoader from "@/pages/GasLoader";

export const Route = createFileRoute("/araf")({
  head: () => ({
    meta: [
      { title: "ব্যক্তিগত ক্লেম ও গ্যাস — Good-App" },
      { name: "description", content: "নিজের অটো ক্লেম, GoodApp থেকে আসা চাবি ও ব্যক্তিগত গ্যাসের ফলাফল।" },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "ব্যক্তিগত ক্লেম ও গ্যাস — Good-App" },
      { property: "og:description", content: "নিজের অটো ক্লেম, GoodApp থেকে আসা চাবি ও ব্যক্তিগত গ্যাসের ফলাফল।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: ArafPage,
});

function ArafPage() {
  const [tab, setTab] = useState<"claim" | "gas">("claim");
  return (
    <div>
      <div className="sticky top-0 z-50 flex justify-center p-3 bg-background/70 backdrop-blur-xl border-b border-border/50">
        <div className="flex gap-1 rounded-full border border-border/60 bg-muted/40 p-1 shadow-lg">
          {([
            ["claim", "অটো ক্লেইম"],
            ["gas", "ফ্রিতে গ্যাস নিন"],
          ] as const).map(([k, label]) => (
            <Button
              key={k}
              onClick={() => setTab(k)}
              className={`premium-btn rounded-full px-4 py-2 text-sm font-semibold transition-all duration-300 ${
                tab === k
                  ? "bg-primary text-primary-foreground shadow-md scale-105"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
      <div key={tab} className="animate-fade-up">
        {tab === "claim" ? <DailyClaim /> : <GasLoader />}
      </div>
    </div>
  );
}
