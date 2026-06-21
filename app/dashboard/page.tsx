import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { LogOut } from "lucide-react";
import { authOptions } from "@/lib/auth";
import { KanbanBoard } from "@/components/kanban-board";
import { SignOutButton } from "@/components/sign-out-button";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session?.user) {
    redirect("/");
  }

  return (
    <main className="min-h-screen bg-gray-50">
      <header className="border-b border-gray-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div>
            <p className="text-sm text-gray-500">HireBoard</p>
            <h1 className="text-2xl font-semibold text-gray-950">Job applications</h1>
          </div>
          <div className="flex items-center gap-3">
            {session.user.image ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={session.user.image}
                alt=""
                className="h-9 w-9 rounded-full border border-gray-200"
              />
            ) : null}
            <SignOutButton>
              <LogOut className="h-4 w-4" aria-hidden="true" />
              Sign out
            </SignOutButton>
          </div>
        </div>
      </header>
      <section className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <KanbanBoard />
      </section>
    </main>
  );
}
