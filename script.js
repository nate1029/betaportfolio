// ----- THREE.JS BACKGROUND SETUP -----
const initThreeJS = () => {
    const canvas = document.getElementById('bg-canvas');
    if (!canvas) return;

    // Scene setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x050505, 0.0015);

    // Camera
    const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 120;

    // Renderer
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2)); // optimize pixel ratio
    renderer.setSize(window.innerWidth, window.innerHeight);

    // Main 3D Object - A modern abstract wireframe sphere
    const geometry = new THREE.IcosahedronGeometry(45, 2);
    const material = new THREE.MeshBasicMaterial({
        color: 0x8894ff,
        wireframe: true,
        transparent: true,
        opacity: 0.15
    });

    const sphere = new THREE.Mesh(geometry, material);
    scene.add(sphere);

    // Particles Data System
    const particleGeometry = new THREE.BufferGeometry();
    const particleCount = 2000;

    const posArray = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);

    const color1 = new THREE.Color(0xa8b1ff);
    const color2 = new THREE.Color(0xf9a8d4);

    for (let i = 0; i < particleCount * 3; i += 3) {
        // spread particles in a wide space
        posArray[i] = (Math.random() - 0.5) * 350;
        posArray[i + 1] = (Math.random() - 0.5) * 350;
        posArray[i + 2] = (Math.random() - 0.5) * 350;

        const mixColor = new THREE.Color().lerpColors(color1, color2, Math.random());
        colors[i] = mixColor.r;
        colors[i + 1] = mixColor.g;
        colors[i + 2] = mixColor.b;
    }

    particleGeometry.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
    particleGeometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const particleMaterial = new THREE.PointsMaterial({
        size: 0.5,
        vertexColors: true,
        transparent: true,
        opacity: 0.6,
        sizeAttenuation: true,
        blending: THREE.AdditiveBlending
    });

    const particlesList = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particlesList);

    // Animation variables
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;

    const windowHalfX = window.innerWidth / 2;
    const windowHalfY = window.innerHeight / 2;

    document.addEventListener('mousemove', (event) => {
        mouseX = (event.clientX - windowHalfX) * 0.05;
        mouseY = (event.clientY - windowHalfY) * 0.05;
    });

    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });

    const clock = new THREE.Clock();

    // Animation Loop
    const animate = () => {
        requestAnimationFrame(animate);
        const time = clock.getElapsedTime();

        // Rotate main sphere
        sphere.rotation.y += 0.002;
        sphere.rotation.x += 0.001;

        // Animate particles slowly
        particlesList.rotation.y = time * 0.05;
        particlesList.rotation.z = time * 0.02;

        // Morph the geometry slightly for visual interest
        const positionAttribute = sphere.geometry.getAttribute('position');
        const vertex = new THREE.Vector3();
        for (let i = 0; i < positionAttribute.count; i++) {
            vertex.fromBufferAttribute(positionAttribute, i);
            vertex.normalize().multiplyScalar(45 + Math.sin(time * 2 + vertex.y) * 2);
            positionAttribute.setXYZ(i, vertex.x, vertex.y, vertex.z);
        }
        positionAttribute.needsUpdate = true;

        // Camera follow mouse with lerp (parallax effect)
        camera.position.x += (mouseX - camera.position.x) * 0.05;
        camera.position.y += (-mouseY - camera.position.y) * 0.05;
        camera.lookAt(scene.position);

        renderer.render(scene, camera);
    };

    animate();
};

// ----- UI LOGIC -----
document.addEventListener('DOMContentLoaded', () => {

    // Init ThreeJS Background
    initThreeJS();

    // 1. Scroll Reveal Animations
    const sections = document.querySelectorAll('section');
    sections.forEach(sec => sec.classList.add('reveal')); // Initial state

    const revealOnScroll = () => {
        const windowHeight = window.innerHeight;
        const revealPoint = 100; // Trigger before reaching exact bottom

        sections.forEach(sec => {
            const revealTop = sec.getBoundingClientRect().top;
            if (revealTop < windowHeight - revealPoint) {
                sec.classList.add('active');
            }
        });
    };

    window.addEventListener('scroll', revealOnScroll);
    revealOnScroll(); // Trigger instantly for top elements

    // 2. Navbar Scroll Effect
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 3. Project Cards Hover Glow Effect (following mouse)
    const cards = document.querySelectorAll('.project-card');
    cards.forEach(card => {
        card.addEventListener('mousemove', e => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;

            card.style.setProperty('--mouse-x', `${x}px`);
            card.style.setProperty('--mouse-y', `${y}px`);
        });
    });

});
