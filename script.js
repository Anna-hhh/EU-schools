function setLanguage(lang) {
    if (lang === 'en') {
        window.location.href = 'index.html';
    } else if (lang === 'ka') {
        window.location.href = 'geo.html';
    }
}

// Slider functionality
let autoSlideInterval;

function activate(e) {
    const slider = document.querySelector('.slider');
    const items = document.querySelectorAll('.item');
    if (e.target.matches('.next')) {
        slider.append(items[0]);
        resetAutoSlide();
    }
    if (e.target.matches('.prev')) {
        slider.prepend(items[items.length - 1]);
        resetAutoSlide();
    }
}

function autoSlide() {
    const slider = document.querySelector('.slider');
    const items = document.querySelectorAll('.item');
    slider.append(items[0]);
}

function resetAutoSlide() {
    clearInterval(autoSlideInterval);
    autoSlideInterval = setInterval(autoSlide, 5000);
}

document.addEventListener('click', activate, false);

// Turn vertical wheel into horizontal scroll while viewing the info cards
function setupHorizontalScroll() {
    const container = document.getElementById('horizontalScroll');
    const main = document.querySelector('main:not(.slider-main)');
    if (!container || !main) return;

    let pointerOverCards = false;
    container.addEventListener('mouseenter', () => {
        pointerOverCards = true;
    });
    container.addEventListener('mouseleave', () => {
        pointerOverCards = false;
    });

    function isInCardsSection() {
        const rect = main.getBoundingClientRect();
        const visible =
            Math.min(rect.bottom, window.innerHeight) - Math.max(rect.top, 0);
        const ratio = visible / rect.height;
        return rect.top <= 100 && rect.bottom > 0 && ratio >= 0.25;
    }

    window.addEventListener(
        'wheel',
        (e) => {
            // Let trackpads use native horizontal swipe
            if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

            if (!pointerOverCards && !isInCardsSection()) return;

            const scrollLeft = container.scrollLeft;
            const maxScroll = Math.max(0, container.scrollWidth - container.clientWidth);
            if (maxScroll <= 0) return;

            if (e.deltaY < 0 && scrollLeft <= 0) return;
            if (e.deltaY > 0 && scrollLeft >= maxScroll - 1) return;

            e.preventDefault();
            container.scrollLeft += e.deltaY * 2;
        },
        { passive: false }
    );
}

function setupScrollAnimation() {
    const main = document.querySelector('main:not(.slider-main)');
    if (!main) return;

    const observer = new IntersectionObserver(
        (entries) => {
            if (entries[0].isIntersecting) {
                main.classList.add('visible');
                observer.disconnect();
            }
        },
        { threshold: 0.1 }
    );
    observer.observe(main);
}

document.addEventListener('DOMContentLoaded', function () {
    autoSlideInterval = setInterval(autoSlide, 5000);
    setupScrollSpy();
    setupHorizontalScroll();
    setupScrollAnimation();
    setupSpotlightFade();
});

function setupScrollSpy() {
    const sections = document.querySelectorAll('main:not(.slider-main) h2[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    const footerLinks = document.querySelectorAll('.footer-section a[href^="#"]');
    const container = document.getElementById('horizontalScroll');
    const main = document.querySelector('main:not(.slider-main)');

    [...navLinks, ...footerLinks].forEach((link) => {
        link.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            if (!href || !href.startsWith('#')) return;

            e.preventDefault();
            const targetElement = document.getElementById(href.substring(1));
            if (!targetElement) return;

            const card = targetElement.closest('.scroll-card');
            if (card && container) {
                container.scrollTo({
                    left: card.offsetLeft - 50,
                    behavior: 'smooth',
                });
            }

            if (main) {
                window.scrollTo({
                    top: main.offsetTop - 100,
                    behavior: 'smooth',
                });
            }
        });
    });

    if (!sections.length || !navLinks.length) return;

    const spyObserver = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const id = entry.target.getAttribute('id');
                navLinks.forEach((link) => {
                    link.classList.toggle('active', link.getAttribute('href') === '#' + id);
                });
            });
        },
        { root: null, rootMargin: '-40% 0px -40% 0px', threshold: 0 }
    );

    sections.forEach((section) => spyObserver.observe(section));
}

function setupSpotlightFade() {
    const sections = document.querySelectorAll('.fade-section');

    sections.forEach((section) => {
        const bgUrl = section.getAttribute('data-bg');
        const bgElement = section.querySelector('.spotlight-bg');
        if (bgUrl && bgElement) {
            bgElement.style.backgroundImage = `url('${bgUrl}')`;
        }
    });

    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach((entry) => {
                const section = entry.target;
                if (entry.isIntersecting) {
                    section.classList.add('visible');
                    section.classList.remove('fade-out');
                } else {
                    section.classList.remove('visible');
                    section.classList.add('fade-out');
                }
            });
        },
        { threshold: 0.15, rootMargin: '0px 0px -5% 0px' }
    );

    sections.forEach((section) => observer.observe(section));
}
