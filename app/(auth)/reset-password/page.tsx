import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { routes } from "@/config/routes";
import { Alert } from "@/components/ui";
import { AuthCard, ResetPasswordForm } from "@/features/auth";

export const metadata: Metadata = { title: "Choose a new password" };

export default function ResetPasswordPage({ searchParams }: PageProps<"/reset-password">) {
  return (
    <AuthCard
      title="Choose a new password"
      footer={
        <Link href={routes.auth.login} className="font-medium text-brand-green hover:underline">
          Back to sign in
        </Link>
      }
    >
      <Suspense fallback={null}>
        <ResetForm searchParams={searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function ResetForm({ searchParams }: Pick<PageProps<"/reset-password">, "searchParams">) {
  const { token } = await searchParams;
  if (typeof token !== "string" || !token) {
    return (
      <Alert tone="error">
        This page needs the link from your reset email.{" "}
        <Link href={routes.auth.forgotPassword} className="font-semibold underline">
          Request a new link
        </Link>
      </Alert>
    );
  }
  return <ResetPasswordForm token={token} />;
}
