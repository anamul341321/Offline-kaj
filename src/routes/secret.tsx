import { createFileRoute } from "@tanstack/react-router";
import GasLoader from "@/pages/GasLoader";
import BaseEthCollect from "@/components/BaseEthCollect";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// Unlisted workspace; every private operation additionally verifies the signed-in owner.
export const Route = createFileRoute("/secret")({
  validateSearch: (search: Record<string, unknown>) => ({
    view: search['view'] === 'collect' ? 'collect' : 'gas',
  }),
  head: () => ({
    meta: [
      { title: "Base ETH গ্যাস ও সংগ্রহ — Good-App" },
      { name: "description", content: "Base ETH গ্যাস এবং নিজের ওয়ালেট থেকে নির্দিষ্ট পরিমাণে ETH সংগ্রহ।" },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Base ETH গ্যাস ও সংগ্রহ — Good-App" },
      { property: "og:description", content: "Base ETH গ্যাস এবং নিজের ওয়ালেট থেকে নির্দিষ্ট পরিমাণে ETH সংগ্রহ।" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: BaseGasPage,
});

function BaseGasPage() {
  const { view } = Route.useSearch();
  const navigate = Route.useNavigate();
  return <Tabs value={view} onValueChange={(value) => void navigate({search:{view:value==='collect'?'collect':'gas'},replace:true})}>
    <div className="bg-background px-4 pt-4"><TabsList className="grid max-w-3xl mx-auto grid-cols-2 w-full">
      <TabsTrigger value="gas">ETH গ্যাস নিন</TabsTrigger>
      <TabsTrigger value="collect">ETH সংগ্রহ করুন</TabsTrigger>
    </TabsList></div>
    <TabsContent value="gas"><GasLoader fixedNetwork="base" /></TabsContent>
    <TabsContent value="collect"><BaseEthCollect /></TabsContent>
  </Tabs>;
}
