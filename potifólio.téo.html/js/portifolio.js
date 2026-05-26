// Menu Hamburguer - APENAS MOBILE
const hamburgerBtn = document.getElementById('hamburgerBtn');
const mobileNav = document.getElementById('mobileNav');
const menuOverlay = document.getElementById('menuOverlay');

// Só executa se os elementos existirem (apenas no mobile)
if (hamburgerBtn && mobileNav && menuOverlay) {
    function toggleMenu() {
        const isExpanded = hamburgerBtn.getAttribute('aria-expanded') === 'true';
        
        hamburgerBtn.classList.toggle('active');
        mobileNav.classList.toggle('open');
        menuOverlay.classList.toggle('active');
        
        hamburgerBtn.setAttribute('aria-expanded', !isExpanded);
        mobileNav.setAttribute('aria-hidden', isExpanded);
        
        if (!isExpanded) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
    }

    function closeMenu() {
        hamburgerBtn.classList.remove('active');
        mobileNav.classList.remove('open');
        menuOverlay.classList.remove('active');
        hamburgerBtn.setAttribute('aria-expanded', 'false');
        mobileNav.setAttribute('aria-hidden', 'true');
        document.body.style.overflow = '';
    }

    hamburgerBtn.addEventListener('click', toggleMenu);
    menuOverlay.addEventListener('click', closeMenu);

    document.querySelectorAll('.mobile-nav-links a').forEach(link => {
        link.addEventListener('click', (e) => {
            closeMenu();
            
            const hash = link.getAttribute('href');
            if(hash && hash.startsWith('#')) {
                e.preventDefault();
                const target = document.querySelector(hash);
                if(target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
            }
        });
    });

    document.addEventListener('keydown', function(e) {
        if(e.key === 'Escape' && mobileNav.classList.contains('open')) {
            closeMenu();
        }
    });
}

// Simulador de eficiência
const hectaresSlider = document.getElementById('hectares');
const areaValue = document.getElementById('areaValue');
const tempoTradSpan = document.getElementById('tempoTrad');
const tempoDroneSpan = document.getElementById('tempoDrone');
const economiaSpan = document.getElementById('economia');
const economiaHorasSpan = document.getElementById('economiaHoras');

const TRAD_HA_H = 5.2;
const DRONE_HA_H = 9.8;

function updateSimulator() {
    let hectares = parseFloat(hectaresSlider.value);
    areaValue.innerText = hectares;

    let tempoTrad = (hectares / TRAD_HA_H).toFixed(1);
    let tempoDrone = (hectares / DRONE_HA_H).toFixed(1);
    
    tempoTradSpan.innerText = tempoTrad;
    tempoDroneSpan.innerText = tempoDrone;

    let horasEconomizadas = (hectares / TRAD_HA_H) - (hectares / DRONE_HA_H);
    economiaHorasSpan.innerText = horasEconomizadas.toFixed(1);
    
    let reducaoRecursos = Math.min(85, 55 + (hectares / 300) * 30).toFixed(0);
    economiaSpan.innerText = `-${reducaoRecursos}%`;
    if(hectares > 100) {
        economiaSpan.innerText = `-${(parseInt(reducaoRecursos) + 5)}%`;
    }
}

if(hectaresSlider) {
    hectaresSlider.addEventListener('input', updateSimulator);
    updateSimulator();
}

// Scroll suave para links desktop e mobile
document.querySelectorAll('.nav-links a, .btn-primary, .btn-outline, .mobile-nav-links a').forEach(anchor => {
    anchor.addEventListener('click', function(e) {
        const hash = this.getAttribute('href');
        if(hash && hash.startsWith('#')) {
            e.preventDefault();
            const target = document.querySelector(hash);
            if(target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        }
    });
});

// Tratamento de erro do vídeo
const video = document.querySelector('.bg-video');
if(video) {
    video.addEventListener('error', function() {
        console.log("Vídeo não carregou, mantendo overlay escuro");
        this.style.display = 'none';
    });
}