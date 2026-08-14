import { useEffect, useRef } from "react";

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  pulse: number;
};

export default function NeuralBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    if (!ctx) return;

    let animationFrame = 0;
    let width = 0;
    let height = 0;

    const particles: Particle[] = [];

    const particleCount = 90;
    const connectionDistance = 145;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      width = window.innerWidth;
      height = window.innerHeight;

      canvas.width = width * dpr;
      canvas.height = height * dpr;

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const createParticles = () => {
      particles.length = 0;

      for (let i = 0; i < particleCount; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          radius: Math.random() * 1.8 + 0.7,
          pulse: Math.random() * Math.PI * 2,
        });
      }
    };

    const drawBackgroundGlow = () => {
      const gradient = ctx.createRadialGradient(
        width * 0.5,
        height * 0.45,
        20,
        width * 0.5,
        height * 0.45,
        Math.max(width, height) * 0.7
      );

      gradient.addColorStop(0, "rgba(14, 165, 233, 0.08)");
      gradient.addColorStop(0.35, "rgba(59, 130, 246, 0.035)");
      gradient.addColorStop(0.7, "rgba(139, 92, 246, 0.045)");
      gradient.addColorStop(1, "rgba(2, 6, 23, 0)");

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);
    };

    const drawNeonWave = (time: number) => {
      const baseY = height * 0.72;

      ctx.save();

      ctx.beginPath();

      for (let x = 0; x <= width; x += 8) {
        const wave1 =
          Math.sin(x * 0.008 + time * 0.0007) * 22;

        const wave2 =
          Math.sin(x * 0.018 - time * 0.001) * 9;

        const y = baseY + wave1 + wave2;

        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      const gradient = ctx.createLinearGradient(
        0,
        0,
        width,
        0
      );

      gradient.addColorStop(0, "rgba(34,211,238,0)");
      gradient.addColorStop(0.25, "rgba(34,211,238,0.14)");
      gradient.addColorStop(0.5, "rgba(59,130,246,0.18)");
      gradient.addColorStop(0.75, "rgba(139,92,246,0.14)");
      gradient.addColorStop(1, "rgba(236,72,153,0)");

      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.2;

      ctx.shadowBlur = 18;
      ctx.shadowColor = "rgba(34,211,238,0.45)";

      ctx.stroke();

      ctx.restore();
    };

    const drawParticles = (time: number) => {
      for (const particle of particles) {
        particle.x += particle.vx;
        particle.y += particle.vy;

        particle.pulse += 0.015;

        if (particle.x < -20) particle.x = width + 20;
        if (particle.x > width + 20) particle.x = -20;

        if (particle.y < -20) particle.y = height + 20;
        if (particle.y > height + 20) particle.y = -20;

        const pulse =
          0.65 + Math.sin(particle.pulse + time * 0.001) * 0.25;

        ctx.beginPath();

        ctx.arc(
          particle.x,
          particle.y,
          particle.radius,
          0,
          Math.PI * 2
        );

        ctx.fillStyle = `rgba(103,232,249,${pulse})`;

        ctx.shadowBlur = 12;
        ctx.shadowColor = "rgba(34,211,238,0.8)";

        ctx.fill();

        ctx.shadowBlur = 0;
      }
    };

    const drawConnections = () => {
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const a = particles[i];
          const b = particles[j];

          const dx = a.x - b.x;
          const dy = a.y - b.y;

          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < connectionDistance) {
            const opacity =
              (1 - distance / connectionDistance) * 0.22;

            ctx.beginPath();

            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);

            ctx.strokeStyle = `rgba(56,189,248,${opacity})`;

            ctx.lineWidth = 0.7;

            ctx.stroke();
          }
        }
      }
    };

    const drawCore = (time: number) => {
      const cx = width * 0.72;
      const cy = height * 0.45;

      const scale = Math.min(width, height) / 900;

      const coreSize = Math.max(100, 150 * scale);

      ctx.save();

      /* Large glow */

      const glow = ctx.createRadialGradient(
        cx,
        cy,
        10,
        cx,
        cy,
        coreSize * 2.7
      );

      glow.addColorStop(
        0,
        "rgba(34,211,238,0.18)"
      );

      glow.addColorStop(
        0.35,
        "rgba(59,130,246,0.08)"
      );

      glow.addColorStop(
        0.7,
        "rgba(139,92,246,0.04)"
      );

      glow.addColorStop(
        1,
        "rgba(2,6,23,0)"
      );

      ctx.fillStyle = glow;

      ctx.beginPath();

      ctx.arc(
        cx,
        cy,
        coreSize * 2.7,
        0,
        Math.PI * 2
      );

      ctx.fill();

      /* Outer holographic rings */

      const rings = [
        coreSize * 2.1,
        coreSize * 1.7,
        coreSize * 1.35,
      ];

      rings.forEach((radius, index) => {
        ctx.save();

        ctx.translate(cx, cy);

        ctx.rotate(
          time * 0.00025 * (index % 2 === 0 ? 1 : -1)
        );

        ctx.beginPath();

        ctx.ellipse(
          0,
          0,
          radius,
          radius * (0.58 + index * 0.04),
          0,
          0,
          Math.PI * 2
        );

        ctx.strokeStyle =
          index === 0
            ? "rgba(34,211,238,0.14)"
            : index === 1
              ? "rgba(59,130,246,0.13)"
              : "rgba(139,92,246,0.14)";

        ctx.lineWidth = 1;

        ctx.stroke();

        ctx.restore();
      });

      /* Core */

      const coreGradient = ctx.createRadialGradient(
        cx - coreSize * 0.25,
        cy - coreSize * 0.25,
        5,
        cx,
        cy,
        coreSize
      );

      coreGradient.addColorStop(
        0,
        "rgba(103,232,249,0.24)"
      );

      coreGradient.addColorStop(
        0.4,
        "rgba(30,64,175,0.18)"
      );

      coreGradient.addColorStop(
        0.75,
        "rgba(76,29,149,0.18)"
      );

      coreGradient.addColorStop(
        1,
        "rgba(2,6,23,0.72)"
      );

      ctx.fillStyle = coreGradient;

      ctx.beginPath();

      ctx.arc(
        cx,
        cy,
        coreSize,
        0,
        Math.PI * 2
      );

      ctx.fill();

      ctx.strokeStyle = "rgba(103,232,249,0.25)";
      ctx.lineWidth = 1.2;

      ctx.shadowBlur = 35;
      ctx.shadowColor = "rgba(34,211,238,0.25)";

      ctx.stroke();

      ctx.shadowBlur = 0;

      /* Core text */

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";

      ctx.font = `900 ${Math.max(
        25,
        coreSize * 0.27
      )}px Inter, sans-serif`;

      ctx.fillStyle = "rgba(165,243,252,0.95)";

      ctx.fillText("AI", cx, cy - 3);

      ctx.font = `500 ${Math.max(
        7,
        coreSize * 0.07
      )}px Inter, sans-serif`;

      ctx.fillStyle = "rgba(148,163,184,0.75)";

      ctx.fillText(
        "NEURAL HIRING",
        cx,
        cy + coreSize * 0.25
      );

      ctx.restore();
    };

    const animate = (time: number) => {
      ctx.clearRect(0, 0, width, height);

      drawBackgroundGlow();

      drawNeonWave(time);

      drawConnections();

      drawParticles(time);

      drawCore(time);

      animationFrame = requestAnimationFrame(animate);
    };

    resize();

    createParticles();

    window.addEventListener("resize", () => {
      resize();
      createParticles();
    });

    animationFrame = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationFrame);

      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
      />

      {/* Atmospheric glow layers */}

      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div className="absolute -left-40 top-20 h-[500px] w-[500px] rounded-full bg-cyan-500/[0.06] blur-[140px]" />

        <div className="absolute right-[-180px] top-[20%] h-[600px] w-[600px] rounded-full bg-violet-600/[0.07] blur-[160px]" />

        <div className="absolute bottom-[-250px] left-[30%] h-[600px] w-[600px] rounded-full bg-fuchsia-600/[0.05] blur-[170px]" />

        {/* Subtle futuristic grid */}

        <div className="absolute inset-0 bg-[linear-gradient(rgba(148,163,184,0.025)_1px,transparent_1px),linear-gradient(90deg,rgba(148,163,184,0.025)_1px,transparent_1px)] bg-[size:70px_70px]" />

        {/* Dark readability layer */}

        <div className="absolute inset-0 bg-[#020617]/35" />
      </div>
    </>
  );
}
