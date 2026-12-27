import { BoothScreen } from "@/components/booth-screen";
import { PageIntro } from "@/components/page-intro";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata({
  title: "Photo Booth | Pixora",
  description:
    "Pick a photo layout, open the camera, and take one, two, or four shots with a 3…2…1 countdown or instant snap.",
  path: "/booth",
});

export default function BoothPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-6 py-10 sm:py-12">
      <PageIntro
        kicker="The booth"
        title="Pick a layout, then strike a pose."
        description="Choose how your photos are arranged. Your camera stays off until you tap Start camera, and nothing leaves this laptop until you choose to save or email it."
      />
      <BoothScreen />
    </main>
  );
}
