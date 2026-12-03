"use client";

import { useContext, useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { UserContext } from "./context/user/user.context";

export function GlobalContext({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { userSetupComplete } = useContext(UserContext);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    const complete = userSetupComplete();

    if (!complete && pathname !== "/user") {
      setAuthorized(false);
      router.replace("/user");
    } else {
      setAuthorized(true);
    }
  }, [pathname, router, userSetupComplete]);

  if (!authorized) {
    return null;
  }

  return <>{children}</>;
}
