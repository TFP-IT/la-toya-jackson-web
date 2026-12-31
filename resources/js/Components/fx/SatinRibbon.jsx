import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/gsapSetup';

const VERTEX = `
attribute vec3 position;attribute vec3 normal;attribute vec3 uv;
varying vec3 n;varying vec3 t;uniform float aspect;
void main(){n=normal;t=uv;float w=1.-position.z*.22;gl_Position=vec4(position.x/aspect,position.y,-position.z*.4,w);}`;

const FRAGMENT = `
precision highp float;
varying vec3 n;varying vec3 t;uniform sampler2D print;uniform float reveal;uniform float time;
void main(){
  if(t.z>reveal)discard;
  vec3 m=normalize(n);
  bool back=m.z<0.;
  if(back)m=-m;
  m=normalize(m+vec3(0.,sin(t.y*9.+t.x*3.)*.07,0.));
  float light=clamp(dot(m,normalize(vec3(-.35,.6,.72))),0.,1.);
  float sheen=pow(clamp(dot(m,normalize(vec3(.25,.45,.86))),0.,1.),26.);
  vec3 col=back?mix(vec3(.93,.36,.08),vec3(1.,.62,.28),light):mix(vec3(.96,.62,.02),vec3(1.,.85,.3),light);
  col+=sheen*.32;
  float hem=smoothstep(.0,.05,t.y)*smoothstep(1.,.95,t.y);
  col*=mix(.86,1.,hem);
  float word=texture2D(print,vec2(back?-t.x:t.x,t.y)).a;
  col=mix(col,vec3(.1,.035,.07),word);
  gl_FragColor=vec4(col,1.);
}`;

const STEPS = 260;
const REPEAT = 2.6;

const smooth = (from, to, x) => {
    const k = Math.min(1, Math.max(0, (x - from) / (to - from)));
    return k * k * (3 - 2 * k);
};

/** The path of the ribbon at `s` (-1 to 1), with one loop-the-loop in it. */
function pathAt(s, time, aspect, shape) {
    const turn = Math.PI * 2 * smooth(shape.loopAt - 0.24, shape.loopAt + 0.24, s);
    const radius = shape.radius * (1 + 0.06 * Math.sin(time * 0.7));
    return [
        s * (aspect + 0.4) + Math.sin(turn) * radius * 1.1,
        shape.base + shape.half * (0.5 * Math.sin(s * 3.4 - time * 0.8) + 0.25 * Math.sin(s * 7 + time * 0.5)) + (1 - Math.cos(turn)) * radius,
        0.55 * smooth(shape.loopAt - 0.24, shape.loopAt + 0.24, s) - 0.25 + 0.12 * Math.sin(s * 4 + time * 0.6),
    ];
}

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => {
    const size = Math.hypot(...v) || 1;
    return v.map((value) => value / size);
};

/** A printed satin ribbon that flies in, loops once and keeps rippling. */
export default function SatinRibbon({ text, className = '' }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const gl = canvas?.getContext('webgl', { antialias: true, alpha: true, powerPreference: 'low-power' });
        if (!gl) {
            return undefined;
        }
        const program = gl.createProgram();
        [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]].forEach(([type, source]) => {
            const shader = gl.createShader(type);
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            gl.attachShader(program, shader);
        });
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            return undefined;
        }
        gl.useProgram(program);
        gl.enable(gl.DEPTH_TEST);

        const vertices = new Float32Array((STEPS + 1) * 2 * 9);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, vertices.byteLength, gl.DYNAMIC_DRAW);
        ['position', 'normal', 'uv'].forEach((name, index) => {
            const slot = gl.getAttribLocation(program, name);
            gl.enableVertexAttribArray(slot);
            gl.vertexAttribPointer(slot, 3, gl.FLOAT, false, 36, index * 12);
        });
        const at = Object.fromEntries(['aspect', 'reveal', 'time'].map((name) => [name, gl.getUniformLocation(program, name)]));

        const still = prefersReducedMotion();
        const wide = window.matchMedia('(min-width: 1024px)');
        let alive = true;
        let frame = 0;
        let visible = false;
        let last = performance.now();
        let clock = 0;

        // On wide screens the ribbon runs through the gap between headline and copy.
        const lane = { base: -0.36, half: 0.125 };
        const findLane = () => {
            const box = canvas.getBoundingClientRect();
            const title = canvas.parentElement.querySelector('h1');
            const top = title?.getBoundingClientRect().bottom;
            const bottom = title?.nextElementSibling?.getBoundingClientRect().top;
            if (!title || !(bottom > top) || !box.height) {
                return;
            }
            lane.base = 1 - ((top + bottom) / 2 - box.top) * (2 / box.height);
            lane.half = Math.min(0.125, Math.max(0.05, ((bottom - top) / box.height) * 0.62));
        };

        const print = () => {
            const sheet = document.createElement('canvas');
            sheet.width = 2048;
            sheet.height = 256;
            const pen = sheet.getContext('2d');
            pen.font = '800 158px "Bricolage Grotesque", sans-serif';
            pen.textAlign = 'center';
            pen.textBaseline = 'middle';
            pen.fillText(text, 1024, 136, 1960);
            gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet);
            gl.generateMipmap(gl.TEXTURE_2D);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        };

        const draw = (now) => {
            const step = Math.min(0.05, (now - last) / 1000);
            last = now;
            clock += step;
            const time = clock + 4;
            const aspect = canvas.width / canvas.height;
            const shape = wide.matches
                ? { ...lane, loopAt: 0.02, radius: 0.36 }
                : { base: 0.12, loopAt: -0.45, radius: 0.16, half: 0.085 };

            const points = [];
            for (let i = 0; i <= STEPS + 1; i++) {
                points.push(pathAt((i / STEPS) * 2 - 1, time, aspect, shape));
            }
            let length = 0;
            for (let i = 0; i <= STEPS; i++) {
                const [here, next] = [points[i], points[i + 1]];
                const along = next.map((value, axis) => value - here[axis]);
                const tangent = unit(along);
                const flat = unit([-tangent[1], tangent[0], 0]);
                const deep = unit(cross(tangent, flat));
                const s = (i / STEPS) * 2 - 1;
                const twist = 0.85 * Math.sin(s * 5.2 - time * 0.7);
                const across = flat.map((value, axis) => value * Math.cos(twist) + deep[axis] * Math.sin(twist));
                const normal = cross(tangent, across);
                const u = length / (shape.half * 2 * 8) - time * 0.05;
                [-1, 1].forEach((side, k) => {
                    vertices.set(
                        [...here.map((value, axis) => value + across[axis] * shape.half * side), ...normal, u, k, i / STEPS],
                        (i * 2 + k) * 9
                    );
                });
                length += Math.hypot(...along);
            }
            gl.bufferSubData(gl.ARRAY_BUFFER, 0, vertices);
            gl.uniform1f(at.aspect, aspect);
            gl.uniform1f(at.time, time);
            gl.uniform1f(at.reveal, still ? 1.1 : 1.1 * smooth(0.2, 2.4, clock));
            gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, (STEPS + 1) * 2);
            if (visible && !still) {
                frame = requestAnimationFrame(draw);
            }
        };

        const resize = () => {
            const density = Math.min(window.devicePixelRatio || 1, 1.5);
            canvas.width = Math.max(1, Math.round(canvas.clientWidth * density));
            canvas.height = Math.max(1, Math.round(canvas.clientHeight * density));
            gl.viewport(0, 0, canvas.width, canvas.height);
            findLane();
            if (still) {
                draw(performance.now());
            }
        };
        const sizes = new ResizeObserver(resize);
        const sight = new IntersectionObserver(([entry]) => {
            cancelAnimationFrame(frame);
            visible = entry.isIntersecting;
            if (visible) {
                last = performance.now();
                frame = requestAnimationFrame(draw);
            }
        });

        // The print needs the display font, so the ribbon waits for it.
        document.fonts.load('800 158px "Bricolage Grotesque"').catch(() => {}).then(() => {
            if (!alive) {
                return;
            }
            print();
            sizes.observe(canvas);
            sight.observe(canvas);
        });

        return () => {
            alive = false;
            cancelAnimationFrame(frame);
            sizes.disconnect();
            sight.disconnect();
            gl.getExtension('WEBGL_lose_context')?.loseContext();
        };
    }, [text]);

    return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none ${className}`} />;
}
