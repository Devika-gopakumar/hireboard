import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { BriefcaseBusiness } from "lucide-react";
import { authOptions, isGoogleAuthConfigured } from "@/lib/auth";
import { GoogleLoginButton } from "@/components/google-login-button";

type HomePageProps = {
  searchParams: Promise<{
    error?: string;
  }>;
};

export default async function HomePage({ searchParams }: HomePageProps) {
  const session = await getServerSession(authOptions);
  const { error } = await searchParams;

  if (session) {
    redirect("/dashboard");
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-white px-6">
      <section className="mx-auto flex w-full max-w-4xl flex-col items-center text-center">
        <div className="mb-8 flex h-14 w-14 items-center justify-center rounded-lg border border-gray-200 bg-white shadow-sm">
          <BriefcaseBusiness className="h-7 w-7 text-gray-900" aria-hidden="true" />
        </div>
        <h1 className="text-4xl font-semibold tracking-normal text-gray-950 sm:text-6xl">
          HireBoard
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg">
          Track job applications from first submission to final decision with a calm,
          focused Kanban workflow.
        </p>
        {!isGoogleAuthConfigured ? (
          <div className="mt-6 max-w-xl rounded-md border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-900">
            Google login is not configured yet. Create a `.env` or `.env.local`
            file from `.env.example`, then restart the dev server.
          </div>
        ) : null}
        {error === "OAuthSignin" ? (
          <div className="mt-6 max-w-xl rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700">
            Google sign-in failed. Check that your Google OAuth redirect URI is
            `http://localhost:3000/api/auth/callback/google` and that
            `NEXTAUTH_URL` is `http://localhost:3000`.
          </div>
        ) : null}
        <div className="mt-9">
          <GoogleLoginButton disabled={!isGoogleAuthConfigured} />
        </div>
      </section>
    </main>
  );
}
