import { useEffect, useRef } from 'react';
import * as THREE from 'three';

export default function HeroArtifact3D({ accentColor = 0xe7c888, secondaryColor = 0x10b981, onUnavailable }) {
    const containerRef = useRef(null);
    const canvasRef = useRef(null);

    useEffect(() => {
        if (typeof window === 'undefined') {
            return undefined;
        }

        const container = containerRef.current;
        const canvas = canvasRef.current;
        if (!container || !canvas) {
            return undefined;
        }

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({
                canvas,
                alpha: true,
                antialias: true,
                powerPreference: 'high-performance',
            });
        } catch {
            onUnavailable?.();
            return undefined;
        }

        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        const initW = container.clientWidth || 380;
        const initH = container.clientHeight || 200;

        renderer.setPixelRatio(dpr);
        renderer.setSize(initW, initH, false);
        renderer.setClearColor(0x000000, 0);
        renderer.toneMapping = THREE.ACESFilmicToneMapping;
        renderer.toneMappingExposure = 1.2;

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(42, initW / Math.max(initH, 1), 0.1, 50);
        camera.position.set(0, 0.15, 5.4);

        const group = new THREE.Group();
        scene.add(group);

        // Faceted smoked crystal centerpiece using physical glass material
        const gemGeo = new THREE.OctahedronGeometry(1.12, 0);
        const gemMat = new THREE.MeshPhysicalMaterial({
            color: 0x1d1c24,
            emissive: 0x120e07,
            roughness: 0.14,
            metalness: 0.12,
            transmission: 0.72,
            ior: 1.52,
            thickness: 1.1,
            clearcoat: 1.0,
            clearcoatRoughness: 0.08,
            flatShading: true,
        });
        const gemMesh = new THREE.Mesh(gemGeo, gemMat);
        gemMesh.scale.set(0.95, 1.28, 0.95);
        group.add(gemMesh);

        // Luminous inner champagne wireframe skeleton for crystal prism facets
        const cageGeo = new THREE.OctahedronGeometry(1.14, 0);
        const cageMat = new THREE.MeshBasicMaterial({
            color: accentColor,
            wireframe: true,
            transparent: true,
            opacity: 0.42,
        });
        const cageMesh = new THREE.Mesh(cageGeo, cageMat);
        cageMesh.scale.set(0.96, 1.29, 0.96);
        group.add(cageMesh);

        // Brushed metallic gold gimbal rings orbiting the crystal prism
        const ringOuterGeo = new THREE.TorusGeometry(1.62, 0.028, 16, 84);
        const ringGoldMat = new THREE.MeshStandardMaterial({
            color: accentColor,
            metalness: 0.92,
            roughness: 0.2,
        });
        const ringOuter = new THREE.Mesh(ringOuterGeo, ringGoldMat);
        ringOuter.rotation.x = Math.PI / 2.6;
        ringOuter.rotation.y = 0.25;
        group.add(ringOuter);

        const ringInnerGeo = new THREE.TorusGeometry(1.36, 0.018, 16, 72);
        const ringInnerMat = new THREE.MeshStandardMaterial({
            color: 0xf7e3b5,
            metalness: 0.88,
            roughness: 0.24,
        });
        const ringInner = new THREE.Mesh(ringInnerGeo, ringInnerMat);
        ringInner.rotation.x = -Math.PI / 3;
        ringInner.rotation.z = 0.45;
        group.add(ringInner);

        // Studio three-point lighting
        const ambientLight = new THREE.AmbientLight(0xf5efe6, 0.85);
        scene.add(ambientLight);

        const keyLight = new THREE.PointLight(accentColor, 18, 20);
        keyLight.position.set(3.2, 3.0, 4.0);
        scene.add(keyLight);

        const rimLight = new THREE.PointLight(secondaryColor, 12, 18);
        rimLight.position.set(-3.4, -2.0, 2.6);
        scene.add(rimLight);

        const rimTop = new THREE.DirectionalLight(0xffffff, 1.6);
        rimTop.position.set(0, 4, -2);
        scene.add(rimTop);

        let dragging = false;
        let lastX = 0;
        let lastY = 0;
        let dragVelX = 0;
        let dragVelY = 0;
        let pointerNX = 0;
        let pointerNY = 0;
        let rafId = 0;
        const clock = new THREE.Clock();

        const onPointerDown = (e) => {
            dragging = true;
            lastX = e.clientX;
            lastY = e.clientY;
        };

        const onPointerMove = (e) => {
            const rect = container.getBoundingClientRect();
            if (rect.width && rect.height) {
                pointerNX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
                pointerNY = -(((e.clientY - rect.top) / rect.height) * 2 - 1);
            }
            if (!dragging) return;
            const dx = e.clientX - lastX;
            const dy = e.clientY - lastY;
            dragVelY = dx * 0.012;
            dragVelX = dy * 0.008;
            group.rotation.y += dragVelY;
            group.rotation.x += dragVelX;
            lastX = e.clientX;
            lastY = e.clientY;
        };

        const onPointerUp = () => {
            dragging = false;
        };

        const onResize = () => {
            const w = container.clientWidth || 380;
            const h = container.clientHeight || 200;
            const nextDpr = Math.min(window.devicePixelRatio || 1, 2);
            camera.aspect = w / Math.max(h, 1);
            camera.updateProjectionMatrix();
            renderer.setPixelRatio(nextDpr);
            renderer.setSize(w, h, false);
        };

        const onContextLost = (event) => {
            event.preventDefault();
            if (rafId) cancelAnimationFrame(rafId);
            onUnavailable?.();
        };

        canvas.addEventListener('webglcontextlost', onContextLost, false);
        container.addEventListener('pointerdown', onPointerDown);
        window.addEventListener('pointermove', onPointerMove, { passive: true });
        window.addEventListener('pointerup', onPointerUp, { passive: true });
        window.addEventListener('resize', onResize, { passive: true });

        if (reducedMotion) {
            group.rotation.y = 0.55;
            renderer.render(scene, camera);
        } else {
            const animate = () => {
                if (!document.hidden) {
                    const t = clock.getElapsedTime();

                    if (!dragging) {
                        group.rotation.y += 0.0065 + dragVelY;
                        group.rotation.x += (pointerNY * 0.22 - group.rotation.x) * 0.04 + dragVelX;
                        dragVelX *= 0.92;
                        dragVelY *= 0.92;
                    }

                    gemMesh.position.y = Math.sin(t * 1.4) * 0.08;
                    cageMesh.position.y = gemMesh.position.y;
                    ringOuter.rotation.z = t * 0.32;
                    ringInner.rotation.y = -t * 0.44;
                    keyLight.position.x = 3.2 + pointerNX * 1.5;
                    keyLight.position.y = 2.6 + pointerNY * 1.2;

                    renderer.render(scene, camera);
                }
                rafId = requestAnimationFrame(animate);
            };
            rafId = requestAnimationFrame(animate);
        }

        return () => {
            if (rafId) cancelAnimationFrame(rafId);
            canvas.removeEventListener('webglcontextlost', onContextLost);
            container.removeEventListener('pointerdown', onPointerDown);
            window.removeEventListener('pointermove', onPointerMove);
            window.removeEventListener('pointerup', onPointerUp);
            window.removeEventListener('resize', onResize);

            gemGeo.dispose();
            gemMat.dispose();
            cageGeo.dispose();
            cageMat.dispose();
            ringOuterGeo.dispose();
            ringGoldMat.dispose();
            ringInnerGeo.dispose();
            ringInnerMat.dispose();
            renderer.dispose();
        };
    }, [accentColor, secondaryColor, onUnavailable]);

    return (
        <div
            ref={containerRef}
            className="relative w-full h-48 sm:h-52 cursor-grab active:cursor-grabbing select-none"
            title="Drag to inspect 3D crystal artifact"
        >
            <canvas ref={canvasRef} className="w-full h-full block" />
            <span className="pointer-events-none absolute bottom-2 right-3 font-mono text-[9px] uppercase tracking-[0.2em] text-[#E7C888]/75">
                Drag 360° WebGL
            </span>
        </div>
    );
}
