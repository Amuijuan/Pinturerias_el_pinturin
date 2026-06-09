document.addEventListener('DOMContentLoaded', () => {

  // ==========================================
  // 1. MOBILE MENU TOGGLE
  // ==========================================
  const menuToggle = document.getElementById('menu-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav-link');

  if (menuToggle && navMenu) {
    menuToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
      menuToggle.classList.toggle('active');
    });

    // Close menu when clicking a link
    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
        menuToggle.classList.remove('active');
      });
    });
  }

  // Active link highlight on scroll
  const sections = document.querySelectorAll('section');
  window.addEventListener('scroll', () => {
    let current = '';
    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.clientHeight;
      if (window.scrollY >= (sectionTop - 150)) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href').slice(1) === current) {
        link.classList.add('active');
      }
    });
  });


  // ==========================================
  // 2. COLOR SIMULATOR
  // ==========================================
  const swatches = document.querySelectorAll('.color-swatch');
  const applyTargetSelect = document.getElementById('apply-target');
  const resetRoomBtn = document.getElementById('reset-room');
  
  // Info display
  const activeColorPreview = document.getElementById('active-color-preview');
  const activeColorName = document.getElementById('active-color-name');
  const activeColorCode = document.getElementById('active-color-code');

  // SVG Elements to paint
  const mainWallSvg = document.getElementById('main-wall');
  const accentWallSvg = document.getElementById('accent-wall');
  const sofaSvg = document.getElementById('sofa');
  const cushionsSvg = [document.getElementById('cushion-1'), document.getElementById('cushion-2')];

  // Default Colors mapping
  const defaults = {
    'main-wall': '#4ab6ff',
    'accent-wall': '#e0e0e0',
    'sofa': '#f5c1e5',
    'cushions': '#ffbe4a'
  };

  // Set initial active state in swatch list (Azul Cielo #4ab6ff)
  swatches.forEach(swatch => {
    if (swatch.dataset.color === defaults['main-wall']) {
      swatch.classList.add('active');
    }
  });

  // Click Swatch Handler
  swatches.forEach(swatch => {
    swatch.addEventListener('click', () => {
      // 1. Remove active state from all swatches
      swatches.forEach(s => s.classList.remove('active'));
      // 2. Set current active swatch
      swatch.classList.add('active');

      const color = swatch.dataset.color;
      const name = swatch.getAttribute('title');
      const target = applyTargetSelect.value;

      // 3. Update Palette Display Info
      if (activeColorPreview) activeColorPreview.style.backgroundColor = color;
      if (activeColorName) activeColorName.textContent = name;
      if (activeColorCode) activeColorCode.textContent = color.toUpperCase();

      // 4. Update SVG elements based on selected target
      applyColorToTarget(target, color);
    });
  });

  function applyColorToTarget(target, color) {
    if (target === 'main-wall' && mainWallSvg) {
      mainWallSvg.setAttribute('fill', color);
    } else if (target === 'accent-wall' && accentWallSvg) {
      accentWallSvg.setAttribute('fill', color);
    } else if (target === 'sofa' && sofaSvg) {
      sofaSvg.setAttribute('fill', color);
      // Armrests match sofa color
      const sofaGroup = document.getElementById('sofa-group');
      if (sofaGroup) {
        // Sofa backrest and armrests share sofa fill attribute in our custom layout
        const armrests = sofaGroup.querySelectorAll('rect[opacity="0.9"], rect[opacity="0.95"]');
        armrests.forEach(arm => arm.setAttribute('fill', color));
      }
    } else if (target === 'cushions') {
      cushionsSvg.forEach(cushion => {
        if (cushion) cushion.setAttribute('fill', color);
      });
    }
  }

  // Reset Room Button
  if (resetRoomBtn) {
    resetRoomBtn.addEventListener('click', () => {
      // Reset SVG Fills
      applyColorToTarget('main-wall', defaults['main-wall']);
      applyColorToTarget('accent-wall', defaults['accent-wall']);
      applyColorToTarget('sofa', defaults['sofa']);
      applyColorToTarget('cushions', defaults['cushions']);

      // Reset Swatch Selection Class
      swatches.forEach(swatch => {
        swatch.classList.remove('active');
        if (swatch.dataset.color === defaults['main-wall']) {
          swatch.classList.add('active');
        }
      });

      // Reset info display
      if (activeColorPreview) activeColorPreview.style.backgroundColor = defaults['main-wall'];
      if (activeColorName) activeColorName.textContent = 'Azul Cielo';
      if (activeColorCode) activeColorCode.textContent = defaults['main-wall'].toUpperCase();
      
      applyTargetSelect.value = 'main-wall';
    });
  }


  // ==========================================
  // 3. LEAD REGISTRATION FORM VALIDATION
  // ==========================================
  const leadForm = document.getElementById('lead-form');
  const fullNameInput = document.getElementById('full-name');
  const emailInput = document.getElementById('email');
  const projectTypeSelect = document.getElementById('project-type');
  const btnSubmit = document.getElementById('btn-submit');
  const submitText = btnSubmit ? btnSubmit.querySelector('.btn-text') : null;
  const loadingSpinner = btnSubmit ? btnSubmit.querySelector('.loading-spinner') : null;

  // Success view elements
  const successMessage = document.getElementById('success-message');
  const successUserName = document.getElementById('success-user-name');
  const successUserEmail = document.getElementById('success-user-email');
  const btnResetForm = document.getElementById('btn-reset-form');

  // Input listeners to clear errors on typing
  if (fullNameInput) {
    fullNameInput.addEventListener('input', () => {
      clearError(fullNameInput);
    });
  }

  if (emailInput) {
    emailInput.addEventListener('input', () => {
      clearError(emailInput);
    });
  }

  if (projectTypeSelect) {
    projectTypeSelect.addEventListener('change', () => {
      clearError(projectTypeSelect);
    });
  }

  function showError(inputElement) {
    const group = inputElement.closest('.form-group');
    if (group) {
      group.classList.add('error');
    }
  }

  function clearError(inputElement) {
    const group = inputElement.closest('.form-group');
    if (group) {
      group.classList.remove('error');
    }
  }

  function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  }

  if (leadForm) {
    leadForm.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;

      // 1. Validate Full Name
      const nameVal = fullNameInput.value.trim();
      if (nameVal.length < 3) {
        showError(fullNameInput);
        const errSpan = document.getElementById('name-error');
        if (nameVal.length === 0) {
          errSpan.textContent = 'El nombre es requerido';
        } else {
          errSpan.textContent = 'El nombre debe tener al menos 3 letras';
        }
        isValid = false;
      } else {
        clearError(fullNameInput);
      }

      // 2. Validate Email
      const emailVal = emailInput.value.trim();
      if (!validateEmail(emailVal)) {
        showError(emailInput);
        const errSpan = document.getElementById('email-error');
        if (emailVal.length === 0) {
          errSpan.textContent = 'El correo electrónico es requerido';
        } else {
          errSpan.textContent = 'Introduce un correo electrónico válido';
        }
        isValid = false;
      } else {
        clearError(emailInput);
      }

      // 3. Validate Project Selection
      const projectVal = projectTypeSelect.value;
      if (!projectVal) {
        showError(projectTypeSelect);
        isValid = false;
      } else {
        clearError(projectTypeSelect);
      }

      // 4. Form Submit Simulation
      if (isValid) {
        // Disable button & show spinner
        btnSubmit.disabled = true;
        if (submitText) submitText.classList.add('hidden');
        if (loadingSpinner) loadingSpinner.classList.remove('hidden');

        // Simulate API post (1.5 seconds)
        setTimeout(() => {
          // Success! Update view
          if (leadForm) leadForm.classList.add('hidden');
          if (successMessage) successMessage.classList.remove('hidden');

          // Dynamically fill success content
          if (successUserName) successUserName.textContent = nameVal;
          if (successUserEmail) successUserEmail.textContent = emailVal;

          // Scroll user slightly to show the confirmation cleanly
          const contactSection = document.getElementById('contacto');
          if (contactSection) {
            contactSection.scrollIntoView({ behavior: 'smooth' });
          }
        }, 1500);
      }
    });
  }

  // Reset Form Handler
  if (btnResetForm) {
    btnResetForm.addEventListener('click', () => {
      // Reset Inputs
      if (leadForm) {
        leadForm.reset();
        leadForm.classList.remove('hidden');
      }
      
      if (successMessage) successMessage.classList.add('hidden');
      
      // Reset Submit Button State
      if (btnSubmit) btnSubmit.disabled = false;
      if (submitText) submitText.classList.remove('hidden');
      if (loadingSpinner) loadingSpinner.classList.add('hidden');

      // Clear errors
      if (fullNameInput) clearError(fullNameInput);
      if (emailInput) clearError(emailInput);
      if (projectTypeSelect) clearError(projectTypeSelect);
    });
  }

});
