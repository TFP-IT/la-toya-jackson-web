import { useEffect, useRef } from 'react';
import * as THREE from 'three';

const SILK_VERTEX_SHADER = `
    uniform float uTime;
    uniform vec2 uMouse;
    uniform float uScroll;
    varying vec2 vUv;
    varying float vElevation;

    void main() {
        vUv = uv;
        vec3 pos = position;

        float waveA = sin(pos.x * 0.42 + uTime * 0.55 + uScroll * 0.002) * 0.65;
        float waveB = cos(pos.y * 0.58 - uTime * 0.42) * 0.45;
        float ripple = sin(length(pos.xy - uMouse * 6.0) * 0.7 - uTime * 1.1) * 0.25;

        float elevation = waveA + waveB + ripple;
        pos.z += elevation;
        vElevation = elevation;

        gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    }
`;

const SILK_FRAGMENT_SHADER = `
    uniform float uTime;
    uniform float uLightMode;
    varying vec2 vUv;
    varying float vElevation;

    void main() {
        float crest = smoothstep(-0.75, 1.05, vElevation);

        vec3 darkBase = vec3(0.03, 0.03, 0.04);
        vec3 lightBase = vec3(0.99, 0.96, 0.95);
        vec3 champagne = vec3(0.86, 0.68, 0.34);
        vec3 crimsonRose = vec3(0.84, 0.24, 0.32);

        float mixWave = smoothstep(0.15, 0.85, sin(vUv.x * 3.14159 + uTime * 0.14) * 0.5 + 0.5);
        vec3 accentTint = mix(champagne, crimsonRose, mixWave * 0.42);
        vec3 base = mix(darkBase, lightBase, uLightMode);
        vec3 color = mix(base, accentTint, crest * mix(0.44, 0.55, uLightMode));

        vec2 centered = vUv - 0.5;
        float vignette = smoothstep(0.78, 0.12, length(centered));
        float alpha = vignette * (mix(0.14, 0.10, uLightMode) + crest * mix(0.26, 0.32, uLightMode));

        gl_FragColor = vec4(color, alpha);
    }
`;

export default function CoutureNebulaCanvas({ mode = 'storefront', onUnavailable }) {
    const canvasRef = useRef(null);
    const isLight = mode !== 'backstage';

    useEffect(() => {
        if (typeof window === 'undefined') {
            return undefined;
        }

        const canvas = canvasRef.current;
        if (!canvas) {
            return undefined;
        }

        const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        const touchOnly = window.matchMedia('(hover: none)').matches;

        let renderer;
        try {
            renderer = new THREE.WebGLRenderer({
                canvas,
                alpha: true,
                antialias: false,
                powerPreference: 'high-performance',
            });
        } catch {
            onUnavailable?.();
            return undefined;
        }

        const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
        const width = window.innerWidth || 1280;
        const height = window.innerHeight || 800;

        renderer.setPixelRatio(dpr);
        renderer.setSize(width, height, false);
        renderer.setClearColor(0x000000, 0);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(50, width / Math.max(height, 1), 0.1, 100);
        camera.position.set(0, 0, 9.5);

        const silkGeo = new THREE.PlaneGeometry(24, 15, 68, 38);
        const silkMat = new THREE.ShaderMaterial({
            vertexShader: SILK_VERTEX_SHADER,
            fragmentShader: SILK_FRAGMENT_SHADER,
            uniforms: {
                uTime: { value: 0 },
                uMouse: { value: new THREE.Vector2(0, 0) },
                uScroll: { value: 0 },
                uLightMode: { value: isLight ? 1.0 : 0.0 },
            },
            transparent: true,
            depthWrite: false,
            blending: isLight ? THREE.NormalBlending : THREE.AdditiveBlending,
            side: THREE.DoubleSide,
        });
        const silkMesh = new THREE.Mesh(silkGeo, silkMat);
        silkMesh.rotation.x = -0.32;
        silkMesh.position.set(0, -0.4, -1.6);
        scene.add(silkMesh);

        const wireGeo = new THREE.PlaneGeometry(22, 13, 36, 22);
        const wireMat = new THREE.MeshBasicMaterial({
            color: isLight ? 0xc29137 : 0xe7c888,
            wireframe: true,
            transparent: true,
            opacity: isLight ? 0.09 : 0.06,
            depthWrite: false,
        });
        const wireMesh = new THREE.Mesh(wireGeo, wireMat);
        wireMesh.rotation.x = -0.42;
        wireMesh.position.set(0, 0.2, -3.0);
        scene.add(wireMesh);

        const targetMouse = new THREE.Vector2(0, 0);
        const currentMouse = new THREE.Vector2(0, 0);
        const clock = new THREE.Clock();
        let rafId = 0;

        const onPointerMove = (e) => {
            if (touchOnly) return;
            targetMouse.x = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
            targetMouse.y = -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
        };

        const onResize = () => {
            const w = window.innerWidth || 1280;
            const h = window.innerHeight || 800;
            const nextDpr = Math.min(window.devicePixelRatio || 1, 1.5);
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
        window.addEventListener('resize', onResize, { passive: true });
        window.addEventListener('mousemove', onPointerMove, { passive: true });

        if (reducedMotion) {
            renderer.render(scene, camera);
        } else {
            const animate = () => {
                if (!document.hidden) {
                    const elapsed = clock.getElapsedTime();
                    currentMouse.lerp(targetMouse, 0.05);

                    silkMat.uniforms.uTime.value = elapsed;
                    silkMat.uniforms.uMouse.value.copy(currentMouse);
                    silkMat.uniforms.uScroll.value = window.scrollY || 0;

                    wireMesh.rotation.z = Math.sin(elapsed * 0.14) * 0.06;
                    camera.position.x = currentMouse.x * 0.55;
                    camera.position.y = currentMouse.y * 0.35 - (window.scrollY || 0) * 0.0008;
                    camera.lookAt(0, 0, -1.5);

                    renderer.render(scene, camera);
                }
                rafId = requestAnimationFrame(animate);
            };
            rafId = requestAnimationFrame(animate);
        }

        return () => {
            if (rafId) cancelAnimationFrame(rafId);
            canvas.removeEventListener('webglcontextlost', onContextLost);
            window.removeEventListener('resize', onResize);
            window.removeEventListener('mousemove', onPointerMove);

            silkGeo.dispose();
            silkMat.dispose();
            wireGeo.dispose();
            wireMat.dispose();
            renderer.dispose();
        };
    }, [isLight, onUnavailable]);

    return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}
