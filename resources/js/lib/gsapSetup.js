import { router } from '@inertiajs/react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';

let registered = false;

export function ensureGsapPlugins() {
    if (typeof window !== 'undefined' && !registered) {
        gsap.registerPlugin(ScrollTrigger, useGSAP);
        router.on('finish', () => {
            requestAnimationFrame(() => ScrollTrigger.refresh());
        });
        registered = true;
    }
}

export function prefersReducedMotion() {
    return (
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
}

ensureGsapPlugins();

export { gsap, ScrollTrigger, useGSAP };
