import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { TextGeometry } from 'three/examples/jsm/geometries/TextGeometry.js';
import { FontLoader } from 'three/examples/jsm/loaders/FontLoader.js';
import letterShapes from '../../../fonts/bricolage-stage.json';
import { gateTime, RING, SHOW_END } from './showClock';

const GATE_COLOURS = [
    { ground: '#25C2CB', arch: '#FF4F93' },
    { ground: '#FFBE1A', arch: '#1B43C9' },
    { ground: '#FF7F2E', arch: '#FFE372' },
    { ground: '#2CC07E', arch: '#FF9AC2' },
];
const PINK = '#FF5C9B';
const TINT = '#FFF1F6';
const FIRST_GATE = -13;
const GATE_GAP = 9;

const clamp = (x, low = 0, high = 1) => Math.min(high, Math.max(low, x));
const smooth = (from, to, x) => {
    const k = clamp((x - from) / (to - from));
    return k * k * (3 - 2 * k);
};
const mix = THREE.MathUtils.lerp;

/** Reads a value from a list of [time, ...numbers] stops, easing between them. */
function follow(stops, time) {
    const next = stops.findIndex((stop) => stop[0] > time);
    if (next === 0) {
        return stops[0].slice(1);
    }
    if (next === -1) {
        return stops[stops.length - 1].slice(1);
    }
    const [from, to] = [stops[next - 1], stops[next]];
    const k = smooth(from[0], to[0], time);
    return from.slice(1).map((value, axis) => mix(value, to[axis + 1], k));
}

function roundedCard(width, height, radius) {
    const [x, y] = [-width / 2, -height / 2];
    const shape = new THREE.Shape();
    shape.moveTo(x + radius, y);
    shape.lineTo(x + width - radius, y);
    shape.quadraticCurveTo(x + width, y, x + width, y + radius);
    shape.lineTo(x + width, y + height - radius);
    shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    shape.lineTo(x + radius, y + height);
    shape.quadraticCurveTo(x, y + height, x, y + height - radius);
    shape.lineTo(x, y + radius);
    shape.quadraticCurveTo(x, y, x + radius, y);
    return shape;
}

/** Shape geometry has its own coordinates as UVs; stretch them over the whole picture. */
function pictureGeometry(width, height, radius) {
    const geometry = new THREE.ShapeGeometry(roundedCard(width, height, radius), 10);
    const [position, uv] = [geometry.attributes.position, geometry.attributes.uv];
    for (let i = 0; i < position.count; i++) {
        uv.setXY(i, position.getX(i) / width + 0.5, position.getY(i) / height + 0.5);
    }
    return geometry;
}

function archGeometry(inner, outer, leg, depth) {
    const shape = new THREE.Shape();
    shape.moveTo(-outer, -leg);
    shape.lineTo(-outer, 0);
    shape.absarc(0, 0, outer, Math.PI, 0, true);
    shape.lineTo(outer, -leg);
    shape.lineTo(inner, -leg);
    shape.lineTo(inner, 0);
    shape.absarc(0, 0, inner, 0, Math.PI, false);
    shape.lineTo(-inner, -leg);
    return new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 40 });
}

function danceFloor() {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 512;
    const pen = canvas.getContext('2d');
    pen.fillStyle = '#d9d9d9';
    pen.fillRect(0, 0, 512, 512);
    for (let x = 0; x < 4; x++) {
        for (let y = 0; y < 4; y++) {
            pen.fillStyle = (x + y) % 2 ? '#ffffff' : '#ececec';
            pen.beginPath();
            pen.roundRect(x * 128 + 5, y * 128 + 5, 118, 118, 16);
            pen.fill();
        }
    }
    const texture = new THREE.CanvasTexture(canvas);
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
    texture.repeat.set(12, 24);
    texture.anisotropy = 8;
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

function softDisc(inner, outer) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 256;
    const pen = canvas.getContext('2d');
    const fade = pen.createRadialGradient(128, 128, 0, 128, 128, 128);
    fade.addColorStop(0, inner);
    fade.addColorStop(1, outer);
    pen.fillStyle = fade;
    pen.fillRect(0, 0, 256, 256);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace;
    return texture;
}

const CURTAIN_VERTEX = `
uniform float open;uniform float time;uniform float side;uniform float edge;uniform float span;
varying vec3 vN;varying float vY;
void main(){
  float u=uv.x;
  float width=mix(span,span*.2,open);
  float amp=mix(.16,.34,open);
  float f=54.;
  float sway=sin(time*1.1+u*7.+uv.y*3.)*.05*(1.-uv.y);
  float x=side*(edge-u*width+sway);
  float z=amp*sin(u*f)+.05*sin(u*17.+time);
  float slope=amp*f*cos(u*f)/width;
  vN=normalize(vec3(slope*side*.55,.08,1.));
  vY=uv.y;
  gl_Position=projectionMatrix*modelViewMatrix*vec4(x,position.y,z,1.);
}`;

const CURTAIN_FRAGMENT = `
varying vec3 vN;varying float vY;
void main(){
  vec3 n=normalize(vN);
  float light=clamp(dot(n,normalize(vec3(-.35,.35,.85))),0.,1.);
  float sheen=pow(clamp(dot(n,normalize(vec3(.3,.2,.93))),0.,1.),18.);
  vec3 col=mix(vec3(.30,.0,.06),vec3(.86,.05,.17),light)+vec3(1.,.45,.5)*sheen*.35;
  col*=mix(.72,1.05,vY);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
}`;

/**
 * Builds the whole stage on one canvas. `getTime` gives the scroll position on
 * the show clock; `onFront` reports which product is nearest the audience.
 */
export function createShow({ canvas, starUrl, products, gates, getTime, onFront, onPick, onReady }) {
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    const phone = window.matchMedia('(max-width: 767px)').matches;
    let density = Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 1.75);
    renderer.setPixelRatio(density);

    const scene = new THREE.Scene();
    const mood = new THREE.Color(PINK);
    scene.background = mood;
    scene.fog = new THREE.Fog(mood, 13, 27);
    const camera = new THREE.PerspectiveCamera(35, 1, 0.05, 60);

    const studio = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    scene.environment = studio.fromScene(room, 0.04).texture;
    scene.environmentIntensity = 0.75;
    room.dispose();
    studio.dispose();
    const key = new THREE.DirectionalLight('#FFFFFF', 2.2);
    key.position.set(-4, 7, 8);
    scene.add(key);

    const manager = new THREE.LoadingManager();
    const loader = new THREE.TextureLoader(manager);
    const picture = (url) => {
        const texture = loader.load(url);
        texture.colorSpace = THREE.SRGBColorSpace;
        texture.anisotropy = 8;
        return texture;
    };
    /** Crops a picture to a frame, the way object-fit: cover does. */
    const cover = (texture, ratio) => {
        const fit = () => {
            const image = texture.image;
            if (!image?.width) {
                requestAnimationFrame(fit);
                return;
            }
            const own = image.width / image.height;
            texture.repeat.set(own > ratio ? ratio / own : 1, own > ratio ? 1 : own / ratio);
            texture.offset.set((1 - texture.repeat.x) / 2, (1 - texture.repeat.y) / 2);
        };
        fit();
        return texture;
    };

    // Floor
    const floorPaint = new THREE.MeshBasicMaterial({ map: danceFloor() });
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(36, 72), floorPaint);
    floor.rotation.x = -Math.PI / 2;
    floor.position.z = -26;
    scene.add(floor);
    const pool = new THREE.Mesh(
        new THREE.PlaneGeometry(11, 11),
        new THREE.MeshBasicMaterial({ map: softDisc('rgba(255,240,205,0.85)', 'rgba(255,240,205,0)'), transparent: true, depthWrite: false })
    );
    pool.rotation.x = -Math.PI / 2;
    pool.position.y = 0.01;
    scene.add(pool);

    // The name, one solid letter at a time
    const font = new FontLoader().parse(letterShapes);
    const gold = new THREE.MeshStandardMaterial({ color: '#FFB914', metalness: 0.45, roughness: 0.2 });
    const name = new THREE.Group();
    const letters = [];
    const size = 2.15;
    const place = (word, y) => {
        const advance = (letter) => (letterShapes.glyphs[letter].ha / 1000) * size * 0.98;
        let x = -[...word].reduce((sum, letter) => sum + advance(letter), 0) / 2;
        [...word].forEach((letter) => {
            if (letter !== ' ') {
                const geometry = new TextGeometry(letter, {
                    font,
                    size,
                    depth: 0.5,
                    curveSegments: 10,
                    bevelEnabled: true,
                    bevelThickness: 0.07,
                    bevelSize: 0.022,
                    bevelSegments: 4,
                });
                geometry.computeBoundingBox();
                const middle = geometry.boundingBox.getCenter(new THREE.Vector3());
                geometry.center();
                const mesh = new THREE.Mesh(geometry, gold);
                mesh.position.set(x + middle.x, y + middle.y, 0);
                mesh.userData = { home: mesh.position.clone(), seed: letters.length, isDoor: letter === 'O' && word === 'LA TOYA' };
                name.add(mesh);
                letters.push(mesh);
            }
            x += advance(letter);
        });
    };
    place('LA TOYA', 1.72);
    place('JACKSON', 0);
    scene.add(name);
    const door = letters.find((letter) => letter.userData.isDoor);

    // The star on her lift
    const lift = new THREE.Group();
    const drum = new THREE.MeshStandardMaterial({ color: '#C70A57', metalness: 0.3, roughness: 0.28 });
    const steps = [[1.55, 0.16, 0.08], [1.25, 0.16, 0.24]];
    steps.forEach(([radius, height, y]) => {
        const step = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 64), drum);
        step.position.y = y;
        lift.add(step);
    });
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.2, 1.2, 6, 48), drum);
    shaft.position.y = -3;
    lift.add(shaft);
    const starTexture = picture(starUrl);
    const starHeight = 3.55;
    const star = new THREE.Mesh(
        new THREE.PlaneGeometry(starHeight * (612 / 1078), starHeight),
        new THREE.MeshBasicMaterial({ map: starTexture, transparent: true, alphaTest: 0.08, fog: false })
    );
    star.position.y = 0.32 + starHeight / 2 - 0.02;
    star.renderOrder = 3;
    lift.add(star);
    const shade = new THREE.Mesh(
        new THREE.PlaneGeometry(2.3, 0.9),
        new THREE.MeshBasicMaterial({ map: softDisc('rgba(40,0,18,0.65)', 'rgba(40,0,18,0)'), transparent: true, depthWrite: false })
    );
    shade.rotation.x = -Math.PI / 2;
    shade.position.y = 0.33;
    lift.add(shade);
    scene.add(lift);

    // Bulbs that chase each other round the lift
    const bulbCount = 44;
    const bulbs = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 12, 10), new THREE.MeshBasicMaterial({ fog: false }), bulbCount);
    const helper = new THREE.Object3D();
    for (let i = 0; i < bulbCount; i++) {
        const angle = (i / bulbCount) * Math.PI * 2;
        helper.position.set(Math.cos(angle) * 1.78, 0.06, Math.sin(angle) * 1.78);
        helper.updateMatrix();
        bulbs.setMatrixAt(i, helper.matrix);
        bulbs.setColorAt(i, new THREE.Color('#FFE372'));
    }
    scene.add(bulbs);

    // Two follow-spots
    const beamPaint = new THREE.ShaderMaterial({
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        vertexShader:
            'varying float vEdge;varying float vDown;void main(){vec4 p=modelViewMatrix*vec4(position,1.);vEdge=abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));vDown=uv.y;gl_Position=projectionMatrix*p;}',
        fragmentShader:
            'varying float vEdge;varying float vDown;void main(){gl_FragColor=vec4(1.,.95,.78,pow(vEdge,2.4)*smoothstep(0.,.9,vDown)*.34);}',
    });
    const beams = [-1, 1].map((side) => {
        const geometry = new THREE.CylinderGeometry(0.08, 1.7, 11, 40, 1, true);
        geometry.translate(0, -5.5, 0);
        const beam = new THREE.Mesh(geometry, beamPaint);
        beam.position.set(side * 5, 8.6, -3.4);
        beam.userData.side = side;
        scene.add(beam);
        return beam;
    });

    // Curtains
    const drapes = [-1, 1].map((side) => {
        const drape = new THREE.Mesh(
            new THREE.PlaneGeometry(1, 14, 260, 12),
            new THREE.ShaderMaterial({
                vertexShader: CURTAIN_VERTEX,
                fragmentShader: CURTAIN_FRAGMENT,
                side: THREE.DoubleSide,
                uniforms: { open: { value: 0 }, time: { value: 0 }, side: { value: side }, edge: { value: 5 }, span: { value: 5 } },
            })
        );
        drape.position.set(0, 4.4, 3.4);
        drape.frustumCulled = false;
        scene.add(drape);
        return drape;
    });

    // Products on a carousel around her
    const ring = new THREE.Group();
    ring.position.y = 1.35;
    ring.rotation.x = 0.13;
    const [cardWidth, cardHeight] = [1.45, 1.85];
    const cardFace = pictureGeometry(cardWidth, cardHeight, 0.2);
    const cardBack = new THREE.ExtrudeGeometry(roundedCard(cardWidth + 0.08, cardHeight + 0.08, 0.23), { depth: 0.05, bevelEnabled: false, curveSegments: 10 });
    const cardPaint = new THREE.MeshStandardMaterial({ color: '#FFFFFF', roughness: 0.3 });
    const radius = phone ? 2.7 : 3.7;
    const cards = products.map((product, index) => {
        const card = new THREE.Group();
        const paint = new THREE.MeshBasicMaterial({ map: cover(picture(product.photo), cardWidth / cardHeight), fog: false });
        const back = new THREE.Mesh(cardBack, cardPaint);
        back.position.z = -0.03;
        const front = new THREE.Mesh(cardFace, paint);
        front.position.z = 0.03;
        const rear = new THREE.Mesh(cardFace, paint);
        rear.position.z = -0.04;
        rear.rotation.y = Math.PI;
        card.add(back, front, rear);
        const angle = (index / products.length) * Math.PI * 2;
        card.position.set(Math.sin(angle) * radius, 0, Math.cos(angle) * radius);
        card.rotation.y = angle;
        card.userData = { index };
        ring.add(card);
        return card;
    });
    scene.add(ring);

    // Four gates, one for each step from sketch to giving
    const archShape = archGeometry(2.35, 2.75, 2.6, 0.35);
    const doors = gates.map((gate, index) => {
        const group = new THREE.Group();
        const colours = GATE_COLOURS[index % GATE_COLOURS.length];
        group.position.z = FIRST_GATE - index * GATE_GAP;
        for (let i = 0; i < 4; i++) {
            const arch = new THREE.Mesh(
                archShape,
                new THREE.MeshStandardMaterial({ color: i % 2 ? '#FFFFFF' : colours.arch, metalness: 0.2, roughness: 0.25 })
            );
            arch.position.set(0, 2.6, -i * 1.05);
            arch.userData.turn = i;
            group.add(arch);
        }
        const [width, height] = [2.1, 2.7];
        const frame = new THREE.Group();
        const paint = new THREE.MeshBasicMaterial({ map: cover(picture(gate.photo), width / height), fog: false });
        const face = new THREE.Mesh(pictureGeometry(width, height, 0.5), paint);
        face.position.z = 0.1;
        const rim = new THREE.Mesh(
            new THREE.ExtrudeGeometry(roundedCard(width + 0.16, height + 0.16, 0.56), { depth: 0.16, bevelEnabled: true, bevelSize: 0.02, bevelThickness: 0.02, curveSegments: 14 }),
            new THREE.MeshStandardMaterial({ color: colours.arch, metalness: 0.3, roughness: 0.25 })
        );
        rim.position.z = -0.09;
        frame.add(rim, face);
        group.add(frame);
        scene.add(group);
        return { group, frame };
    });

    // Falling confetti
    const flakeCount = phone ? 110 : 260;
    const flakes = new THREE.InstancedMesh(
        new THREE.PlaneGeometry(0.075, 0.12),
        new THREE.MeshStandardMaterial({ side: THREE.DoubleSide, metalness: 0.5, roughness: 0.2 }),
        flakeCount
    );
    flakes.frustumCulled = false;
    const flakeColours = ['#FFFFFF', '#FFC629', '#25C2CB', '#FFFFFF', '#C60C28', '#8DEDE6'];
    const drift = Array.from({ length: flakeCount }, (_, i) => {
        flakes.setColorAt(i, new THREE.Color(flakeColours[i % flakeColours.length]));
        return { x: (Math.random() - 0.5) * 13, y: Math.random() * 9, z: Math.random() * 14 - 11, fall: 0.35 + Math.random() * 0.6, spin: Math.random() * 6 };
    });
    scene.add(flakes);

    // One colour of the floor and air for each part of the show
    const moods = [
        [0, PINK],
        [2.6, PINK],
        ...gates.flatMap((_, index) => {
            const { ground } = GATE_COLOURS[index % GATE_COLOURS.length];
            return [[3.45 + index, ground], [4.2 + index, ground]];
        }),
        [SHOW_END - 0.25, TINT],
    ].map(([time, colour]) => [time, ...new THREE.Color(colour).toArray()]);

    let cameraPath = [];
    let lookPath = [];
    const layout = () => {
        const width = canvas.clientWidth;
        const height = canvas.clientHeight;
        if (!width || !height) {
            return;
        }
        renderer.setSize(width, height, false);
        camera.aspect = width / height;
        const tall = camera.aspect < 0.9;
        camera.updateProjectionMatrix();

        const scale = tall ? Math.min(0.72, camera.aspect * 1.02) : Math.min(1, camera.aspect / 1.35);
        name.scale.setScalar(scale);
        name.position.set(0, tall ? 4 : 1.2, -2.2);
        const doorX = door.userData.home.x * scale;
        const doorY = name.position.y + door.userData.home.y * scale;

        const far = tall ? 15.2 : 10.4;
        const eye = tall ? 2.6 : 2.15;
        cameraPath = [
            [0, 0, eye, far],
            [0.8, 0, eye + 0.1, far - 1],
            [1.25, 0, 3.7, far + 0.9],
            [2.45, 0, 3.1, far + 0.2],
            [2.95, doorX, doorY, 3],
            [3.25, doorX, doorY, -3.6],
        ];
        lookPath = [
            [0, 0, tall ? 1.75 : 2.0, 0],
            [0.8, 0, tall ? 1.75 : 2.0, 0],
            [1.25, 0, tall ? 0.7 : 1.6, 0],
            [2.45, 0, tall ? 0.7 : 1.6, 0],
            [2.95, doorX, doorY, -4],
            [3.25, 0, 2.5, FIRST_GATE],
        ];
        doors.forEach(({ frame }, index) => {
            const z = FIRST_GATE - index * GATE_GAP;
            const [start, end] = gateTime(index);
            const back = tall ? 8.2 : 6.6;
            const lookY = tall ? 1.7 : 2.35;
            frame.userData.home = { x: tall ? 0 : 1.05, y: tall ? 2.3 : 2.25 };
            frame.scale.setScalar(tall ? 0.82 : 1);
            cameraPath.push([start, 0, 2.3, z + back], [end, 0, 2.3, z + back - 0.9]);
            lookPath.push([start, 0, lookY, z], [end, 0, lookY, z]);
        });
        const last = FIRST_GATE - (doors.length - 1) * GATE_GAP;
        cameraPath.push([SHOW_END, 0, 2.3, last - 6]);
        lookPath.push([SHOW_END, 0, 2.3, last - 16]);

        const reach = Math.tan(THREE.MathUtils.degToRad(17.5)) * (far - 3.4) * camera.aspect;
        drapes.forEach((drape) => {
            drape.material.uniforms.edge.value = reach + 0.35;
            drape.material.uniforms.span.value = reach + 0.6;
        });
    };
    const sizes = new ResizeObserver(layout);
    sizes.observe(canvas);
    layout();

    const pointer = { x: 0, y: 0, easedX: 0, easedY: 0 };
    const onMove = (event) => {
        const box = canvas.getBoundingClientRect();
        pointer.x = ((event.clientX - box.left) / box.width) * 2 - 1;
        pointer.y = -(((event.clientY - box.top) / box.height) * 2 - 1);
    };
    const ray = new THREE.Raycaster();
    const cardUnder = (event) => {
        if (show < RING[0] || show > RING[1]) {
            return null;
        }
        onMove(event);
        ray.setFromCamera(new THREE.Vector2(pointer.x, pointer.y), camera);
        const hit = ray.intersectObjects(cards, true)[0];
        return hit ? hit.object.parent.userData.index : null;
    };
    const onClick = (event) => {
        const index = cardUnder(event);
        if (index !== null) {
            onPick(index);
        }
    };
    const onHover = (event) => {
        canvas.style.cursor = cardUnder(event) === null ? '' : 'pointer';
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    canvas.addEventListener('pointermove', onHover);
    canvas.addEventListener('click', onClick);

    let show = getTime();
    let frame = 0;
    let visible = false;
    let ready = false;
    let last = performance.now();
    let clock = 0;
    let curtain = 0;
    let front = -1;
    let slow = 0;
    const here = new THREE.Vector3();
    const glow = new THREE.Color();

    const draw = (now) => {
        const raw = (now - last) / 1000;
        const step = Math.min(0.05, raw);
        last = now;
        clock += step;
        show += (getTime() - show) * (1 - Math.exp(-step * 7));

        // Give up some sharpness before giving up smoothness.
        slow = raw > 0.03 ? slow + 1 : Math.max(0, slow - 2);
        if (slow > 40 && density > 0.75) {
            density = Math.max(0.75, density * 0.8);
            renderer.setPixelRatio(density);
            layout();
            slow = 0;
        }

        if (ready) {
            curtain = Math.min(1, curtain + step / 2.4);
        }
        const opened = Math.max(smooth(0, 1, curtain), smooth(0.05, 0.6, show));
        const entrance = Math.max(smooth(0.35, 1, curtain), smooth(0.05, 0.6, show));

        mood.fromArray(follow(moods, show));
        scene.fog.color.copy(mood);
        floorPaint.color.copy(mood).multiplyScalar(0.93);

        pointer.easedX += (pointer.x - pointer.easedX) * (1 - Math.exp(-step * 3));
        pointer.easedY += (pointer.y - pointer.easedY) * (1 - Math.exp(-step * 3));
        const loose = show > 2.6 && show < 3.4 ? 0.1 : 1;
        const [x, y, z] = follow(cameraPath, show);
        camera.position.set(x + pointer.easedX * 0.55 * loose, y + pointer.easedY * 0.25 * loose, z);
        camera.lookAt(here.fromArray(follow(lookPath, show)));

        const onStage = show < 3.6;
        [name, lift, ring, bulbs, pool, ...beams, ...drapes].forEach((part) => {
            part.visible = onStage;
        });

        if (onStage) {
            // The lift brings her up, then takes her down before the flight.
            lift.position.y = -4.3 * (1 - entrance) - 4.6 * smooth(2.4, 2.85, show);
            star.rotation.y = Math.atan2(camera.position.x, camera.position.z) * 0.8;

            const burst = smooth(2.5, 3.05, show);
            letters.forEach((letter) => {
                const { home, seed, isDoor } = letter.userData;
                const turn = smooth(1 + seed * 0.09, 1.32 + seed * 0.09, show) * Math.PI * 2;
                const sway = Math.sin(clock * 0.7 + seed * 0.6) * 0.16;
                const drop = (1 - smooth(0, 1, clamp(entrance * 1.7 - seed * 0.05))) * 7;
                letter.position.copy(home);
                letter.position.y += drop + Math.sin(clock * 1.2 + seed * 0.8) * 0.035;
                letter.rotation.set(drop * 0.15, turn + sway * (isDoor ? 1 - burst : 1), 0);
                if (isDoor) {
                    letter.scale.setScalar(1 + burst * 2.6);
                } else {
                    const [awayX, awayY] = [home.x - door.userData.home.x, home.y - door.userData.home.y];
                    const reach = 1 + 5 / (Math.hypot(awayX, awayY) + 0.4);
                    letter.position.x += awayX * reach * burst;
                    letter.position.y += awayY * reach * burst;
                    letter.position.z += burst * (1 + (seed % 3));
                    letter.rotation.x += burst * (2 + seed * 0.4);
                    letter.rotation.z = burst * (seed % 2 ? 1.6 : -1.6);
                }
            });

            const arrive = smooth(0.7, 1.25, show);
            const leave = smooth(2.45, 2.9, show);
            const spin = -(show - RING[0]) * ((Math.PI * 2) / (RING[1] - RING[0])) * 0.95;
            ring.rotation.y = spin;
            ring.visible = arrive > 0 && leave < 1;
            let nearest = 0;
            cards.forEach((card, index) => {
                const rise = smooth(0, 1, clamp(arrive * 1.8 - (index / cards.length) * 0.8));
                card.position.y = -3.4 * (1 - rise) + Math.sin(clock * 1.3 + index) * 0.05 + leave * 7;
                const facing = Math.cos((index / cards.length) * Math.PI * 2 + spin);
                card.scale.setScalar(0.86 + 0.2 * Math.max(0, facing) ** 3);
                if (facing > Math.cos((nearest / cards.length) * Math.PI * 2 + spin)) {
                    nearest = index;
                }
            });
            if (nearest !== front) {
                front = nearest;
                onFront(nearest);
            }

            for (let i = 0; i < bulbCount; i++) {
                const lit = (i + Math.floor(clock * 7)) % 4 === 0 ? 1 : 0.55;
                bulbs.setColorAt(i, glow.setRGB(lit, lit * 0.78, lit * 0.3));
            }
            bulbs.instanceColor.needsUpdate = true;
            beams.forEach((beam) => {
                const { side } = beam.userData;
                beam.rotation.set(0.1, 0, side * -0.5 + Math.sin(clock * 0.6 + side) * 0.16);
            });
            drapes.forEach((drape) => {
                drape.material.uniforms.open.value = opened;
                drape.material.uniforms.time.value = clock;
            });
        }

        doors.forEach(({ group, frame }, index) => {
            const distance = camera.position.z - group.position.z;
            group.visible = show > 2.7 && distance > -5 && distance < 30;
            const pass = smooth(4.6, 1.2, distance);
            const { x: frameX, y: frameY } = frame.userData.home;
            frame.position.set(frameX + pass * 1.9, frameY + Math.sin(clock + index) * 0.05, -0.4);
            frame.rotation.y = -0.28 + Math.sin(clock * 0.8 + index) * 0.16 - pass * 0.9;
            group.children.forEach((child) => {
                if (child.userData.turn !== undefined) {
                    child.rotation.z = Math.sin(clock * 0.5 + child.userData.turn * 0.9) * 0.05;
                    child.scale.setScalar(1 + smooth(16, 6, distance) * child.userData.turn * 0.05);
                }
            });
        });

        const shift = Math.min(0, camera.position.z - 7);
        drift.forEach((flake, i) => {
            flake.y -= flake.fall * step;
            if (flake.y < 0) {
                flake.y += 9;
            }
            helper.position.set(flake.x + Math.sin(clock + flake.spin) * 0.3, flake.y, flake.z + shift);
            helper.rotation.set(clock * 1.7 + flake.spin, clock + flake.spin * 2, flake.spin);
            helper.updateMatrix();
            flakes.setMatrixAt(i, helper.matrix);
        });
        flakes.instanceMatrix.needsUpdate = true;

        renderer.render(scene, camera);
        if (visible) {
            frame = requestAnimationFrame(draw);
        }
    };

    const sight = new IntersectionObserver(([entry]) => {
        cancelAnimationFrame(frame);
        visible = entry.isIntersecting;
        if (visible) {
            last = performance.now();
            frame = requestAnimationFrame(draw);
        }
    });
    sight.observe(canvas);

    // Curtain up when her picture is in, or after a few seconds on a slow line.
    const begin = () => {
        if (!ready) {
            ready = true;
            onReady();
        }
    };
    manager.onLoad = begin;
    const patience = setTimeout(begin, 5000);

    return () => {
        clearTimeout(patience);
        cancelAnimationFrame(frame);
        sizes.disconnect();
        sight.disconnect();
        window.removeEventListener('pointermove', onMove);
        canvas.removeEventListener('pointermove', onHover);
        canvas.removeEventListener('click', onClick);
        scene.traverse((part) => {
            part.geometry?.dispose();
            [part.material].flat().forEach((material) => {
                material?.map?.dispose();
                material?.dispose();
            });
        });
        scene.environment?.dispose();
        renderer.dispose();
        renderer.forceContextLoss();
    };
}
