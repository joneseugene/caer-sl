import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard, LoginForm } from "@/features/auth";

export const metadata: Metadata = { title: "Admin sign in" };

export default function LoginPage({ searchParams }: PageProps<"/login">) {
  return (
    <AuthCard title="Admin sign in" description="For CAER-SL staff only. Survey respondents don't need an account.">
      <Suspense fallback={<LoginForm />}>
        <LoginFormWithParams searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function LoginFormWithParams({ searchParams }: Pick<PageProps<"/login">, "searchParams">) {
  const { next, reset } = await searchParams;
  return (
    <LoginForm
      next={typeof next === "string" ? next : undefined}
      notice={reset ? "Your password was changed. Sign in with the new one." : undefined}
    />
  );
}
