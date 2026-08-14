export default function AnimatedBackground() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#020617]">
      {/* Base gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_15%_15%,rgba(6,182,212,0.12),transparent_30%),radial-gradient(circle_at_85%_15%,rgba(139,92,246,0.14),transparent_30%),radial-gradient(circle_at_50%_85%,rgba(236,72,153,0.10),transparent_35%)]" />

      {/* Animated grid */}
      <div className="absolute inset-0 opacity-[0.08] [background-image:linear-gradient(rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:70px_70px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />

      {/* Large cyan orb */}
      <div className="absolute -left-40 top-20 h-[420px] w-[420px] animate-[floatOrb_14s_ease-in-out_infinite] rounded-full bg-cyan-500/10 blur-[110px]" />

      {/* Large violet orb */}
      <div className="absolute -right-40 top-24 h-[500px] w-[500px] animate-[floatOrbReverse_17s_ease-in-out_infinite] rounded-full bg-violet-500/10 blur-[120px]" />

      {/* Pink orb */}
      <div className="absolute bottom-[-180px] left-[35%] h-[500px] w-[500px] animate-[floatOrb_18s_ease-in-out_infinite] rounded-full bg-fuchsia-500/10 blur-[130px]" />

      {/* 3D floating orb 1 */}
      <div className="absolute left-[12%] top-[30%] h-20 w-20 animate-[floatSmall_8s_ease-in-out_infinite] rounded-full border border-cyan-300/20 bg-cyan-400/10 shadow-[0_0_60px_rgba(34,211,238,0.18)] backdrop-blur-xl" />

      {/* 3D floating orb 2 */}
      <div className="absolute right-[15%] top-[45%] h-28 w-28 animate-[floatSmallReverse_10s_ease-in-out_infinite] rounded-full border border-violet-300/20 bg-violet-400/10 shadow-[0_0_70px_rgba(139,92,246,0.18)] backdrop-blur-xl" />

      {/* 3D floating orb 3 */}
      <div className="absolute bottom-[20%] left-[20%] h-14 w-14 animate-[floatSmall_7s_ease-in-out_infinite] rounded-full border border-fuchsia-300/20 bg-fuchsia-400/10 shadow-[0_0_50px_rgba(236,72,153,0.18)] backdrop-blur-xl" />

      {/* Floating particles */}
      <span className="absolute left-[25%] top-[20%] h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300 shadow-[0_0_15px_rgba(103,232,249,0.9)]" />

      <span className="absolute left-[70%] top-[25%] h-1 w-1 animate-pulse rounded-full bg-violet-300 shadow-[0_0_15px_rgba(196,181,253,0.9)]" />

      <span className="absolute left-[55%] top-[65%] h-1.5 w-1.5 animate-pulse rounded-full bg-fuchsia-300 shadow-[0_0_15px_rgba(244,114,182,0.9)]" />

      <span className="absolute left-[85%] top-[75%] h-1 w-1 animate-pulse rounded-full bg-cyan-300 shadow-[0_0_15px_rgba(103,232,249,0.9)]" />

      <span className="absolute left-[10%] top-[70%] h-1 w-1 animate-pulse rounded-full bg-violet-300 shadow-[0_0_15px_rgba(196,181,253,0.9)]" />

      {/* Subtle vignette */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_35%,rgba(2,6,23,0.65)_100%)]" />
    </div>
  );
}