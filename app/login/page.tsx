import Link from "next/link";
import { Suspense } from "react";
import { LoginForm } from "@/components/login-form";

function getSafeRedirect(value: string | string[] | undefined) {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (!candidate || !candidate.startsWith("/") || candidate.startsWith("//")) {
    return "/gallery";
  }
  return candidate;
}

async function LoginContent({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  return <LoginForm redirectTo={getSafeRedirect(params.next)} />;
}

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-6 py-16">
      <div className="flex flex-col gap-2">
        <p className="font-mono text-xs uppercase tracking-widest text-muted">Pixora / Account</p>
        <h1 className="text-4xl font-black tracking-tight">Log in to save your strip.</h1>
        <p className="text-muted">
          Login only unlocks the gallery and email. Taking photos and downloading stays free.
        </p>
      </div>
      <Suspense fallback={<LoginForm redirectTo="/gallery" />}>
        <LoginContent searchParams={searchParams} />
      </Suspense>
      <Link href="/" className="text-sm underline underline-offset-4">
        Back to home
      </Link>
    </main>
  );
}
