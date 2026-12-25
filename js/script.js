/* ================= 화면 요소 찾기 ================= */
const contentsArea = document.querySelector('.contents');
const xCanvas = document.getElementById('xCanvas');
const sideBar = document.getElementById('sideBar');
const sidebarToggleBtn = document.getElementById('sidebarToggleBtn');
const bmScrollDeck = document.getElementById('bmScrollDeck');

const caseStudyGroup = document.getElementById('caseStudyGroup');
const caseStudyWrap = document.getElementById('caseStudyWrap');
const caseStudyNavLink = caseStudyWrap.querySelector('.nav-item');
const caseStudySubItems = document.querySelectorAll('.nav-sub-item');
const navLinks = document.querySelectorAll('.nav-item');
const navAnimEls = document.querySelectorAll('.nav-anim');

const internLightbox = document.getElementById('internLightbox');
const internLightboxImg = document.getElementById('internLightboxImg');
const internLightboxClose = document.getElementById('internLightboxClose');

/* 메뉴 이름(data-target)과 화면 */
const views = {
  main: document.getElementById('viewMain'),
  about: document.getElementById('viewAbout'),
  process: document.getElementById('viewProcess'),
  internship: document.getElementById('viewInternship'),
  contact: document.getElementById('viewContact'),
  'case-study': document.getElementById('viewCaseStudy')
};

/* 프로젝트 이름(data-case)과 슬라이드 묶음. mobile: 휴대폰용으로 따로 만든 화면(있는 프로젝트만) */
const caseStudies = {
  baemin: { label: '배달의민족', stack: document.getElementById('bmSlidesStack'), mobile: document.getElementById('mBaemin') },
  yeoptteok: { label: '엽기떡볶이', stack: document.getElementById('ytSlidesStack'), mobile: document.getElementById('mYeoptteok') },
  moa: { label: 'moa', stack: document.getElementById('moaSlidesStack'), mobile: document.getElementById('mMoa') },
  'career-root': { label: 'Career Root', stack: document.getElementById('careerSlidesStack'), mobile: document.getElementById('mCareer') }
};

/* 등장이 끝나면(delay, ms) is-settled를 붙이는 요소. 그때부터 마우스를 올렸을 때 커지는 효과가 동작함 */
const settleGroups = {
  about: { delay: 2050, els: document.querySelectorAll('.about-section-hover, .about-voices-head, .voice-card, .tool-box') },
  process: { delay: 1850, els: document.querySelectorAll('.wp-section, .wp-card, .wp-dot') },
  internship: { delay: 2050, els: document.querySelectorAll('.intern-zoom-target') }
};
let settleTimer = null;

/* 휴대폰 화면인지. 폭은 index.html의 css/mobile.css 연결 줄과 같게 맞출 것 */
const phone = matchMedia('(max-width: 767px)');

/* ================= 화면 크기에 맞추기 ================= */
// 메뉴: 왼쪽 간격 고정. 콘텐츠: 메뉴를 뺀 나머지 공간의 중앙. 크기는 메뉴를 접거나 펼쳐도 같음
function fitCanvas(animate) {
  const vw = document.documentElement.clientWidth || window.innerWidth;
  const vh = Math.min(document.documentElement.clientHeight || Infinity, window.innerHeight); // 휴대폰 주소창에 가리지 않는 높이
  const root = document.documentElement.style;
  const menuScale = Math.min(vw / 1920, vh / 1080);
  const menuGap = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--menu-gap'));
  const menuWidth = sideBar.classList.contains('is-collapsed') ? 132 : 300;
  const menuRight = menuGap + menuWidth * menuScale;
  contentsArea.style.transition = animate === true ? '' : 'none';
  root.setProperty('--menu-scale', menuScale);
  root.setProperty('--content-x', `${(menuRight + vw) / 2}px`);
  root.setProperty('--content-h', `${vh / menuScale - 64}px`);
  /* 휴대폰: 폭 393px 기준 배율. Main은 키가 작은 화면에서도 한눈에 들어오게 높이도 봄 */
  root.setProperty('--m-scale', vw / 393);
  root.setProperty('--m-main', Math.min(vw / 393, (vh - 112) / 551));
  if (phone.matches && sideBar.classList.contains('is-collapsed')) setSidebarCollapsed(false);
}

/* ================= 왼쪽 메뉴 (접기, 펼치기, 선택 표시) ================= */
/* 접힌 메뉴에서 선택된 프로젝트 옆의 세로선을 다시 그림 */
function syncCollapsedIndicatorLines() {
  if (!sideBar.classList.contains('is-collapsed')) return;
  const activeSub = document.querySelector('.nav-sub-item.is-active');
  if (!activeSub) return;

  navLinks.forEach((item) => item.classList.remove('is-sub-active'));
  if (xCanvas.dataset.view === 'case-study') caseStudyNavLink.classList.add('is-selected', 'is-line-static', 'is-sub-active');

  activeSub.classList.remove('is-line-static', 'is-active');
  void activeSub.offsetWidth;
  activeSub.classList.add('is-active');
  clearTimeout(activeSub._lineTimer);
  activeSub._lineTimer = setTimeout(() => activeSub.classList.add('is-line-static'), 480);
}

function setSidebarCollapsed(collapsed) {
  sideBar.classList.toggle('is-collapsed', collapsed);
  sidebarToggleBtn.setAttribute('aria-expanded', String(!collapsed));
  sidebarToggleBtn.setAttribute('aria-label', collapsed ? '왼쪽 메뉴 펼치기' : '왼쪽 메뉴 접기');
  fitCanvas(true);
  syncCollapsedIndicatorLines();
}

function triggerNavTextReveal(link) {
  if (sideBar.classList.contains('is-collapsed')) return;
  const label = link.querySelector('.nav-label');
  navAnimEls.forEach((el) => el.classList.add('is-revealed'));
  label.classList.remove('is-text-reveal'); void label.offsetWidth; label.classList.add('is-text-reveal');
}

function setCaseStudyOpen(open) {
  caseStudyGroup.classList.toggle('is-open', open);
  caseStudyWrap.classList.toggle('is-open', open);
  caseStudyNavLink.setAttribute('aria-expanded', String(open));
}

/* ================= 메뉴 이동 ================= */
/* 메뉴를 선택 표시하고 그 화면만 보여 줌 */
function showView(target) {
  navLinks.forEach((item) => {
    item.classList.remove('is-line-static', 'is-sub-active');
    item.classList.toggle('is-selected', item.dataset.target === target);
  });
  clearTimeout(settleTimer);
  Object.values(settleGroups).forEach(({ els }) => els.forEach((el) => el.classList.remove('is-settled')));
  Object.values(views).forEach((view) => view.classList.remove('is-visible', 'is-active'));
  xCanvas.dataset.view = target;
  views[target].classList.add('is-visible');
  views[target].scrollTop = 0;
}

/* 등장 애니메이션을 처음부터 재생 */
function playEntrance(target) {
  const view = views[target], group = settleGroups[target];
  view.classList.remove('is-active'); void view.offsetWidth; view.classList.add('is-active');
  if (group) settleTimer = setTimeout(() => group.els.forEach((el) => el.classList.add('is-settled')), group.delay);
}

/* 선택된 프로젝트만 보임. 휴대폰용 화면이 있으면 휴대폰에서는 그것을 보임 */
function showStack(active) {
  Object.values(caseStudies).forEach((project) => {
    const usePhone = phone.matches && !!project.mobile;
    project.stack.hidden = project !== active || usePhone;
    if (project.mobile) project.mobile.hidden = project !== active || !usePhone;
  });
}
const activeProject = () => caseStudies[document.querySelector('.nav-sub-item.is-active').dataset.case];
phone.addEventListener('change', () => { if (xCanvas.dataset.view === 'case-study') { openPictures(activeProject()); showStack(activeProject()); } });

/* 선택된 프로젝트의 슬라이드만 맨 위부터 보여 줌 */
function showCaseStudy() {
  const active = activeProject();
  openPictures(active);
  showView('case-study');
  showStack(active);
  bmScrollDeck.setAttribute('aria-label', `${active.label} Case Study 슬라이드`);
  bmScrollDeck.scrollTop = 0;
  syncCollapsedIndicatorLines();
  warmImages();
  preloadOtherTheme();
}

/* ================= 메뉴 클릭 연결과 첫 화면 시작 ================= */
navLinks.forEach((link) => link.addEventListener('click', (e) => {
  e.preventDefault();
  triggerNavTextReveal(link);
  const target = link.dataset.target, isCaseStudy = target === 'case-study';
  setCaseStudyOpen(isCaseStudy && !caseStudyGroup.classList.contains('is-open'));
  if (isCaseStudy && phone.matches) return; // 휴대폰에서는 프로젝트 목록만 열고, 고르면 이동
  if (isCaseStudy) showCaseStudy();
  else { showView(target); playEntrance(target); }
  saveAddress();
}));

function selectProject(subItem) {
  caseStudySubItems.forEach((el) => el.classList.remove('is-active', 'is-line-static'));
  subItem.classList.add('is-active');
  setCaseStudyOpen(!phone.matches);
  showCaseStudy();
}
caseStudySubItems.forEach((subItem) => subItem.addEventListener('click', (e) => {
  e.preventDefault();
  selectProject(subItem);
  saveAddress();
}));
/* 휴대폰: 목록 바깥을 누르면 목록을 닫음 */
document.addEventListener('click', (e) => { if (phone.matches && !caseStudyGroup.contains(e.target)) setCaseStudyOpen(false); });

sidebarToggleBtn.addEventListener('click', () => setSidebarCollapsed(!sideBar.classList.contains('is-collapsed')));

/* ================= 주소로 화면 기억하기 ================= */
/* 화면마다 주소가 다름 (예: #about, #contact, #baemin, #career-root. Main은 # 없음).
   새로고침하거나 링크를 공유하면 그 화면이 열리고, 브라우저의 뒤로 가기로 이전 화면에 돌아감 */
const currentName = () => (xCanvas.dataset.view === 'case-study' ? document.querySelector('.nav-sub-item.is-active').dataset.case : xCanvas.dataset.view);
const addressName = () => location.hash.slice(1);
function saveAddress() {
  stopKeeping();
  const name = currentName();
  if (name === (addressName() || 'main')) return;
  history.pushState(null, '', name === 'main' ? location.pathname + location.search : `#${name}`);
}
/* 주소에 적힌 화면을 보여 줌. 모르는 이름이면 Main */
function openAddress() {
  const name = addressName(), subItem = [...caseStudySubItems].find((el) => el.dataset.case === name);
  if (subItem) { selectProject(subItem); return; }
  const target = name !== 'case-study' && Object.hasOwn(views, name) ? name : 'main';
  setCaseStudyOpen(false);
  showView(target);
  playEntrance(target);
}
window.addEventListener('hashchange', () => { stopKeeping(); closeLightbox(); if (currentName() !== (addressName() || 'main')) openAddress(); });

/* 새로고침하면 보던 스크롤 위치로 돌아감. 그림이 늦게 떠서 길이가 달라져도, 직접 스크롤하기 전까지 그 위치를 지킴 */
const scrollerNow = () => (xCanvas.dataset.view === 'case-study' ? bmScrollDeck : views[xCanvas.dataset.view]);
const screenKey = () => `${phone.matches ? 'phone' : 'pc'} ${currentName()}`;
let keeping = null; // 되돌리는 중인 위치
function stopKeeping() { keeping?.watch.disconnect(); keeping = null; }
function saveScroll() {
  try { sessionStorage.setItem('scroll', JSON.stringify({ key: screenKey(), top: keeping ? keeping.top : scrollerNow().scrollTop })); } catch {}
}
function restoreScroll() {
  let saved = null;
  try { saved = JSON.parse(sessionStorage.getItem('scroll')); } catch {}
  if (!saved?.top || saved.key !== screenKey()) return;
  const scroller = scrollerNow(), apply = () => scroller.scrollTo({ top: saved.top, behavior: 'instant' });
  keeping = { top: saved.top, watch: new ResizeObserver(apply) };
  [scroller, ...scroller.children].forEach((el) => keeping.watch.observe(el));
  apply();
}
['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach((type) => window.addEventListener(type, stopKeeping, { capture: true, passive: true }));
window.addEventListener('pagehide', saveScroll);
document.addEventListener('visibilitychange', () => { if (document.hidden) saveScroll(); });

window.addEventListener('resize', fitCanvas);
window.addEventListener('orientationchange', fitCanvas);
window.addEventListener('DOMContentLoaded', () => {
  fitCanvas();
  if (addressName()) openAddress();
  restoreScroll();
  setTimeout(() => {
    xCanvas.classList.add('sidebar-ready');
    if (xCanvas.dataset.view === 'main') playEntrance('main');
  }, 150);
});

/* ================= 밝은 화면/다크모드 전환 ================= */
/* 컴퓨터의 라이트/다크 설정을 자동으로 따름 (처음 열 때는 index.html 맨 위에서 먼저 적용).
   버튼으로 반대로 바꾸면 그 선택을 저장해 유지하고, 컴퓨터 설정이 바뀌면 선택을 지우고 다시 자동으로 따름 */
const systemDark = matchMedia('(prefers-color-scheme: dark)');
const systemTheme = () => (systemDark.matches ? 'dark' : 'light');
const themeToggle = document.getElementById('themeToggle');
let darkNow = document.documentElement.dataset.theme === 'dark';
const isDark = () => darkNow;
let themeSpread = null; // 지금 번지고 있는 효과
function labelThemeToggle() {
  const text = isDark() ? '밝은 화면으로 바꾸기' : '다크모드로 바꾸기';
  themeToggle.setAttribute('aria-label', text);
  themeToggle.title = text;
}
/* 슬라이드 사진: 다크모드에서는 흰 바탕을 뺀 images/dark/ 사진을 씀. 아래 사진들은 그대로 씀
   (images/shadow의 그림자, 흰 휴대폰 화면 위에 얹힌 작은 조각, 진한 상자 위의 아이콘, 원래 바탕이 투명한 표지) */
const SAME_IMAGE = /images\/shadow|yeoptteok\/slide(07-7|10-[689]|15-([48]|1[01]))\.|moa\/slide05|careerroot\/slide01/;
const openedStacks = new Set(); // 그림을 받기 시작한 프로젝트 (PC용과 휴대폰용은 따로)
const slideImages = () => [...openedStacks].flatMap((stack) => [...stack.querySelectorAll('img, image')]);
const imageAttr = (el) => (el.localName === 'img' ? 'src' : 'href');
function themedImage(el, dark) {
  const { light } = el.dataset; // index.html에 적힌 원래 주소
  if (dark && el.dataset.dark) return el.dataset.dark; // 휴대폰용 다크 사진이 따로 있는 것
  return dark && !SAME_IMAGE.test(light) ? light.replace('images/', 'images/dark/').replace(/\.\w+$/, '.webp') : light;
}
/* 바뀐 사진 중 화면에 보이는 것이 모두 준비되면 끝나는 약속을 반환 */
const inView = (el) => { const box = el.getBoundingClientRect(); return box.width && box.bottom > 0 && box.top < innerHeight; };
const imageLoaded = (el) => new Promise((done) => ['load', 'error'].forEach((type) => el.addEventListener(type, done, { once: true })));
const pictureReady = (src) => { const img = new Image(); img.src = src; return img.decode().catch(() => {}); };
/* 휴대폰: 두 테마의 사진을 미리 받아 기기 안의 주소(blob)로 바꿔 둠. 테마를 바꿀 때 인터넷을 다시 거치지 않아 사진이 비지 않음.
   받지 못하면(파일로 직접 열었을 때 등) 원래 주소를 그대로 씀 */
const pictures = new Map(); // 원래 주소 → { url: 지금 쓸 주소, ready: 다 받으면 끝나는 약속 }
const shownPicture = new WeakMap(); // 요소에 지금 들어 있는 사진의 원래 주소
function keepPicture(src) {
  if (!pictures.has(src)) {
    const picture = { url: src };
    picture.ready = fetch(src).then((res) => { if (!res.ok) throw 0; return res.blob(); }).then((blob) => { picture.url = URL.createObjectURL(blob); }).catch(() => {});
    pictures.set(src, picture);
  }
  return pictures.get(src).ready;
}
const pictureUrl = (src) => pictures.get(src)?.url || src;
const pictureOf = (el) => shownPicture.get(el) || el.getAttribute(imageAttr(el));
const phoneImages = () => (phone.matches && xCanvas.dataset.view === 'case-study' ? [...document.querySelectorAll('.m-case:not([hidden]) :is(img, image)')] : []);
const nearPhoneImages = () => phoneImages().filter((el) => { const box = el.getBoundingClientRect(); return box.width && box.bottom > -innerHeight && box.top < innerHeight * 2; });
/* 화면 근처 사진이 두 테마 모두 그릴 준비(decode)가 되면 끝남. 메모리를 아끼려고 나머지는 받아 두기만 함. 인터넷이 아주 느려도 4초까지만 기다림 */
async function phoneImagesReady(dark) {
  const near = () => Promise.all(nearPhoneImages().flatMap((el) => [themedImage(el, dark), themedImage(el, !dark)]).filter((src, i, all) => all.indexOf(src) === i).map(async (src) => { await keepPicture(src); await pictureReady(pictureUrl(src)); }));
  await Promise.race([near().then(near), wait(4000)]); // 기다리는 사이 스크롤했으면 새로 보이는 사진까지
}
function swapSlideImages(images = slideImages()) {
  const waits = [];
  images.forEach((el) => {
    const next = themedImage(el, isDark());
    if (next === pictureOf(el)) return;
    const seen = inView(el), inCase = phone.matches && el.closest('.m-case'); // 휴대폰은 사진을 늦게 그려 깜빡이므로, 그릴 준비(decode)까지 기다림
    if (seen) waits.push(imageLoaded(el));
    if (seen && inCase) { if (el.localName === 'img') el.decoding = 'sync'; waits.push(pictureReady(pictureUrl(next))); }
    shownPicture.set(el, next);
    el.setAttribute(imageAttr(el), pictureUrl(next));
  });
  return Promise.all(waits);
}
/* 프로젝트의 그림을 받기 시작함. 이미 시작했으면 그대로 둠. 다 받으면 끝나는 약속을 반환 */
const stackOf = ({ stack, mobile }) => (phone.matches && mobile) || stack;
function openPictures(project) {
  const stack = stackOf(project);
  if (openedStacks.has(stack)) return;
  openedStacks.add(stack);
  const images = [...stack.querySelectorAll('img, image')];
  swapSlideImages(images);
  return Promise.all([...new Set(images.map(pictureOf))].map((src) => new Promise((done) => { const img = new Image(); img.onload = img.onerror = done; img.src = src; })));
}
/* 첫 화면이 다 뜬 뒤에 나머지 프로젝트의 그림을 하나씩 미리 받아 둠. 메뉴에서 먼저 고른 프로젝트는 그때 바로 받음 */
window.addEventListener('load', async () => {
  if (navigator.connection?.saveData) return; // 데이터 절약 모드
  await wait(1500);
  for (const project of Object.values(caseStudies)) await openPictures(project);
});
/* 보고 있는 프로젝트의 사진을 슬라이드가 나타나기 전에 하나씩 미리 그려 둠. 스크롤할 때 멈칫하지 않게 함.
   화면 구석의 거의 투명한 2px 칸(.warm-images)에 그리므로 눈에 보이지 않음 */
let warmBox = null;
async function warmImages() {
  warmBox?.remove();
  if (phone.matches) return; // 휴대폰은 메모리가 작아 미리 그리지 않음
  const box = warmBox = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  box.setAttribute('class', 'warm-images');
  box.setAttribute('aria-hidden', 'true');
  document.body.append(box);
  const list = slideImages().filter((el) => !el.closest('[hidden]')).map((el) => el.getAttribute(imageAttr(el)));
  await new Promise((done) => setTimeout(done, 300)); // 프로젝트가 열리는 움직임이 먼저
  for (const src of new Set(list)) {
    if (box !== warmBox) return; // 다른 프로젝트로 옮겼으면 그만둠
    const img = new Image();
    img.src = src;
    await img.decode().catch(() => {});
    const picture = document.createElementNS('http://www.w3.org/2000/svg', 'image');
    picture.setAttribute('href', src);
    picture.setAttribute('width', img.naturalWidth);
    picture.setAttribute('height', img.naturalHeight);
    box.append(picture);
    await new Promise((done) => setTimeout(done, 60)); // 한꺼번에 몰리지 않게 나눠 그림
  }
}
/* 보고 있는 프로젝트의 반대 테마 사진을 미리 받아 둠. 전환한 뒤 바로 스크롤해도 이전 사진의 바탕이 보이지 않음 */
const preloaded = new Map();
let preloadTimer = 0;
function preloadOtherTheme() {
  clearTimeout(preloadTimer);
  preloadTimer = setTimeout(() => {
    if (xCanvas.dataset.view !== 'case-study') return;
    if (phone.matches) { phoneImages().forEach((el) => { keepPicture(themedImage(el, isDark())); keepPicture(themedImage(el, !isDark())); }); return; }
    slideImages().filter((el) => !el.closest('[hidden]')).forEach((el) => {
      const src = themedImage(el, !isDark());
      if (!preloaded.has(src)) { const img = new Image(); img.src = src; preloaded.set(src, img); }
    });
  }, 1000);
}
/* 컴퓨터 설정과 반대로 골랐을 때만, 그때의 컴퓨터 설정을 저장 */
function saveTheme(dark) {
  try {
    if (dark === systemDark.matches) localStorage.removeItem('themeFlippedFrom');
    else localStorage.setItem('themeFlippedFrom', systemTheme());
  } catch { /* 저장이 막힌 브라우저에서는 이번에만 적용 */ }
}
/* 테마 표시(data-theme)는 보통 html에 붙음. 번지는 동안에만 새 화면과 이전 화면(복사본)에 각각 따로 붙음 */
function markTheme(el, dark) { if (dark) el.dataset.theme = 'dark'; else delete el.dataset.theme; }
function setTheme(dark) {
  darkNow = dark;
  markTheme(themeSpread ? xCanvas : document.documentElement, dark);
  labelThemeToggle();
  return swapSlideImages();
}
/* 전환 효과: 해/달 버튼에서 새 화면이 경계가 불규칙하고 흐린 그라데이션으로 천천히 번져 나옴 (모양은 아래 cloudMask, 시간은 css/style.css의 .theme-old).
   이전 테마의 화면을 똑같이 복사해 위에 덮고 서서히 걷어냄. 복사본이 원래 화면을 그대로 따라 움직이므로
   번지는 동안에도 애니메이션, 스크롤, 메뉴가 멈추지 않음. 버튼을 다시 누르면 번지던 자리에서 되돌아감.
   '동작 줄이기' 설정에서는 바로 바뀜 */
let themeWanted = isDark(), themePreparing = false; // themePreparing: 휴대폰에서 사진을 준비하는 중
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
const nextFrame = () => new Promise((done) => requestAnimationFrame(done));

/* 번지는 모양: 버튼에서 시작하는 큰 덩어리 하나와, 그 둘레로 제각각 뻗는 작은 덩어리들이 합쳐져 경계가 불규칙한 구름처럼 됨.
   작은 덩어리의 방향, 거리, 크기, 흐린 정도는 누를 때마다 조금씩 달라짐 */
function cloudMask(x, y, radius) {
  const between = (min, max) => min + Math.random() * (max - min);
  /* (x, y)에서 --reveal의 dx, dy배만큼 옮겨 간 자리에 반지름이 --reveal의 size배인 흐린 구멍을 냄. soft: 흐린 가장자리의 폭(px) */
  const hole = (dx, dy, size, soft) => {
    const stops = [[1, 0], [0.75, 0.16], [0.5, 0.5], [0.25, 0.84], [0, 1]]; // [가장자리에서 안쪽으로 들어온 정도, 이전 화면의 진하기]
    return `radial-gradient(circle at calc(${x}px + var(--reveal) * ${dx.toFixed(3)}) calc(${y}px + var(--reveal) * ${dy.toFixed(3)}), ${
      stops.map(([inside, alpha]) => `rgba(0, 0, 0, ${alpha}) calc(var(--reveal) * ${size.toFixed(3)} - ${(soft * inside).toFixed(1)}px)`).join(', ')})`;
  };
  /* 버튼이 왼쪽 아래에 있으므로 위쪽(-90도)부터 오른쪽(0도)까지 세 줄기로 뻗음. 긴 줄기와 짧은 줄기를 번갈아 두어 굴곡을 만듦 (far: 뻗는 길이).
     줄기마다 끝과 중간에 하나씩 두어, 끝이 점처럼 따로 떠 보이지 않고 이어지게 함 */
  const longSides = Math.random() < 0.5;
  const lobes = [-82, -42, -4].flatMap((angle, i) => {
    const turn = (angle + between(-10, 10)) * Math.PI / 180, far = (i !== 1) === longSides ? between(0.58, 0.68) : between(0.16, 0.3);
    const size = between(0.41, 0.46), soft = radius * between(0.42, 0.5);
    return [[far, size, soft], [far * 0.55, size + 0.04, soft * 0.9]].map(([d, s, blur]) => hole(Math.cos(turn) * d, Math.sin(turn) * d, s, blur));
  });
  return [hole(0, 0, 0.64, radius * 0.46), ...lobes].join(', ');
}
/* 화면(xCanvas)의 움직이는 복사본을 만듦 */
function copyPage() {
  const twins = new Map(), layer = document.createElement('div');
  /* 보고 있지 않은 프로젝트의 슬라이드는 빈 채로 둠 (복사가 빨라짐) */
  const hiddenStacks = Object.values(caseStudies).flatMap(({ stack, mobile }) => (mobile ? [stack, mobile] : [stack])).filter((stack) => stack.hidden || xCanvas.dataset.view !== 'case-study');
  const copy = (el) => {
    const whole = !hiddenStacks.some((stack) => el.contains(stack)), twin = el.cloneNode(whole);
    twins.set(el, twin);
    if (whole) { const copies = twin.querySelectorAll('*'); el.querySelectorAll('*').forEach((child, i) => twins.set(child, copies[i])); }
    else if (!hiddenStacks.includes(el)) el.childNodes.forEach((child) => twin.append(child.nodeType === Node.ELEMENT_NODE ? copy(child) : child.cloneNode()));
    return twin;
  };
  const page = copy(xCanvas), to = [...twins.values()];
  /* 그러데이션, 자르는 모양처럼 id로 불러 쓰는 것은 복사본끼리 쓰도록 이름을 바꿈 */
  const used = new Set();
  const eachLink = (text, change) => text.replace(/url\((["']?)#([^)"']+)\1\)/g, (all, quote, id) => change(id) ? `url(#old-${id})` : all);
  to.forEach((el) => [...el.attributes].forEach(({ name, value }) => {
    if (value.includes('url(')) eachLink(value, (id) => { used.add(id); return false; });
    else if (/href$/.test(name) && value.startsWith('#')) used.add(value.slice(1));
  }));
  const relink = (value) => eachLink(value, (id) => used.has(id));
  to.forEach((el) => {
    if (used.has(el.id)) el.id = `old-${el.id}`;
    [...el.attributes].forEach(({ name, value }) => {
      if (value.includes('url(')) el.setAttribute(name, relink(value));
      else if (/href$/.test(name) && value.startsWith('#') && used.has(value.slice(1))) el.setAttribute(name, `#old-${value.slice(1)}`);
    });
  });
  const deck = twins.get(bmScrollDeck);
  deck.style.scrollBehavior = 'auto';
  page.querySelectorAll('img').forEach((img) => { img.decoding = 'sync'; });
  phoneImages().forEach((el) => { const twin = twins.get(el), url = pictureUrl(pictureOf(el)); if (twin && twin.getAttribute(imageAttr(twin)) !== url) twin.setAttribute(imageAttr(twin), url); });
  twins.get(themeToggle).classList.toggle('is-hovered', themeToggle.matches(':hover'));
  layer.className = 'theme-old';
  layer.inert = true;
  layer.setAttribute('aria-hidden', 'true');
  layer.append(page);
  const { left, top, width, height } = themeToggle.getBoundingClientRect(), x = left + width / 2, y = top + height / 2;
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  layer.style.setProperty('--reveal-end', `${radius * 2.3}px`);
  layer.style.webkitMaskImage = layer.style.maskImage = cloudMask(x, y, radius);

  const scrollers = [bmScrollDeck, ...Object.values(views), ...document.querySelectorAll('.m-wide')]; // 휴대폰에서는 화면(view)이 스크롤됨
  const followScroll = () => { wakeNear(); scrollers.forEach((el) => { const twin = twins.get(el); if (!twin) return; if (twin.scrollTop !== el.scrollTop) twin.scrollTop = el.scrollTop; if (twin.scrollLeft !== el.scrollLeft) twin.scrollLeft = el.scrollLeft; }); };
  /* CSS 애니메이션의 진행 정도를 맞춤. 원래 화면에서 이미 끝난 것은 복사본에서도 끝냄 */
  const keyOf = (a) => `${a.effect.pseudoElement || ''} ${a.animationName || a.transitionProperty}`;
  function followAnimations(first) {
    const all = document.getAnimations().filter((a) => a.effect?.target), mine = new Map();
    all.forEach((a) => { if (page.contains(a.effect.target)) mine.set(a.effect.target, (mine.get(a.effect.target) || new Map()).set(keyOf(a), a)); });
    all.forEach((a) => {
      const twin = twins.get(a.effect.target);
      if (!twin) return;
      const copy = mine.get(twin)?.get(keyOf(a));
      if (copy) { copy.currentTime = a.currentTime; mine.get(twin).delete(keyOf(a)); }
      else if (first && a.playState === 'running') { // 진행 중이던 transition은 새로 만들어 이어 감
        const { duration, delay, easing } = a.effect.getTiming();
        twin.animate(a.effect.getKeyframes(), { duration, delay, easing, fill: 'backwards', pseudoElement: a.effect.pseudoElement }).currentTime = a.currentTime;
      }
    });
    mine.forEach((left) => left.forEach((a) => { if (a.animationName && a.playState === 'running') a.finish(); }));
  }
  /* 원래 화면에서 바뀐 것(움직임, 숫자, 메뉴 선택)을 복사본에 그대로 옮김. 테마에 따라 다른 사진 주소 등은 제외 */
  const watcher = new MutationObserver((records) => {
    let restyled = false;
    records.forEach(({ type, target, attributeName: name }) => {
      if (type !== 'attributes') {
        const el = target.nodeType === Node.TEXT_NODE ? target.parentElement : target, twin = twins.get(el);
        if (twin && !el.childElementCount) twin.textContent = el.textContent;
        return;
      }
      const twin = twins.get(target);
      if (!twin || /^(id|src|href|data-theme|data-light)$/.test(name)) return;
      const value = target.getAttribute(name);
      if (value === null) twin.removeAttribute(name); else twin.setAttribute(name, value.includes('url(') ? relink(value) : value);
      if (target === bmScrollDeck && name === 'style') deck.style.scrollBehavior = 'auto';
      if (name === 'class' || name === 'hidden' || name === 'data-view') restyled = true;
    });
    if (restyled) { followAnimations(false); followScroll(); }
  });
  watcher.observe(xCanvas, { subtree: true, attributes: true, childList: true, characterData: true });
  xCanvas.addEventListener('scroll', followScroll, true);

  /* 휴대폰: 프로젝트가 아주 길어서, 복사본은 화면 근처의 묶음만 그림. 번지는 중에 스크롤해 가까워지면 그때 그림 */
  const resting = new Set();
  const nearView = ({ top, bottom }) => bottom > -innerHeight && top < innerHeight * 2;
  const wakeNear = () => resting.forEach((el) => { if (nearView(el.getBoundingClientRect())) { const { style } = twins.get(el); style.contentVisibility = style.height = style.boxSizing = ''; resting.delete(el); } });
  if (phone.matches) document.querySelectorAll('.m-case:not([hidden]) > section').forEach((el) => {
    const box = el.getBoundingClientRect(), twin = twins.get(el);
    if (!twin || !box.height || nearView(box)) return;
    Object.assign(twin.style, { contentVisibility: 'hidden', boxSizing: 'border-box', height: `${box.height}px` });
    resting.add(el);
  });

  xCanvas.after(layer);
  followScroll();
  followAnimations(true);
  const images = [...page.querySelectorAll('.bm-slide image')].filter(inView).map(imageLoaded);
  if (phone.matches) page.querySelectorAll('.m-case img, .m-case image').forEach((el) => { if (inView(el)) images.push(imageLoaded(el), pictureReady(el.getAttribute(imageAttr(el)))); });
  return {
    layer, page,
    blank: () => hiddenStacks.some((stack) => !stack.hidden) && xCanvas.dataset.view === 'case-study', // 복사하지 않은 프로젝트로 옮겨 갔는지
    ready: Promise.race([Promise.all(images), wait(phone.matches ? 1500 : 400)]),
    remove() { watcher.disconnect(); xCanvas.removeEventListener('scroll', followScroll, true); layer.remove(); }
  };
}
/* 테마를 바꾸고, 그 때문에 글자색 등이 따로 서서히 바뀌는 것은 바로 끝냄. 보이는 사진이 준비되면 끝남 (최대 0.6초, 휴대폰은 1.5초) */
function setThemeAtOnce(dark) {
  const before = new Set(document.getAnimations());
  const ready = setTheme(dark);
  document.getAnimations().forEach((a) => { if (!before.has(a) && a instanceof CSSTransition) a.finish(); });
  return Promise.race([ready, wait(phone.matches ? 1500 : 600)]);
}
function changeTheme(dark) {
  themeWanted = dark;
  saveTheme(dark); // 번지는 중에 새로고침해도 고른 테마가 유지되게 바로 저장
  if (themeSpread || themePreparing || isDark() === dark) return; // 번지는 중이면 방향만 바뀜
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) { setTheme(dark); return; }
  if (!phoneImages().length) { spreadTheme(dark); return; }
  themePreparing = true;
  phoneImagesReady(dark).then(() => { themePreparing = false; if (themeWanted === dark) spreadTheme(dark); }); // 기다리는 사이 다시 눌렀으면 그대로 둠
}
async function spreadTheme(dark) {
  const old = themeSpread = copyPage();
  await old.ready;
  for (let i = 0; i < 3; i++) await nextFrame(); // 복사본이 다 그려진 뒤에 테마를 바꿔 멈칫하는 시간을 나눔
  /* 이전 화면이 다 덮은 상태에서 아래의 원래 화면을 새 테마로 바꿈 */
  markTheme(old.page, !dark);
  markTheme(document.documentElement, false);
  old.page.style.opacity = 1; // 가리는 모양이 있는 바깥 상자(layer)의 스타일을 여기서 바꾸면 Safari에서 한순간 깜빡임
  await setThemeAtOnce(dark);
  const [reveal] = old.layer.getAnimations(), total = reveal.effect.getComputedTiming().duration;
  let time = 0, last = await nextFrame();
  while (true) {
    const now = await nextFrame();
    time += Math.min(now - last, 50) * (themeWanted === dark ? 1 : -1) * (old.blank() ? 4 : 1); // 다른 프로젝트로 옮기면 빨리 마무리
    last = now;
    reveal.currentTime = Math.max(0, Math.min(total, time));
    if (time >= total) break;
    if (time <= 0 && themeWanted !== dark) { // 다 되돌아옴: 이전 화면이 덮고 있는 동안 원래 테마로 돌려 놓음
      await setThemeAtOnce(!dark);
      await nextFrame();
      break;
    }
  }
  themeSpread = null;
  markTheme(document.documentElement, isDark());
  delete xCanvas.dataset.theme;
  old.remove();
  if (themeWanted !== isDark()) changeTheme(themeWanted); // 마무리하는 사이 또 눌렀으면 다시 번짐
  else { if (xCanvas.dataset.view === 'case-study') warmImages(); preloadOtherTheme(); }
}
themeToggle.addEventListener('click', () => changeTheme(!themeWanted));
systemDark.addEventListener('change', () => changeTheme(systemDark.matches));
saveTheme(isDark());
setTheme(isDark()); // 버튼 이름과 슬라이드 사진을 맞추고, 지난 선택이 더는 맞지 않으면 지움

/* ================= 인턴십 이미지 확대 보기 ================= */
function closeLightbox() { internLightbox.classList.remove('is-open'); internLightboxImg.src = ''; }
document.querySelectorAll('.intern-zoom-target img').forEach((img) => img.parentNode.addEventListener('click', () => {
  internLightboxImg.src = img.getAttribute('src');
  internLightboxImg.alt = img.alt;
  internLightbox.classList.add('is-open');
}));
internLightboxClose.addEventListener('click', closeLightbox);
internLightbox.addEventListener('click', (e) => { if (e.target === internLightbox) closeLightbox(); });
window.addEventListener('keydown', (e) => { if (e.key === 'Escape' && internLightbox.classList.contains('is-open')) closeLightbox(); });

/* ================= Contact 복사 버튼 ================= */
document.querySelectorAll('.contact-copy').forEach((button) => {
  const label = button.getAttribute('aria-label');
  const setLabel = (text, tip) => { button.setAttribute('aria-label', text); button.title = tip; };
  button.addEventListener('click', async () => {
    let copied = true;
    try {
      await navigator.clipboard.writeText(button.dataset.copy);
    } catch {
      /* 브라우저가 위 방식을 막으면 예전 방식으로 복사 */
      const field = document.createElement('textarea');
      field.value = button.dataset.copy;
      field.style.cssText = 'position: fixed; opacity: 0';
      document.body.appendChild(field);
      field.select();
      copied = document.execCommand('copy');
      field.remove();
      button.focus();
    }
    setLabel(copied ? '복사됨' : '복사 실패', copied ? '복사됨' : '복사 실패');
    button.classList.toggle('is-copied', copied);
    clearTimeout(button._copyTimer);
    button._copyTimer = setTimeout(() => { setLabel(label, '복사'); button.classList.remove('is-copied'); }, 1600);
  });
});

/* ================= 슬라이드 애니메이션 (여기부터 끝까지) =================
   컴퓨터에서 '동작 줄이기'를 켠 사람에게는 재생하지 않고 완성된 모습만 보여 줌 */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  /* ================= 함께 쓰는 도구 ================= */
  const byId = (id) => document.getElementById(id);
  const findAll = (root, q) => [...root.querySelectorAll(q)];
  const clamp = (v, min = 0, max = 1) => Math.max(min, Math.min(max, v));
  const easeOut = (t) => 1 - (1 - t) ** 3; // 끝에서 부드럽게 멈춤
  const easeGlide = (t) => 1 - (1 - t ** 1.7) ** 4; // 멈춘 상태에서 부드럽게 출발해 길게 감속
  const easeBetween = (ms, from, to) => easeOut(clamp((ms - from) / (to - from))); // from~to(ms) 구간의 진행도 0~1

  /* SVG 요소를 만들어 parent 안에 넣음 */
  function addSvg(parent, tag, attrs) {
    const el = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attrs).forEach(([k, v]) => el.setAttribute(k, v));
    return parent.appendChild(el);
  }
  /* 값이 달라졌을 때만 바꿈. 같은 값을 다시 넣어도 Safari는 그림을 새로 그림 */
  const setAttr = (el, name, value) => { if (el.getAttribute(name) !== String(value)) el.setAttribute(name, value); };
  /* (x, y)를 고정한 채 가로 sx배, 세로 sy배로 크기를 바꿈 */
  const scaleFrom = (el, x, y, sx, sy) => setAttr(el, 'transform', `translate(${x} ${y}) scale(${sx} ${sy}) translate(${-x} ${-y})`);
  /* 원그래프: 12시 방향부터 시계 방향으로 p(0~1)만큼만 보이게 자름. sweep은 자르는 모양(clipPath)의 id */
  function drawPie(els, sweep, cx, cy, r, p) {
    const a = Math.min(p, 0.9999) * Math.PI * 2;
    setAttr(byId(sweep).firstElementChild, 'd', `M${cx} ${cy}V${cy - r}A${r} ${r} 0 ${a > Math.PI ? 1 : 0} 1 ${cx + r * Math.sin(a)} ${cy - r * Math.cos(a)}Z`);
    els.forEach((el) => p < 1 ? el.setAttribute('clip-path', `url(#${sweep})`) : el.removeAttribute('clip-path'));
  }
  /* 숫자 글자를 p(0~1)만큼의 값으로 바꿈. 소수점 자릿수는 원래 글자를 따름 */
  const countUp = (value, p) => (value * p).toFixed(value.includes('.') ? 1 : 0);

  /* 슬라이드가 절반(shown) 이상 보이면 draw(0~1)를 재생하고, 화면 밖으로 나가면 처음으로 되돌림 */
  function playOnView(slide, draw, duration = 1800, shown = 0.5) {
    let frame = 0, played = false;
    draw(0);
    new IntersectionObserver(([e]) => {
      if (e.intersectionRatio >= shown && !played) {
        played = true; let start;
        const tick = (now) => { start ??= now; const t = Math.min(1, (now - start) / duration); draw(t); if (t < 1) frame = requestAnimationFrame(tick); };
        frame = requestAnimationFrame(tick);
      } else if (!e.isIntersecting) { cancelAnimationFrame(frame); played = false; draw(0); }
    }, { root: bmScrollDeck, threshold: [0, shown] }).observe(slide);
  }

  /* 슬라이드가 보이는 동안 draw(지난 시간)를 계속 실행 */
  function loopOnView(slides, draw) {
    const seen = new Map();
    let frame = 0, start;
    const tick = (now) => { start ??= now; draw(now - start); frame = requestAnimationFrame(tick); };
    draw(0);
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => seen.set(e.target, e.isIntersecting ? e.intersectionRatio : -1));
      const ratios = [...seen.values()];
      if (ratios.some((v) => v >= 0.4) && !frame) { start = undefined; frame = requestAnimationFrame(tick); }
      else if (ratios.every((v) => v < 0)) { cancelAnimationFrame(frame); frame = 0; draw(0); }
    }, { root: bmScrollDeck, threshold: [0, 0.4] });
    slides.forEach((slide) => io.observe(slide));
  }

  /* ================= 휴대폰용 Case Study (index.html의 .m-case) ================= */
  /* data-play가 붙은 묶음이 화면에 충분히 들어오면 안의 것을 재생
     data-num: 숫자가 0에서 올라감, data-grow="x|y": 막대가 자람, data-pop: 원이 커짐, data-pie: 원그래프가 채워짐, data-late: 끝날 때쯤 나타남, data-rise: 떨어진 거리(px)에서 제자리로(data-x가 함께 있으면 옆에서) */
  findAll(document, '.m-case [data-play]').forEach((box) => {
    const nums = findAll(box, '[data-num]').map((el) => { const text = el.textContent; return { el, text, value: text.replace('%', '') }; });
    const grows = findAll(box, '[data-grow]'), pops = findAll(box, '[data-pop]'), lates = findAll(box, '[data-late]'), rises = findAll(box, '[data-rise]');
    const pies = findAll(box, '[data-pie]').map((el) => ({ els: [el], id: el.dataset.pie, cx: +el.dataset.cx, cy: +el.dataset.cy, r: +el.dataset.r }));
    playOnView(box, (t) => {
      const p = easeOut(t), done = t >= 1;
      nums.forEach(({ el, text, value }) => { el.textContent = done ? text : countUp(value, p) + '%'; el.style.opacity = done ? '' : Math.min(1, p * 3); });
      grows.forEach((el) => { el.style.transform = done ? '' : el.dataset.grow === 'x' ? `scaleX(${p})` : `scaleY(${p})`; });
      pops.forEach((el) => { el.style.transform = done ? '' : `scale(${p})`; });
      pies.forEach(({ els, id, cx, cy, r }) => drawPie(els, id, cx, cy, r, p));
      lates.forEach((el) => { el.style.opacity = done ? '' : clamp((p - 0.75) / 0.25); });
      rises.forEach((el) => { el.style.transform = done ? '' : `translate${'x' in el.dataset ? 'X' : 'Y'}(${(el.dataset.rise * (1 - p)).toFixed(2)}px)`; el.style.opacity = done ? '' : clamp(t * 4); });
    }, 1600, 0.6);
  });
  /* 화살표, 여정 곡선: 위에서 아래로(data-draw="right"는 왼쪽에서 오른쪽으로) 한 번 그려짐 */
  findAll(document, '.m-case [data-draw]').forEach((el) => playOnView(el, (t) => { const p = (100 * easeOut(t)).toFixed(2); el.style.webkitMaskImage = el.style.maskImage = t < 1 ? `linear-gradient(${el.dataset.draw === 'right' ? '90deg, ' : ''}#000 ${p}%, transparent ${p}%)` : ''; }, +(el.dataset.time || 900), +(el.dataset.shown || 1)));
  /* 점선 화살표: 시작점에서 화살촉까지 그려졌다 사라지기를 반복. 점선은 그대로 두고 흰 선(mask)이 지나간 만큼만 보임 */
  const drawTime = 900, holdTime = 700, syncedArrows = new Map(); // 모든 프로젝트의 점선 화살표가 같은 시간(ms) 동안 그려짐. 같은 묶음(.m-sec) 안에서는 길이가 달라도 함께 출발하고 함께 도착
  findAll(document, '.m-case [data-loop]').forEach((svg, i) => {
    const [line] = svg.children, length = line.getTotalLength() + 8, id = `mLoop${i}`, [, , width, height] = svg.getAttribute('viewBox').split(' ').map(Number);
    const shown = addSvg(svg, 'g', { mask: `url(#${id})` });
    shown.append(...[...svg.children].filter((el) => el.localName === 'path'));
    const mask = addSvg(svg, 'mask', { id, maskUnits: 'userSpaceOnUse', x: -4, y: -4, width: width + 8, height: height + 8 });
    const show = addSvg(mask, 'path', { d: line.getAttribute('d'), fill: 'none', stroke: '#fff', 'stroke-width': 14, 'stroke-linecap': 'butt', 'stroke-dasharray': `${length} 9999` });
    const end = line.getPointAtLength(1e4), tip = addSvg(mask, 'circle', { cx: end.x, cy: end.y, r: 8, fill: '#fff' });
    const draw = (elapsed) => {
      const t = elapsed % (drawTime + holdTime + 700), p = 0.5 - Math.cos(clamp(t / drawTime) * Math.PI) / 2;
      setAttr(show, 'stroke-dasharray', `${(length * p).toFixed(1)} 9999`);
      setAttr(show, 'visibility', p ? 'visible' : 'hidden');
      setAttr(tip, 'visibility', p > 0.93 ? 'visible' : 'hidden');
      shown.style.opacity = 1 - clamp((t - drawTime - holdTime) / 400);
    };
    const box = svg.closest('.m-sec') || svg;
    syncedArrows.set(box, [...(syncedArrows.get(box) || []), { svg, draw }]);
  });
  syncedArrows.forEach((arrows) => loopOnView(arrows.map(({ svg }) => svg), (elapsed) => arrows.forEach(({ draw }) => draw(elapsed))));

  /* 가로로 긴 그림 아래의 스크롤바 */
  findAll(document, '.m-scrollbar').forEach((bar) => {
    const wide = bar.previousElementSibling, thumb = bar.firstElementChild;
    const follow = () => {
      if (!wide.scrollWidth) return;
      const x = clamp(wide.scrollLeft / (wide.scrollWidth - wide.clientWidth || 1)), part = wide.clientWidth / wide.scrollWidth;
      thumb.style.width = `${(part * 100).toFixed(2)}%`;
      thumb.style.left = `${(x * (1 - part) * 100).toFixed(2)}%`;
    };
    wide.addEventListener('scroll', follow, { passive: true });
    new ResizeObserver(follow).observe(wide);
    /* 막대를 잡으면 잡은 자리 그대로, 빈 곳을 누르면 막대 가운데가 그 자리로 옴 */
    let grab = null;
    const drag = (e) => { const room = bar.clientWidth - thumb.offsetWidth; wide.scrollLeft = clamp((e.clientX - bar.getBoundingClientRect().left - grab) / room) * (wide.scrollWidth - wide.clientWidth); };
    bar.addEventListener('pointerdown', (e) => {
      const at = e.clientX - thumb.getBoundingClientRect().left;
      grab = at >= 0 && at <= thumb.offsetWidth ? at : thumb.offsetWidth / 2;
      bar.setPointerCapture(e.pointerId);
      drag(e);
    });
    bar.addEventListener('pointermove', (e) => { if (grab !== null) drag(e); });
    ['pointerup', 'pointercancel'].forEach((type) => bar.addEventListener(type, () => { grab = null; }));
  });

  /* 맨 위로 / 맨 아래로 버튼 (모든 프로젝트) */
  const [toTop, toBottom] = findAll(document, '.m-jump button');
  const markEnds = () => {
    const top = bmScrollDeck.scrollTop, end = bmScrollDeck.scrollHeight - bmScrollDeck.clientHeight;
    toTop.classList.toggle('is-end', top < 4);
    toBottom.classList.toggle('is-end', top > end - 4);
  };
  [toTop, toBottom].forEach((button) => button.addEventListener('click', () => bmScrollDeck.scrollTo({
    top: button === toTop ? 0 : bmScrollDeck.scrollHeight,
    behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'
  })));
  bmScrollDeck.addEventListener('scroll', markEnds, { passive: true });
  const heights = new ResizeObserver(markEnds); // 프로젝트를 바꿔 길이가 달라졌을 때
  [bmScrollDeck, ...bmScrollDeck.children].forEach((el) => heights.observe(el));

  /* ================= 표지 네 장의 휴대폰 (각 프로젝트 1번) ================= */
  /* 휴대폰 구도에 맞춰 프로젝트마다 다르게 움직임. 모두 제자리(원래 배치)에서 멈춤 */
  const coverMotions = {
    /* 배민: 위아래로 어긋나게 선 두 대가 서로 반대 방향에서 미끄러져 들어와 맞춰짐 */
    bmSlide1: { duration: 1300, phones: [{ y: 70 }, { y: -70 }] },
    /* 엽떡: 손에 든 한 대가 아래에서 떠오름 */
    ytSlide1: { duration: 1200, end: 1000, phones: [{ y: 40 }] },
    /* 모아: 기울어져 떠 있는 두 대가 대각선 바깥에서 돌면서 모여듦 */
    moaSlide1: { duration: 1400, phones: [{ x: -44, y: -32, rotate: -10, origin: '24% 39%' }, { x: 44, y: 32, rotate: 10, origin: '75.5% 61%' }] },
    /* 커리어루트: 살짝 겹친 두 대가 천천히 다가오며, 입체적으로 돌아 좌우 위아래로 어긋나게 펼쳐짐
       fade: 나타나는 시간, ease: 움직임의 빠르기, rise/scale: 두 대가 함께 떠오르는 거리/처음 크기, delay: 늦게 출발하는 시간, turn: 세로축으로 돌아간 각도 */
    careerSlide1: { duration: 3000, start: 350, end: 2850, fade: 900, ease: easeGlide, rise: 34, scale: 0.94, phones: [{ x: 40, y: -18, turn: 16, origin: '28.3% 59.7%' }, { x: -40, y: 18, turn: -16, delay: 150, origin: '73.6% 44.9%' }] }
  };
  Object.entries(coverMotions).forEach(([id, { duration, start = 0, end = duration, fade = 350, ease = easeOut, rise = 0, scale = 1, phones: from }]) => {
    const cover = byId(id), phoneGroup = cover.querySelector('.cover-phones'), phones = findAll(phoneGroup, '.cover-phone');
    playOnView(cover, (t) => {
      const ms = t * duration, far = 1 - easeOut(easeOut(t)); // far: 1(출발) → 0(제자리)
      phoneGroup.style.transform = t < 1 && (rise || scale < 1) ? `translateY(${(rise * far).toFixed(2)}px) scale(${(1 - (1 - scale) * far).toFixed(4)})` : '';
      phoneGroup.style.opacity = t < 1 ? clamp(ms / fade) : ''; // 두 대가 서로 비치지 않게 묶어서 나타냄
      phones.forEach((el, i) => {
        const { x = 0, y = 0, rotate = 0, turn = 0, delay = 0, origin = '' } = from[i];
        const left = 1 - ease(clamp((ms - start - delay) / (end - start))); // left: 1(출발) → 0(제자리)
        el.style.transformOrigin = origin;
        el.style.transform = t < 1 ? `translate(${(x * left).toFixed(2)}px, ${(y * left).toFixed(2)}px) ${turn ? `perspective(1600px) rotateY(${(turn * left).toFixed(3)}deg) ` : ''}rotate(${(rotate * left).toFixed(3)}deg)` : '';
      });
    }, duration);
  });

  /* ================= 표지 네 장의 Contribution 퍼센트 (각 프로젝트 1번) ================= */
  /* 숫자가 0에서 차오름. 위에서부터 step(ms)씩 늦게 출발해 차례로 채워짐 */
  Object.keys(coverMotions).forEach((id) => {
    const cover = byId(id), length = 1100, step = 110;
    const nums = findAll(cover, '.x4-meta-val-light').filter((el) => /^\d+%$/.test(el.textContent)).map((el) => {
      /* 원래 글자(final)는 자리만 지키고, 바뀌는 숫자(live)를 오른쪽 끝에 맞춰 겹침. % 위치가 흔들리지 않음 */
      const value = el.textContent.slice(0, -1), final = document.createElement('span'), live = document.createElement('span');
      final.textContent = el.textContent;
      live.style.cssText = 'position: absolute; right: 0; top: 0';
      live.setAttribute('aria-hidden', 'true');
      el.replaceChildren(final, live);
      return { value, final, live };
    });
    const duration = length + step * (nums.length - 1);
    playOnView(cover, (t) => nums.forEach(({ value, final, live }, i) => {
      const p = t < 1 ? easeBetween(t * duration, step * i, step * i + length) : 1;
      final.style.opacity = p < 1 ? 0 : '';
      live.textContent = p < 1 ? countUp(value, p) + '%' : '';
      live.style.opacity = Math.min(1, p * 4);
    }), duration);
  });

  /* ================= 배민 4번 그래프 ================= */
  /* 그래프와 수치가 0에서 차오름 */
  {
    const slide = byId('bmSlide4');
    const vbars = findAll(slide, '.bm4-vbar'), hbars = findAll(slide, '.bm4-hbar'), pies = findAll(slide, '.bm4-pie'), bubbles = findAll(slide, '.bm4-bubble');
    const nums = findAll(slide, 'text').filter((el) => /\d%$|^\d+\.\d$|^27$/.test(el.textContent)).map((el) => {
      const text = el.textContent, [end, value] = text.match(/(\d+(?:\.\d)?)%?$/);
      return { el, text, value, before: text.slice(0, -end.length), unit: end.slice(value.length), x: +el.getAttribute('x'), len: +el.getAttribute('textLength'),
        center: /^[\d.]+%?$/.test(text) };
    });
    const bubbleTexts = findAll(slide, 'text').filter((el) => +el.getAttribute('x') > 3000 && +el.getAttribute('y') > 1800);
    playOnView(slide, (t) => {
      const p = easeOut(t), done = p >= 1;
      vbars.forEach((el) => scaleFrom(el, 0, 1337, 1, p));
      hbars.forEach((el) => scaleFrom(el, 1577.4, 0, p, 1));
      bubbles.forEach((el) => scaleFrom(el, el.cx.baseVal.value, el.cy.baseVal.value, p, p));
      drawPie(pies, 'bm4Sweep', 3819, 1107, 240, p);
      nums.forEach(({ el, text, value, before, unit, x, len, center }) => {
        /* textLength가 없는 숫자는 완성 글자의 실제 폭을 재서 가운데 위치를 고정 */
        let width = len;
        if (!width) { el.textContent = text; width = el.getComputedTextLength(); }
        el.textContent = done ? text : before + countUp(value, p) + unit;
        /* 숫자가 바뀌는 동안에는 자간이 벌어지지 않게 textLength를 잠시 해제 */
        if (done && len) el.setAttribute('textLength', len); else el.removeAttribute('textLength');
        el.setAttribute('x', !done && center ? x + width / 2 : x);
        el.style.textAnchor = !done && center ? 'middle' : '';
        el.style.opacity = Math.min(1, p * 3);
      });
      /* 버블 안 글자는 원이 충분히 커진 뒤에 나타남 */
      bubbleTexts.forEach((el) => { el.style.opacity = Math.max(0, (p - 0.75) / 0.25); });
    });
  }

  /* ================= 배민 5번, 6번 화살표 ================= */
  /* 화살표가 모양을 따라 왼쪽에서 오른쪽으로 순서대로 그려짐 (사진 속 화살표를 마스크로 가렸다가 보여 줌) */
  const full = { x: 0, y: 0, width: 1530, height: 860.625 };
  /* image 위에 마스크를 씌워 돌려줌. 마스크 안의 검은 선은 가려지고 흰 선은 보임 */
  function addMask(svg, image, id) {
    const mask = addSvg(svg, 'mask', { id, maskUnits: 'userSpaceOnUse', ...full });
    addSvg(mask, 'rect', { ...full, fill: '#fff' });
    image.setAttribute('mask', `url(#${id})`);
    return mask;
  }
  Object.entries({
    bmSlide5: [{ image: 'x^="520"', d: 'M520 600H568', w: 24 }, { image: 'x^="964"', d: 'M964 600H1012', w: 24 }],
    bmSlide6: [{ image: 'y^="762"', d: 'M420 776.7H1114', w: 30 }]
  }).forEach(([id, arrows]) => {
    const slide = byId(id), svg = slide.querySelector('svg');
    const lines = arrows.map(({ image, d, w }, i) => {
      const mask = addMask(svg, svg.querySelector(`image[${image}]`), `${id}Arrow${i}`);
      const style = { d, fill: 'none', 'stroke-width': w, 'stroke-linecap': 'square' };
      addSvg(mask, 'path', { ...style, stroke: '#000' });
      const show = addSvg(mask, 'path', { ...style, stroke: '#fff' }), length = show.getTotalLength() + w;
      setAttr(show, 'stroke-dasharray', `${length} ${length}`);
      return { show, length };
    });
    playOnView(slide, (time) => {
      const p = time < 0.5 ? 2 * time * time : 1 - 2 * (1 - time) ** 2;
      lines.forEach(({ show, length }, i) => {
        const t = clamp(p * lines.length - i);
        show.style.display = t ? '' : 'none';
        show.setAttribute('stroke-dashoffset', length * (1 - t));
      });
    });
  });

  /* ================= 배민 10번 그래프 ================= */
  /* 막대·도넛·수치가 0에서 차오름 */
  {
    const slide = byId('bmSlide10'), bars = findAll(slide, '.bm10-bar'), donuts = findAll(slide, '.bm10-donut'), arrows = findAll(slide, '.bm10-arrow');
    const nums = findAll(slide, 'text').filter((el) => /^[\d.]+%$/.test(el.textContent)).map((el) => ({ el, value: el.textContent.slice(0, -1), len: el.getAttribute('textLength') }));
    playOnView(slide, (t) => {
      const p = easeOut(t);
      bars.forEach((el) => scaleFrom(el, 0, 997, 1, p));
      drawPie(donuts, 'bm10Sweep', 1935, 806, 160, p);
      nums.forEach(({ el, value, len }) => {
        el.textContent = (p < 1 ? countUp(value, p) : value) + '%';
        if (p < 1) el.removeAttribute('textLength'); else el.setAttribute('textLength', len);
      });
      arrows.forEach((el) => { el.style.opacity = Math.max(0, p * 3 - 2); });
    }, 1400);
  }

  /* ================= 엽떡 3번, 4번, 5번 그래프 ================= */
  ['ytSlide3', 'ytSlide4', 'ytSlide5'].forEach((id) => {
    const slide = byId(id), svg = slide.querySelector('svg');
    const all = (q) => findAll(svg, q);
    /* target을 name이라는 이름의 모양(tag)으로 자르고, 그 모양을 돌려줌 */
    const clip = (target, name, tag, attrs = {}) => {
      target.setAttribute('clip-path', `url(#${name})`);
      return addSvg(addSvg(svg, 'clipPath', { id: name }), tag, attrs);
    };
    /* 가로 막대: 기준선에서 뻗어 나감 (y4b, y4d는 오른쪽이 기준선) */
    const hbars = all('rect[fill^="url(#ytH"], rect[fill^="url(#y4"]').filter((el) => +el.getAttribute('height') < 200).map((el) => {
      const left = /y4[bd]/.test(el.getAttribute('fill'));
      return { el, x: +el.getAttribute('x') + (left ? +el.getAttribute('width') : 0) };
    });
    const vbars = all('rect[fill^="url(#ytV"]');
    const donut = svg.querySelector('.yt-donut');
    /* 반원 게이지: 왼쪽에서 시계 방향으로 채움 */
    const gauges = all('path[fill="url(#y4g)"]').map((el, i) => ({
      ...[{ cx: 450, cy: 494, end: 85 }, { cx: 1083, cy: 493, end: 101 }][i],
      sweep: clip(el, `${id}Gauge${i}`, 'path')
    }));
    const nums = all('text').filter((el) => /^(\d+\.\d( \/ 5)?|\d+%)$/.test(el.firstChild.nodeValue)).map((el) => {
      const text = el.firstChild.nodeValue, [value] = text.match(/^\d+(\.\d)?/);
      return { el, node: el.firstChild, text, value, unit: text.slice(value.length) };
    });
    /* 여정 곡선: 왼쪽부터 그려지고, 선이 닿는 지점의 점과 말풍선이 나타남 */
    const line = svg.querySelector('path[stroke-dasharray="22 22"]');
    const reveal = line && clip(line, `${id}Line`, 'rect', { x: 700, y: 640, height: 320 });
    const marks = [];
    if (line) {
      all('circle').forEach((el) => marks.push({ el, x: +el.getAttribute('cx') }));
      all('image.shade').forEach((shade) => { // 말풍선: 그림자, 모양, 글자 순서
        let el = shade.nextElementSibling;
        const x = parseFloat(el.getAttribute('d').slice(1)) + 80;
        marks.push({ el: shade, x });
        do { marks.push({ el, x }); el = el.nextElementSibling; } while (el && el.tagName === 'text');
      });
    }

    playOnView(slide, (t) => {
      const p = easeOut(t);
      hbars.forEach(({ el, x }) => scaleFrom(el, x, 0, p, 1));
      vbars.forEach((el) => scaleFrom(el, 0, 1133, 1, p));
      if (donut) drawPie([donut], 'yt3Sweep', 460, 896, 220, p);
      gauges.forEach(({ cx, cy, sweep, end }) => {
        const a = (end * p * Math.PI) / 180;
        setAttr(sweep, 'd', `M${cx} ${cy}L${cx - 200} ${cy + 10}L${cx - 200} ${cy}A200 200 0 0 1 ${cx - 200 * Math.cos(a)} ${cy - 200 * Math.sin(a)}Z`);
      });
      nums.forEach(({ el, node, text, value, unit }) => {
        node.nodeValue = p < 1 ? countUp(value, p) + unit : text;
        el.style.opacity = Math.min(1, p * 3);
      });
      if (reveal) {
        const width = 1340 * p;
        setAttr(reveal, 'width', width);
        marks.forEach(({ el, x }) => { el.style.opacity = p < 1 ? clamp((700 + width - x) / 80) : 1; });
      }
    });
  });

  /* ================= 엽떡 11번, 12번, 14번 그래프 + 19번 분홍색 수치 ================= */
  /* 도넛·막대·수치가 0에서 차오름. 막대의 기준선은 data-origin, 도넛의 중심과 반지름은 data-cx, data-cy, data-r */
  ['ytSlide11', 'ytSlide12', 'ytSlide14', 'ytSlide19'].forEach((id) => {
    const slide = byId(id), fades = findAll(slide, '[data-label]');
    const bars = findAll(slide, '.yt-bar').map((el) => { const [axis, at] = el.dataset.origin.split(':'); return { el, axis, at }; });
    const donuts = findAll(slide, '.yt-donut').map((el) => ({ el, sweep: el.dataset.sweep, cx: +el.dataset.cx, cy: +el.dataset.cy, r: +el.dataset.r }));
    const nums = findAll(slide, '[data-count]').map((el) => ({ el, text: el.textContent, x: +el.getAttribute('x'), len: +el.getAttribute('textLength') }));
    if (id === 'ytSlide14') fades.push(...nums.map(({ el }) => el));
    playOnView(slide, (t) => {
      const p = easeOut(t);
      bars.forEach(({ el, axis, at }) => axis === 'x' ? scaleFrom(el, at, 0, p, 1) : scaleFrom(el, 0, at, 1, p));
      donuts.forEach(({ el, sweep, cx, cy, r }) => drawPie([el], sweep, cx, cy, r, p));
      nums.forEach(({ el, text, x, len }) => { // 숫자는 오른쪽 끝을 고정해 %와 떨어지지 않게 함
        el.textContent = p < 1 ? countUp(text, p) : text;
        el.setAttribute('x', p < 1 ? x + len : x);
        el.style.textAnchor = p < 1 ? 'end' : '';
        if (p < 1) el.removeAttribute('textLength'); else el.setAttribute('textLength', len);
      });
      fades.forEach((el) => { el.style.opacity = Math.min(1, p * 3); });
    }, 1800, id === 'ytSlide19' ? 0.7 : 0.5); // 19번은 수치가 아래쪽에 있어, 슬라이드가 더 올라온 뒤 시작
  });

  /* ================= 엽떡 7번, 8번, 9번, 10번, 15번, 16번 점선 화살표 + 배민 8번 화살표 + 모아 연결선 + 커리어루트 8→9번 연결선 ================= */
  /* 엽기떡볶이 7~10·15·16번: 출발점 동그라미가 나타난 뒤 점선 화살표가 도착점까지 그려지고, 화살표마다 따로 계속 반복됨
     15번과 16번은 시계 하나를 함께 씀: data-link가 있는 점선은 15번에서 출발해 16번의 두 도착점까지 한 줄로 이어 그려짐 (값은 출발점부터의 거리)
     커리어루트 8→9번도 15→16번과 같은 방식으로 이어 그려짐 (점선이 아닌 실선)
     모아 6·9·13~17번 연결선과 배달의민족 8번(UI 2/2): 같은 속도와 간격으로 반복됨 (사진 속 화살표를 마스크로 가렸다가 보여 줌) */
  {
    const LONG = 500, SHORT = 500;  // 긴 화살표, 짧은 화살표를 그리는 시간(ms)
    const DOT = 250;                // 출발점 동그라미가 커지며 나타나는 시간(ms)
    const HOLD = 600, FADE = 300, REST = 100; // 완성 후 유지, 사라짐, 다시 시작 전 쉼(ms)
    [['ytSlide7'], ['ytSlide8'], ['ytSlide9'], ['ytSlide10'], ['ytSlide15', 'ytSlide16'], ['careerSlide8', 'careerSlide9']].forEach((ids) => {
      const slides = ids.map((id) => byId(id));
      const flows = slides.flatMap((slide) => findAll(slide, '.yt-flow')).map((el) => {
        const line = el.querySelector('.yt-flow-line'), length = line.getTotalLength(), dash = line.getAttribute('stroke-dasharray');
        const link = el.dataset.link, time = link || length > 300 ? LONG : SHORT;
        return { el, line, link, from: +(link || 0), total: length, end: el.querySelector('.yt-flow-end'), head: el.querySelector('.yt-flow-head'), dot: el.querySelector('.yt-flow-dot'), length, dash, on: dash.split(' ').map(Number), time, wait: 0 };
      });
      /* 앞에서부터 shown 길이까지만 점선을 보여 줌 */
      function reveal({ line, head, length, dash, on, from, total }, p) {
        const shown = clamp(total * p - from, 0, length), parts = [];
        for (let s = 0, i = 0; s < shown; i += 2) {
          const d = on[i % on.length], g = on[(i + 1) % on.length];
          parts.push(Math.min(d, shown - s), s + d < shown ? g : 9999);
          s += d + g;
        }
        if (parts.length) parts[parts.length - 1] = 9999;
        line.style.visibility = parts.length ? '' : 'hidden';
        setAttr(line, 'stroke-dasharray', shown >= length ? dash : parts.map((v) => +v.toFixed(2)).join(' ') || dash);
        if (head) head.style.opacity = clamp((shown - length + 16) / 16);
      }
      /* 이어진 점선: 전체 길이를 함께 쓰고, 끝점 동그라미는 선이 닿는 순간 나타남 */
      const linked = flows.filter((f) => f.link), whole = Math.max(...linked.map((f) => f.from + f.length));
      linked.forEach((f) => { f.total = whole; f.arrive = DOT + (f.time * Math.acos(1 - (2 * (f.from + f.length)) / whole)) / Math.PI; });
      flows.forEach((f) => { if (f.dot || f.link) f.wait = DOT; f.radius = +(f.dot || f.end)?.getAttribute('r'); });
      /* 살짝 커졌다가 제 크기로 돌아옴 */
      function pop(dot, radius, t) {
        const q = clamp(t / DOT) - 1;
        setAttr(dot, 'r', (radius * Math.max(0, 1 + 2.7 * q ** 3 + 1.7 * q ** 2)).toFixed(2));
      }
      function draw(elapsed) {
        flows.forEach((f) => {
          const drawn = f.wait + f.time, t = elapsed % (drawn + HOLD + FADE + REST), p = clamp((t - f.wait) / f.time);
          if (f.dot) pop(f.dot, f.radius, t);
          if (f.end) pop(f.end, f.radius, t - f.arrive);
          reveal(f, 0.5 - Math.cos(p * Math.PI) / 2);
          f.el.style.opacity = 1 - clamp((t - drawn - HOLD) / FADE);
        });
      }
      loopOnView(slides, draw);
    });

    /* 배달의민족 8번 */
    const slide = byId('bmSlide8'), svg = slide.querySelector('svg');
    const mask = addMask(svg, svg.querySelector('image[x^="123"]'), 'bmSlide8Flow');
    const arrows = ['M264.5 600.6H283.5V543.3H302.6', 'M441 536.1H463.4V404.8H514.8', 'M698.7 410H731.7V490.1H770.8'].map((d) => {
      addSvg(mask, 'path', { d, fill: 'none', stroke: '#000', 'stroke-width': 16 });
      const show = addSvg(mask, 'path', { d, fill: 'none', stroke: '#fff', 'stroke-width': 16 }), length = show.getTotalLength();
      return { show, length, time: length > 200 ? LONG : SHORT };
    });
    loopOnView([slide], (elapsed) => arrows.forEach(({ show, length, time }) => {
      const t = elapsed % (time + HOLD + FADE + REST), p = 0.5 - Math.cos(clamp(t / time) * Math.PI) / 2;
      show.style.visibility = p ? '' : 'hidden';
      setAttr(show, 'stroke-dasharray', `${length * p} 9999`);
      show.style.opacity = 1 - clamp((t - time - HOLD) / FADE);
    }));

    /* 모아 6번, 9번, 13~17번: 사진 속 연결선을 배경색으로 덮어 두었다가 같은 속도와 간격으로 드러냄
       d: 선의 경로, w: 덮는 너비, start/end: 시작점/끝점 동그라미
       copy: 선 뒤에 휴대폰 테두리 등이 있는 구간 [x, y, 너비, 높이, dy]. 흰색 대신 사진을 세로로 dy만큼 옮겨 덮어 뒤 그림이 끊기지 않게 함 */
    /* 선 d의 둘레(여백 pad 포함). 덮개와 가리개를 이 범위로만 만듦 (슬라이드 전체로 두면 매 순간 계산이 많아 버벅임) */
    function around(d, pad) {
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', d);
      const length = path.getTotalLength(), spots = Array.from({ length: 101 }, (_, i) => path.getPointAtLength(length * i / 100));
      const xs = spots.map((s) => s.x), ys = spots.map((s) => s.y);
      const x = Math.max(0, Math.floor(Math.min(...xs)) - pad), y = Math.max(0, Math.floor(Math.min(...ys)) - pad);
      return { x, y, width: Math.min(2295, Math.ceil(Math.max(...xs)) + pad) - x, height: Math.min(1291, Math.ceil(Math.max(...ys)) + pad) - y };
    }
    Object.entries({
      moaSlide6: [
        { d: 'M1305 509.7H1477.7A12 12 0 0 1 1489.7 521.7V699', w: 9, start: [1305, 509.7] },
        { d: 'M902 1009.5H798', w: 7, start: [902, 1009.5], copy: [780, 990, 145, 40, -28], screen: [780, 990, 61, 40] }
      ],
      moaSlide9: [{ d: 'M1200 1122H1393.6', w: 7, end: [1393.6, 1122], copy: [1190, 1100, 225, 44, -24], screen: [1190, 1100, 45, 44] }],
      moaSlide13: [{ d: 'M926 2.5H439.5A15 15 0 0 0 424.5 17.5V694', w: 10, copy: [775, 0, 155, 9, -14] }],
      moaSlide14: [{ d: 'M1610 505.5H1162A14.5 14.5 0 0 0 1147.5 520V741', w: 11 }],
      moaSlide15: [
        { d: 'M541 1046.5H637.7A22 22 0 0 0 659.7 1024.5V610.3A22 22 0 0 1 681.7 588.3H770', w: 9, end: [770, 588.3], copy: [[530, 1040, 60, 13, 10], [738, 575, 16, 27, -20]], screen: [[530, 1040, 36, 13], [754, 570, 34, 36]] },
        { d: 'M1703.3 958.7H1816', w: 9, start: [1703.3, 958.7], copy: [1688, 943, 130, 32, -22], screen: [1688, 943, 59, 32] }
      ],
      moaSlide16: [
        { d: 'M299.5 599V692A25 25 0 0 0 324.5 717H494', w: 10, start: [299.2, 599] },
        { d: 'M875 162H975', w: 24 },
        { d: 'M1324 162H1424', w: 24 },
        { d: 'M1715.8 599Q1772 577 1834 610', w: 20, start: [1715.8, 599], copy: [1700, 580, 140, 40, 28] }
      ],
      moaSlide17: [{ d: 'M573.7 652.5V600A22 22 0 0 1 595.7 578H1130', w: 9, start: [573.7, 652.5] }]
    }).forEach(([id, lines]) => {
      const slide = byId(id), svg = slide.querySelector('svg'), image = svg.querySelector('image');
      const flows = lines.map(({ d, w, start, end, copy = [], screen = [] }, n) => {
        const name = `${id}Line${n}`, cover = addSvg(svg, 'g', { mask: `url(#${name})` }), area = around(d, w + 20);
        const list = (v) => (Array.isArray(v[0]) || !v.length ? v : [v]), copies = list(copy), screens = list(screen);
        const atCopy = ([x, y]) => copies.some((c) => c[0] === x && c[1] === y);
        /* 흰색은 copy 구간과, 따로 떨어진 screen 구간을 비우고 칠함 (겹치면 Safari에서 테두리 위에 옅은 윤곽선이 생김) */
        addSvg(cover, 'path', { d: `M${area.x} ${area.y}h${area.width}v${area.height}h${-area.width}Z${[...copies, ...screens.filter((s) => !atCopy(s))].map(([x, y, width, height]) => `M${x + 1} ${y + 1}h${width - 2}v${height - 2}h${2 - width}Z`).join('')}`, 'fill-rule': 'evenodd', fill: '#fff', class: 'flow-cover' });
        /* 다크모드 사진은 바탕이 투명해서, 옮겨 덮는 사진 뒤에도 바탕색을 깔아 줌 */
        copies.forEach(([x, y, width, height]) => {
          const skip = screens.find((s) => s[0] === x && s[1] === y)?.[2] ?? 0; // 흰 화면이 깔릴 자리는 비움 (Safari에서 옅은 윤곽선이 생김)
          addSvg(cover, 'rect', { x: x + skip, y, width: width - skip, height, class: 'flow-cover flow-under' });
        });
        /* 끝점이 흰 휴대폰 화면 안에 있는 곳은 다크모드에서도 흰색으로 덮음 */
        screens.forEach(([x, y, width, height]) => addSvg(cover, 'rect', { x, y, width, height, fill: '#fff', class: 'flow-screen' }));
        copies.forEach(([x, y, width, height, dy], c) => {
          addSvg(addSvg(svg, 'clipPath', { id: `${name}Clip${c}` }), 'rect', { x, y, width, height });
          const moved = addSvg(cover, 'g', { 'clip-path': `url(#${name}Clip${c})` }).appendChild(image.cloneNode());
          moved.setAttribute('y', +image.getAttribute('y') + dy);
        });
        const mask = addSvg(svg, 'mask', { id: name, maskUnits: 'userSpaceOnUse', ...area }), point = start || end;
        const line = (stroke, width, parent) => addSvg(parent, 'path', { d, fill: 'none', stroke, 'stroke-width': width });
        const dot = (fill, r, parent) => addSvg(parent, 'circle', { cx: point[0], cy: point[1], r, fill });
        line('#fff', w, mask);
        if (point) dot('#fff', 13, mask);
        const shown = addSvg(mask, 'g', {}), path = line('#000', w + 2, shown), length = path.getTotalLength();
        return { shown, path, length, dot: point && dot('#000', 0, shown), from: start ? 0 : DOT + LONG };
      });
      loopOnView([slide], (elapsed) => {
        const drawn = DOT + LONG, t = elapsed % (drawn + HOLD + FADE + REST), p = 0.5 - Math.cos(clamp((t - DOT) / LONG) * Math.PI) / 2;
        flows.forEach(({ shown, path, length, dot, from }) => {
          path.style.visibility = p ? '' : 'hidden';
          setAttr(path, 'stroke-dasharray', `${length * p} 9999`);
          if (dot) setAttr(dot, 'r', (15 * easeBetween(t, from, from + DOT)).toFixed(2));
          shown.style.opacity = 1 - clamp((t - drawn - HOLD) / FADE);
        });
      });
    });
  }

  /* ================= 모아 3번 그래프 ================= */
  /* 막대, 원그래프, 수치가 0에서 차오름 */
  const research = byId('moaSlide3'), bars = findAll(research, '.moa-bar'), labels = findAll(research, '.moa-label'), pie = research.querySelector('.moa-pie');
  const nums = findAll(research, '[data-count]').map((el) => ({ el, value: +el.textContent }));
  const cx = +pie.dataset.cx, cy = +pie.dataset.cy;
  playOnView(research, (t) => {
    const p = easeOut(t);
    bars.forEach((el) => scaleFrom(el, el.dataset.x, 0, p, 1));
    drawPie([pie], 'moa3Sweep', cx, cy, 160, p);
    nums.forEach(({ el, value }) => { el.textContent = Math.round(value * p); el.parentNode.style.opacity = Math.min(1, p * 3); });
    labels.forEach((el) => { el.style.opacity = Math.min(1, p * 3); });
  });

  /* ================= 모아 4번, 5번, 19번 / 커리어루트 2번에서 쓰는 화살표 ================= */
  /* 화살표 하나를 p(0~1)만큼 그림 */
  const findArrows = (slide) => findAll(slide, '.moa-arrow').map((el) => ({ el, step: +el.dataset.step, line: el.querySelector('.moa-arrow-line'), head: el.querySelector('.moa-arrow-head') }));
  function drawArrow({ el, line, head }, p) {
    el.style.visibility = p ? '' : 'hidden';
    setAttr(line, 'd', `M-20.9 0H${-20.9 + 41.8 * p}`);
    head.style.opacity = Math.max(0, (p - 0.7) / 0.3);
  }

  /* ================= 배민 UI 1/2 평가 슬라이더 (PC와 휴대폰이 같은 동작을 씀) ================= */
  /* data-rate가 붙은 사진 두 장(기울어진 폰 tilt, 평가 카드 flat)의 슬라이더를 가리고, 같은 모양의 움직이는 슬라이더를 얹음.
     항목마다 0~5점 사이를 무작위로 오가며, 점수 하나에 닿을 때마다 부드럽게 멈춤. 두 사진은 서로 상관없이 따로 움직임.
     숫자는 모두 원본 사진의 픽셀 좌표. from~to는 0점~5점 손잡이의 x, rows는 항목별 [0점의 y, 기울기] */
  const rateShapes = {
    tilt: { size: [482, 627], cover: [219, 192, 133, 150], from: 229, to: 340, thick: 8.4, ring: [6.8, 9], hole: [3.5, 4.7],
      rows: [[206, -0.027], [230.2, -0.032], [254.4, -0.04], [278.7, -0.042], [303.1, -0.05], [327.3, -0.055]] },
    flat: { size: [674, 400], cover: [274, 117, 254, 218], from: 288, to: 510, end: 512, thick: 12.5, ring: [14, 14], hole: [7, 7],
      rows: [[134.5, 0], [171, 0], [207.5, 0], [244.5, 0], [280.5, 0], [317.5, 0]] }
  };
  function addRateSliders(image) {
    const { size, cover, from, to, end = to, thick, ring, hole, rows } = rateShapes[image.dataset.rate];
    const [x, y, w, h] = ['x', 'y', 'width', 'height'].map((name) => +image.getAttribute(name));
    const scale = Math.min(w / size[0], h / size[1]);
    const box = addSvg(image.parentNode, 'g', { transform: `translate(${x + (w - size[0] * scale) / 2} ${y + (h - size[1] * scale) / 2}) scale(${scale})` });
    image.after(box);
    box.style.visibility = 'hidden'; // 사진이 뜬 다음에 보임
    image.addEventListener('load', () => { box.style.visibility = ''; }, { once: true });
    addSvg(box, 'rect', { x: cover[0], y: cover[1], width: cover[2], height: cover[3], style: 'fill: #fff' }); // 카드는 다크모드에서도 흰색이라, 테마를 따르지 않게 style로 넣음
    const sliders = rows.map(([y0, slope]) => {
      const bar = (color, x2) => addSvg(box, 'line', { x1: from, y1: y0, x2, y2: y0 + (x2 - from) * slope, stroke: color, 'stroke-width': thick, 'stroke-linecap': 'round' });
      bar('#D9D9D9', end);
      const fill = bar('#0E0E0E', to), handle = addSvg(box, 'g', {});
      addSvg(handle, 'ellipse', { rx: ring[0], ry: ring[1], fill: '#0E0E0E' });
      addSvg(handle, 'ellipse', { rx: hole[0], ry: hole[1], fill: '#fff' });
      return { fill, handle, y0, slope };
    });
    return (scores) => sliders.forEach(({ fill, handle, y0, slope }, i) => {
      const dx = (to - from) * scores[i] / 5, px = (from + dx).toFixed(2), py = (y0 + dx * slope).toFixed(2);
      setAttr(fill, 'x2', px);
      setAttr(fill, 'y2', py);
      setAttr(handle, 'transform', `translate(${px} ${py})`);
    });
  }
  const between = (min, max) => min + Math.random() * (max - min);
  const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
  const easeInOut = (t) => t * t * t * (t * (t * 6 - 15) + 10); // 멈춘 상태에서 출발해 멈춘 상태로 도착
  /* 사진 한 장의 점수 여섯 개. 여섯 항목이 0~5점을 하나씩 나눠 가져서, 0점부터 5점까지 늘 고르게 퍼져 있음.
     오래 쉰 항목부터 가까운 점수의 항목과 자리를 바꿔서, 한 점수에 2초 넘게 머물지 않음. 방금 떠난 점수(from)로는 되도록 돌아가지 않음. 1점씩 움직이며 지나는 점수에서는 살짝, 도착한 점수에서는 조금 더 오래 멈춤 */
  function wanderScores() {
    let rows, time, last, pickAt;
    const reset = () => {
      rows = shuffle([0, 1, 2, 3, 4, 5]).map((score) => ({ score, next: score, goal: score, start: 0, move: 0 }));
      time = last = 0;
      pickAt = between(200, 700);
    };
    /* start에 score를 떠나 move(ms) 동안 next로 감 */
    const step = (row, start) => Object.assign(row, { next: row.score + Math.sign(row.goal - row.score), start, move: between(800, 1100) });
    return (elapsed) => {
      if (!elapsed) reset();
      time += Math.min(elapsed - last, 50); // 다른 탭에 다녀와도 갑자기 건너뛰지 않음
      last = elapsed;
      rows.forEach((row) => {
        if (row.score === row.goal || time < row.start + row.move) return;
        row.score = row.next;
        if (row.score === row.goal) row.start = time + between(300, 700); // 이때까지 쉼
        else step(row, time + 220);
      });
      const isResting = (row) => row.score === row.goal;
      const row = rows.filter((one) => isResting(one) && time >= one.start).sort((a, b) => a.start - b.start)[0]; // 가장 오래 쉰 항목
      if (row && time >= pickAt) {
        const waited = time - row.start;
        /* 자리를 바꿀 짝: 가까운 점수에서 쉬는 항목, 없으면 움직이는 항목과 목적지를 바꿈. 0점과 5점은 비지 않게 더 가까운 항목하고만 바꾸고, 그리로 가던 항목은 그대로 보냄 */
        const mates = shuffle(rows).filter((one) => {
          const isEnd = [0, 5].includes(row.score) || [0, 5].includes(one.goal), gap = Math.abs(one.goal - row.score);
          if (one === row || one.goal === row.from || one.from === row.score || gap > (isEnd && waited < 800 ? 1 : 2)) return false;
          return isResting(one) ? time >= one.start : waited > 150 && one.score !== row.score && Math.abs(one.next - row.score) <= 2 && (waited > 800 || ![0, 5].includes(one.goal));
        });
        const mate = mates.find(isResting) || mates[0] || (waited > 1000 && shuffle(rows).find((one) => one !== row && (isResting(one) || one.score !== row.score) && Math.abs(one.goal - row.score) <= 3));
        if (mate) {
          const starting = isResting(mate) ? [row, mate] : [row];
          [row.goal, mate.goal] = [mate.goal, row.score];
          starting.forEach((one) => { one.from = one.score; step(one, time + between(0, 200)); });
          pickAt = time + between(50, 250);
        }
      }
      return rows.map((row) => row.score === row.goal ? row.score : row.score + (row.next - row.score) * easeInOut(clamp((time - row.start) / row.move)));
    };
  }
  [byId('bmSlide7'), document.querySelector('.m-case [data-rate]').closest('.m-ui')].forEach((area) => {
    const screens = findAll(area, '[data-rate]').map((image) => ({ show: addRateSliders(image), scoresAt: wanderScores() }));
    loopOnView([area], (elapsed) => screens.forEach(({ show, scoresAt }) => show(scoresAt(elapsed))));
  });

  /* ================= 모아 5번, 커리어루트 2번 화살표 ================= */
  /* 화살표가 data-step 순서대로 그려짐 */
  ['moaSlide5', 'careerSlide2'].forEach((id) => {
    const slide = byId(id), arrows = findArrows(slide);
    const steps = Math.max(...arrows.map((a) => a.step)) + 1;
    playOnView(slide, (t) => arrows.forEach((a) => drawArrow(a, clamp(t * steps - a.step))));
  });

  /* ================= 모아 19번 화살표 ================= */
  /* 짧은 간격으로 계속 반복: 그려짐 300 → 머묾 250 → 사라짐 150 → 쉼 50 (ms) */
  const outcome = byId('moaSlide19'), [outcomeArrow] = findArrows(outcome);
  loopOnView([outcome], (elapsed) => {
    const t = elapsed % 750;
    drawArrow(outcomeArrow, easeOut(clamp(t / 300)));
    outcomeArrow.el.style.opacity = 1 - clamp((t - 550) / 150);
  });

  /* ================= 모아 4번 숫자와 번개 ================= */
  /* 숫자 두 개, 화살표 두 개, 번개가 동시에 시작. 숫자와 화살표는 한 번, 번개는 계속 반복 */
  const insight = byId('moaSlide4'), insightArrows = findArrows(insight);
  const bigs = findAll(insight, '.moa-big').map((el) => { const num = el.querySelector('.moa-big-num'); return { el, num, value: +num.textContent }; });
  /* 번쩍임 밝기: [번개가 친 뒤 ms, 밝기]. 두 번 번쩍이고 서서히 원래 색으로 돌아옴 */
  const flashes = [[0, 0], [110, 1], [230, 0.15], [330, 1], [900, 0]];
  function flashAt(ms) {
    const i = flashes.findIndex(([at]) => at > ms);
    if (i < 1) return 0;
    const [t0, v0] = flashes[i - 1], [t1, v1] = flashes[i];
    return v0 + (v1 - v0) * (ms - t0) / (t1 - t0);
  }
  let boltStart = 0; // 숫자가 움직이기 시작한 시각 (0이면 아직 시작 전)
  playOnView(insight, (t) => {
    const ms = t * 1800;
    if (!t) boltStart = 0; else boltStart ||= performance.now();
    bigs.forEach(({ el, num, value }) => { // 숫자: 1800ms
      num.textContent = Math.round(value * easeOut(t));
      el.style.opacity = Math.min(1, t * 12);
    });
    insightArrows.forEach((a) => drawArrow(a, clamp(ms / 600))); // 화살표: 600ms
  });
  /* 번개: 치고 번쩍임 900ms → 1000ms 머묾 → 300ms 사라짐 → 100ms 쉼. PC와 휴대폰이 같은 동작을 씀 */
  function boltIn(box) {
    const bolt = box.querySelector('.moa-bolt'), flash = box.querySelector('.moa-bolt-flash'), glow = box.querySelector('.moa-bolt-glow'), clip = box.querySelector('clipPath[id$="Strike"] rect');
    return (elapsed) => {
      const ms = elapsed % 2300, light = flashAt(ms);
      bolt.style.opacity = 1 - clamp((ms - 1900) / 300);
      bolt.style.visibility = ms > 0 ? '' : 'hidden';
      setAttr(clip, 'height', 260 * clamp(ms / 110)); // 위에서 아래로 내리꽂힘
      flash.style.opacity = light;
      glow.style.opacity = ms > 60 ? light * 0.75 : 0;
      const shake = ms > 0 && ms < 450 ? Math.sin(ms / 14) * 5 * (1 - ms / 450) : 0;
      setAttr(bolt, 'transform', `translate(${shake.toFixed(2)} 0)`);
    };
  }
  const strike = boltIn(insight), phoneBolt = document.querySelector('.m-bolt');
  loopOnView([insight], () => strike(boltStart ? performance.now() - boltStart : 0));
  loopOnView([phoneBolt], boltIn(phoneBolt));

  /* ================= 모아 18번 점과 체크 ================= */
  /* 진한 점이 왼쪽 위부터 차례로 나타나고, 초록 체크가 위에서부터 하나씩 그어짐 (앞 체크가 끝나야 다음 체크 시작) */
  const validation = byId('moaSlide18');
  const dots = findAll(validation, '.moa-dot'), checks = findAll(validation, '.moa-check');
  checks.forEach((el) => { el.style.strokeDasharray = '1 2'; });
  playOnView(validation, (t) => {
    const ms = t * 2900, d = Math.min(1, ms / 1170); // 점 1170ms
    dots.forEach((el, i) => { el.style.opacity = clamp((d * (dots.length + 3) - i) / 3); });
    checks.forEach((el, i) => {
      const p = clamp((ms - 1200 - i * 450) / 350);
      el.style.visibility = p ? '' : 'hidden';
      el.style.strokeDashoffset = 1 - p;
    });
  }, 2900);

  /* ================= 커리어루트 10번 핵심 세 가지 ================= */
  /* 디자인 시스템 → 브랜드 컨셉 → 디자인 주도 버튼만 왼쪽에서 차례로 나타남 (아래 설명은 고정) */
  const careerOutcome = byId('careerSlide10'), points = findAll(careerOutcome, '.cr-point');
  playOnView(careerOutcome, (t) => {
    const ms = t * 1600;
    points.forEach((el, i) => {
      const p = easeBetween(ms, i * 450, i * 450 + 700);
      el.style.opacity = p < 1 ? p : '';
      setAttr(el, 'transform', `translate(${(-36 * (1 - p)).toFixed(2)} 0)`);
    });
  }, 1600);
})();
