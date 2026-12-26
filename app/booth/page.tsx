import { BoothScreen } from "@/components/booth-screen";
import { PageIntro } from "@/components/page-intro";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Photo Booth | Pixora",
  description:
    "Open the Pixora photo booth and take four quick shots with a 3…2…1 countdown, or snap single shots at your own pace.",
  path: "/booth",
});

export default function BoothPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-10 sm:py-12">
      <PageIntro
        kicker="The booth"
        title="Four silly shots, one after another."
        description="Your camera opens right here. Nothing leaves this laptop until you choose to save or email a strip."
      />
      <BoothScreen />
    </main>
  );
}
