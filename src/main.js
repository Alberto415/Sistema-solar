import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import GUI from 'lil-gui';

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 2000);
camera.position.set(0, 50, 80);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

const controls = new OrbitControls(camera, renderer.domElement);
const gui = new GUI({ title: 'Control del Tiempo' });

// Iluminacion del sol
const ambientLight = new THREE.AmbientLight(0xffffff, 0.2); // Luz tenue para ver el lado oscuro
scene.add(ambientLight);

const sunLight = new THREE.PointLight(0xffffff, 5000, 500); // Luz que emana del sol
scene.add(sunLight);

// Veloccidad y controles
const sistemaParams = {
    velocidadGlobal: 1.0,
    pausa: false
};
gui.add(sistemaParams, 'velocidadGlobal', 0, 5).name('Velocidad');
gui.add(sistemaParams, 'pausa').name('Pausar Tiempo');

// Planetas Alrededpr
const createSphere = (radius, color, emissive = 0x000000) => {
    const geometry = new THREE.SphereGeometry(radius, 32, 32);
    const material = new THREE.MeshStandardMaterial({ color, emissive });
    return new THREE.Mesh(geometry, material);
};

// SOL
const sol = createSphere(10, 0xffcc00, 0xffaa00);
scene.add(sol);

// Rotacion
const objetosCelestes = [];

// Jerarquia de planetas
function agregarPlaneta(distancia, tamaño, color, lunasCount) {
    // Rotar alrededor del sol
    const orbitaGroup = new THREE.Group();
    sol.add(orbitaGroup);

    // Planeta
    const planeta = createSphere(tamaño, color);
    planeta.position.x = distancia;
    orbitaGroup.add(planeta);

    const datosPlaneta = {
        malla: planeta,
        pivot: orbitaGroup,
        velOrbita: (Math.random() * 0.02) + 0.005,
        velRotacion: Math.random() * 0.05,
        lunas: []
    };

    // Lunas
    for (let i = 0; i < lunasCount; i++) {
        const lunaPivot = new THREE.Group();
        planeta.add(lunaPivot);

        const luna = createSphere(tamaño * 0.3, 0xaaaaaa);
        luna.position.x = tamaño + 2 + (i * 2);
        lunaPivot.add(luna);

        datosPlaneta.lunas.push({
            malla: luna,
            pivot: lunaPivot,
            velOrbita: (Math.random() * 0.05) + 0.02
        });
    }

    objetosCelestes.push(datosPlaneta);
}

// 3 planetas
agregarPlaneta(25, 2, 0x3498db, 1); // Planeta azul con 1 luna
agregarPlaneta(45, 3.5, 0xe74c3c, 2); // Planeta rojo con 2 lunas
agregarPlaneta(70, 2.5, 0x2ecc71, 1); // Planeta verde con 1 luna

//Teclado
window.addEventListener('keydown', (e) => {
    if (e.key === '+') sistemaParams.velocidadGlobal += 0.2;
    if (e.key === '-') sistemaParams.velocidadGlobal = Math.max(0, sistemaParams.velocidadGlobal - 0.2);
    if (e.code === 'Space') sistemaParams.pausa = !sistemaParams.pausa;
});

// animacion
function animate() {
    requestAnimationFrame(animate);

    if (!sistemaParams.pausa) {
        const v = sistemaParams.velocidadGlobal;

        sol.rotation.y += 0.005 * v; // El sol también rota

        objetosCelestes.forEach(p => {
            // Rotación
            p.pivot.rotation.y += p.velOrbita * v;
            // Rotación propia del planeta
            p.malla.rotation.y += p.velRotacion * v;

            // Rotación de las lunas
            p.lunas.forEach(l => {
                l.pivot.rotation.y += l.velOrbita * v;
                l.malla.rotation.y += 0.02 * v;
            });
        });
    }

    controls.update();
    renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();