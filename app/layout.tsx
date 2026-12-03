import type { Metadata } from "next";
import "./globals.css";
import { GlobalContext } from "./global.context";
import { UserProvider } from "./context/user/user.context";
import { LocationProvider } from "./context/location/location.context";

export const metadata: Metadata = {
  title: "Spot",
  description: "Save pins, routes and areas on your map.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <UserProvider>
          <LocationProvider>
            <GlobalContext>{children}</GlobalContext>
          </LocationProvider>
        </UserProvider>
      </body>
    </html>
  );
}
