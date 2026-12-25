import { useGSAP } from "@gsap/react";
import {
  useGLTF,
  Environment,
  Lightformer,
  ContactShadows,
  Center,
} from "@react-three/drei";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import React, { useRef } from "react";
import * as THREE from "three";

gsap.registerPlugin(ScrollTrigger);

  window.addEventListener("loader-done", () =>
    console.log("loader done:", (performance.now() / 1000).toFixed(1), "s")
  );

  // Body paint material in car.glb
  const PAINT_NAME = "CarPaint";
  // Colors after the original blue
  const COLORS = ["#a3140f", "#e0a100", "#14563a", "#e8e2d0", "#111111"];
  const OFFSCREEN = 20;

  const Experience = () => {
    const { scene } = useGLTF("/car-opt.glb");
    const scrollGroup = useRef(null); // moved by scroll
    const introGroup = useRef(null); // moved by the intro

    useGSAP(() => {
      const paints = new Set();
      scene.traverse((obj) => {
        if (!obj.isMesh) return;
        [obj.material].flat().forEach((m) => {
          if (m.name === PAINT_NAME) paints.add(m);
        });
      });

      paints.forEach((m) => (m.userData.original ??= m.color.clone()));
      const colors = COLORS.map((c) => new THREE.Color(c));
      const last = COLORS.length; // number of car changes
      const easeOut = gsap.parseEase("power1.in"); // speeds up as it leaves
      const easeIn = gsap.parseEase("power1.out"); // arrives fast, then slows

      // Position and color both come from scroll progress,
      // so scrolling back up works too
      const state = { p: 0 };
      const apply = () => {
        // tells CarNav where we are
        window.dispatchEvent(new CustomEvent("car-progress", { detail: state.p }));

        const i = Math.min(Math.floor(state.p), last - 1);
        const f = state.p - i;
        const leaving = f < 0.5;

        scrollGroup.current.position.x = leaving
          ? -OFFSCREEN * easeOut(f * 2) // out to the left
          : OFFSCREEN * (1 - easeIn((f - 0.5) * 2)); // in from the right

        const index = leaving ? i : i + 1;
        paints.forEach((m) =>
          m.color.copy(index === 0 ? m.userData.original : colors[index - 1])
        );
      };

      gsap.to(state, {
        p: last,
        ease: "none",
        onUpdate: apply,
        scrollTrigger: {
          trigger: "#scroll-space",
          start: "top top",
          end: "bottom bottom",
          scrub: 2.5,
          snap: { snapTo: 1 / last, duration: { min: 1, max: 2.5 }, ease: "power1.inOut" },
        },
      });

      // Intro: first car waits for the loader, then drives in
      document.body.style.overflow = "hidden";
      const intro = gsap.from(introGroup.current.position, {
        x: OFFSCREEN,
        duration: 4,
        ease: "power3.out",
        paused: true,
        onComplete: () => {
          document.body.style.overflow = "auto";
        },
      });

      const start = () => intro.play();
      if (window.loaderDone) start();
      else window.addEventListener("loader-done", start, { once: true });

      return () => {
        window.removeEventListener("loader-done", start);
        document.body.style.overflow = "auto";
      };
    }, [scene]);

    return (
      <>
        <group ref={scrollGroup}>
          <group ref={introGroup}>
            <Center top position={[0, -0.9, 0]}>
              <primitive object={scene} scale={125} rotation={[0, -Math.PI / 2, 0]} />
            </Center>
          </group>
        </group>

        <ContactShadows position={[0, -0.9, 0]} scale={40} resolution={1024} blur={1} opacity={0.7} far={3} />
        <Environment resolution={256}>
    <Lightformer intensity={2} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[12, 4, 1]} />
    <Lightformer intensity={1.5} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
    <Lightformer intensity={1} position={[6, 1, 2]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} />
    <Lightformer intensity={1} position={[0, 2, 8]} rotation-y={Math.PI} scale={[10, 3, 1]} />
  </Environment>
        <directionalLight position={[-8, 4, 5]} intensity={1.5} />
      </>
    );
  };

  export default Experience;

  useGLTF.preload("/car-opt.glb");