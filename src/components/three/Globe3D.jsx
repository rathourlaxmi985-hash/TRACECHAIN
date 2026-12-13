import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

const GLOBAL_HUBS = [
  { name: 'San Francisco', lat: 37.77, lon: -122.41 },
  { name: 'New York', lat: 40.71, lon: -74.0 },
  { name: 'London', lat: 51.5, lon: -0.12 },
  { name: 'Rotterdam', lat: 51.92, lon: 4.47 },
  { name: 'Munich', lat: 48.13, lon: 11.58 },
  { name: 'Dubai', lat: 25.2, lon: 55.27 },
  { name: 'Bengaluru', lat: 12.97, lon: 77.59 },
  { name: 'Singapore', lat: 1.35, lon: 103.81 },
  { name: 'Shenzhen', lat: 22.54, lon: 114.05 },
  { name: 'Tokyo', lat: 35.67, lon: 139.65 },
  { name: 'Sydney', lat: -33.86, lon: 151.2 },
  { name: 'Sao Paulo', lat: -23.55, lon: -46.63 },
];

const ROUTE_PAIRS = [
  [8, 7], // Shenzhen -> Singapore
  [7, 6], // Singapore -> Bengaluru
  [6, 5], // Bengaluru -> Dubai
  [5, 3], // Dubai -> Rotterdam
  [3, 1], // Rotterdam -> New York
  [1, 0], // New York -> San Francisco
  [0, 9], // San Francisco -> Tokyo
  [9, 8], // Tokyo -> Shenzhen
  [4, 2], // Munich -> London
  [2, 11], // London -> Sao Paulo
  [7, 10], // Singapore -> Sydney
  [4, 6], // Munich -> Bengaluru
];

function latLonToVector3(lat, lon, radius) {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  const x = -(radius * Math.sin(phi) * Math.cos(theta));
  const z = radius * Math.sin(phi) * Math.sin(theta);
  const y = radius * Math.cos(phi);
  return new THREE.Vector3(x, y, z);
}

export default function Globe3D() {
  const mountRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    let animationId;

    try {
      const width = container.clientWidth || 520;
      const height = container.clientHeight || 520;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
      camera.position.set(0, 0.35, 5.4);

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.setSize(width, height);
      container.appendChild(renderer.domElement);

      const globeGroup = new THREE.Group();
      globeGroup.rotation.z = 0.18;
      globeGroup.rotation.x = 0.22;
      scene.add(globeGroup);

      const R = 1.65;

      // Inner dark sphere
      const coreGeo = new THREE.SphereGeometry(R * 0.985, 48, 48);
      const coreMat = new THREE.MeshBasicMaterial({
        color: 0x060b12,
        transparent: true,
        opacity: 0.92,
      });
      globeGroup.add(new THREE.Mesh(coreGeo, coreMat));

      // Wireframe geodesic shell
      const wireGeo = new THREE.SphereGeometry(R, 28, 20);
      const wireMat = new THREE.MeshBasicMaterial({
        color: 0x00d1ff,
        wireframe: true,
        transparent: true,
        opacity: 0.12,
      });
      globeGroup.add(new THREE.Mesh(wireGeo, wireMat));

      // Dotted Fibonacci lattice around globe
      const dotCount = 1400;
      const dotPositions = new Float32Array(dotCount * 3);
      const dotColors = new Float32Array(dotCount * 3);
      const green = new THREE.Color('#00ffa3');
      const blue = new THREE.Color('#00d1ff');
      const dim = new THREE.Color('#133344');

      const goldenAngle = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < dotCount; i++) {
        const y = 1 - (i / (dotCount - 1)) * 2;
        const radiusAtY = Math.sqrt(1 - y * y);
        const theta = goldenAngle * i;
        const x = Math.cos(theta) * radiusAtY;
        const z = Math.sin(theta) * radiusAtY;

        dotPositions[i * 3] = x * (R + 0.012);
        dotPositions[i * 3 + 1] = y * (R + 0.012);
        dotPositions[i * 3 + 2] = z * (R + 0.012);

        // Pseudo-continental clustering using trigonometric waves
        const wave =
          Math.sin(x * 3.4 + z * 2.1) +
          Math.cos(y * 4.2 - x * 1.9) +
          Math.sin(z * 5.0 + y * 2.3);
        const c = wave > 0.7 ? green : wave > 0.05 ? blue : dim;
        dotColors[i * 3] = c.r;
        dotColors[i * 3 + 1] = c.g;
        dotColors[i * 3 + 2] = c.b;
      }

      const dotsGeo = new THREE.BufferGeometry();
      dotsGeo.setAttribute('position', new THREE.BufferAttribute(dotPositions, 3));
      dotsGeo.setAttribute('color', new THREE.BufferAttribute(dotColors, 3));
      const dotsMat = new THREE.PointsMaterial({
        size: 0.028,
        vertexColors: true,
        transparent: true,
        opacity: 0.9,
      });
      globeGroup.add(new THREE.Points(dotsGeo, dotsMat));

      // Hub nodes + pulsing rings
      const hubPositions = GLOBAL_HUBS.map((h) => latLonToVector3(h.lat, h.lon, R + 0.02));
      const hubGeo = new THREE.SphereGeometry(0.036, 12, 12);
      const hubMatGreen = new THREE.MeshBasicMaterial({ color: 0x00ffa3 });
      const hubMatBlue = new THREE.MeshBasicMaterial({ color: 0x00d1ff });

      hubPositions.forEach((pos, idx) => {
        const mesh = new THREE.Mesh(hubGeo, idx % 2 === 0 ? hubMatGreen : hubMatBlue);
        mesh.position.copy(pos);
        globeGroup.add(mesh);
      });

      // Supply Chain Routes + Traveling Pulses
      const animatedPackets = [];
      const disposableGeos = [coreGeo, wireGeo, dotsGeo, hubGeo];
      const disposableMats = [coreMat, wireMat, dotsMat, hubMatGreen, hubMatBlue];

      const packetGeo = new THREE.SphereGeometry(0.03, 10, 10);
      disposableGeos.push(packetGeo);

      ROUTE_PAIRS.forEach(([startIdx, endIdx], routeIndex) => {
        const start = hubPositions[startIdx];
        const end = hubPositions[endIdx];
        const dist = start.distanceTo(end);
        const mid = start.clone().add(end).multiplyScalar(0.5);
        mid.normalize().multiplyScalar(R + 0.25 + dist * 0.22);

        const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
        const points = curve.getPoints(48);
        const lineGeo = new THREE.BufferGeometry().setFromPoints(points);
        const isGreen = routeIndex % 2 === 0;
        const lineMat = new THREE.LineBasicMaterial({
          color: isGreen ? 0x00ffa3 : 0x00d1ff,
          transparent: true,
          opacity: 0.58,
        });
        const line = new THREE.Line(lineGeo, lineMat);
        globeGroup.add(line);
        disposableGeos.push(lineGeo);
        disposableMats.push(lineMat);

        const pMat = new THREE.MeshBasicMaterial({
          color: isGreen ? 0x9effdc : 0x8be9ff,
        });
        const packet = new THREE.Mesh(packetGeo, pMat);
        globeGroup.add(packet);
        disposableMats.push(pMat);

        animatedPackets.push({
          curve,
          mesh: packet,
          speed: 0.16 + (routeIndex % 4) * 0.045,
          offset: (routeIndex * 0.19) % 1,
        });
      });

      // Outer Orbital Rings
      const ringGeo1 = new THREE.RingGeometry(R * 1.24, R * 1.255, 96);
      const ringMat1 = new THREE.MeshBasicMaterial({
        color: 0x00ffa3,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.22,
      });
      const ring1 = new THREE.Mesh(ringGeo1, ringMat1);
      ring1.rotation.x = Math.PI / 2.25;
      ring1.rotation.y = 0.25;
      scene.add(ring1);
      disposableGeos.push(ringGeo1);
      disposableMats.push(ringMat1);

      const ringGeo2 = new THREE.RingGeometry(R * 1.36, R * 1.37, 96);
      const ringMat2 = new THREE.MeshBasicMaterial({
        color: 0x00d1ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.16,
      });
      const ring2 = new THREE.Mesh(ringGeo2, ringMat2);
      ring2.rotation.x = Math.PI / 1.85;
      ring2.rotation.y = -0.35;
      scene.add(ring2);
      disposableGeos.push(ringGeo2);
      disposableMats.push(ringMat2);

      // Interaction (drag + hover parallax)
      let isDragging = false;
      let prevPointer = { x: 0, y: 0 };
      let targetVel = { x: 0, y: 0.0032 };
      let hoverOffset = { x: 0, y: 0 };

      const onPointerDown = (e) => {
        isDragging = true;
        prevPointer = { x: e.clientX, y: e.clientY };
      };
      const onPointerMove = (e) => {
        const rect = container.getBoundingClientRect();
        hoverOffset.x = ((e.clientX - rect.left) / rect.width - 0.5) * 0.28;
        hoverOffset.y = ((e.clientY - rect.top) / rect.height - 0.5) * 0.2;
        if (!isDragging) return;
        const dx = e.clientX - prevPointer.x;
        const dy = e.clientY - prevPointer.y;
        globeGroup.rotation.y += dx * 0.007;
        globeGroup.rotation.x = Math.max(-0.8, Math.min(0.8, globeGroup.rotation.x + dy * 0.005));
        targetVel.y = dx * 0.0005;
        prevPointer = { x: e.clientX, y: e.clientY };
      };
      const onPointerUp = () => {
        isDragging = false;
      };

      const dom = renderer.domElement;
      dom.addEventListener('pointerdown', onPointerDown);
      window.addEventListener('pointermove', onPointerMove, { passive: true });
      window.addEventListener('pointerup', onPointerUp);

      let resizeRaf = null;
      const handleResize = () => {
        if (resizeRaf) cancelAnimationFrame(resizeRaf);
        resizeRaf = requestAnimationFrame(() => {
          if (!container || !renderer) return;
          const w = container.clientWidth || 480;
          const h = container.clientHeight || 480;
          camera.aspect = w / h;
          camera.updateProjectionMatrix();
          renderer.setSize(w, h);
        });
      };
      const resizeObserver = new ResizeObserver(handleResize);
      resizeObserver.observe(container);

      const clock = new THREE.Clock();
      const animate = () => {
        const elapsed = clock.getElapsedTime();

        if (!isDragging) {
          targetVel.y += (0.0032 - targetVel.y) * 0.03;
          globeGroup.rotation.y += targetVel.y;
          globeGroup.rotation.x += (0.22 + hoverOffset.y - globeGroup.rotation.x) * 0.04;
        }

        ring1.rotation.z = elapsed * 0.14;
        ring2.rotation.z = -elapsed * 0.1;

        for (const p of animatedPackets) {
          const t = (elapsed * p.speed + p.offset) % 1;
          const pos = p.curve.getPointAt(t);
          p.mesh.position.copy(pos);
        }

        renderer.render(scene, camera);
        animationId = requestAnimationFrame(animate);
      };
      animate();

      return () => {
        cancelAnimationFrame(animationId);
        if (resizeRaf) cancelAnimationFrame(resizeRaf);
        resizeObserver.disconnect();
        dom.removeEventListener('pointerdown', onPointerDown);
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('pointerup', onPointerUp);
        disposableGeos.forEach((g) => g.dispose());
        disposableMats.forEach((m) => m.dispose());
        renderer.dispose();
        if (dom.parentNode === container) {
          container.removeChild(dom);
        }
      };
    } catch {
      setWebglFailed(true);
      return undefined;
    }
  }, []);

  if (webglFailed) {
    return (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'grid',
          placeItems: 'center',
          position: 'relative',
        }}
      >
        <div
          style={{
            width: 340,
            height: 340,
            borderRadius: '50%',
            border: '2px solid rgba(0, 255, 163, 0.45)',
            background:
              'radial-gradient(circle at 35% 35%, rgba(0, 255, 163, 0.22), rgba(0, 209, 255, 0.08) 45%, #080b10 80%)',
            boxShadow: '0 0 80px rgba(0, 255, 163, 0.2)',
          }}
        />
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      style={{
        width: '100%',
        height: '100%',
        minHeight: 380,
        cursor: 'grab',
        position: 'relative',
      }}
      title="Drag to rotate the TraceChain Global Supply Network"
    />
  );
}
