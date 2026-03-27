'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';

interface ShaderLinesProps {
  className?: string;
  lineCount?: number;
  color?: string;
  speed?: number;
}

export function ShaderLines({
  className = '',
  lineCount = 36,
  color = '#f6c768',
  speed = 1,
}: ShaderLinesProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<number | null>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
    camera.position.z = 18;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const lines: THREE.Line[] = [];
    const sharedColor = new THREE.Color(color);

    for (let index = 0; index < lineCount; index += 1) {
      const points: THREE.Vector3[] = [];
      const segments = 18;
      const spreadX = (Math.random() - 0.5) * 28;
      const spreadY = (Math.random() - 0.5) * 18;
      const spreadZ = (Math.random() - 0.5) * 8;

      for (let step = 0; step <= segments; step += 1) {
        const t = step / segments;
        points.push(
          new THREE.Vector3(
            spreadX + Math.sin(t * Math.PI * 2 + index * 0.25) * 2.8,
            spreadY + t * 12 - 6,
            spreadZ + Math.cos(t * Math.PI * 3 + index * 0.35) * 1.8
          )
        );
      }

      const geometry = new THREE.BufferGeometry().setFromPoints(points);
      const material = new THREE.LineBasicMaterial({
        color: sharedColor,
        transparent: true,
        opacity: 0.18 + Math.random() * 0.22,
      });

      const line = new THREE.Line(geometry, material);
      line.userData = {
        basePoints: points.map((point) => point.clone()),
        phase: Math.random() * Math.PI * 2,
        amplitude: 0.2 + Math.random() * 0.8,
        velocity: 0.4 + Math.random() * 0.6,
      };
      scene.add(line);
      lines.push(line);
    }

    const resize = () => {
      const width = container.clientWidth;
      const height = container.clientHeight;
      camera.aspect = width / Math.max(height, 1);
      camera.updateProjectionMatrix();
      renderer.setSize(width, height);
    };

    let elapsed = 0;
    const animate = () => {
      elapsed += 0.008 * speed;

      for (const line of lines) {
        const position = line.geometry.getAttribute('position') as THREE.BufferAttribute;
        const { basePoints, phase, amplitude, velocity } = line.userData as {
          basePoints: THREE.Vector3[];
          phase: number;
          amplitude: number;
          velocity: number;
        };

        for (let index = 0; index < basePoints.length; index += 1) {
          const base = basePoints[index];
          const t = index / basePoints.length;
          position.setXYZ(
            index,
            base.x + Math.sin(elapsed * velocity + phase + t * Math.PI * 2) * amplitude,
            base.y + Math.cos(elapsed * velocity * 0.7 + phase + t * Math.PI) * amplitude * 0.6,
            base.z + Math.sin(elapsed * velocity * 0.45 + phase + t * Math.PI * 3) * amplitude * 0.45
          );
        }

        position.needsUpdate = true;
      }

      camera.position.x = Math.sin(elapsed * 0.12) * 1.5;
      camera.position.y = Math.cos(elapsed * 0.08) * 0.8;
      camera.lookAt(0, 0, 0);

      renderer.render(scene, camera);
      frameRef.current = requestAnimationFrame(animate);
    };

    resize();
    animate();
    window.addEventListener('resize', resize);

    return () => {
      window.removeEventListener('resize', resize);
      if (frameRef.current) {
        cancelAnimationFrame(frameRef.current);
      }
      for (const line of lines) {
        line.geometry.dispose();
        (line.material as THREE.Material).dispose();
      }
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [color, lineCount, speed]);

  return <div ref={containerRef} className={`h-full w-full ${className}`} />;
}
