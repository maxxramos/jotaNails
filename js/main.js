/* ═══════════════════════════════════════════════════════════
   JOTA NAILS — Main JS
   ═══════════════════════════════════════════════════════════ */

document.addEventListener('DOMContentLoaded', () => {

  // ── Inicializar Lucide Icons ──────────────────────────────
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }

  // ── Referencias DOM ────────────────────────────────────────
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const navMenu   = document.getElementById('navMenu');
  const navLinks  = navMenu.querySelectorAll('a');
  const fadeEls   = document.querySelectorAll('.fade-in');

  // ──────────────────────────────────────────────────────────
  // 1. NAVBAR — sticky scroll effect
  // ──────────────────────────────────────────────────────────
  function handleNavbarScroll() {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }

  window.addEventListener('scroll', handleNavbarScroll, { passive: true });
  handleNavbarScroll();

  // ──────────────────────────────────────────────────────────
  // 2. MOBILE MENU — hamburger toggle
  // ──────────────────────────────────────────────────────────
  function openMenu() {
    hamburger.classList.add('open');
    navMenu.classList.add('open');
    hamburger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    hamburger.classList.remove('open');
    navMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
  }

  hamburger.addEventListener('click', () => {
    hamburger.classList.contains('open') ? closeMenu() : openMenu();
  });

  navLinks.forEach(link => link.addEventListener('click', closeMenu));

  document.addEventListener('click', (e) => {
    if (
      navMenu.classList.contains('open') &&
      !navMenu.contains(e.target) &&
      !hamburger.contains(e.target)
    ) {
      closeMenu();
    }
  });

  // ──────────────────────────────────────────────────────────
  // 3. SMOOTH SCROLL (fallback for older browsers)
  // ──────────────────────────────────────────────────────────
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const top = target.getBoundingClientRect().top + window.scrollY - navbar.offsetHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  // ──────────────────────────────────────────────────────────
  // 4. SERVICE MODALS
  // ──────────────────────────────────────────────────────────
  const serviceCards = document.querySelectorAll('.service-card[data-service]');
  const modalOverlays = document.querySelectorAll('.modal-overlay');

  function openModal(serviceId) {
    const overlay = document.getElementById('modal-' + serviceId);
    if (!overlay) return;
    overlay.classList.add('open');
    document.body.classList.add('modal-open');
    // Focus the close button for accessibility
    const closeBtn = overlay.querySelector('.modal__close');
    if (closeBtn) {
      setTimeout(() => closeBtn.focus(), 50);
    }
  }

  function closeModal(overlay) {
    overlay.classList.remove('open');
    // Only remove modal-open if no other modals are open
    const anyOpen = Array.from(modalOverlays).some(m => m.classList.contains('open'));
    if (!anyOpen) {
      document.body.classList.remove('modal-open');
      document.body.style.overflow = '';
    }
  }

  function closeAllModals() {
    modalOverlays.forEach(overlay => overlay.classList.remove('open'));
    document.body.classList.remove('modal-open');
    document.body.style.overflow = '';
  }

  // Open modal on card click or Enter/Space keypress
  serviceCards.forEach(card => {
    card.addEventListener('click', () => {
      openModal(card.dataset.service);
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        openModal(card.dataset.service);
      }
    });
  });

  // Close modal on overlay click (outside modal box)
  modalOverlays.forEach(overlay => {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeModal(overlay);
      }
    });

    // Close button inside modal
    const closeBtn = overlay.querySelector('.modal__close');
    if (closeBtn) {
      closeBtn.addEventListener('click', () => closeModal(overlay));
    }
  });

  // Close modal on ESC key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const openOverlay = Array.from(modalOverlays).find(m => m.classList.contains('open'));
      if (openOverlay) closeModal(openOverlay);
    }
  });

  // ──────────────────────────────────────────────────────────
  // 5. GALLERY CAROUSEL — single slide, dots, autoplay, swipe
  // ──────────────────────────────────────────────────────────
  const galleryCarouselEl = document.getElementById('galleryCarousel');
  const galleryTrack      = document.getElementById('galleryTrack');
  const gallerySlides     = galleryTrack ? galleryTrack.querySelectorAll('.gallery-slide') : [];
  const totalGallery      = gallerySlides.length;
  const galleryDots       = document.querySelectorAll('.gallery-carousel__dot');
  let galleryIndex        = 0;
  let galleryAutoplay     = null;

  function goToGallery(index) {
    galleryIndex = ((index % totalGallery) + totalGallery) % totalGallery;
    galleryTrack.style.transform = `translateX(-${galleryIndex * 100}%)`;
    galleryDots.forEach((dot, i) => dot.classList.toggle('active', i === galleryIndex));
  }

  if (galleryTrack && totalGallery > 0) {

    const prevBtn = document.getElementById('galleryPrev');
    const nextBtn = document.getElementById('galleryNext');

    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        goToGallery(galleryIndex - 1);
        resetGalleryAutoplay();
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        goToGallery(galleryIndex + 1);
        resetGalleryAutoplay();
      });
    }

    galleryDots.forEach((dot, i) => {
      dot.addEventListener('click', () => {
        goToGallery(i);
        resetGalleryAutoplay();
      });
    });

    // Touch / swipe support
    let galleryTouchStartX = 0;

    galleryTrack.addEventListener('touchstart', (e) => {
      galleryTouchStartX = e.touches[0].clientX;
    }, { passive: true });

    galleryTrack.addEventListener('touchend', (e) => {
      const delta = galleryTouchStartX - e.changedTouches[0].clientX;
      if (Math.abs(delta) > 50) {
        delta > 0 ? goToGallery(galleryIndex + 1) : goToGallery(galleryIndex - 1);
        resetGalleryAutoplay();
      }
    }, { passive: true });

    function startGalleryAutoplay() {
      stopGalleryAutoplay();
      galleryAutoplay = setInterval(() => goToGallery(galleryIndex + 1), 4500);
    }

    function stopGalleryAutoplay()  { clearInterval(galleryAutoplay); }
    function resetGalleryAutoplay() { startGalleryAutoplay(); }

    if (galleryCarouselEl) {
      galleryCarouselEl.addEventListener('mouseenter', stopGalleryAutoplay);
      galleryCarouselEl.addEventListener('mouseleave', startGalleryAutoplay);
    }

    goToGallery(0);
    startGalleryAutoplay();
  }

  // ──────────────────────────────────────────────────────────
  // 6. FADE-IN on scroll — IntersectionObserver
  // ──────────────────────────────────────────────────────────
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
  );

  fadeEls.forEach((el, i) => {
    el.style.transitionDelay = `${i * 0.05}s`;
    observer.observe(el);
  });

});
