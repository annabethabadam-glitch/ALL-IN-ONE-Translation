// A mailto draft is prepared locally in the visitor's email app; nothing is sent automatically.
const CONTACT_EMAIL = 'annabethabadam@gmail.com';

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

const inquiryForm = document.querySelector('#inquiry-form');
const formStatus = document.querySelector('#form-status');
const copyBriefButton = document.querySelector('#copy-brief');

function value(data, key) {
  return String(data.get(key) || '').trim();
}

function buildBrief(data) {
  return [
    `Name: ${value(data, 'name')}`,
    `Email: ${value(data, 'email')}`,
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

function briefSubject(data) {
  return `Translation inquiry: ${value(data, 'source')} to ${value(data, 'target')}`;
}

// Clipboard permission is not always available, so retain a legacy fallback.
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

function validData() {
  if (!inquiryForm.reportValidity()) return null;
  return new FormData(inquiryForm);
}

inquiryForm.addEventListener('submit', event => {
  event.preventDefault();
  const data = validData();
  if (!data) return;
  const subject = briefSubject(data);
  const body = buildBrief(data);
  window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  formStatus.textContent = 'If your email app opened, review and send the draft. If not, use Copy brief and email us at the address beside this form.';
});

copyBriefButton.addEventListener('click', async () => {
  const data = validData();
  if (!data) return;
  const brief = `${briefSubject(data)}\n\n${buildBrief(data)}`;
  try {
    await copyText(brief);
    formStatus.textContent = 'Brief copied. Paste it into an email to annabethabadam@gmail.com and send it from your email app.';
  } catch (error) {
    formStatus.textContent = 'Copying was blocked by your browser. Please copy your details from the form and email us directly.';
  }
});
