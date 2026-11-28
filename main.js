const menuButton = document.querySelector('.menu-toggle');
const nav = document.querySelector('.main-nav');

function closeMenu() {
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Открыть меню');
  nav.classList.remove('is-open');
}

menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню');
  nav.classList.toggle('is-open', open);
});

nav.addEventListener('click', event => {
  if (event.target.closest('a')) closeMenu();
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !nav.classList.contains('is-open')) return;
  const returnFocus = nav.contains(document.activeElement);
  closeMenu();
  if (returnFocus) menuButton.focus();
});

const calendarPhoto = document.querySelector('#calendar-photo');
const calendarObject = document.querySelector('#calendar-object');
const calendarLayers = [...document.querySelectorAll('.catalog-cycle-layer')];
const calendarDisplay = document.querySelector('.catalog-calendar');
const calendarVariant = document.querySelector('#calendar-variant');
const calendarCount = document.querySelector('#calendar-count');
const calendarPrevious = document.querySelector('#calendar-prev');
const calendarNext = document.querySelector('#calendar-next');

const calendarColors = [
  { file: 'calendar-sheet-blue.png', scene: 'catalog-calendar-blue-v1.webp', label: 'Минеральная ночь · синий', alt: 'синем' },
  { file: 'calendar-sheet-violet.png', scene: 'catalog-calendar-violet-v1.webp', label: 'Фиолетовый', alt: 'фиолетовом' },
  { file: 'calendar-sheet-turquoise.png', scene: 'catalog-calendar-turquoise-v1.webp', label: 'Бирюзовый', alt: 'бирюзовом' },
  { file: 'calendar-sheet-green.png', scene: 'catalog-calendar-green-v1.webp', label: 'Зелёный', alt: 'зелёном' },
];
const calendarSceneImages = calendarColors.map(color => {
  const preloaded = new Image();
  preloaded.src = `assets/${color.scene}`;
  return preloaded;
});
let currentCalendar = 0;
let activeCalendarLayer = 0;
let calendarBusy = false;
let queuedCalendarOffset = 0;

async function showCalendar(offset) {
  if (calendarBusy) {
    queuedCalendarOffset += offset;
    return;
  }
  const target = (currentCalendar + offset % calendarColors.length + calendarColors.length) % calendarColors.length;
  if (target === currentCalendar) return;
  calendarBusy = true;
  calendarDisplay.setAttribute('aria-busy', 'true');
  try {
    await calendarSceneImages[target].decode();
    const color = calendarColors[target];
    const outgoing = calendarLayers[activeCalendarLayer];
    const incomingIndex = 1 - activeCalendarLayer;
    const incoming = calendarLayers[incomingIndex];
    incoming.src = `assets/${color.scene}`;
    await incoming.decode();
    const animate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    incoming.classList.add('is-incoming');
    if (animate) await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    incoming.classList.add('is-active');
    calendarPhoto.src = `assets/${color.file}`;
    calendarPhoto.alt = `Настоящий макет календаря «Жизнь по резонансу» в ${color.alt} оформлении`;
    calendarVariant.textContent = color.label;
    calendarCount.textContent = `${String(target + 1).padStart(2, '0')} / 04`;
    if (animate) {
      const animations = incoming.getAnimations?.();
      if (animations) await Promise.allSettled(animations.map(animation => animation.finished));
      else await new Promise(resolve => setTimeout(resolve, 310));
    }
    outgoing.classList.remove('is-active');
    incoming.classList.remove('is-incoming');
    activeCalendarLayer = incomingIndex;
    currentCalendar = target;
  } catch (error) {
    console.error('Не удалось загрузить расцветку календаря', error);
  } finally {
    calendarBusy = false;
    calendarDisplay.removeAttribute('aria-busy');
    if (queuedCalendarOffset) {
      const queued = queuedCalendarOffset;
      queuedCalendarOffset = 0;
      showCalendar(queued);
    }
  }
}

calendarPrevious.addEventListener('click', () => showCalendar(-1));
calendarNext.addEventListener('click', () => showCalendar(1));
calendarDisplay.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showCalendar(event.key === 'ArrowLeft' ? -1 : 1);
  }
});

const productDialog = document.querySelector('#product-dialog');
const productDialogImage = document.querySelector('#product-dialog-image');
const productDialogTitle = document.querySelector('#product-dialog-title');
const productDialogClose = document.querySelector('.product-dialog-close');

document.querySelectorAll('.product-enlarge').forEach(button => {
  button.addEventListener('click', () => {
    const image = button.querySelector('img');
    productDialogImage.src = button.dataset.preview || image.src;
    productDialogImage.alt = image.alt;
    productDialogTitle.textContent = button.closest('article').querySelector('h3').textContent;
    productDialog.showModal();
  });
});
productDialogClose.addEventListener('click', () => productDialog.close());
productDialog.addEventListener('click', event => {
  if (event.target === productDialog) productDialog.close();
});
