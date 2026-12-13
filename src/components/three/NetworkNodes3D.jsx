import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

export default function NetworkNodes3D({ height = 340 }) {
  const mountRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    let animationId;

    try {
      const width = container.clientWidth || 520;
      const h = container.clientHeight || height;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(48, width / height, 0.1, 100);
      camera.position.z = 6.2;

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, h);
      container.appendChild(renderer.domElement);

      const group = new THREE.Group();
      scene.add(group);

      const nodeCount = 22;
      const nodes = [];
      const nodeGeo = new THREE.OctahedronGeometry(0.11, 0);
      const greenMat = new THREE.MeshBasicMaterial({ color: 0x00ffa3 });
      const blueMat = new THREE.MeshBasicMaterial({ color: 0x00d1ff });

      for (let i = 0; i < nodeCount; i++) {
        const theta = (i / nodeCount) * Math.PI * 2;
        const radius = 1.4 + (i % 3) * 0.55;
        const y = ((i % 5) - 2) * 0.52;
        const basePos = new THREE.Vector3(
          Math.cos(theta) * radius,
          y,
          Math.sin(theta) * radius
        );

        const mesh = new THREE.Mesh(nodeGeo, i % 2 === 0 ? greenMat : blueMat);
        mesh.position.copy(basePos);
        group.add(mesh);

        nodes.push({
          mesh,
          basePos,
          phase: i * 0.65,
        });
      }

      // Build connections between nearby nodes
      const linePositions = [];
      for (let i = 0; i < nodeCount; i++) {
        for (let j = i + 1; j < nodeCount; j++) {
          if (nodes[i].basePos.distanceTo(nodes[j].basePos) < 2.25) {
            linePositions.push(nodes[i].basePos.clone(), nodes[j].basePos.clone());
          }
        }
      }

      const lineGeo = new THREE.BufferGeometry().setFromPoints(linePositions);
      const lineMat = new THREE.LineBasicMaterial({
        color: 0x00ffa3,
        transparent: true,
        opacity: 0.25,
      });
      const lines = new THREE.LineSegments(lineGeo, lineMat);
      group.add(lines);

      // Center consensus core
      const coreGeo = new THREE.IcosahedronGeometry(0.62, 1);
      const coreMat = new THREE.MeshBasicMaterial({
        color: 0x00d1ff,
        wireframe: true,
        transparent: true,
        opacity: 0.45,
      });
      const core = new THREE.Mesh(coreGeo, coreMat);
      group.add(core);

      let pointerX = 0;
      let pointerY = 0;
      const onPointerMove = (e) => {
        const rect = container.getBoundingClientRect();
        pointerX = ((e.clientX - rect.left) / rect.width - 0.5) * 0.6;
        pointerY = ((e.clientY - rect.top) / rect.height - 0.5) * 0.4;
      };
      container.addEventListener('pointermove', onPointerMove, { passive: true });

      let resizeRaf = null;
      const handleResize = () => {
        if (resizeRaf) cancelAnimationFrame(resizeRaf);
        resizeRaf = requestAnimationFrame(() => {
          if (!container || !renderer) return;
          const w = container.clientWidth || 500;
          const nh = container.clientHeight || height;
          camera.aspect = w / nh;
          camera.updateProjectionMatrix();
          renderer.setSize(w, nh);
        });
      };
      const resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);

      const clock = new THREE.Clock();
      const animate = () => {
        const t = clock.getElapsedTime();
        group.rotation.y = t * 0.18 + pointerX;
        group.rotation.x += (pointerY - group.rotation.x) * 0.05;
        core.rotation.y = -t * 0.35;
        core.rotation.x = t * 0.22;

        nodes.forEach((n) => {
          n.mesh.position.y = n.basePos.y + Math.sin(t * 1.4 + n.phase) * 0.12;
          n.mesh.rotation.y = t * 0.8 + n.phase;
        });

        renderer.render(scene, camera);
        animationId = requestAnimationFrame(animate);
      };
      animate();

      return () => {
        cancelAnimationFrame(animationId);
        if (resizeRaf) cancelAnimationFrame(resizeRaf);
        resizeObserver.disconnect();
        container.removeEventListener('pointermove', onPointerMove);
        nodeGeo.dispose();
        greenMat.dispose();
        blueMat.dispose();
        lineGeo.dispose();
        lineMat.dispose();
        coreGeo.dispose();
        coreMat.dispose();
        renderer.dispose();
        if (renderer.domElement.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch {
      setFallback(true);
      return undefined;
    }
  }, [height]);

  if (fallback) {
    return (
      <div
        style={{
          height,
          display: 'grid',
          placeItems: 'center',
          borderRadius: 20,
          border: '1px solid rgba(0,255,163,0.2)',
          background: 'radial-gradient(circle, rgba(0,255,163,0.12), transparent 70%)',
        }}
      >
        <span className="mono" style={{ color: '#00ffa3' }}>TRACECHAIN MESH ONLINE</span>
      </div>
    );
  }

  return <div ref={mountRef} style={{ width: '100%', height, position: 'relative' }} />;
}
