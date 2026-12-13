import type { Metadata } from "next";
import Link from "next/link";
import { routes } from "@/config/routes";
import { AuthCard, ForgotPasswordForm } from "@/features/auth";

export const metadata: Metadata = { title: "Forgot password" };

export default function ForgotPasswordPage() {
  return (
    <AuthCard
      title="Forgot your password?"
      description="Enter your admin email and we'll send you a link to choose a new one."
      footer={
        <Link href={routes.auth.login} className="font-medium text-brand-green hover:underline">
          Back to sign in
        </Link>
      }
    >
      <ForgotPasswordForm />
    </AuthCard>
  );
}
