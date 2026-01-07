document.addEventListener('DOMContentLoaded', () => {
    
    const body = document.body;
    const menuToggle = document.getElementById('menu-toggle');
    const navGlass = document.querySelector('.nav-glass');
    
    if (menuToggle && navGlass) {
        menuToggle.addEventListener('click', (e) => {
            e.stopPropagation();
            navGlass.classList.toggle('active');
            menuToggle.classList.toggle('active');
        });

        document.addEventListener('click', (e) => {
            if (navGlass.classList.contains('active') && !navGlass.contains(e.target) && !menuToggle.contains(e.target)) {
                navGlass.classList.remove('active');
                menuToggle.classList.remove('active');
            }
        });

        navGlass.querySelectorAll('a').forEach(link => {
            link.addEventListener('click', () => {
                navGlass.classList.remove('active');
                menuToggle.classList.remove('active');
            });
        });
    }

    const loader = document.getElementById('preloader');
    const txt = document.querySelector('.loader-percent');
    const line = document.querySelector('.loader-line::after');
    let percent = 0;
    
    const finishLoad = () => {
        if(loader) {
            loader.style.opacity = '0';
            setTimeout(() => {
                loader.style.display = 'none';
                revealIntro(); 
            }, 600);
        }
    };

    const updateLoader = () => {
        percent += (100 - percent) * 0.1;
        if(txt) txt.textContent = Math.floor(percent) + '%';
        if(line) line.style.transform = `translateX(${percent - 100}%)`;

        if (percent > 99) finishLoad();
        else requestAnimationFrame(updateLoader);
    };
    updateLoader();

    let lenis;
    if (typeof Lenis !== 'undefined') {
        lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            smooth: true
        });

        lenis.on('scroll', (e) => {
            const header = document.querySelector('header');
            if(header) {
                if(e.direction === 1 && e.scroll > 100) header.classList.add('hide');
                else header.classList.remove('hide');
            }
        });

        function raf(time) {
            lenis.raf(time);
            requestAnimationFrame(raf);
        }
        requestAnimationFrame(raf);
    }

    const revealIntro = () => {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 }); 

        document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
    };

    const showMoreBtn = document.getElementById('show-more-btn');
    if (showMoreBtn) {
        showMoreBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const hiddenProjects = document.querySelectorAll('.hidden-project');
            const btnTextSpan = showMoreBtn.querySelector('.btn-text');
            const isExpanded = showMoreBtn.classList.contains('expanded');
            
            if (!isExpanded) {
                hiddenProjects.forEach(proj => {
                    proj.style.display = 'block';
                    setTimeout(() => { proj.style.opacity = '1'; }, 50);
                });
                if (btnTextSpan) btnTextSpan.textContent = "Свернуть";
                showMoreBtn.classList.add('expanded');
            } else {
                hiddenProjects.forEach(proj => {
                    proj.style.display = 'none';
                });
                if (btnTextSpan) btnTextSpan.textContent = "Показать еще";
                showMoreBtn.classList.remove('expanded');
                if(lenis) lenis.scrollTo('#projects', {offset: -50});
            }
        });
    }

    if (!document.getElementById('video-modal')) {
        const modalHTML = `
            <div id="video-modal" class="video-modal">
                <div class="modal-backdrop"></div>
                <div class="modal-content">
                    <video id="fullscreen-video" controls playsinline></video>
                    <button id="close-modal-btn" aria-label="Close">✕</button>
                </div>
            </div>
        `;
        document.body.insertAdjacentHTML('beforeend', modalHTML);
    }

    const modal = document.getElementById('video-modal');
    const fullVideo = document.getElementById('fullscreen-video');
    const closeBtn = document.getElementById('close-modal-btn');
    const backdrop = document.querySelector('.modal-backdrop');
    const isMobile = window.innerWidth < 768;

    document.querySelectorAll('.project-card').forEach((card) => {
        const videoSrc = card.getAttribute('data-video');
        const previewVideo = card.querySelector('.proj-video');

        if (videoSrc) {
            if (previewVideo) {
                previewVideo.src = videoSrc;
                if (!isMobile) {
                    card.addEventListener('mouseenter', () => previewVideo.play().catch(()=>{}));
                    card.addEventListener('mouseleave', () => previewVideo.pause());
                }
            }

            card.addEventListener('click', (e) => {
                e.preventDefault();
                fullVideo.src = videoSrc;
                modal.classList.add('active');
                fullVideo.play();
            });
        }
    });

    function closeModal() {
        modal.classList.remove('active');
        fullVideo.pause();
        fullVideo.src = "";
    }

    closeBtn.addEventListener('click', closeModal);
    backdrop.addEventListener('click', closeModal);
});