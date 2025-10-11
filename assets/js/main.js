(function () {
  const body = document.body;

  /* =========================
     Hamburger Menu
     ========================= */
  const navToggle = document.querySelector('[data-nav-toggle]');
  const nav = document.querySelector('[data-nav]');
  let lastFocus = null;

  function getFocusableElements(container) {
    return Array.from(
      container.querySelectorAll(
        'a[href], button:not([disabled]), textarea, input, select, details summary, [tabindex]:not([tabindex="-1"])'
      )
    ).filter((el) => !el.hasAttribute('inert') && !el.hasAttribute('disabled'));
  }

  function trapFocus(container, event) {
    const focusable = getFocusableElements(container);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function openNav() {
    if (!nav) return;
    nav.classList.add('is-open');
    navToggle.setAttribute('aria-expanded', 'true');
    const label = navToggle.querySelector('.visually-hidden');
    if (label) {
      label.textContent = 'メニューを閉じる';
    }
    body.setAttribute('data-nav-open', 'true');
    lastFocus = document.activeElement;
    const panel = nav.querySelector('.site-nav__panel');
    const focusable = getFocusableElements(panel);
    if (focusable.length) {
      focusable[0].focus();
    }
    panel.addEventListener('keydown', handleNavKeyDown);
    document.addEventListener('keydown', handleEscapeClose);
  }

  function closeNav() {
    if (!nav) return;
    nav.classList.remove('is-open');
    navToggle.setAttribute('aria-expanded', 'false');
    const label = navToggle.querySelector('.visually-hidden');
    if (label) {
      label.textContent = 'メニューを開く';
    }
    body.removeAttribute('data-nav-open');
    const panel = nav.querySelector('.site-nav__panel');
    panel.removeEventListener('keydown', handleNavKeyDown);
    document.removeEventListener('keydown', handleEscapeClose);
    if (lastFocus) {
      lastFocus.focus();
    }
  }

  function handleNavKeyDown(event) {
    if (event.key === 'Tab') {
      const panel = event.currentTarget;
      trapFocus(panel, event);
    }
  }

  function handleEscapeClose(event) {
    if (event.key === 'Escape') {
      closeNav();
    }
  }

  if (nav && navToggle) {
    navToggle.addEventListener('click', () => {
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      if (expanded) {
        closeNav();
      } else {
        openNav();
      }
    });

    nav.addEventListener('click', (event) => {
      if (event.target === nav) {
        closeNav();
      }
    });
  }

  /* =========================
     Accordion
     ========================= */
  const accordions = document.querySelectorAll('[data-accordion]');

  accordions.forEach((accordion) => {
    const button = accordion.querySelector('[data-accordion-button]');
    const panel = accordion.querySelector('[data-accordion-panel]');
    if (!button || !panel) return;

    const panelId = panel.id || `${button.id || 'accordion'}-panel-${Math.random().toString(36).slice(2, 7)}`;
    panel.id = panelId;
    if (!button.id) {
      button.id = `${panelId}-trigger`;
    }
    button.setAttribute('aria-controls', panelId);
    button.setAttribute('aria-expanded', 'false');
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', button.id);
    panel.hidden = true;

    function toggleAccordion() {
      const expanded = button.getAttribute('aria-expanded') === 'true';
      button.setAttribute('aria-expanded', String(!expanded));
      if (expanded) {
        panel.hidden = true;
        panel.classList.remove('accordion__panel--open');
      } else {
        panel.hidden = false;
        panel.classList.add('accordion__panel--open');
      }
    }

    button.addEventListener('click', toggleAccordion);
    button.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggleAccordion();
      }
    });
  });

  /* =========================
     Mobile CTA Bar
     ========================= */
  const ctaBar = document.querySelector('[data-cta-bar]');
  if (ctaBar) {
    let lastScroll = 0;
    window.addEventListener('scroll', () => {
      const current = window.scrollY;
      if (current > 200 && current > lastScroll) {
        ctaBar.classList.add('is-visible');
      } else if (current < 150) {
        ctaBar.classList.remove('is-visible');
      }
      lastScroll = current;
    });
  }

  /* =========================
     Contact Form Validation
     ========================= */
  const form = document.querySelector('[data-form]');
  if (form) {
    const modal = document.querySelector('[data-modal]');
    const modalClose = modal ? modal.querySelector('[data-modal-close]') : null;

    function showError(input, message) {
      const group = input.closest('.form__group');
      if (!group) return;
      let error = group.querySelector('.form__error');
      if (!error) {
        error = document.createElement('div');
        error.className = 'form__error';
        group.appendChild(error);
      }
      error.textContent = message;
    }

    function clearError(input) {
      const group = input.closest('.form__group');
      if (!group) return;
      const error = group.querySelector('.form__error');
      if (error) {
        error.remove();
      }
    }

    function validateEmail(email) {
      return /\S+@\S+\.\S+/.test(email);
    }

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      let isValid = true;
      const requiredFields = form.querySelectorAll('[data-required]');

      requiredFields.forEach((field) => {
        if (!field.value.trim()) {
          isValid = false;
          showError(field, '必須項目です');
        } else {
          clearError(field);
        }
      });

      const emailField = form.querySelector('[data-type="email"]');
      if (emailField) {
        if (emailField.value && !validateEmail(emailField.value)) {
          isValid = false;
          showError(emailField, 'メールアドレスの形式が正しくありません');
        }
      }

      const consent = form.querySelector('[data-consent]');
      if (consent && !consent.checked) {
        isValid = false;
        showError(consent, '個人情報の取り扱いに同意してください');
      } else if (consent) {
        clearError(consent);
      }

      if (isValid) {
        form.reset();
        if (modal) {
          modal.classList.add('is-visible');
          const closeButton = modalClose || modal.querySelector('button');
          if (closeButton) closeButton.focus();
        } else {
          alert('送信が完了しました。担当者より折り返しご連絡いたします。');
        }
      }
    });

    form.addEventListener('input', (event) => {
      const target = event.target;
      if (target.matches('[data-required], [data-type="email"]')) {
        clearError(target);
      }
    });

    if (modal) {
      function closeModal() {
        modal.classList.remove('is-visible');
        const focusTarget = form.querySelector('button, [type="submit"]');
        if (focusTarget) {
          focusTarget.focus();
        }
      }

      modal.addEventListener('click', (event) => {
        if (event.target === modal) {
          closeModal();
        }
      });

      if (modalClose) {
        modalClose.addEventListener('click', closeModal);
      }

      document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape' && modal.classList.contains('is-visible')) {
          closeModal();
        }
      });
    }
  }
})();