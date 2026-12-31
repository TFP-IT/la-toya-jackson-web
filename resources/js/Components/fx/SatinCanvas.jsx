import { useEffect, useRef } from 'react';
import { prefersReducedMotion } from '@/lib/gsapSetup';

const VERTEX = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';

const FRAGMENT = `
precision highp float;
uniform vec2 size;uniform float time;uniform vec3 a;uniform vec3 b;uniform vec3 mouse;uniform float shine;
float cloth(vec2 p){
  float t=time*.16;
  for(int i=1;i<5;i++){
    float n=float(i);
    p+=vec2(.62/n*sin(n*p.y*1.25+t*1.7+n*1.3),.5/n*cos(n*p.x*1.45-t*1.3+n*2.1));
  }
  return sin(p.x*1.7+p.y*2.1)*.5+.5;
}
void main(){
  vec2 uv=(gl_FragCoord.xy-.5*size)/min(size.x,size.y);
  vec2 q=uv*1.25;
  vec2 away=uv-mouse.xy;
  float d=length(away);
  q+=away*mouse.z*.9*exp(-d*d*7.)*sin(d*16.-time*3.);
  float e=.012;
  float h=cloth(q);
  vec2 slope=vec2(cloth(q+vec2(e,0.))-h,cloth(q+vec2(0.,e))-h)/e;
  vec3 n=normalize(vec3(-slope*.55,1.));
  float soft=clamp(dot(n,normalize(vec3(-.35,.55,.75))),0.,1.);
  float glint=pow(clamp(dot(n,normalize(vec3(-.2,.7,.68))),0.,1.),22.);
  vec3 col=mix(a,b,smoothstep(.15,1.,soft*.75+h*.35));
  col=mix(col,vec3(1.),glint*shine);
  gl_FragColor=vec4(col,1.);
}`;

const toRgb = (hex) => [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255);

/**
 * Live satin: a sheet of cloth that keeps moving and ripples under the pointer.
 * Rests when off screen, holds still for reduced motion, and falls back to a
 * plain two-tone wash when WebGL is missing.
 */
export default function SatinCanvas({ a, b, shine = 0.4, className = '' }) {
    const canvasRef = useRef(null);
    const colours = useRef({ a: toRgb(a), b: toRgb(b) });
    const target = useRef(colours.current);

    useEffect(() => {
        target.current = { a: toRgb(a), b: toRgb(b) };
    }, [a, b]);

    useEffect(() => {
        const canvas = canvasRef.current;
        const gl = canvas?.getContext('webgl', { antialias: false, powerPreference: 'low-power' });
        if (!gl) {
            return undefined;
        }

        const compile = (type, source) => {
            const shader = gl.createShader(type);
            gl.shaderSource(shader, source);
            gl.compileShader(shader);
            return shader;
        };
        const program = gl.createProgram();
        gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
        gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
        gl.linkProgram(program);
        if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
            return undefined;
        }
        gl.useProgram(program);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.bindAttribLocation(program, 0, 'p');
        gl.vertexAttribPointer(gl.getAttribLocation(program, 'p'), 2, gl.FLOAT, false, 0, 0);
        const at = Object.fromEntries(
            ['size', 'time', 'a', 'b', 'mouse', 'shine'].map((name) => [name, gl.getUniformLocation(program, name)])
        );

        const still = prefersReducedMotion();
        const mouse = { x: 0, y: 0, power: 0 };
        let frame = 0;
        let visible = false;
        let last = performance.now();
        let clock = 20;

        const draw = (now) => {
            const step = Math.min(0.05, (now - last) / 1000);
            last = now;
            clock += step;
            mouse.power *= Math.exp(-step * 1.6);
            const ease = still ? 1 : 1 - Math.exp(-step * 5);
            ['a', 'b'].forEach((key) => {
                colours.current[key] = colours.current[key].map((value, i) => value + (target.current[key][i] - value) * ease);
            });
            gl.uniform2f(at.size, canvas.width, canvas.height);
            gl.uniform1f(at.time, clock);
            gl.uniform3fv(at.a, colours.current.a);
            gl.uniform3fv(at.b, colours.current.b);
            gl.uniform3f(at.mouse, mouse.x, mouse.y, mouse.power);
            gl.uniform1f(at.shine, shine);
            gl.drawArrays(gl.TRIANGLES, 0, 3);
            if (visible && !still) {
                frame = requestAnimationFrame(draw);
            }
        };

        // Satin is soft, so a third of the pixels is plenty.
        const resize = () => {
            canvas.width = Math.max(1, Math.round(canvas.clientWidth * 0.6));
            canvas.height = Math.max(1, Math.round(canvas.clientHeight * 0.6));
            gl.viewport(0, 0, canvas.width, canvas.height);
            if (still || !visible) {
                draw(performance.now());
            }
        };
        const onMove = (e) => {
            const box = canvas.getBoundingClientRect();
            const short = Math.min(box.width, box.height);
            mouse.x = (e.clientX - box.left - box.width / 2) / short;
            mouse.y = -(e.clientY - box.top - box.height / 2) / short;
            mouse.power = Math.min(1, mouse.power + 0.12);
        };

        const sizes = new ResizeObserver(resize);
        sizes.observe(canvas);
        const sight = new IntersectionObserver(([entry]) => {
            cancelAnimationFrame(frame);
            visible = entry.isIntersecting;
            if (visible) {
                last = performance.now();
                frame = requestAnimationFrame(draw);
            }
        });
        sight.observe(canvas);
        const stage = canvas.parentElement;
        stage.addEventListener('pointermove', onMove);

        return () => {
            cancelAnimationFrame(frame);
            sizes.disconnect();
            sight.disconnect();
            stage.removeEventListener('pointermove', onMove);
            gl.getExtension('WEBGL_lose_context')?.loseContext();
        };
    }, [shine]);

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
            style={{ background: `linear-gradient(120deg, ${a}, ${b})` }}
        />
    );
}
