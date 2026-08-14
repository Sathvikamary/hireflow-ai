import { useEffect, useRef } from "react";

interface HireFlowBackgroundProps {
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
}

export default function HireFlowBackground({
  className = "",
}: HireFlowBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d", {
      alpha: true,
      desynchronized: true,
    });

    if (!ctx) return;

    let animationFrame = 0;
    let destroyed = false;

    let width = 0;
    let height = 0;
    let dpr = 1;

    const mouse = {
      x: 0.5,
      y: 0.5,
      targetX: 0.5,
      targetY: 0.5,
    };

    const particles: Particle[] = [];

    const isMobile = () =>
      typeof window !== "undefined" && window.innerWidth < 768;

    const particleCount = () => (isMobile() ? 38 : 75);

    const createParticles = () => {
      particles.length = 0;

      const count = particleCount();

      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random(),
          y: Math.random(),
          z: Math.random(),
          vx: (Math.random() - 0.5) * 0.00035,
          vy: (Math.random() - 0.5) * 0.00025,
          radius: 0.7 + Math.random() * 1.8,
          phase: Math.random() * Math.PI * 2,
        });
      }
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;

      dpr = Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);

      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      createParticles();
    };

    const handleMouseMove = (event: MouseEvent) => {
      mouse.targetX = event.clientX / Math.max(width, 1);
      mouse.targetY = event.clientY / Math.max(height, 1);
    };

    const handleMouseLeave = () => {
      mouse.targetX = 0.5;
      mouse.targetY = 0.5;
    };

    const drawBackground = (time: number) => {
      const gradient = ctx.createRadialGradient(
        width * 0.5,
        height * 0.42,
        0,
        width * 0.5,
        height * 0.5,
        Math.max(width, height) * 0.8
      );

      gradient.addColorStop(0, "rgba(19, 35, 72, 0.42)");
      gradient.addColorStop(0.35, "rgba(8, 18, 40, 0.36)");
      gradient.addColorStop(0.72, "rgba(3, 8, 20, 0.18)");
      gradient.addColorStop(1, "rgba(0, 0, 0, 0)");

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, width, height);

      const cyanGlow = ctx.createRadialGradient(
        width * 0.25,
        height * 0.35,
        0,
        width * 0.25,
        height * 0.35,
        width * 0.45
      );

      cyanGlow.addColorStop(0, "rgba(0, 210, 255, 0.075)");
      cyanGlow.addColorStop(1, "rgba(0, 210, 255, 0)");

      ctx.fillStyle = cyanGlow;
      ctx.fillRect(0, 0, width, height);

      const violetGlow = ctx.createRadialGradient(
        width * 0.78,
        height * 0.62,
        0,
        width * 0.78,
        height * 0.62,
        width * 0.4
      );

      violetGlow.addColorStop(0, "rgba(124, 58, 237, 0.065)");
      violetGlow.addColorStop(1, "rgba(124, 58, 237, 0)");

      ctx.fillStyle = violetGlow;
      ctx.fillRect(0, 0, width, height);

      // very subtle moving atmospheric glow
      const pulse = Math.sin(time * 0.0005) * 0.5 + 0.5;

      ctx.beginPath();
      ctx.arc(
        width * 0.5,
        height * 0.5,
        Math.min(width, height) * (0.18 + pulse * 0.025),
        0,
        Math.PI * 2
      );

      ctx.strokeStyle = `rgba(56, 189, 248, ${0.015 + pulse * 0.012})`;
      ctx.lineWidth = 1;
      ctx.stroke();
    };

    const drawGrid = (time: number) => {
      const spacing = isMobile() ? 80 : 105;

      ctx.save();

      ctx.globalAlpha = 0.055;
      ctx.lineWidth = 1;

      const offset = (time * 0.008) % spacing;

      for (let x = -spacing; x < width + spacing; x += spacing) {
        ctx.beginPath();
        ctx.moveTo(x + offset, 0);
        ctx.lineTo(x + offset, height);
        ctx.strokeStyle = "rgba(96, 165, 250, 0.22)";
        ctx.stroke();
      }

      for (let y = -spacing; y < height + spacing; y += spacing) {
        ctx.beginPath();
        ctx.moveTo(0, y + offset * 0.35);
        ctx.lineTo(width, y + offset * 0.35);
        ctx.strokeStyle = "rgba(129, 140, 248, 0.18)";
        ctx.stroke();
      }

      ctx.restore();
    };

    const drawNeonWave = (time: number) => {
      const centerY = height * 0.58;

      ctx.save();

      ctx.beginPath();

      for (let x = 0; x <= width; x += 5) {
        const normalized = x / width;

        const wave1 =
          Math.sin(normalized * 9 + time * 0.001) *
          height *
          0.025;

        const wave2 =
          Math.sin(normalized * 17 - time * 0.0007) *
          height *
          0.012;

        const mouseInfluence =
          (mouse.x - 0.5) *
          Math.sin(normalized * Math.PI) *
          width *
          0.015;

        const y = centerY + wave1 + wave2 + mouseInfluence;

        if (x === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      }

      const gradient = ctx.createLinearGradient(0, 0, width, 0);

      gradient.addColorStop(0, "rgba(34, 211, 238, 0)");
      gradient.addColorStop(0.2, "rgba(34, 211, 238, 0.22)");
      gradient.addColorStop(0.5, "rgba(96, 165, 250, 0.38)");
      gradient.addColorStop(0.75, "rgba(139, 92, 246, 0.24)");
      gradient.addColorStop(1, "rgba(139, 92, 246, 0)");

      ctx.strokeStyle = gradient;
      ctx.lineWidth = 1.25;

      ctx.shadowBlur = 14;
      ctx.shadowColor = "rgba(56, 189, 248, 0.35)";

      ctx.stroke();

      ctx.restore();
    };

    const drawConnections = () => {
      const maxDistance = isMobile() ? 0.16 : 0.13;

      ctx.save();

      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];

        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];

          const dx = a.x - b.x;
          const dy = a.y - b.y;

          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance > maxDistance) continue;

          const opacity =
            (1 - distance / maxDistance) *
            0.12 *
            (0.65 + a.z * 0.35);

          ctx.beginPath();

          ctx.moveTo(a.x * width, a.y * height);
          ctx.lineTo(b.x * width, b.y * height);

          ctx.strokeStyle = `rgba(56, 189, 248, ${opacity})`;
          ctx.lineWidth = 0.55;

          ctx.stroke();
        }
      }

      ctx.restore();
    };

    const drawParticles = (time: number) => {
      ctx.save();

      for (const particle of particles) {
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x < -0.03) particle.x = 1.03;
        if (particle.x > 1.03) particle.x = -0.03;

        if (particle.y < -0.03) particle.y = 1.03;
        if (particle.y > 1.03) particle.y = -0.03;

        const dx = particle.x - mouse.x;
        const dy = particle.y - mouse.y;

        const mouseDistance = Math.sqrt(dx * dx + dy * dy);

        let offsetX = 0;
        let offsetY = 0;

        if (mouseDistance < 0.18) {
          const strength = (1 - mouseDistance / 0.18) * 0.012;

          offsetX = dx * strength;
          offsetY = dy * strength;
        }

        const x = (particle.x + offsetX) * width;
        const y = (particle.y + offsetY) * height;

        const pulse =
          Math.sin(time * 0.0015 + particle.phase) * 0.35 + 0.65;

        const radius = particle.radius * pulse;

        const glow = ctx.createRadialGradient(
          x,
          y,
          0,
          x,
          y,
          radius * 7
        );

        glow.addColorStop(0, "rgba(125, 211, 252, 0.8)");
        glow.addColorStop(0.25, "rgba(56, 189, 248, 0.28)");
        glow.addColorStop(1, "rgba(56, 189, 248, 0)");

        ctx.fillStyle = glow;

        ctx.beginPath();
        ctx.arc(x, y, radius * 7, 0, Math.PI * 2);
        ctx.fill();

        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);

        ctx.fillStyle =
          particle.z > 0.55
            ? "rgba(165, 243, 252, 0.9)"
            : "rgba(96, 165, 250, 0.7)";

        ctx.fill();
      }

      ctx.restore();
    };

    const drawHolographicCore = (time: number) => {
      const cx =
        width * 0.5 +
        (mouse.x - 0.5) * width * 0.025;

      const cy =
        height * 0.5 +
        (mouse.y - 0.5) * height * 0.02;

      const size = Math.min(width, height) * 0.105;

      ctx.save();

      const pulse = Math.sin(time * 0.0012) * 0.5 + 0.5;

      // Outer glow
      const glow = ctx.createRadialGradient(
        cx,
        cy,
        0,
        cx,
        cy,
        size * 2.7
      );

      glow.addColorStop(0, "rgba(56, 189, 248, 0.12)");
      glow.addColorStop(0.35, "rgba(99, 102, 241, 0.06)");
      glow.addColorStop(1, "rgba(99, 102, 241, 0)");

      ctx.fillStyle = glow;

      ctx.beginPath();
      ctx.arc(cx, cy, size * 2.7, 0, Math.PI * 2);
      ctx.fill();

      // Rotating rings
      for (let ring = 0; ring < 3; ring++) {
        const radius = size * (0.72 + ring * 0.23);

        ctx.beginPath();

        ctx.ellipse(
          cx,
          cy,
          radius,
          radius * (0.32 + ring * 0.03),
          time * 0.00035 * (ring + 1),
          0,
          Math.PI * 2
        );

        ctx.strokeStyle =
          ring === 0
            ? `rgba(103, 232, 249, ${0.28 + pulse * 0.12})`
            : ring === 1
              ? `rgba(96, 165, 250, ${0.18 + pulse * 0.08})`
              : `rgba(139, 92, 246, ${0.13 + pulse * 0.06})`;

        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // Vertical holographic ellipse
      ctx.beginPath();

      ctx.ellipse(
        cx,
        cy,
        size * 0.32,
        size * 1.05,
        time * 0.00025,
        0,
        Math.PI * 2
      );

      ctx.strokeStyle = "rgba(103, 232, 249, 0.24)";
      ctx.lineWidth = 0.7;
      ctx.stroke();

      // Central diamond
      ctx.beginPath();

      ctx.moveTo(cx, cy - size * 0.52);
      ctx.lineTo(cx + size * 0.4, cy);
      ctx.lineTo(cx, cy + size * 0.52);
      ctx.lineTo(cx - size * 0.4, cy);
      ctx.closePath();

      ctx.strokeStyle = `rgba(165, 243, 252, ${0.35 + pulse * 0.2})`;
      ctx.lineWidth = 1;
      ctx.shadowBlur = 18;
      ctx.shadowColor = "rgba(34, 211, 238, 0.5)";
      ctx.stroke();

      // Center point
      const coreGradient = ctx.createRadialGradient(
        cx,
        cy,
        0,
        cx,
        cy,
        size * 0.3
      );

      coreGradient.addColorStop(
        0,
        "rgba(255, 255, 255, 0.95)"
      );

      coreGradient.addColorStop(
        0.15,
        "rgba(103, 232, 249, 0.8)"
      );

      coreGradient.addColorStop(
        0.5,
        "rgba(59, 130, 246, 0.2)"
      );

      coreGradient.addColorStop(
        1,
        "rgba(59, 130, 246, 0)"
      );

      ctx.fillStyle = coreGradient;

      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    };

    const animate = (time: number) => {
      if (destroyed) return;

      mouse.x += (mouse.targetX - mouse.x) * 0.035;
      mouse.y += (mouse.targetY - mouse.y) * 0.035;

      ctx.clearRect(0, 0, width, height);

      drawBackground(time);
      drawGrid(time);
      drawConnections();
      drawParticles(time);
      drawNeonWave(time);
      drawHolographicCore(time);

      animationFrame = requestAnimationFrame(animate);
    };

    resize();

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", handleMouseMove, {
      passive: true,
    });
    window.addEventListener("mouseleave", handleMouseLeave);

    animationFrame = requestAnimationFrame(animate);

    return () => {
      destroyed = true;

      cancelAnimationFrame(animationFrame);

      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`pointer-events-none fixed inset-0 z-0 h-full w-full ${className}`}
      aria-hidden="true"
    />
  );
}