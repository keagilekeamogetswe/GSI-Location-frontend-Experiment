"use client";

import React, { createContext, ReactNode, useEffect, useState } from "react";
import { UserDataSet } from "./user.dataset";

interface UserContextProps {
  userSetupComplete: () => boolean;
  getEmail: () => string | null;
  getName: () => string | null;
  getGender: () => string | null;
  getImageURI: () => string | null;
}

const { setDetails: _setDetails, ...readOnlyUserData } = UserDataSet;
export const UserContext = createContext<UserContextProps>(readOnlyUserData);

export function UserProvider({ children }: { children: ReactNode }) {
  const [, setRevision] = useState(0);

  useEffect(() => {
    const refresh = () => setRevision((value) => value + 1);
    window.addEventListener("storage", refresh);
    window.addEventListener("user-data-change", refresh);
    return () => {
      window.removeEventListener("storage", refresh);
      window.removeEventListener("user-data-change", refresh);
    };
  }, []);

  return (
    <UserContext.Provider value={readOnlyUserData}>
      {children}
    </UserContext.Provider>
  );
}
