import { useEffect } from 'react';
import { prefersReducedMotion } from '@/lib/gsapSetup';

/**
 * Gives flat pages some depth: photo tiles swing up as they scroll in and lean
 * toward the pointer, and page openers fold back as you leave them.
 */
export function useDepth(rootRef) {
    useEffect(() => {
        const root = rootRef.current;
        if (!root || prefersReducedMotion()) {
            return undefined;
        }
        let frame = 0;
        const update = () => {
            frame = 0;
            const height = window.innerHeight;
            root.querySelectorAll('.ltj-tile').forEach((tile) => {
                const box = tile.parentElement.getBoundingClientRect();
                if (box.top > height + 300 || box.bottom < -100) {
                    return;
                }
                const lag = ((box.left + box.width / 2) / window.innerWidth) * 0.12;
                const enter = Math.min(1, Math.max(0, (height - box.top) / (height * 0.38) - lag));
                tile.style.setProperty('--in', enter.toFixed(3));
            });
            root.querySelectorAll('.ltj-fold').forEach((header) => {
                const leave = Math.min(1, Math.max(0, window.scrollY / (header.offsetHeight + 160)));
                header.style.setProperty('--out', leave.toFixed(3));
            });
        };
        const queue = () => {
            frame = frame || requestAnimationFrame(update);
        };

        let leaning = null;
        const rest = () => {
            leaning?.style.removeProperty('--tilt-x');
            leaning?.style.removeProperty('--tilt-y');
            leaning = null;
        };
        const onMove = (event) => {
            const tile = event.pointerType === 'mouse' ? event.target.closest?.('.group')?.querySelector('.ltj-tile') : null;
            if (tile !== leaning) {
                rest();
                leaning = tile;
            }
            if (tile) {
                const box = tile.parentElement.getBoundingClientRect();
                tile.style.setProperty('--tilt-y', (((event.clientX - box.left) / box.width - 0.5) * 22).toFixed(2));
                tile.style.setProperty('--tilt-x', (-((event.clientY - box.top) / box.height - 0.5) * 18).toFixed(2));
            }
        };

        update();
        const changes = new MutationObserver(queue);
        changes.observe(root, { childList: true, subtree: true });
        window.addEventListener('scroll', queue, { passive: true });
        window.addEventListener('resize', queue);
        root.addEventListener('pointermove', onMove);
        root.addEventListener('pointerleave', rest);
        return () => {
            cancelAnimationFrame(frame);
            changes.disconnect();
            window.removeEventListener('scroll', queue);
            window.removeEventListener('resize', queue);
            root.removeEventListener('pointermove', onMove);
            root.removeEventListener('pointerleave', rest);
        };
    }, [rootRef]);
}
