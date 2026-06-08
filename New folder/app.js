/* ==========================================================================
   INITIALIZATION & LIBRARIES SETUP
   ========================================================================== */
document.addEventListener('DOMContentLoaded', () => {
    // Initialize Lucide Icons
    lucide.createIcons();

    // Register GSAP ScrollTrigger Plugin
    gsap.registerPlugin(ScrollTrigger);

    // Run core modules
    initPreloader();
    initCustomCursor();
    initBgCanvas();
    initHero3DCanvas();
    initAboutCanvas();
    initCardTilt();
    initTypewriter();
    initNavigation();
    initScrollAnimations();
    initContactForm();
    initDemoModal();
    initSoundSynth();
    initTerminalWidget();
    initParallaxBlobs();
});

/* ==========================================================================
   PRELOADER
   ========================================================================== */
function initPreloader() {
    const preloader = document.getElementById('preloader');
    const percentageText = preloader.querySelector('.percentage');
    const statusText = preloader.querySelector('.status');
    
    const statuses = [
        "Initializing 3D Environment...",
        "Compiling WebGL Shaders...",
        "Assembling Design Tokens...",
        "Creating Particle Constellations...",
        "Applying Glassmorphic Filters...",
        "Ready."
    ];
    
    let currentPercent = 0;
    
    const interval = setInterval(() => {
        // Increment loading percentage
        currentPercent += Math.floor(Math.random() * 10) + 3;
        
        if (currentPercent >= 100) {
            currentPercent = 100;
            clearInterval(interval);
            percentageText.innerText = "100%";
            statusText.innerText = statuses[5];
            
            // Fade out preloader screen
            gsap.to(preloader, {
                opacity: 0,
                duration: 0.8,
                ease: "power2.out",
                delay: 0.3,
                onComplete: () => {
                    preloader.style.display = 'none';
                    // Trigger entrance animations
                    triggerHeroEntrance();
                }
            });
        } else {
            percentageText.innerText = `${currentPercent}%`;
            // Cycle status texts based on loading threshold
            const statusIdx = Math.min(Math.floor((currentPercent / 100) * statuses.length), statuses.length - 2);
            statusText.innerText = statuses[statusIdx];
        }
    }, 60);
}

/* ==========================================================================
   CUSTOM CURSOR (LERPED TRAIL EFFECT)
   ========================================================================== */
function initCustomCursor() {
    const cursorRing = document.querySelector('.custom-cursor');
    const cursorDot = document.querySelector('.custom-cursor-dot');
    
    let mouseX = 0, mouseY = 0;     // Current mouse coords
    let ringX = 0, ringY = 0;       // Smooth outer ring coords
    let dotX = 0, dotY = 0;         // Smooth inner dot coords
    
    // Hide default cursor in CSS (is handled at the body selector level)
    document.addEventListener('mousemove', (e) => {
        mouseX = e.clientX;
        mouseY = e.clientY;
    });

    // Animate coordinates using Lerp (Linear Interpolation) for lag-follow effect
    function animateCursor() {
        // Dot tracking (high response rate)
        dotX += (mouseX - dotX) * 0.3;
        dotY += (mouseY - dotY) * 0.3;
        cursorDot.style.left = `${dotX}px`;
        cursorDot.style.top = `${dotY}px`;
        
        // Ring tracking (slower response rate, creates trail)
        ringX += (mouseX - ringX) * 0.12;
        ringY += (mouseY - ringY) * 0.12;
        cursorRing.style.left = `${ringX}px`;
        cursorRing.style.top = `${ringY}px`;
        
        requestAnimationFrame(animateCursor);
    }
    animateCursor();
    
    // Check when cursor is hovering over interactive elements
    const clickables = document.querySelectorAll('a, button, .tilt-element, input, textarea, .logo, .social-link');
    clickables.forEach(item => {
        item.addEventListener('mouseenter', () => {
            cursorRing.classList.add('hovered');
            cursorDot.classList.add('hovered');
        });
        item.addEventListener('mouseleave', () => {
            cursorRing.classList.remove('hovered');
            cursorDot.classList.remove('hovered');
        });
    });
}

// Helper: Generate a round soft radial-gradient texture for Three.js particles
function createParticleTexture() {
    const canvas = document.createElement('canvas');
    canvas.width = 16;
    canvas.height = 16;
    const ctx = canvas.getContext('2d');
    
    const gradient = ctx.createRadialGradient(8, 8, 0, 8, 8, 8);
    gradient.addColorStop(0, 'rgba(255, 255, 255, 1)');
    gradient.addColorStop(0.3, 'rgba(255, 255, 255, 0.8)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 16, 16);
    
    return new THREE.CanvasTexture(canvas);
}

/* ==========================================================================
   THREE.JS GLOBAL BACKGROUND (PARTICLE DRIFT)
   ========================================================================== */
function initBgCanvas() {
    const canvas = document.getElementById('bg-canvas');
    const scene = new THREE.Scene();
    
    const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    camera.position.z = 5;
    
    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    
    // Create random particle coordinates
    const particlesCount = 800;
    const positions = new Float32Array(particlesCount * 3);
    const particleColors = new Float32Array(particlesCount * 3);
    
    const colorCyan = new THREE.Color('#00f0ff');
    const colorPurple = new THREE.Color('#a855f7');
    const colorWhite = new THREE.Color('#ffffff');
    
    for (let i = 0; i < particlesCount * 3; i += 3) {
        // Random positions inside a bounding cube
        positions[i] = (Math.random() - 0.5) * 15;     // X
        positions[i + 1] = (Math.random() - 0.5) * 15; // Y
        positions[i + 2] = (Math.random() - 0.5) * 10; // Z
        
        // Randomly color particles cyan, purple, or white
        const rand = Math.random();
        let chosenColor = colorWhite;
        if (rand < 0.35) {
            chosenColor = colorCyan;
        } else if (rand < 0.7) {
            chosenColor = colorPurple;
        }
        
        particleColors[i] = chosenColor.r;
        particleColors[i + 1] = chosenColor.g;
        particleColors[i + 2] = chosenColor.b;
    }
    
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));
    
    // Particle shader material
    const material = new THREE.PointsMaterial({
        size: 0.06,
        sizeAttenuation: true,
        transparent: true,
        opacity: 0.5,
        vertexColors: true,
        map: createParticleTexture(),
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    
    const particles = new THREE.Points(geometry, material);
    scene.add(particles);
    
    // Mouse interaction variables
    let mouseX = 0, mouseY = 0;
    document.addEventListener('mousemove', (e) => {
        mouseX = (e.clientX - window.innerWidth / 2) * 0.0003;
        mouseY = (e.clientY - window.innerHeight / 2) * 0.0003;
    });
    
    // Animation Loop
    const clock = new THREE.Clock();
    
    function animate() {
        const elapsedTime = clock.getElapsedTime();
        
        // Gentle rotation and drift
        particles.rotation.y = elapsedTime * 0.02;
        particles.rotation.x = elapsedTime * 0.01;
        
        // Mouse coordinate parallax
        particles.position.x += (mouseX - particles.position.x) * 0.05;
        particles.position.y += (-mouseY - particles.position.y) * 0.05;
        
        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    }
    animate();
    
    // Resize Handler
    window.addEventListener('resize', () => {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}

/* ==========================================================================
   THREE.JS HERO VISUAL (WIREFRAME ICOSAHEDRON)
   ========================================================================== */
function initHero3DCanvas() {
    const canvas = document.getElementById('hero-3d-canvas');
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const scene = new THREE.Scene();
    
    const camera = new THREE.PerspectiveCamera(45, rect.width / rect.height, 0.1, 100);
    camera.position.z = 4.5;
    
    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(rect.width, rect.height);
    
    // Hero Group containing multiple visual geometries
    const heroGroup = new THREE.Group();
    scene.add(heroGroup);
    
    // 1. Outer Wireframe Icosahedron
    const outerGeom = new THREE.IcosahedronGeometry(1.5, 1);
    const outerMat = new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        wireframe: true,
        transparent: true,
        opacity: 0.25
    });
    const outerMesh = new THREE.Mesh(outerGeom, outerMat);
    heroGroup.add(outerMesh);
    
    // 2. Vertex Points (small glowing spheres at vertices of icosahedron)
    const pointsMat = new THREE.PointsMaterial({
        color: 0x00ffd1,
        size: 0.18,
        transparent: true,
        map: createParticleTexture(),
        depthWrite: false,
        blending: THREE.AdditiveBlending
    });
    const vertexPoints = new THREE.Points(outerGeom, pointsMat);
    heroGroup.add(vertexPoints);
    
    // 3. Inner Wireframe Icosahedron (different subdivision & color)
    const innerGeom = new THREE.IcosahedronGeometry(0.9, 0);
    const innerMat = new THREE.MeshBasicMaterial({
        color: 0xa855f7,
        wireframe: true,
        transparent: true,
        opacity: 0.45
    });
    const innerMesh = new THREE.Mesh(innerGeom, innerMat);
    heroGroup.add(innerMesh);
    
    // Ambient Lights (just in case shader meshes are added later)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);
    
    // Interaction coordinates
    let targetX = 0, targetY = 0;
    let currentX = 0, currentY = 0;
    
    document.addEventListener('mousemove', (e) => {
        // Normalized device coordinates (-1 to 1)
        targetX = (e.clientX / window.innerWidth) * 2 - 1;
        targetY = -(e.clientY / window.innerHeight) * 2 + 1;
    });
    
    // Animation Loop
    const clock = new THREE.Clock();
    
    function animate() {
        const elapsedTime = clock.getElapsedTime();
        
        // Constant slow rotations on different axes
        outerMesh.rotation.y = elapsedTime * 0.12;
        outerMesh.rotation.x = elapsedTime * 0.08;
        
        innerMesh.rotation.y = -elapsedTime * 0.18;
        innerMesh.rotation.x = -elapsedTime * 0.1;
        
        vertexPoints.rotation.y = elapsedTime * 0.12;
        vertexPoints.rotation.x = elapsedTime * 0.08;
        
        // Elastic hover coordinates tracking (lag effect)
        currentX += (targetX - currentX) * 0.08;
        currentY += (targetY - currentY) * 0.08;
        
        // Tilt the whole group based on cursor
        heroGroup.rotation.y = currentX * 0.5;
        heroGroup.rotation.x = -currentY * 0.5;
        
        // Floating up and down using a sine wave
        heroGroup.position.y = Math.sin(elapsedTime * 1.5) * 0.1;
        
        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    }
    animate();
    
    // Keep canvas elements responsive during scaling
    window.addEventListener('resize', () => {
        const width = canvas.parentElement.clientWidth;
        const height = canvas.parentElement.clientHeight || width; // Keep square aspect ratio
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    });
}

/* ==========================================================================
   THREE.JS ABOUT AVATAR (COMPLEX ROTATING ABSTRACTION)
   ========================================================================== */
function initAboutCanvas() {
    const canvas = document.getElementById('about-avatar-canvas');
    if (!canvas) return;
    
    const rect = canvas.getBoundingClientRect();
    const scene = new THREE.Scene();
    
    const camera = new THREE.PerspectiveCamera(45, rect.width / rect.height, 0.1, 100);
    camera.position.z = 3.5;
    
    const renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(rect.width, rect.height);
    
    const group = new THREE.Group();
    scene.add(group);
    
    // 1. Torus Knot wireframe
    const knotGeom = new THREE.TorusKnotGeometry(0.65, 0.18, 120, 16);
    const knotMat = new THREE.MeshBasicMaterial({
        color: 0xa855f7,
        wireframe: true,
        transparent: true,
        opacity: 0.35
    });
    const knotMesh = new THREE.Mesh(knotGeom, knotMat);
    group.add(knotMesh);
    
    // 2. Outer wireframe boundary sphere
    const sphereGeom = new THREE.SphereGeometry(1.1, 16, 16);
    const sphereMat = new THREE.MeshBasicMaterial({
        color: 0x00f0ff,
        wireframe: true,
        transparent: true,
        opacity: 0.12
    });
    const sphereMesh = new THREE.Mesh(sphereGeom, sphereMat);
    group.add(sphereMesh);
    
    // Vertex points on the outer boundary
    const vertexPoints = new THREE.Points(sphereGeom, new THREE.PointsMaterial({
        color: 0x00ffd1,
        size: 0.1,
        transparent: true,
        map: createParticleTexture(),
        depthWrite: false,
        blending: THREE.AdditiveBlending
    }));
    group.add(vertexPoints);
    
    // Interaction states
    let scrollRotationFactor = 0;
    window.addEventListener('scroll', () => {
        // Set rotation speed proportional to page scrolling
        scrollRotationFactor = window.scrollY * 0.0015;
    });
    
    let isHovered = false;
    canvas.addEventListener('mouseenter', () => { isHovered = true; });
    canvas.addEventListener('mouseleave', () => { isHovered = false; });
    
    // Animation Loop
    const clock = new THREE.Clock();
    
    function animate() {
        const elapsedTime = clock.getElapsedTime();
        
        // Handle normal speed vs hover speed
        const speedMultiplier = isHovered ? 2.5 : 1.0;
        
        knotMesh.rotation.x = elapsedTime * 0.25 * speedMultiplier + scrollRotationFactor;
        knotMesh.rotation.y = elapsedTime * 0.15 * speedMultiplier;
        
        sphereMesh.rotation.y = -elapsedTime * 0.1 * speedMultiplier;
        vertexPoints.rotation.y = -elapsedTime * 0.1 * speedMultiplier;
        
        // Gentle float
        group.position.y = Math.sin(elapsedTime * 2.0) * 0.05;
        
        renderer.render(scene, camera);
        requestAnimationFrame(animate);
    }
    animate();
    
    // Keep canvas elements responsive during scaling
    window.addEventListener('resize', () => {
        const width = canvas.parentElement.clientWidth;
        const height = canvas.parentElement.clientHeight || width;
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
    });
}

/* ==========================================================================
   VANILLA 3D TILT EFFECT (FOR CARDS & PANELS)
   ========================================================================== */
function initCardTilt() {
    const tiltElements = document.querySelectorAll('.tilt-element');
    
    // Run only on devices that support hover (desktops)
    if (window.matchMedia("(pointer: coarse)").matches) return;
    
    tiltElements.forEach(el => {
        el.addEventListener('mousemove', (e) => {
            const rect = el.getBoundingClientRect();
            // Mouse coordinates relative to target card
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            // Normalize values (-1 to 1) relative to center of target card
            const px = (x - rect.width / 2) / (rect.width / 2);
            const py = (y - rect.height / 2) / (rect.height / 2);
            
            // Calculate tilt angles (multiplier = max rotation in degrees)
            const maxTilt = 10;
            const tiltY = px * maxTilt;
            const tiltX = -py * maxTilt;
            
            // Apply 3D matrix scaling and rotation
            el.style.transform = `perspective(1000px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) scale3d(1.02, 1.02, 1.02)`;
            
            // Add subtle dynamic reflection based on coordinates
            const glowAmount = 0.25;
            el.style.boxShadow = `
                ${-tiltY * 1.5}px ${tiltX * 1.5}px 30px rgba(0, 0, 0, 0.4),
                0 0 15px rgba(0, 240, 255, ${glowAmount * (1 - Math.abs(px))}),
                0 0 15px rgba(168, 85, 247, ${glowAmount * (Math.abs(px))})
            `;
        });
        
        el.addEventListener('mouseleave', () => {
            // Reset transforms smoothly
            el.style.transform = `perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)`;
            el.style.boxShadow = '';
            el.style.transition = 'transform 0.5s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.5s cubic-bezier(0.16, 1, 0.3, 1)';
        });
        
        el.addEventListener('mouseenter', () => {
            el.style.transition = 'none'; // Disable transition during mouse hover for direct mapping
        });
    });
}

/* ==========================================================================
   TYPEWRITER EFFECT (HERO HEADLINE CAROUSEL)
   ========================================================================== */
function initTypewriter() {
    const textTarget = document.querySelector('.typing-text');
    if (!textTarget) return;
    
    const words = JSON.parse(textTarget.getAttribute('data-words'));
    let wordIdx = 0;
    let letterIdx = 0;
    let isDeleting = false;
    
    function type() {
        const currentWord = words[wordIdx];
        
        if (isDeleting) {
            // Remove letter
            textTarget.innerText = currentWord.substring(0, letterIdx - 1);
            letterIdx--;
        } else {
            // Add letter
            textTarget.innerText = currentWord.substring(0, letterIdx + 1);
            letterIdx++;
        }
        
        // Typing speed configurations
        let typingSpeed = 100;
        if (isDeleting) typingSpeed = 50;
        
        // If word is completely typed
        if (!isDeleting && letterIdx === currentWord.length) {
            typingSpeed = 2000; // Pause at end of word
            isDeleting = true;
        } 
        // If word is completely deleted
        else if (isDeleting && letterIdx === 0) {
            isDeleting = false;
            wordIdx = (wordIdx + 1) % words.length; // Move to next word
            typingSpeed = 500; // Pause before typing next word
        }
        
        setTimeout(type, typingSpeed);
    }
    
    // Start typewriter loop with a brief delay
    setTimeout(type, 1000);
}

/* ==========================================================================
   HEADER NAVIGATION LOGIC (SCROLL SHRINK & ACTIVE SECTIONS)
   ========================================================================== */
function initNavigation() {
    const header = document.querySelector('header');
    const sections = document.querySelectorAll('section');
    const navLinks = document.querySelectorAll('.nav-link');
    
    // Scroll Shrink Nav
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            header.classList.add('scrolled');
        } else {
            header.classList.remove('scrolled');
        }
        
        // Active links mapping based on viewport thresholds
        let currentSectionId = '';
        sections.forEach(sec => {
            const secTop = sec.offsetTop - 150; // offset for nav height
            const secHeight = sec.clientHeight;
            if (window.scrollY >= secTop && window.scrollY < secTop + secHeight) {
                currentSectionId = sec.getAttribute('id');
            }
        });
        
        navLinks.forEach(link => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });
    });
    
    // Mobile navigation panel toggles
    const mobileToggle = document.querySelector('.mobile-toggle');
    const mobileMenu = document.querySelector('.mobile-menu');
    const mobileClose = document.querySelector('.mobile-close');
    const mobileLinks = document.querySelectorAll('.mobile-link');
    
    mobileToggle.addEventListener('click', () => {
        mobileMenu.classList.add('open');
    });
    
    mobileClose.addEventListener('click', () => {
        mobileMenu.classList.remove('open');
    });
    
    mobileLinks.forEach(link => {
        link.addEventListener('click', () => {
            mobileMenu.classList.remove('open');
        });
    });
}

/* ==========================================================================
   GSAP ENTRANCE & SCROLL-TRIGGERED ANIMATIONS
   ========================================================================== */
function triggerHeroEntrance() {
    // Entrance timeline for hero contents
    const tl = gsap.timeline();
    
    tl.from('.glass-nav', {
        y: -50,
        opacity: 0,
        duration: 1,
        ease: "power3.out"
    })
    .from('.glowing-badge', {
        scale: 0.8,
        opacity: 0,
        duration: 0.6,
        ease: "back.out(1.7)"
    }, "-=0.5")
    .from('.hero-title', {
        y: 30,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out"
    }, "-=0.4")
    .from('.hero-subtitle', {
        y: 20,
        opacity: 0,
        duration: 0.6,
        ease: "power3.out"
    }, "-=0.4")
    .from('.hero-description', {
        y: 20,
        opacity: 0,
        duration: 0.6,
        ease: "power3.out"
    }, "-=0.4")
    .from('.hero-actions .btn', {
        y: 15,
        opacity: 0,
        stagger: 0.12,
        duration: 0.6,
        ease: "power3.out"
    }, "-=0.3")
    .from('.hero-visual', {
        scale: 0.9,
        opacity: 0,
        duration: 1.2,
        ease: "power2.out"
    }, "-=0.8")
    .from('.scroll-indicator', {
        y: -10,
        opacity: 0,
        duration: 0.5,
        repeat: -1,
        yoyo: true,
        ease: "power1.inOut"
    }, "-=0.5");
}

function initScrollAnimations() {
    // Header Dividers animations
    gsap.utils.toArray('.section-header').forEach(header => {
        const title = header.querySelector('.section-title');
        const tag = header.querySelector('.section-tag');
        const divider = header.querySelector('.section-divider');
        
        const tl = gsap.timeline({
            scrollTrigger: {
                trigger: header,
                start: "top 85%",
                toggleActions: "play none none none"
            }
        });
        
        tl.from(tag, { opacity: 0, y: 15, duration: 0.4 })
          .from(title, { opacity: 0, y: 15, duration: 0.5 }, "-=0.2")
          .from(divider, { scaleX: 0, transformOrigin: "left", duration: 0.6, ease: "power2.out" }, "-=0.3");
    });
    
    // About Text & Avatar reveal
    gsap.from('.avatar-container', {
        x: -50,
        opacity: 0,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
            trigger: '.about-grid',
            start: "top 80%"
        }
    });
    
    gsap.from('.about-text-side p', {
        x: 50,
        opacity: 0,
        stagger: 0.15,
        duration: 1,
        ease: "power3.out",
        scrollTrigger: {
            trigger: '.about-grid',
            start: "top 80%"
        }
    });
    
    // Stats Counter Animation (GSAP numeric snap)
    gsap.utils.toArray('.counter-number').forEach(counter => {
        const target = parseInt(counter.getAttribute('data-target'));
        gsap.to(counter, {
            innerText: target,
            duration: 2.2,
            snap: { innerText: 1 },
            scrollTrigger: {
                trigger: '.counters-grid',
                start: "top 85%",
                toggleActions: "play none none none"
            }
        });
    });
    
    // Skills categories slide in & progress bar width trigger
    gsap.utils.toArray('.skill-category').forEach(category => {
        // Card entrance
        gsap.from(category, {
            y: 40,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
                trigger: category,
                start: "top 85%",
                toggleActions: "play none none none"
            }
        });
        
        // Bar progress trigger
        const progressBars = category.querySelectorAll('.skill-progress');
        progressBars.forEach(bar => {
            const targetWidth = bar.closest('li').querySelector('.skill-percentage').innerText;
            gsap.to(bar, {
                width: targetWidth,
                duration: 1.5,
                ease: "power2.out",
                scrollTrigger: {
                    trigger: category,
                    start: "top 80%"
                }
            });
        });
    });
    
    // Projects cards scroll reveals
    gsap.utils.toArray('.project-card').forEach((card, index) => {
        gsap.from(card, {
            y: 60,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
            delay: index * 0.15,
            scrollTrigger: {
                trigger: '.projects-grid',
                start: "top 80%"
            }
        });
    });
    
    // Timeline Card triggers
    gsap.utils.toArray('.timeline-card-wrapper').forEach(wrapper => {
        const node = wrapper.querySelector('.timeline-node');
        const card = wrapper.querySelector('.timeline-card');
        
        gsap.from(node, {
            scale: 0,
            opacity: 0,
            duration: 0.5,
            scrollTrigger: {
                trigger: wrapper,
                start: "top 85%"
            }
        });
        
        gsap.from(card, {
            x: 50,
            opacity: 0,
            duration: 0.8,
            ease: "power3.out",
            scrollTrigger: {
                trigger: wrapper,
                start: "top 80%"
            }
        });
    });
    
    // Achievements reveal
    gsap.utils.toArray('.achievement-card').forEach((card, idx) => {
        gsap.from(card, {
            scale: 0.9,
            opacity: 0,
            duration: 0.7,
            ease: "power2.out",
            delay: (idx % 2) * 0.15,
            scrollTrigger: {
                trigger: card,
                start: "top 90%"
            }
        });
    });
    
    // Contact components reveal
    gsap.from('.contact-info-side', {
        x: -40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
            trigger: '.contact-grid',
            start: "top 80%"
        }
    });
    
    gsap.from('.contact-form-side', {
        x: 40,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
            trigger: '.contact-grid',
            start: "top 80%"
        }
    });
}

/* ==========================================================================
   CONTACT FORM DISPATCHER
   ========================================================================== */
function initContactForm() {
    const form = document.getElementById('contact-form');
    const statusMsg = document.getElementById('form-status');
    
    if (!form) return;
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        
        // Show submitting state
        const submitBtn = form.querySelector('button[type="submit"]');
        const originalText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<span>Sending Message...</span>';
        
        // Simulate API dispatch (e.g. Formspree/EmailJS)
        setTimeout(() => {
            statusMsg.innerText = "Message sent successfully! Thank you, Harsha will contact you soon.";
            statusMsg.className = "form-status-msg success";
            
            if (soundEnabled) {
                // Rising major chord for successful dispatch
                playTone(523.25, 'sine', 0.1, 0.03); // C5
                setTimeout(() => playTone(659.25, 'sine', 0.1, 0.03), 80); // E5
                setTimeout(() => playTone(783.99, 'sine', 0.25, 0.04), 160); // G5
            }
            
            // Clear inputs
            form.reset();
            
            // Reset button
            submitBtn.disabled = false;
            submitBtn.innerHTML = originalText;
            
            // Fade status after a delay
            setTimeout(() => {
                statusMsg.style.opacity = 0;
                setTimeout(() => {
                    statusMsg.innerText = "";
                    statusMsg.className = "form-status-msg";
                    statusMsg.style.opacity = 1;
                }, 300);
            }, 5000);
        }, 1500);
    });
}

/* ==========================================================================
   PROJECT LIVE DEMO MODAL SYSTEM
   ========================================================================== */
function initDemoModal() {
    const modal = document.getElementById('demo-modal');
    const modalBody = modal.querySelector('.modal-body');
    const modalClose = modal.querySelector('.modal-close');
    const triggers = document.querySelectorAll('.demo-trigger-btn');
    
    // Simulated demo data to keep the site interactive
    const demoData = {
        firefighting: {
            title: "Firefighting Robot Simulation",
            desc: "This model demonstrates how the firefighting robot navigates a maze using autonomous algorithms, detects heat sources using infrared flame arrays, and triggers water pump solenoids to suppress fire sources.",
            details: "The hardware runs an Arduino framework processing readings from 5 separate direction flame sensors. If a threshold is exceeded, standard differential steer motor driving takes over, aligns the robot to the direct fire path, and activates a micro 5V submersible water pump."
        },
        portfolio: {
            title: "Premium 3D Portfolio Showcase",
            desc: "You are currently exploring the live environment! This design uses WebGL canvases to draw particles, wireframe lattices, custom interpolation, and elastic easing curves to build an engaging, futuristic portfolio.",
            details: "Built using modular JS, CSS custom property registries, GSAP's physics engine for page scrolling anchors, and the high-fidelity ThreeJS WebGL abstraction framework."
        },
        student: {
            title: "Student Management System UI",
            desc: "This demonstrates the dashboard of the Student Management application. It showcases dynamic analytics widgets, relational database queries for academic grades, and responsive tabular layouts.",
            details: "The backend leverages a normalized MySQL relational database connecting through a JDBC connection pool. Features index optimizations for quick keyword search query responses and student performance analytics plotting."
        }
    };
    
    triggers.forEach(btn => {
        btn.addEventListener('click', () => {
            const projectKey = btn.getAttribute('data-project');
            const data = demoData[projectKey];
            
            if (data) {
                // Construct and inject demo content into modal
                modalBody.innerHTML = `
                    <h3>${data.title}</h3>
                    <p>${data.desc}</p>
                    <div class="demo-iframe-container">
                        <div class="demo-placeholder-icon">
                            <i data-lucide="cpu"></i>
                            <span>[ Interactive Demo Simulator Active ]</span>
                        </div>
                    </div>
                    <p style="font-size: 0.9rem; color: var(--text-muted);">
                        <strong>Technical Architecture:</strong> ${data.details}
                    </p>
                `;
                
                // Re-run Lucide on the newly injected elements
                lucide.createIcons();
                
                // Open modal
                modal.classList.add('open');
            }
        });
    });
    
    // Close modal triggers
    modalClose.addEventListener('click', () => {
        modal.classList.remove('open');
    });
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('open');
        }
    });
}

/* ==========================================================================
   WEB AUDIO SYNTHESIZER SFX
   ========================================================================== */
let soundEnabled = false;
let audioCtx = null;

function initSoundSynth() {
    const desktopToggle = document.getElementById('sound-toggle-btn');
    const mobileToggle = document.getElementById('mobile-sound-toggle-btn');
    
    if (!desktopToggle || !mobileToggle) return;
    
    function toggleSound() {
        if (!audioCtx) {
            // Lazy load audio context on first interactive click
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
        
        soundEnabled = !soundEnabled;
        
        // Sync icon graphics
        const iconName = soundEnabled ? 'volume-2' : 'volume-x';
        desktopToggle.innerHTML = `<i data-lucide="${iconName}"></i>`;
        mobileToggle.innerHTML = `<i data-lucide="${iconName}"></i>`;
        lucide.createIcons();
        
        if (soundEnabled) {
            // Unmute chime (soft musical major fourth)
            playTone(440, 'sine', 0.12, 0.025);
            setTimeout(() => playTone(587.33, 'sine', 0.2, 0.03), 100);
        }
    }
    
    desktopToggle.addEventListener('click', toggleSound);
    mobileToggle.addEventListener('click', toggleSound);
    
    // Bind click/hover events to active links and interactive elements
    const interactiveItems = document.querySelectorAll('a, button, .tilt-element, .social-link');
    interactiveItems.forEach(item => {
        // Exclude sound toggles
        if (item.id === 'sound-toggle-btn' || item.id === 'mobile-sound-toggle-btn') return;
        
        item.addEventListener('mouseenter', () => {
            if (soundEnabled) {
                // Short high-pitched digital blip
                playTone(900, 'sine', 0.04, 0.015, 1100);
            }
        });
        
        item.addEventListener('click', () => {
            if (soundEnabled) {
                // Retro pitch slide-down
                playTone(550, 'sine', 0.12, 0.03, 220);
            }
        });
    });
}

function playTone(freq, type, duration, volume, slideToFreq) {
    if (!audioCtx || !soundEnabled) return;
    try {
        const osc = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        
        osc.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        
        if (slideToFreq) {
            osc.frequency.exponentialRampToValueAtTime(slideToFreq, audioCtx.currentTime + duration);
        }
        
        gainNode.gain.setValueAtTime(volume, audioCtx.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);
        
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    } catch (e) {
        console.warn("WebGL Audio context error:", e);
    }
}

/* ==========================================================================
   DEVELOPER TERMINAL PARSER ENGINE
   ========================================================================== */
function initTerminalWidget() {
    const terminalInput = document.getElementById('terminal-input');
    const outputsContainer = document.getElementById('terminal-outputs');
    const terminalBody = document.querySelector('.terminal-body');
    
    if (!terminalInput || !outputsContainer) return;
    
    terminalInput.addEventListener('keydown', (e) => {
        if (soundEnabled && e.key !== 'Enter' && e.key !== 'Backspace' && e.key !== 'Shift') {
            // Dynamic mechanical keyboard click
            const freq = 1000 + Math.random() * 400;
            playTone(freq, 'triangle', 0.015, 0.006);
        }
        
        if (e.key === 'Enter') {
            const command = terminalInput.value.trim();
            if (soundEnabled) {
                playTone(380, 'sine', 0.08, 0.02);
            }
            executeCommand(command);
            terminalInput.value = '';
        }
    });
    
    // Auto-focus input when clicking terminal container
    if (terminalBody) {
        terminalBody.addEventListener('click', () => {
            terminalInput.focus();
        });
    }
    
    function escapeHtml(text) {
        return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
    
    function executeCommand(cmd) {
        if (!cmd) return;
        
        // Echo input command line
        const echoLine = document.createElement('div');
        echoLine.className = 'terminal-line';
        echoLine.innerHTML = `<span class="terminal-prompt">guest@harshanayaka:~$</span> <span class="text-white">${escapeHtml(cmd)}</span>`;
        outputsContainer.appendChild(echoLine);
        
        const cleanCmd = cmd.toLowerCase().trim();
        const responseLine = document.createElement('div');
        responseLine.className = 'terminal-line';
        
        switch (cleanCmd) {
            case 'help':
                responseLine.innerHTML = `
                    <span class="text-green">Available commands:</span><br>
                    &nbsp;&nbsp;<span class="text-cyan">about</span>&nbsp;&nbsp;&nbsp;&nbsp;- Biography details<br>
                    &nbsp;&nbsp;<span class="text-cyan">skills</span>&nbsp;&nbsp;&nbsp;- Technical stack breakdown<br>
                    &nbsp;&nbsp;<span class="text-cyan">projects</span>&nbsp;- Portfolio repositories summary<br>
                    &nbsp;&nbsp;<span class="text-cyan">contact</span>&nbsp;&nbsp;- Interactive email & social credentials<br>
                    &nbsp;&nbsp;<span class="text-cyan">hack</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Execute network decryption matrix<br>
                    &nbsp;&nbsp;<span class="text-cyan">clear</span>&nbsp;&nbsp;&nbsp;&nbsp;- Wipe terminal console lines<br>
                    &nbsp;&nbsp;<span class="text-cyan">help</span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;- Print command index
                `;
                break;
            case 'about':
                responseLine.innerHTML = `
                    <span class="text-purple">Bio:</span> Harsha Nayaka is an engineering student majoring in Computer Science & Engineering (expected 2027). Specializes in clean visual architecture, modular systems design, and full stack coding.
                `;
                break;
            case 'skills':
                responseLine.innerHTML = `
                    <span class="text-purple">Technical Skills:</span><br>
                    &nbsp;&nbsp;[Programming] : C, C++, Java, Python<br>
                    &nbsp;&nbsp;[Web Dev]    : HTML5, CSS3, JavaScript, ReactJS, Three.js, GSAP<br>
                    &nbsp;&nbsp;[Databases]  : MySQL, MongoDB<br>
                    &nbsp;&nbsp;[CS Core]    : Git & GitHub, Algorithms, Data Structures, Operating Systems, DBMS
                `;
                break;
            case 'projects':
                responseLine.innerHTML = `
                    <span class="text-purple">Featured Projects:</span><br>
                    &nbsp;&nbsp;1. <span class="text-cyan">Firefighting Robot</span>: Autonomous sensor-driven extinguish robot running Arduino C++ framework.<br>
                    &nbsp;&nbsp;2. <span class="text-cyan">Portfolio Website</span>: High-fidelity visual showcase employing Three.js 3D WebGL meshes.<br>
                    &nbsp;&nbsp;3. <span class="text-cyan">Student Management System</span>: Java Swing-based database administrative CRUD interface.
                `;
                break;
            case 'contact':
                responseLine.innerHTML = `
                    <span class="text-purple">Connect:</span><br>
                    &nbsp;&nbsp;Email: <a href="mailto:harshanayaka.dev@gmail.com" class="text-cyan">harshanayaka.dev@gmail.com</a><br>
                    &nbsp;&nbsp;Phone: <span class="text-white">+91 98765 43210</span><br>
                    &nbsp;&nbsp;GitHub: <a href="https://github.com" target="_blank" class="text-cyan">github.com/harshanayaka</a><br>
                    &nbsp;&nbsp;LinkedIn: <a href="https://linkedin.com" target="_blank" class="text-cyan">linkedin.com/in/harsha-nayaka</a>
                `;
                break;
            case 'clear':
                outputsContainer.innerHTML = '';
                responseLine.remove();
                return;
            case 'hack':
                runDecryption(responseLine);
                break;
            default:
                responseLine.innerHTML = `Command <span class="text-purple">'${escapeHtml(cmd)}'</span> not found. Type <span class="text-green">help</span> to list commands.`;
        }
        
        outputsContainer.appendChild(responseLine);
        if (terminalBody) {
            terminalBody.scrollTop = terminalBody.scrollHeight;
        }
    }
    
    function runDecryption(outputEl) {
        let count = 0;
        const maxCounts = 8;
        outputEl.innerHTML = `<span class="text-cyan">hacking:</span> Decrypting mainframe protocols...`;
        
        const timer = setInterval(() => {
            if (soundEnabled) {
                playTone(150 + Math.random() * 500, 'square', 0.04, 0.007);
            }
            
            if (count >= maxCounts) {
                clearInterval(timer);
                outputEl.innerHTML = `
                    <span class="text-green">[DEC STATUS: 100% DECRYPTED]</span><br>
                    <span class="text-green">==========================================</span><br>
                    <span class="text-green">ACCESS GRANTED: HARSHA NAYAKA IS THE ROOT USER</span><br>
                    <span class="text-cyan">Decryption matrix initialized successfully.</span>
                `;
                if (soundEnabled) {
                    // Success arpeggio sequence
                    playTone(523.25, 'sine', 0.08, 0.025); // C5
                    setTimeout(() => playTone(659.25, 'sine', 0.08, 0.025), 80); // E5
                    setTimeout(() => playTone(783.99, 'sine', 0.08, 0.025), 160); // G5
                    setTimeout(() => playTone(1046.50, 'sine', 0.25, 0.035), 240); // C6
                }
            } else {
                let codeStr = '';
                for (let i = 0; i < 40; i++) {
                    codeStr += Math.random() > 0.5 ? '1' : '0';
                }
                outputEl.innerHTML = `<span class="text-purple">key-[0x${(Math.random() * 0xFFFFFF << 0).toString(16).toUpperCase()}]:</span> ${codeStr}`;
                count++;
            }
            if (terminalBody) {
                terminalBody.scrollTop = terminalBody.scrollHeight;
            }
        }, 120);
    }
}

/* ==========================================================================
   NEON GRADIENT PARALLAX BLOBS
   ========================================================================== */
function initParallaxBlobs() {
    const blob1 = document.querySelector('.blob-1');
    const blob2 = document.querySelector('.blob-2');
    const blob3 = document.querySelector('.blob-3');
    
    if (!blob1 || !blob2 || !blob3) return;
    
    document.addEventListener('mousemove', (e) => {
        // Calculate offset multiplier
        const dx = (e.clientX - window.innerWidth / 2) * 0.04;
        const dy = (e.clientY - window.innerHeight / 2) * 0.04;
        
        // Lerp blob positions to create depth/parallax
        gsap.to(blob1, { x: dx * 0.7, y: dy * 0.7, duration: 1.5, ease: "power2.out" });
        gsap.to(blob2, { x: -dx * 0.9, y: -dy * 0.9, duration: 1.8, ease: "power2.out" });
        gsap.to(blob3, { x: dx * 0.4, y: -dy * 0.4, duration: 2.2, ease: "power2.out" });
    });
}
