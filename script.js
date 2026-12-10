'use strict';
document.documentElement.classList.add('js-enhanced');
const menuToggle = document.getElementById('menuToggle');
const mobileNav = document.getElementById('mobileNav');
function closeMenu(){menuToggle.setAttribute('aria-expanded','false');menuToggle.setAttribute('aria-label','打开导航菜单');mobileNav.hidden=true;}
menuToggle.addEventListener('click',()=>{const open=menuToggle.getAttribute('aria-expanded')!=='true';menuToggle.setAttribute('aria-expanded',String(open));menuToggle.setAttribute('aria-label',open?'关闭导航菜单':'打开导航菜单');mobileNav.hidden=!open;});
mobileNav.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu();});
window.addEventListener('resize',()=>{if(window.innerWidth>640)closeMenu();},{passive:true});
const progress = document.getElementById('scrollProgress');
let scheduled=false;
function drawProgress(){const d=document.documentElement;const extent=Math.max(1,d.scrollHeight-window.innerHeight);progress.style.width=`${Math.min(100,window.scrollY/extent*100)}%`;scheduled=false;}
window.addEventListener('scroll',()=>{if(!scheduled){requestAnimationFrame(drawProgress);scheduled=true;}},{passive:true});drawProgress();
const prefersReducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
if('IntersectionObserver' in window && !prefersReducedMotion){const observer=new IntersectionObserver(entries=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target);}})},{threshold:.08,rootMargin:'0px 0px 70px 0px'});document.querySelectorAll('.reveal').forEach(item=>observer.observe(item));}else{document.querySelectorAll('.reveal').forEach(item=>item.classList.add('is-visible'));}
const filters = [...document.querySelectorAll('.filter')];
const projects = [...document.querySelectorAll('.project-card')].map(card => ({
  card,
  categories: card.dataset.categories.trim().split(/\s+/),
}));

for (const filter of filters) {
  const type = filter.dataset.filter;
  const matching = new Set(projects.filter(({ categories }) => type === 'all' || categories.includes(type)));
  const count = document.createElement('span');
  count.textContent = String(matching.size).padStart(2, '0');
  filter.append(' ', count);

  filter.addEventListener('click', () => {
    for (const button of filters) {
      const active = button === filter;
      button.classList.toggle('active', active);
      button.setAttribute('aria-pressed', String(active));
    }
    for (const project of projects) project.card.hidden = !matching.has(project);
    document.getElementById('emptyResults').hidden = matching.size > 0;
  });
}
document.querySelector('.filters').hidden = false;

const dialog = document.getElementById('projectDialog');
const dialogTitle = document.getElementById('dialogTitle');
const dialogSummary = document.getElementById('dialogSummary');
const dialogTags = document.getElementById('dialogTags');
const dialogCaseLink = document.getElementById('dialogCaseLink');
const dialogDetails = document.getElementById('dialogDetails');
const dialogStatus = document.getElementById('dialogStatus');
const casePages = new Map();
let previewRequest = 0;

function textElement(tag, text) {
  const node = document.createElement(tag);
  node.textContent = text;
  return node;
}

async function getCasePage(url) {
  if (!casePages.has(url)) {
    const response = await fetch(url, { mode: 'same-origin' });
    if (!response.ok) throw new Error('Could not load project case study');
    const page = new DOMParser().parseFromString(await response.text(), 'text/html');
    if (!page.querySelector('[data-case-preview]')) throw new Error('Missing project preview');
    casePages.set(url, page);
  }
  return casePages.get(url);
}

function renderCasePreview(page, caseUrl) {
  const content = document.createDocumentFragment();
  for (const paragraph of page.querySelectorAll('[data-case-preview]')) {
    content.append(
      textElement('h3', paragraph.dataset.casePreview),
      textElement('p', paragraph.textContent.trim()),
    );
  }

  const gallery = document.createElement('div');
  gallery.className = 'dialog-gallery';
  for (const figure of page.querySelectorAll('[data-case-gallery] figure, figure[data-case-gallery]')) {
    const source = figure.querySelector('img');
    const original = figure.querySelector('a');
    const caption = figure.querySelector('figcaption');
    const image = document.createElement('img');
    image.src = new URL(source.getAttribute('src'), caseUrl);
    image.alt = source.alt;
    image.loading = 'lazy';

    const link = document.createElement('a');
    link.href = new URL(original.getAttribute('href'), caseUrl);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.append(image);

    const item = document.createElement('figure');
    item.append(link, textElement('figcaption', caption.textContent.trim()));
    gallery.append(item);
  }
  if (gallery.childElementCount) {
    const galleryTitle = page.querySelector('[data-case-gallery-title]')?.dataset.caseGalleryTitle || '真实运行截图';
    content.append(textElement('h3', galleryTitle), gallery);
  }

  const actions = document.createElement('div');
  actions.className = 'dialog-actions';
  for (const original of page.querySelectorAll('a[data-case-action]')) {
    const action = textElement('a', original.textContent.trim());
    action.href = new URL(original.getAttribute('href'), caseUrl);
    action.className = 'dialog-action';
    action.target = original.target;
    action.rel = original.rel;
    actions.append(action);
  }
  if (actions.childElementCount) content.append(actions);
  dialogDetails.replaceChildren(content);
}

for (const { card } of projects) {
  const preview = card.querySelector('.project-preview');
  const title = card.querySelector('h3').textContent.trim();
  const caseUrl = card.querySelector('.project-open').href;
  preview.setAttribute('aria-label', `快速预览 ${title}`);
  preview.hidden = false;
  preview.addEventListener('click', async () => {
    const request = ++previewRequest;
    dialogTitle.textContent = title;
    dialogSummary.textContent = card.querySelector('.project-info p').innerText.trim();
    dialogTags.replaceChildren(...[...card.querySelectorAll('.tag-list span')].map(tag =>
      textElement('span', tag.textContent)));
    dialogCaseLink.href = caseUrl;
    dialogDetails.replaceChildren();
    dialogStatus.textContent = '正在加载案例预览…';
    dialog.showModal();
    dialog.querySelector('.dialog-scroll').scrollTop = 0;

    try {
      const page = await getCasePage(caseUrl);
      if (request !== previewRequest || !dialog.open) return;
      renderCasePreview(page, caseUrl);
      dialogStatus.textContent = '';
    } catch {
      if (request !== previewRequest || !dialog.open) return;
      dialogStatus.textContent = '暂时无法加载预览，请打开完整案例。';
    }
  });
}

document.getElementById('closeDialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
