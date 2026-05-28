// Initialize Lucide Icons
lucide.createIcons();

// Register GSAP ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// Cache for transparent preprocessed images
const transparentShoes = {};
const shoeSourcePaths = {
    crimson: 'assets/shoe-crimson.png',
    neon: 'assets/shoe-neon.png',
    volt: 'assets/shoe-volt.png'
};

// State Variables
let currentTheme = 'crimson';
let cartCount = 0;

// Custom Cursor Trail
const cursorGlow = document.getElementById('cursorGlow');
window.addEventListener('mousemove', (e) => {
    gsap.to(cursorGlow, {
        x: e.clientX,
        y: e.clientY,
        duration: 0.5,
        ease: 'power3.out'
    });
});

// Canvas-based White Background Remover (Runtime Processing)
function preprocessImage(src) {
    return new Promise((resolve) => {
        if (transparentShoes[src]) {
            resolve(transparentShoes[src]);
            return;
        }

        const img = new Image();
        img.src = src;
        img.onload = () => {
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);

            try {
                const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
                const data = imgData.data;
                const threshold = 240; // Pixels brighter than 240 in R, G, B are treated as background

                for (let i = 0; i < data.length; i += 4) {
                    const r = data[i];
                    const g = data[i + 1];
                    const b = data[i + 2];

                    if (r > threshold && g > threshold && b > threshold) {
                        const average = (r + g + b) / 3;
                        // Smooth transition alpha at borders
                        const alpha = Math.max(0, (255 - average) / (255 - threshold) * 255);
                        data[i + 3] = Math.min(data[i + 3], alpha);
                    }
                }
                ctx.putImageData(imgData, 0, 0);
                const dataUrl = canvas.toDataURL('image/png');
                transparentShoes[src] = dataUrl;
                resolve(dataUrl);
            } catch (e) {
                // Fallback in case of sandboxed canvas errors (draw original)
                transparentShoes[src] = src;
                resolve(src);
            }
        };
        img.onerror = () => {
            transparentShoes[src] = src;
            resolve(src);
        };
    });
}

// Preload all shoes on startup
async function preloadAssets() {
    const promises = Object.values(shoeSourcePaths).map(path => preprocessImage(path));
    await Promise.all(promises);
    
    // Set initial image sources
    const heroShoeImg = document.getElementById('heroShoe');
    const showcaseShoeImg = document.getElementById('showcaseShoe');
    const customizerShoeImg = document.getElementById('customizerShoe');

    if (heroShoeImg) heroShoeImg.src = transparentShoes[shoeSourcePaths.crimson];
    if (showcaseShoeImg) showcaseShoeImg.src = transparentShoes[shoeSourcePaths.crimson];
    if (customizerShoeImg) customizerShoeImg.src = transparentShoes[shoeSourcePaths.crimson];
    
    // Trigger entrance animation for Hero once loaded
    animateHeroEntrance();
}

// Hero Entrance Animation
function animateHeroEntrance() {
    const tl = gsap.timeline();
    tl.from('.navbar', { y: -50, opacity: 0, duration: 1, ease: 'power4.out' })
      .from('.hero-info .badge', { scale: 0.8, opacity: 0, duration: 0.6, ease: 'back.out(1.7)' }, '-=0.6')
      .from('.hero-title', { y: 60, opacity: 0, duration: 0.8, ease: 'power3.out' }, '-=0.4')
      .from('.hero-description', { y: 30, opacity: 0, duration: 0.8, ease: 'power3.out' }, '-=0.6')
      .from('.hero-specs .spec-item', { y: 20, opacity: 0, stagger: 0.15, duration: 0.6, ease: 'power2.out' }, '-=0.4')
      .from('.hero-actions', { y: 20, opacity: 0, duration: 0.6, ease: 'power2.out' }, '-=0.4')
      .from('.hero-visual .glow-ring, .hero-visual .glow-ring-outer', { scale: 0.5, opacity: 0, duration: 1.5, ease: 'power3.out' }, '-=1')
      .from('#heroShoe', { scale: 0.3, rotate: -45, y: 100, opacity: 0, duration: 1.2, ease: 'back.out(1.2)' }, '-=1.2')
      .from('.scroll-indicator', { opacity: 0, y: -10, duration: 0.6, repeat: -1, yoyo: true, ease: 'sine.inOut' }, '-=0.2');
}

// Mouse Interactive Parallax for Hero Visual
const heroVisual = document.getElementById('heroVisual');
if (heroVisual) {
    heroVisual.addEventListener('mousemove', (e) => {
        const rect = heroVisual.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;
        
        // Normalize coordinates (-0.5 to 0.5)
        const normX = x / rect.width;
        const normY = y / rect.height;

        gsap.to('#heroShoe', {
            x: normX * 45,
            y: normY * 45,
            rotation: -15 + normX * 15,
            duration: 0.8,
            ease: 'power2.out'
        });

        gsap.to('.hero-visual .glow-ring', {
            x: normX * 20,
            y: normY * 20,
            duration: 1,
            ease: 'power2.out'
        });

        gsap.to('.hero-visual .glow-ring-outer', {
            x: normX * -15,
            y: normY * -15,
            duration: 1.2,
            ease: 'power2.out'
        });
    });

    heroVisual.addEventListener('mouseleave', () => {
        gsap.to('#heroShoe', { x: 0, y: 0, rotation: -15, duration: 1.2, ease: 'elastic.out(1, 0.6)' });
        gsap.to('.hero-visual .glow-ring', { x: 0, y: 0, duration: 1.2, ease: 'power3.out' });
        gsap.to('.hero-visual .glow-ring-outer', { x: 0, y: 0, duration: 1.2, ease: 'power3.out' });
    });
}

// Scroll Triggered Showcase Logic
function initScrollTriggerShowcase() {
    // Pin the visual display box
    ScrollTrigger.create({
        trigger: '.scroll-showcase-section',
        start: 'top top',
        end: 'bottom bottom',
        pin: '.pinned-visual',
        pinSpacing: false,
        scrub: true
    });

    const slides = document.querySelectorAll('.scroll-slide');
    const showcaseShoe = document.getElementById('showcaseShoe');
    const sideText = document.getElementById('sideText');

    slides.forEach((slide) => {
        const index = slide.dataset.index;
        const theme = slide.dataset.theme;
        const modelName = slide.dataset.name;
        const sectionTitle = slide.dataset.title;
        const shoeImgSrc = shoeSourcePaths[theme];

        ScrollTrigger.create({
            trigger: slide,
            start: 'top 50%',
            end: 'bottom 50%',
            onEnter: () => updateShowcaseState(theme, shoeImgSrc, modelName, sectionTitle),
            onEnterBack: () => updateShowcaseState(theme, shoeImgSrc, modelName, sectionTitle)
        });
    });
}

function updateShowcaseState(theme, imgUrl, name, title) {
    if (currentTheme === theme) return;
    currentTheme = theme;

    // 1. Update Body Theme Class
    document.body.className = `theme-${theme}`;

    // 2. Animate and swap Shoe
    gsap.timeline()
        .to('#showcaseShoe', { scale: 0.6, opacity: 0, rotation: -40, duration: 0.4, ease: 'power2.in' })
        .call(() => {
            document.getElementById('showcaseShoe').src = transparentShoes[imgUrl];
        })
        .to('#showcaseShoe', { scale: 1, opacity: 1, rotation: -15, duration: 0.6, ease: 'back.out(1.2)' });

    // 3. Animate and swap side giant text
    gsap.timeline()
        .to('#sideText', { opacity: 0, x: -30, duration: 0.3, ease: 'power2.in' })
        .call(() => {
            document.getElementById('sideText').innerText = name;
        })
        .to('#sideText', { opacity: 0.02, x: 0, duration: 0.5, ease: 'power2.out' });

    // 4. Stagger slide card details entering
    const activeSlide = document.querySelector(`.scroll-slide[data-theme="${theme}"]`);
    if (activeSlide) {
        gsap.from(activeSlide.querySelector('.slide-card'), {
            y: 50,
            opacity: 0,
            duration: 0.6,
            ease: 'power3.out'
        });
        gsap.from(activeSlide.querySelectorAll('.slide-list li'), {
            x: -20,
            opacity: 0,
            stagger: 0.1,
            duration: 0.5,
            ease: 'power2.out'
        });
    }
}

// Customizer Logic
const modelBtns = document.querySelectorAll('.model-btn');
const colorBtns = document.querySelectorAll('.color-btn');
const sizeBtns = document.querySelectorAll('.size-btn');
const laceBtns = document.querySelectorAll('.lace-btn');

let customizerState = {
    model: 'crimson',
    color: '#ff3366',
    lace: 'standard',
    size: '9',
    price: '$220'
};

// 1. Model Switching
modelBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        modelBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const model = btn.dataset.model;
        const name = btn.dataset.name;
        const price = btn.dataset.price;
        const imgSrc = shoeSourcePaths[model];

        customizerState.model = model;
        customizerState.price = price;

        // Update view specs
        document.getElementById('customizerPrice').innerText = price;
        document.getElementById('customizerModelName').innerText = name;

        // Transition shoe image
        gsap.timeline()
            .to('#customizerShoe', { scale: 0.7, opacity: 0, rotation: -30, duration: 0.3, ease: 'power2.in' })
            .call(() => {
                document.getElementById('customizerShoe').src = transparentShoes[imgSrc];
            })
            .to('#customizerShoe', { scale: 1, opacity: 1, rotation: -15, duration: 0.5, ease: 'back.out(1.2)' });
        
        // Sync theme glow
        updateCustomizerGlow();
    });
});

// 2. Accent Color Customization
colorBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        colorBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const color = btn.dataset.color;
        customizerState.color = color;

        // Update accent color variables locally in customizer preview
        const previewGlow = document.getElementById('previewGlow');
        const customizerShoe = document.getElementById('customizerShoe');
        
        gsap.to(previewGlow, {
            background: `radial-gradient(circle, ${color}33 0%, ${color}00 70%)`,
            duration: 0.5
        });

        // Add filter to shoe to tint its shadow/glow
        gsap.to(customizerShoe, {
            filter: `drop-shadow(0 20px 30px ${color}33) drop-shadow(0 10px 10px rgba(0,0,0,0.5))`,
            duration: 0.5
        });
    });
});

// 3. Lace switching
laceBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        laceBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        customizerState.lace = btn.dataset.lace;
        
        // Little bounce interaction on shoe to show change
        gsap.to('#customizerShoe', {
            scale: 1.05,
            duration: 0.15,
            yoyo: true,
            repeat: 1,
            ease: 'sine.inOut'
        });
    });
});

// 4. Size selection
sizeBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        sizeBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        customizerState.size = btn.innerText;
    });
});

function updateCustomizerGlow() {
    let color = '#ff3366'; // crimson
    if (customizerState.model === 'neon') color = '#00f3ff'; // neon
    if (customizerState.model === 'volt') color = '#39ff14'; // volt

    // Align active color palette button
    colorBtns.forEach(btn => {
        if (btn.dataset.color === color) {
            btn.click();
        }
    });
}

// Add to Cart Micro-Interaction
const addToCartBtn = document.getElementById('addToCartBtn');
const cartBtn = document.getElementById('cartBtn');
const cartCountElem = document.getElementById('cartCount');

if (addToCartBtn) {
    addToCartBtn.addEventListener('click', () => {
        const shoeImg = document.getElementById('customizerShoe');
        const startRect = shoeImg.getBoundingClientRect();
        const endRect = cartBtn.getBoundingClientRect();

        // 1. Create a flying duplicate shoe image
        const flyingShoe = document.createElement('img');
        flyingShoe.src = shoeImg.src;
        flyingShoe.className = 'flying-shoe';
        
        // Initial coordinates (centered on customizer shoe)
        flyingShoe.style.left = `${startRect.left + startRect.width / 2 - 30}px`;
        flyingShoe.style.top = `${startRect.top + startRect.height / 2 - 30}px`;
        
        document.body.appendChild(flyingShoe);

        // 2. Animate parabolic arc path to cart
        const controlX = (startRect.left + endRect.left) / 2;
        const controlY = Math.min(startRect.top, endRect.top) - 150; // Arc apex

        // Staged Bezier Path Animation
        const tl = gsap.timeline({
            onComplete: () => {
                flyingShoe.remove();
                
                // Increment Cart
                cartCount++;
                cartCountElem.innerText = cartCount;

                // Jiggle Cart Icon
                cartBtn.classList.remove('cart-shake');
                void cartBtn.offsetWidth; // Trigger reflow
                cartBtn.classList.add('cart-shake');

                // Stagger flash count scale
                gsap.timeline()
                    .to(cartCountElem, { scale: 1.4, duration: 0.15 })
                    .to(cartCountElem, { scale: 1, duration: 0.25, ease: 'back.out(2)' });
            }
        });

        tl.to(flyingShoe, {
            scale: 0.15,
            rotation: 180,
            duration: 0.8,
            ease: 'power2.inOut',
            // Simple parabolic math simulated via multi-axis easing
            x: endRect.left - startRect.left - startRect.width / 2 + 15,
            y: endRect.top - startRect.top - startRect.height / 2 + 15
        });
    });
}

// Kick off preloading and trigger animations
preloadAssets().then(() => {
    initScrollTriggerShowcase();
});
