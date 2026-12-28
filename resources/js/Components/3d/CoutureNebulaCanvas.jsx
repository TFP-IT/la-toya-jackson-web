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
    varying vec2 vUv;
    varying float vElevation;

    void main() {
        float crest = smoothstep(-0.75, 1.05, vElevation);
        vec3 obsidianBase = vec3(0.03, 0.03, 0.04);
        vec3 champagne = vec3(0.91, 0.78, 0.53);
        vec3 emerald = vec3(0.06, 0.72, 0.50);

        float emeraldMix = smoothstep(0.15, 0.85, sin(vUv.x * 3.14159 + uTime * 0.14) * 0.5 + 0.5);
        vec3 tint = mix(champagne, emerald, emeraldMix * 0.42);
        vec3 color = mix(obsidianBase, tint, crest * 0.44);

        vec2 centered = vUv - 0.5;
        float vignette = smoothstep(0.78, 0.12, length(centered));
        float alpha = vignette * (0.14 + crest * 0.26);

        gl_FragColor = vec4(color, alpha);
    }
`;

const DUST_VERTEX_SHADER = `
    attribute float aScale;
    attribute vec3 aColor;
    uniform float uTime;
    uniform float uPixelRatio;
    varying vec3 vColor;
    varying float vAlpha;

    void main() {
        vColor = aColor;
        vec3 pos = position;
        pos.y += mod(uTime * 0.18 + aScale * 3.0, 14.0) - 7.0;
        pos.x += sin(uTime * 0.3 + position.y * 0.5) * 0.35;

        vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
        gl_Position = projectionMatrix * mvPosition;
        gl_PointSize = aScale * uPixelRatio * (46.0 / max(1.0, -mvPosition.z));
        vAlpha = smoothstep(-10.0, 1.0, mvPosition.z) * 0.85;
    }
`;

const DUST_FRAGMENT_SHADER = `
    varying vec3 vColor;
    varying float vAlpha;

    void main() {
        float dist = distance(gl_PointCoord, vec2(0.5));
        float glow = smoothstep(0.5, 0.05, dist);
        if (glow < 0.02) discard;
        gl_FragColor = vec4(vColor, glow * vAlpha);
    }
`;

export default function CoutureNebulaCanvas({ onUnavailable }) {
    const canvasRef = useRef(null);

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

        // Undulating GLSL couture silk ribbon plane
        const silkGeo = new THREE.PlaneGeometry(24, 15, 68, 38);
        const silkMat = new THREE.ShaderMaterial({
            vertexShader: SILK_VERTEX_SHADER,
            fragmentShader: SILK_FRAGMENT_SHADER,
            uniforms: {
                uTime: { value: 0 },
                uMouse: { value: new THREE.Vector2(0, 0) },
                uScroll: { value: 0 },
            },
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
            side: THREE.DoubleSide,
        });
        const silkMesh = new THREE.Mesh(silkGeo, silkMat);
        silkMesh.rotation.x = -0.32;
        silkMesh.position.set(0, -0.4, -1.6);
        scene.add(silkMesh);

        // Subtle matching wireframe architectural twin behind the wave
        const wireGeo = new THREE.PlaneGeometry(22, 13, 36, 22);
        const wireMat = new THREE.MeshBasicMaterial({
            color: 0xe7c888,
            wireframe: true,
            transparent: true,
            opacity: 0.06,
            depthWrite: false,
        });
        const wireMesh = new THREE.Mesh(wireGeo, wireMat);
        wireMesh.rotation.x = -0.42;
        wireMesh.position.set(0, 0.2, -3.0);
        scene.add(wireMesh);

        // Volumetric 3D gold & emerald particle dust field
        const dustCount = width < 768 ? 160 : 340;
        const positions = new Float32Array(dustCount * 3);
        const scales = new Float32Array(dustCount);
        const colors = new Float32Array(dustCount * 3);
        const champagneColor = new THREE.Color(0xf3daa3);
        const ivoryColor = new THREE.Color(0xf5efe6);
        const emeraldColor = new THREE.Color(0x34d399);

        for (let i = 0; i < dustCount; i += 1) {
            positions[i * 3] = (Math.random() - 0.5) * 24;
            positions[i * 3 + 1] = (Math.random() - 0.5) * 14;
            positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
            scales[i] = 0.7 + Math.random() * 1.9;

            const swatch = i % 7 === 0 ? emeraldColor : i % 3 === 0 ? ivoryColor : champagneColor;
            colors[i * 3] = swatch.r;
            colors[i * 3 + 1] = swatch.g;
            colors[i * 3 + 2] = swatch.b;
        }

        const dustGeo = new THREE.BufferGeometry();
        dustGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
        dustGeo.setAttribute('aScale', new THREE.BufferAttribute(scales, 1));
        dustGeo.setAttribute('aColor', new THREE.BufferAttribute(colors, 3));

        const dustMat = new THREE.ShaderMaterial({
            vertexShader: DUST_VERTEX_SHADER,
            fragmentShader: DUST_FRAGMENT_SHADER,
            uniforms: {
                uTime: { value: 0 },
                uPixelRatio: { value: dpr },
            },
            transparent: true,
            depthWrite: false,
            blending: THREE.AdditiveBlending,
        });
        const dustPoints = new THREE.Points(dustGeo, dustMat);
        scene.add(dustPoints);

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
            dustMat.uniforms.uPixelRatio.value = nextDpr;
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
                    dustMat.uniforms.uTime.value = elapsed;

                    wireMesh.rotation.z = Math.sin(elapsed * 0.14) * 0.06;
                    dustPoints.rotation.y = currentMouse.x * 0.08 + elapsed * 0.015;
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
            dustGeo.dispose();
            dustMat.dispose();
            renderer.dispose();
        };
    }, [onUnavailable]);

    return <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />;
}
