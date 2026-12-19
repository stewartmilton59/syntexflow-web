(() => {
  const header = document.querySelector('.site-header');
  const menuToggle = document.querySelector('.menu-toggle');
  const navLinks = document.querySelector('.nav-links');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  // Header scroll state
  const syncHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 10);
  };
  syncHeader();
  window.addEventListener('scroll', syncHeader, { passive: true });

  // Mobile navigation
  const setMenu = (open) => {
    if (!menuToggle || !navLinks) return;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    navLinks.classList.toggle('is-open', open);
    document.body.classList.toggle('nav-open', open);
  };

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      setMenu(!isOpen);
    });

    navLinks.addEventListener('click', (event) => {
      const link = event.target.closest('a');
      if (link) setMenu(false);
    });

    document.addEventListener('click', (event) => {
      const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
      if (!isOpen) return;
      if (header && !header.contains(event.target)) setMenu(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') setMenu(false);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 800) setMenu(false);
    });
  }

  // Reveal on scroll
  const revealTargets = Array.from(document.querySelectorAll('[data-reveal]'));
  const showAll = () => revealTargets.forEach((el) => el.classList.add('is-visible'));

  if (revealTargets.length) {
    if (prefersReducedMotion.matches || !('IntersectionObserver' in window)) {
      showAll();
    } else {
      revealTargets.forEach((el) => el.classList.add('will-reveal'));
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
      );
      revealTargets.forEach((el) => observer.observe(el));
    }
  }

  // Footer year
  const year = document.querySelector('#year');
  if (year) year.textContent = new Date().getFullYear();

  // Contact form -> mailto with validation
  const form = document.querySelector('#contact-form');
  const message = document.querySelector('#form-message');

  const setMessage = (text, type) => {
    if (!message) return;
    message.textContent = text;
    message.classList.remove('is-error', 'is-success');
    if (type) message.classList.add(type);
  };

  const clearFieldError = (field) => field.classList.remove('has-error');

  if (form) {
    form.querySelectorAll('input, select').forEach((field) => {
      field.addEventListener('input', () => clearFieldError(field));
      field.addEventListener('change', () => clearFieldError(field));
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();

      const nameField = form.querySelector('#contact-name');
      const emailField = form.querySelector('#contact-email');
      const interestField = form.querySelector('#contact-interest');

      const name = nameField.value.trim();
      const email = emailField.value.trim();
      const interest = interestField.value;

      [nameField, emailField, interestField].forEach(clearFieldError);

      if (!name) {
        nameField.classList.add('has-error');
        nameField.focus();
        setMessage('Please enter your name so we know how to address you.', 'is-error');
        return;
      }

      const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!email || !emailOk) {
        emailField.classList.add('has-error');
        emailField.focus();
        setMessage('Please enter a valid work email address.', 'is-error');
        return;
      }

      if (!interest) {
        interestField.classList.add('has-error');
        interestField.focus();
        setMessage('Please select what we can help you with.', 'is-error');
        return;
      }

      const subject = encodeURIComponent(`Project enquiry: ${interest}`);
      const body = encodeURIComponent(
        `Hi Syntax Flow Systems,\n\nMy name is ${name} (${email}).\nI'm interested in: ${interest}.\n\nA bit about what I need:\n[Add a few details here]\n\nBest regards,\n${name}`
      );

      setMessage('Opening your email app with your message ready to send.', 'is-success');

      // Small delay gives the user feedback before the mail client takes focus.
      window.setTimeout(() => {
        window.location.href = `mailto:syntexflow1@gmail.com?subject=${subject}&body=${body}`;
      }, 150);
    });
  }
})();
