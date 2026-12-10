import type { Metadata, Viewport } from "next";
import { Inter, Geist_Mono } from "next/font/google";
import "./globals.css";
import { AvatarProvider } from "./components/AvatarProvider";
import { FinanceProvider } from "./components/FinanceProvider";
import SiteHeader from "./components/SiteHeader";
import MemberSessionGate from "./components/MemberSessionGate";
import SiteFooter from "./components/SiteFooter";
import { RentPaymentProvider } from "./components/RentPaymentProvider";
import MobileKeyboardAssist from "./components/MobileKeyboardAssist";
import SwipeNavigation from "./components/SwipeNavigation";
import MobileBottomNav from "./components/MobileBottomNav";
import MemberActivityTracker from "./components/MemberActivityTracker";
import ServiceWorkerRegistration from "./components/ServiceWorkerRegistration";

const geistSans = Inter({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FamilyPort",
  description: "A modern shared space for our family.",
};

export const viewport: Viewport = {
  interactiveWidget: "resizes-content",
  themeColor: "#0e1422",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <AvatarProvider>
          <FinanceProvider>
            <RentPaymentProvider>
              <ServiceWorkerRegistration />
              <MobileKeyboardAssist />
              <MemberActivityTracker />
              <SiteHeader />
              <MemberSessionGate>
                <div className="min-w-0 flex-1">
                  <SwipeNavigation>{children}</SwipeNavigation>
                </div>
              </MemberSessionGate>
              <SiteFooter />
              <MobileBottomNav />
            </RentPaymentProvider>
          </FinanceProvider>
        </AvatarProvider>
      </body>
    </html>
  );
}
