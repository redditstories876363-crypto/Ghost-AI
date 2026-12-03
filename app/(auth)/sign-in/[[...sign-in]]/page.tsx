import { SignIn } from "@clerk/nextjs";
import { Suspense } from "react";

import { SIGN_IN_ROUTE } from "@/lib/auth-routes";

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="h-96 w-full" aria-hidden />}>
      <SignIn path={SIGN_IN_ROUTE} routing="path" />
    </Suspense>
  );
}
