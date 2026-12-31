import { useRef } from 'react';
import SatinCanvas from '@/Components/fx/SatinCanvas';
import { prefersReducedMotion } from '@/lib/gsapSetup';

/**
 * The name cut out of moving satin. White letters on black are multiplied over
 * the cloth, then only the light part is kept on the ink ground. Letters slim
 * down as the pointer passes over them.
 */
export default function SatinWordmark({ text, a, b }) {
    const lettersRef = useRef([]);

    const lean = (clientX) => {
        if (prefersReducedMotion()) {
            return;
        }
        const boxes = lettersRef.current.map((letter) => letter?.getBoundingClientRect());
        boxes.forEach((box, index) => {
            if (!box) {
                return;
            }
            const near = clientX === null ? 0 : Math.exp(-(((clientX - box.left - box.width / 2) / (box.height * 0.9)) ** 2));
            lettersRef.current[index].style.fontWeight = Math.round(800 - near * 520);
        });
    };

    return (
        <div
            className="relative isolate overflow-hidden mix-blend-lighten [container-type:inline-size]"
            onPointerMove={(e) => lean(e.clientX)}
            onPointerLeave={() => lean(null)}
            aria-hidden="true"
        >
            <SatinCanvas a={a} b={b} shine={0.6} />
            <p className="relative bg-black text-white mix-blend-multiply font-serif text-[15.4cqw] sm:text-[17cqw] !leading-[0.98] whitespace-nowrap text-center select-none pb-[0.06em]">
                {[...text].map((letter, index) => (
                    <span
                        key={index}
                        ref={(node) => {
                            lettersRef.current[index] = node;
                        }}
                        className="transition-[font-weight] duration-300 ease-out"
                    >
                        {letter}
                    </span>
                ))}
            </p>
        </div>
    );
}
