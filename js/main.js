// Hero title drop-in — each letter falls from above, plays once on load
(function () {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var heroTitle = document.querySelector('.hero-title');
  if (!heroTitle) return;

  var gradientEl = heroTitle.querySelector('.gradient-text');
  if (!gradientEl) return;

  var line1 = '';
  for (var i = 0; i < heroTitle.childNodes.length; i++) {
    var n = heroTitle.childNodes[i];
    if (n.nodeType === 3 && n.textContent.trim()) {
      line1 = n.textContent.trim();
      break;
    }
  }
  var line2 = gradientEl.textContent.trim();
  if (!line1 || !line2) return;

  var stagger = 35;

  var frag = document.createDocumentFragment();
  var chars = [];

  for (var c = 0; c < line1.length; c++) {
    var charSpan = document.createElement('span');
    charSpan.className = 'tw-char';
    // Non-breaking space so inline-block spans preserve word spacing
    charSpan.textContent = line1[c] === ' ' ? ' ' : line1[c];
    chars.push(charSpan);
    frag.appendChild(charSpan);
  }

  frag.appendChild(document.createElement('br'));

  var gradientSpan = document.createElement('span');
  gradientSpan.className = 'gradient-text';
  gradientSpan.textContent = line2;
  gradientSpan.style.opacity = '0';
  gradientSpan.style.transform = 'translateY(-14px)';
  gradientSpan.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
  frag.appendChild(gradientSpan);

  heroTitle.textContent = '';
  heroTitle.appendChild(frag);

  chars.forEach(function (el, idx) {
    setTimeout(function () { el.classList.add('in'); }, idx * stagger);
  });

  setTimeout(function () {
    gradientSpan.style.opacity = '1';
    gradientSpan.style.transform = 'translateY(0)';
  }, chars.length * stagger + 60);
}());

const contactForm = document.getElementById('contact-form');
const formspreeAction = contactForm.getAttribute('action');

contactForm.addEventListener('submit', function (e) {
  e.preventDefault();
  if (!contactForm.checkValidity()) {
    contactForm.reportValidity();
    return;
  }

  const formData = new FormData(contactForm);
  const submitBtn = contactForm.querySelector('.form-submit');
  const successMsg = contactForm.querySelector('.form-success');
  const errorMsg = contactForm.querySelector('.form-error');
  const originalText = submitBtn.textContent;

  successMsg.setAttribute('hidden', '');
  errorMsg.setAttribute('hidden', '');
  submitBtn.disabled = true;
  submitBtn.textContent = 'Sending...';

  fetch(formspreeAction, {
    method: 'POST',
    body: formData,
    headers: { 'Accept': 'application/json' }
  })
  .then(response => {
    if (!response.ok) throw new Error('Network response was not ok');
    successMsg.removeAttribute('hidden');
    contactForm.reset();
    successMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
  })
  .catch(error => {
    console.error('Error:', error);
    errorMsg.removeAttribute('hidden');
    errorMsg.scrollIntoView({ behavior: 'smooth', block: 'center' });
  })
  .finally(() => {
    submitBtn.textContent = originalText;
    submitBtn.disabled = false;
  });
});

// Falling stars animation
(function () {
  const starsContainer = document.querySelector('.falling-stars-container');
  const heroSection = document.querySelector('.hero');
  if (!starsContainer || !heroSection) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let starsInterval = null;

  function createFallingStar() {
    const star = document.createElement('div');
    star.className = 'falling-star';

    const size = 3 + Math.random() * 3;
    const startX = Math.random() * window.innerWidth;
    const duration = 3 + Math.random() * 4;
    const delay = Math.random() * 1.5;

    star.style.width = size + 'px';
    star.style.height = size + 'px';
    star.style.left = startX + 'px';
    star.style.top = '-10px';
    star.style.opacity = 0.6 + Math.random() * 0.4;
    star.style.animation = `starFall ${duration}s linear ${delay}s forwards`;

    starsContainer.appendChild(star);

    setTimeout(() => star.remove(), (duration + delay) * 1000);
  }

  function startStars() {
    if (!starsInterval) starsInterval = setInterval(createFallingStar, 160);
  }
  function stopStars() {
    if (starsInterval) {
      clearInterval(starsInterval);
      starsInterval = null;
    }
  }

  startStars();

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) startStars();
        else stopStars();
      });
    });
    observer.observe(heroSection);
  }
}());

// Custom Select Dropdown — mouse + keyboard (WAI-ARIA listbox pattern with aria-activedescendant)
let selectIdCounter = 0;

function closeAllDropdowns() {
  document.querySelectorAll('.custom-select').forEach(sel => {
    const dd = sel.querySelector('.custom-select-dropdown');
    const tg = sel.querySelector('.custom-select-trigger');
    dd.classList.remove('open');
    tg.setAttribute('aria-expanded', 'false');
    dd.removeAttribute('aria-activedescendant');
    sel.querySelectorAll('.custom-select-option').forEach(o => o.classList.remove('active'));
  });
}

document.querySelectorAll('.custom-select').forEach(selectContainer => {
  const trigger = selectContainer.querySelector('.custom-select-trigger');
  const dropdown = selectContainer.querySelector('.custom-select-dropdown');
  const options = Array.from(selectContainer.querySelectorAll('.custom-select-option'));
  const hiddenInput = selectContainer.querySelector('input[type="hidden"]');
  const label = selectContainer.querySelector('.custom-select-label');

  const uid = 'sel-' + (++selectIdCounter);
  dropdown.id = uid + '-list';
  trigger.setAttribute('aria-controls', dropdown.id);
  options.forEach((opt, i) => {
    opt.id = uid + '-opt-' + i;
    opt.setAttribute('role', 'option');
    opt.setAttribute('aria-selected', 'false');
  });

  let activeIndex = -1;

  function setActive(idx) {
    if (idx < 0 || idx >= options.length) return;
    activeIndex = idx;
    options.forEach((o, i) => o.classList.toggle('active', i === idx));
    dropdown.setAttribute('aria-activedescendant', options[idx].id);
    options[idx].scrollIntoView({ block: 'nearest' });
  }

  function openDropdown() {
    dropdown.classList.add('open');
    trigger.setAttribute('aria-expanded', 'true');
    const selectedIdx = options.findIndex(o => o.getAttribute('data-value') === hiddenInput.value);
    setActive(selectedIdx >= 0 ? selectedIdx : 0);
  }

  function closeDropdown() {
    dropdown.classList.remove('open');
    trigger.setAttribute('aria-expanded', 'false');
    dropdown.removeAttribute('aria-activedescendant');
    options.forEach(o => o.classList.remove('active'));
  }

  function selectOption(idx) {
    const option = options[idx];
    if (!option) return;
    hiddenInput.value = option.getAttribute('data-value');
    label.textContent = option.textContent;
    options.forEach(o => {
      o.classList.remove('selected');
      o.setAttribute('aria-selected', 'false');
    });
    option.classList.add('selected');
    option.setAttribute('aria-selected', 'true');
    closeDropdown();
    trigger.focus();
  }

  trigger.addEventListener('click', (e) => {
    e.preventDefault();
    const isOpen = dropdown.classList.contains('open');
    closeAllDropdowns();
    if (!isOpen) openDropdown();
  });

  trigger.addEventListener('keydown', (e) => {
    const isOpen = dropdown.classList.contains('open');
    switch (e.key) {
      case 'Enter':
      case ' ':
        e.preventDefault();
        if (isOpen) selectOption(activeIndex);
        else { closeAllDropdowns(); openDropdown(); }
        break;
      case 'ArrowDown':
        e.preventDefault();
        if (!isOpen) { closeAllDropdowns(); openDropdown(); }
        else setActive(Math.min(options.length - 1, activeIndex + 1));
        break;
      case 'ArrowUp':
        e.preventDefault();
        if (!isOpen) { closeAllDropdowns(); openDropdown(); setActive(options.length - 1); }
        else setActive(Math.max(0, activeIndex - 1));
        break;
      case 'Home':
        if (isOpen) { e.preventDefault(); setActive(0); }
        break;
      case 'End':
        if (isOpen) { e.preventDefault(); setActive(options.length - 1); }
        break;
      case 'Escape':
        if (isOpen) { e.preventDefault(); closeDropdown(); }
        break;
      case 'Tab':
        if (isOpen) closeDropdown();
        break;
    }
  });

  options.forEach((option, i) => {
    option.addEventListener('click', (e) => { e.stopPropagation(); selectOption(i); });
    option.addEventListener('mouseenter', () => setActive(i));
  });
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.custom-select')) closeAllDropdowns();
});
