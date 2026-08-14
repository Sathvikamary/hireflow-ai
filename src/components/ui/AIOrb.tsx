import { useEffect, useState } from "react";

type AIOrbProps = {
  size?: "sm" | "md" | "lg";
  label?: string;
};

type Node = {
  id: number;
  x: number;
  y: number;
  delay: number;
};

const nodes: Node[] = [
  { id: 1, x: 8, y: 30, delay: 0 },
  { id: 2, x: 18, y: 72, delay: 0.8 },
  { id: 3, x: 38, y: 12, delay: 1.4 },
  { id: 4, x: 72, y: 15, delay: 0.4 },
  { id: 5, x: 88, y: 38, delay: 1.1 },
  { id: 6, x: 78, y: 78, delay: 1.8 },
  { id: 7, x: 48, y: 90, delay: 0.6 },
  { id: 8, x: 25, y: 38, delay: 2 },
];

const sizes = {
  sm: {
    container: "h-48 w-48",
    orb: "h-20 w-20",
    inner: "h-9 w-9",
    ring1: "h-32 w-32",
    ring2: "h-44 w-44",
  },
  md: {
    container: "h-72 w-72",
    orb: "h-28 w-28",
    inner: "h-12 w-12",
    ring1: "h-48 w-48",
    ring2: "h-64 w-64",
  },
  lg: {
    container: "h-[420px] w-[420px]",
    orb: "h-36 w-36",
    inner: "h-16 w-16",
    ring1: "h-72 w-72",
    ring2: "h-[390px] w-[390px]",
  },
};

export default function AIOrb({
  size = "md",
  label = "AI INTELLIGENCE",
}: AIOrbProps) {
  const [activeNode, setActiveNode] = useState(0);

  const currentSize = sizes[size];

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActiveNode((previous) => (previous + 1) % nodes.length);
    }, 1800);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  return (
    <div
      className={`
        ${currentSize.container}
        relative
        select-none
      `}
    >
      {/* =====================================================
          AMBIENT GLOW
      ====================================================== */}

      <div
        className="
          absolute
          left-1/2
          top-1/2
          h-[75%]
          w-[75%]
          -translate-x-1/2
          -translate-y-1/2
          rounded-full
          bg-violet-500/[0.10]
          blur-[70px]
        "
      />

      {/* =====================================================
          CONNECTION NETWORK
      ====================================================== */}

      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 h-full w-full overflow-visible"
      >
        {nodes.map((node, index) => {
          const nextNode = nodes[(index + 1) % nodes.length];

          return (
            <line
              key={`line-${node.id}`}
              x1={node.x}
              y1={node.y}
              x2={nextNode.x}
              y2={nextNode.y}
              className="stroke-cyan-300/[0.13]"
              strokeWidth="0.35"
            />
          );
        })}

        {nodes.map((node) => (
          <line
            key={`center-${node.id}`}
            x1="50"
            y1="50"
            x2={node.x}
            y2={node.y}
            className="stroke-violet-300/[0.10]"
            strokeWidth="0.3"
          />
        ))}
      </svg>

      {/* =====================================================
          NODES
      ====================================================== */}

      {nodes.map((node, index) => {
        const active = index === activeNode;

        return (
          <div
            key={node.id}
            className="
              absolute
              -translate-x-1/2
              -translate-y-1/2
            "
            style={{
              left: `${node.x}%`,
              top: `${node.y}%`,
            }}
          >
            <div
              className={`
                rounded-full
                transition-all
                duration-700
                ${
                  active
                    ? "h-3 w-3 bg-cyan-300 shadow-[0_0_24px_rgba(34,211,238,0.95)]"
                    : "h-2 w-2 bg-violet-300/60 shadow-[0_0_12px_rgba(167,139,250,0.4)]"
                }
              `}
              style={{
                animationDelay: `${node.delay}s`,
              }}
            />
          </div>
        );
      })}

      {/* =====================================================
          OUTER ORBIT
      ====================================================== */}

      <div
        className={`
          absolute
          left-1/2
          top-1/2
          ${currentSize.ring2}
          -translate-x-1/2
          -translate-y-1/2
          animate-[spin_24s_linear_infinite]
          rounded-full
          border
          border-cyan-300/[0.10]
        `}
      >
        <span
          className="
            absolute
            -top-1
            left-1/2
            h-2
            w-2
            -translate-x-1/2
            rounded-full
            bg-cyan-300
            shadow-[0_0_18px_rgba(34,211,238,0.9)]
          "
        />
      </div>

      {/* =====================================================
          SECOND ORBIT
      ====================================================== */}

      <div
        className={`
          absolute
          left-1/2
          top-1/2
          ${currentSize.ring1}
          -translate-x-1/2
          -translate-y-1/2
          animate-[spin_16s_linear_infinite_reverse]
          rounded-full
          border
          border-violet-300/[0.14]
        `}
      >
        <span
          className="
            absolute
            right-0
            top-1/2
            h-2
            w-2
            -translate-y-1/2
            rounded-full
            bg-pink-300
            shadow-[0_0_18px_rgba(244,114,182,0.9)]
          "
        />
      </div>

      {/* =====================================================
          CENTRAL ORB
      ====================================================== */}

      <div
        className="
          absolute
          left-1/2
          top-1/2
          -translate-x-1/2
          -translate-y-1/2
        "
      >
        {/* Large glow */}

        <div
          className="
            absolute
            left-1/2
            top-1/2
            h-48
            w-48
            -translate-x-1/2
            -translate-y-1/2
            animate-pulse
            rounded-full
            bg-violet-500/[0.10]
            blur-[60px]
          "
        />

        {/* Orb */}

        <div
          className={`
            ${currentSize.orb}
            relative
            flex
            items-center
            justify-center
            rounded-full
            border
            border-white/[0.15]
            bg-gradient-to-br
            from-pink-500/[0.12]
            via-violet-500/[0.12]
            to-cyan-400/[0.12]
            shadow-[0_0_80px_rgba(139,92,246,0.22)]
            backdrop-blur-2xl
          `}
        >
          {/* Inner ring */}

          <div
            className={`
              ${currentSize.inner}
              relative
              rounded-full
              border
              border-white/10
              bg-black/20
              shadow-[inset_0_0_30px_rgba(139,92,246,0.25)]
            `}
          >
            <div
              className="
                absolute
                left-1/2
                top-1/2
                h-3
                w-3
                -translate-x-1/2
                -translate-y-1/2
                animate-pulse
                rounded-full
                bg-gradient-to-r
                from-pink-300
                via-violet-300
                to-cyan-300
                shadow-[0_0_30px_rgba(34,211,238,0.9)]
              "
            />
          </div>
        </div>
      </div>

      {/* =====================================================
          LABEL
      ====================================================== */}

      <div
        className="
          absolute
          bottom-0
          left-1/2
          -translate-x-1/2
          whitespace-nowrap
          rounded-full
          border
          border-cyan-400/20
          bg-black/20
          px-4
          py-2
          text-[9px]
          font-bold
          uppercase
          tracking-[0.28em]
          text-cyan-300/80
          shadow-[0_0_25px_rgba(34,211,238,0.08)]
          backdrop-blur-xl
        "
      >
        <span className="mr-2 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-cyan-300" />
        {label}
      </div>
    </div>
  );
}