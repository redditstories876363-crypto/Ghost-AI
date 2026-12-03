import { SignUp } from "@clerk/nextjs";
import { Suspense } from "react";

import { SIGN_UP_ROUTE } from "@/lib/auth-routes";

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="h-96 w-full" aria-hidden />}>
      <SignUp path={SIGN_UP_ROUTE} routing="path" />
    </Suspense>
  );
}
