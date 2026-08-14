import { Canvas, useFrame } from "@react-three/fiber";
import { Float, OrbitControls, Text } from "@react-three/drei";
import { useMemo, useRef } from "react";
import * as THREE from "three";


// ============================================================
// TYPES
// ============================================================

type NodeProps = {
  position: [number, number, number];
  label: string;
  icon: string;
  color: string;
  scale?: number;
};

type ConnectionLineProps = {
  start: [number, number, number];
  end: [number, number, number];
  color?: string;
};


// ============================================================
// GLOWING PIPELINE NODE
// ============================================================

function PipelineNode({
  position,
  label,
  icon,
  color,
  scale = 1,
}: NodeProps) {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;

    groupRef.current.rotation.y =
      Math.sin(state.clock.elapsedTime * 0.8) * 0.08;

    groupRef.current.position.y =
      position[1] +
      Math.sin(
        state.clock.elapsedTime * 1.5 + position[0]
      ) *
        0.08;
  });

  return (
    <group
      ref={groupRef}
      position={position}
      scale={scale}
    >
      {/* Outer glow */}
      <mesh>
        <sphereGeometry args={[0.65, 32, 32]} />

        <meshBasicMaterial
          color={color}
          transparent
          opacity={0.08}
        />
      </mesh>

      {/* Main orb */}
      <mesh>
        <sphereGeometry args={[0.38, 32, 32]} />

        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={2}
          transparent
          opacity={0.95}
        />
      </mesh>

      {/* Inner core */}
      <mesh>
        <sphereGeometry args={[0.16, 24, 24]} />

        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* Icon */}
      <Text
        position={[0, 0, 0.45]}
        fontSize={0.28}
        color="#ffffff"
        anchorX="center"
        anchorY="middle"
      >
        {icon}
      </Text>

      {/* Label */}
      <Text
        position={[0, -0.72, 0]}
        fontSize={0.18}
        color={color}
        anchorX="center"
        anchorY="middle"
        maxWidth={2}
      >
        {label}
      </Text>
    </group>
  );
}


// ============================================================
// CONNECTION LINE
// ============================================================

function ConnectionLine({
  start,
  end,
  color = "#22d3ee",
}: ConnectionLineProps) {
  const lineRef = useRef<THREE.Line>(null);

  const geometry = useMemo(() => {
    const points = [
      new THREE.Vector3(...start),
      new THREE.Vector3(...end),
    ];

    return new THREE.BufferGeometry().setFromPoints(
      points
    );
  }, [start, end]);

  return (
    <primitive
      ref={lineRef}
      object={
        new THREE.Line(
          geometry,
          new THREE.LineBasicMaterial({
            color,
            transparent: true,
            opacity: 0.55,
          })
        )
      }
    />
  );
}


// ============================================================
// MOVING ENERGY PARTICLE
// ============================================================

function EnergyParticle({
  start,
  end,
  color,
  delay = 0,
}: {
  start: [number, number, number];
  end: [number, number, number];
  color: string;
  delay?: number;
}) {
  const ref = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    if (!ref.current) return;

    const elapsed =
      (state.clock.elapsedTime + delay) % 3;

    const progress = elapsed / 3;

    ref.current.position.x =
      start[0] +
      (end[0] - start[0]) * progress;

    ref.current.position.y =
      start[1] +
      (end[1] - start[1]) * progress;

    ref.current.position.z =
      start[2] +
      (end[2] - start[2]) * progress;
  });

  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.07, 16, 16]} />

      <meshBasicMaterial
        color={color}
        transparent
        opacity={0.95}
      />
    </mesh>
  );
}


// ============================================================
// CENTRAL AI CORE
// ============================================================

function AICore() {
  const groupRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    if (!groupRef.current) return;

    groupRef.current.rotation.y =
      state.clock.elapsedTime * 0.35;

    groupRef.current.rotation.x =
      Math.sin(
        state.clock.elapsedTime * 0.5
      ) * 0.15;
  });

  return (
    <group
      ref={groupRef}
      position={[0, 0, 0]}
    >
      {/* Outer sphere */}
      <mesh>
        <sphereGeometry args={[1.15, 32, 32]} />

        <meshBasicMaterial
          color="#06b6d4"
          transparent
          opacity={0.07}
        />
      </mesh>

      {/* AI Core */}
      <mesh>
        <sphereGeometry args={[0.68, 32, 32]} />

        <meshStandardMaterial
          color="#0891b2"
          emissive="#06b6d4"
          emissiveIntensity={2.5}
          metalness={0.5}
          roughness={0.2}
        />
      </mesh>

      {/* Inner core */}
      <mesh>
        <sphereGeometry args={[0.3, 24, 24]} />

        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* Ring 1 */}
      <mesh
        rotation={[
          Math.PI / 2,
          0,
          0,
        ]}
      >
        <torusGeometry
          args={[0.95, 0.025, 16, 100]}
        />

        <meshBasicMaterial
          color="#22d3ee"
          transparent
          opacity={0.75}
        />
      </mesh>

      {/* Ring 2 */}
      <mesh
        rotation={[
          0,
          Math.PI / 3,
          0,
        ]}
      >
        <torusGeometry
          args={[1.05, 0.018, 16, 100]}
        />

        <meshBasicMaterial
          color="#6366f1"
          transparent
          opacity={0.65}
        />
      </mesh>

      {/* AI label */}
      <Text
        position={[0, -1.45, 0]}
        fontSize={0.22}
        color="#67e8f9"
        anchorX="center"
        anchorY="middle"
      >
        H I R E F L O W  A I
      </Text>
    </group>
  );
}


// ============================================================
// BACKGROUND PARTICLES
// ============================================================

function BackgroundParticles() {
  const particles = useMemo(
    () =>
      Array.from(
        { length: 100 },
        (_, index) => ({
          position: [
            (Math.random() - 0.5) * 12,
            (Math.random() - 0.5) * 7,
            (Math.random() - 0.5) * 5,
          ] as [number, number, number],

          size:
            Math.random() * 0.025 + 0.01,

          opacity:
            Math.random() * 0.5 + 0.2,

          key: index,
        })
      ),
    []
  );

  return (
    <>
      {particles.map((particle) => (
        <mesh
          key={particle.key}
          position={particle.position}
        >
          <sphereGeometry
            args={[
              particle.size,
              8,
              8,
            ]}
          />

          <meshBasicMaterial
            color="#22d3ee"
            transparent
            opacity={particle.opacity}
          />
        </mesh>
      ))}
    </>
  );
}


// ============================================================
// MAIN 3D PIPELINE SCENE
// ============================================================

function HiringPipelineScene() {
  return (
    <>
      {/* ======================================================
          LIGHTING
      ====================================================== */}

      <ambientLight intensity={0.4} />

      <pointLight
        position={[0, 2, 4]}
        intensity={5}
        color="#22d3ee"
      />

      <pointLight
        position={[-4, -2, 2]}
        intensity={3}
        color="#6366f1"
      />


      {/* ======================================================
          BACKGROUND
      ====================================================== */}

      <BackgroundParticles />


      {/* ======================================================
          CENTRAL AI CORE
      ====================================================== */}

      <Float
        speed={1.5}
        rotationIntensity={0.15}
        floatIntensity={0.5}
      >
        <AICore />
      </Float>


      {/* ======================================================
          CANDIDATE
      ====================================================== */}

      <PipelineNode
        position={[-3.3, 1.7, 0]}
        label="CANDIDATE"
        icon="USER"
        color="#60a5fa"
      />


      {/* ======================================================
          RESUME
      ====================================================== */}

      <PipelineNode
        position={[3.3, 1.7, 0]}
        label="RESUME"
        icon="CV"
        color="#a78bfa"
      />


      {/* ======================================================
          INTERVIEW
      ====================================================== */}

      <PipelineNode
        position={[-3.3, -1.7, 0]}
        label="INTERVIEW"
        icon="CHAT"
        color="#34d399"
      />


      {/* ======================================================
          OFFER
      ====================================================== */}

      <PipelineNode
        position={[3.3, -1.7, 0]}
        label="OFFER"
        icon="OK"
        color="#f472b6"
      />


      {/* ======================================================
          CONNECTIONS
      ====================================================== */}

      <ConnectionLine
        start={[-3.3, 1.7, 0]}
        end={[-0.8, 0.35, 0]}
        color="#60a5fa"
      />

      <ConnectionLine
        start={[3.3, 1.7, 0]}
        end={[0.8, 0.35, 0]}
        color="#a78bfa"
      />

      <ConnectionLine
        start={[-3.3, -1.7, 0]}
        end={[-0.8, -0.35, 0]}
        color="#34d399"
      />

      <ConnectionLine
        start={[3.3, -1.7, 0]}
        end={[0.8, -0.35, 0]}
        color="#f472b6"
      />


      {/* ======================================================
          ENERGY PARTICLES
      ====================================================== */}

      <EnergyParticle
        start={[-3.3, 1.7, 0]}
        end={[-0.8, 0.35, 0]}
        color="#60a5fa"
        delay={0}
      />

      <EnergyParticle
        start={[3.3, 1.7, 0]}
        end={[0.8, 0.35, 0]}
        color="#a78bfa"
        delay={0.8}
      />

      <EnergyParticle
        start={[-3.3, -1.7, 0]}
        end={[-0.8, -0.35, 0]}
        color="#34d399"
        delay={1.4}
      />

      <EnergyParticle
        start={[3.3, -1.7, 0]}
        end={[0.8, -0.35, 0]}
        color="#f472b6"
        delay={2}
      />


      {/* ======================================================
          CAMERA
      ====================================================== */}

      <OrbitControls
        enableZoom={false}
        enablePan={false}
        autoRotate
        autoRotateSpeed={0.25}
        minPolarAngle={Math.PI / 2.4}
        maxPolarAngle={Math.PI / 1.8}
      />
    </>
  );
}


// ============================================================
// EXPORTED COMPONENT
// ============================================================

function HiringPipeline3D() {
  return (
    <div className="h-[520px] w-full">

      <Canvas
        camera={{
          position: [0, 0, 10],
          fov: 45,
        }}
        dpr={[1, 2]}
        gl={{
          antialias: true,
          alpha: true,
        }}
      >
        <color
          attach="background"
          args={["#020617"]}
        />

        <HiringPipelineScene />
      </Canvas>

    </div>
  );
}


export default HiringPipeline3D;