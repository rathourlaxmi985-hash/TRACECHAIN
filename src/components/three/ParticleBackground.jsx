import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function ParticleBackground() {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer;
    let animationId;
    const mouse = { x: 0, y: 0 };
    const target = { x: 0, y: 0 };

    try {
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(
        60,
        window.innerWidth / window.innerHeight,
        1,
        1000
      );
      camera.position.z = 260;

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: false, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.setSize(window.innerWidth, window.innerHeight);
      container.appendChild(renderer.domElement);

      const count = 320;
      const positions = new Float32Array(count * 3);
      const colors = new Float32Array(count * 3);

      const green = new THREE.Color('#00ffa3');
      const blue = new THREE.Color('#00d1ff');

      for (let i = 0; i < count; i++) {
        positions[i * 3] = (Math.random() - 0.5) * 650;
        positions[i * 3 + 1] = (Math.random() - 0.5) * 480;
        positions[i * 3 + 2] = (Math.random() - 0.5) * 420;

        const c = Math.random() > 0.45 ? green : blue;
        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }

      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

      const material = new THREE.PointsMaterial({
        size: 2.3,
        vertexColors: true,
        transparent: true,
        opacity: 0.52,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });

      const particles = new THREE.Points(geometry, material);
      scene.add(particles);

      const handlePointerMove = (e) => {
        mouse.x = (e.clientX / window.innerWidth - 0.5) * 24;
        mouse.y = -(e.clientY / window.innerHeight - 0.5) * 18;
      };

      const handleResize = () => {
        if (!renderer) return;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
      };

      window.addEventListener('pointermove', handlePointerMove, { passive: true });
      window.addEventListener('resize', handleResize);

      const clock = new THREE.Clock();
      const animate = () => {
        const elapsed = clock.getElapsedTime();
        target.x += (mouse.x - target.x) * 0.04;
        target.y += (mouse.y - target.y) * 0.04;

        particles.rotation.y = elapsed * 0.025 + target.x * 0.004;
        particles.rotation.x = Math.sin(elapsed * 0.03) * 0.06 + target.y * 0.004;

        renderer.render(scene, camera);
        animationId = requestAnimationFrame(animate);
      };
      animate();

      return () => {
        cancelAnimationFrame(animationId);
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('resize', handleResize);
        geometry.dispose();
        material.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch {
      return undefined;
    }
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 0,
        pointerEvents: 'none',
      }}
    />
  );
}
