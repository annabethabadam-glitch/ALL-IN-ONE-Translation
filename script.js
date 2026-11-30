// This site prepares a project brief locally. It does not send or store submissions.
const menuToggle = document.querySelector('.menu-toggle');
const mobileMenu = document.querySelector('.mobile-nav');

function closeMenu() {
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open menu');
  mobileMenu.hidden = true;
}

menuToggle.addEventListener('click', () => {
  const isOpen = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Open menu' : 'Close menu');
  mobileMenu.hidden = isOpen;
});

mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMenu();
});
document.addEventListener('click', event => {
  if (!event.target.closest('.site-header')) closeMenu();
});

document.querySelector('#year').textContent = new Date().getFullYear();

const briefForm = document.querySelector('#inquiry-form');
const formStatus = document.querySelector('#form-status');
const briefPreview = document.querySelector('#brief-preview');
const briefOutput = document.querySelector('#brief-output');

function value(data, key) {
  return String(data.get(key) || '').trim();
}

function buildBrief(data) {
  return [
    'Translation project brief',
    '',
    `From language: ${value(data, 'source')}`,
    `To language: ${value(data, 'target')}`,
    `Service: ${value(data, 'service')}`,
    `Field: ${value(data, 'field') || 'Not specified'}`,
    `Approximate word count: ${value(data, 'wordCount') ? `${value(data, 'wordCount')} words` : 'Not specified'}`,
    `Ideal deadline: ${value(data, 'deadline') || 'Not specified'}`,
    '',
    'Project details:',
    value(data, 'details')
  ].join('\n');
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const temporary = document.createElement('textarea');
  temporary.value = text;
  temporary.style.position = 'fixed';
  temporary.style.left = '-9999px';
  document.body.appendChild(temporary);
  temporary.select();
  const success = document.execCommand('copy');
  temporary.remove();
  if (!success) throw new Error('Copy is unavailable');
}

if (briefForm) briefForm.addEventListener('submit', async event => {
  event.preventDefault();
  if (!briefForm.reportValidity()) return;

  const brief = buildBrief(new FormData(briefForm));
  briefOutput.value = brief;
  briefPreview.hidden = false;

  try {
    await copyText(brief);
    formStatus.textContent = 'Your brief is ready and copied. Keep it for when direct inquiries become available.';
  } catch (error) {
    formStatus.textContent = 'Your brief is ready below. Select and copy it to keep for later.';
  }
});
