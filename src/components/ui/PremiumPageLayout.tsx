import type { ReactNode } from "react";
import HireFlowBackground from "./HireFlowBackground";

type PremiumPageLayoutProps = {
  children: ReactNode;
};

export default function PremiumPageLayout({
  children,
}: PremiumPageLayoutProps) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-[#020617] text-white">
      {/* Animated 3D background */}
      <HireFlowBackground />

      {/* Global glass atmosphere */}
      <div className="pointer-events-none fixed inset-0 z-[1]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(139,92,246,0.08),transparent_45%)]" />

        <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_0%,rgba(2,6,23,0.15)_55%,rgba(2,6,23,0.65)_100%)]" />
      </div>

      {/* Page content */}
      <div className="relative z-10 min-h-screen">
        {children}
      </div>
    </div>
  );
}