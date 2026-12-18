// The original PNG links remain usable when scripting is off.
const get = selector => document.querySelector(selector);
const choices = [...document.querySelectorAll('.choices a')];
const sheet = get('.sheet');
const dialog = get('dialog');
const canvas = get('.canvas');
const zoom = get('.zoom');
const zoomPath = zoom.querySelector('path');
const plus = zoomPath.getAttribute('d');
let current = 0;

function setZoom(active, point) {
  const img = canvas.querySelector('img');
  const rect = img.getBoundingClientRect();
  const x = point ? (point.clientX - rect.left) / rect.width : 0.5;
  const y = point ? (point.clientY - rect.top) / rect.height : 0.5;
  canvas.classList.toggle('zoomed', active);
  zoom.setAttribute('aria-pressed', String(active));
  zoom.setAttribute('aria-label', active ? 'Zoom out' : 'Zoom in');
  zoomPath.setAttribute('d', active ? plus.replace('M10 6v8m-4-4', 'M6 10') : plus);
  canvas.scrollLeft = active ? x * img.clientWidth - canvas.clientWidth / 2 : 0;
  canvas.scrollTop = active ? y * img.clientHeight - canvas.clientHeight / 2 : 0;
}
function showDrawing(index) {
  current = (index + choices.length) % choices.length;
  const link = choices[current];
  choices.forEach(item => item.removeAttribute('aria-current'));
  link.setAttribute('aria-current', 'true');
  sheet.href = get('.save').href = link.href;
  sheet.setAttribute('aria-label', 'Enlarge ' + link.textContent.toLowerCase());
  get('#viewer-title').textContent = link.textContent;
  get('.count').textContent = (current + 1) + ' / ' + choices.length;
  document.querySelectorAll('.sheet img, .canvas img').forEach(img => {
    img.src = link.href;
    img.alt = link.dataset.alt;
  });
  setZoom(false);
}
function plainClick(e) {
  return e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey;
}
choices.forEach((link, index) => {
  link.addEventListener('click', e => {
    if (!plainClick(e)) return;
    e.preventDefault();
    showDrawing(index);
  });
});
sheet.addEventListener('click', e => {
  if (!plainClick(e) || !dialog.showModal) return;
  e.preventDefault();
  dialog.showModal();
  showDrawing(current);
});
get('.close').addEventListener('click', () => dialog.close());
get('.previous').addEventListener('click', () => showDrawing(current - 1));
get('.forward').addEventListener('click', () => showDrawing(current + 1));
dialog.addEventListener('click', e => {
  if (e.target === dialog) dialog.close();
});
dialog.addEventListener('keydown', e => {
  if (canvas.classList.contains('zoomed')) return;
  if (e.key === 'ArrowRight') showDrawing(current + 1);
  if (e.key === 'ArrowLeft') showDrawing(current - 1);
});
function toggleZoom(e) {
  setZoom(!canvas.classList.contains('zoomed'), e.target === canvas.firstElementChild ? e : null);
}
zoom.addEventListener('click', toggleZoom);
canvas.addEventListener('click', toggleZoom);

