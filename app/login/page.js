import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[calc(100svh-13rem)] items-center justify-center py-8">
          <p className="text-sm text-gray-500">Loading login...</p>
        </div>
      }
    >
      <div className="flex min-h-[calc(100svh-13rem)] items-center justify-center py-8">
        <AuthForm mode="login" />
      </div>
    </Suspense>
  );
}
