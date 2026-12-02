import { redirect } from "next/navigation";
import { login } from "@/app/admin/actions";
import { LoginForm } from "@/components/admin/forms";
import { currentSession } from "@/lib/auth/guard";

export const metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await currentSession()) redirect("/admin");
  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-5">
      <h1 className="mb-8 text-center font-serif text-3xl font-bold">E-Magazine admin</h1>
      <LoginForm action={login} />
    </main>
  );
}
