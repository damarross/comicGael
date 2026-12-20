const el = id => document.getElementById(id);
const book = el('book'), menu = el('volume'), zoom = document.querySelector('dialog');
const single = matchMedia('(max-width:700px), (orientation:portrait)');
let volume = volums[0], page = 0;
const step = () => single.matches ? 1 : 2;
volums.forEach(v => menu.add(new Option(v.carpeta + ' · ' + v.titol)));
menu.hidden = volums.length < 2;
menu.onchange = () => { volume = volums[menu.selectedIndex]; show(0); };

function show(number, direction = '') {
  page = number;
  const last = Math.min(volume.pagines, page + step() - 1);
  book.replaceChildren();
  book.className = direction + (page && last > page ? ' double' : '');
  if (!page) {
    const cover = document.createElement('button');
    cover.className = 'cover';
    cover.innerHTML = '<small></small><strong>Gael<br>el petit ninja</strong><span>🐉 🥷 🐭</span><div></div><em>Comença a llegir →</em>';
    cover.querySelector('small').textContent = 'Volum ' + volume.carpeta;
    cover.querySelector('div').textContent = volume.titol;
    cover.onclick = () => go(1);
    book.append(cover);
  } else {
    for (let i = page; i <= last; i++) {
      const img = new Image();
      const path = 'volums/' + volume.carpeta + '/' + String(i).padStart(3,'0') + '.webp';
      img.className = 'page';
      img.alt = volume.titol + ' · Pàgina ' + i;
      img.onerror = () => { img.alt = 'No es troba ' + path; };
      img.src = path;
      img.tabIndex = 0;
      img.title = 'Amplia la pàgina';
      img.onclick = () => {
        const big = zoom.querySelector('img');
        big.src = img.src;
        big.alt = img.alt;
        zoom.showModal();
        zoom.scrollTo(0,0);
      };
      img.onkeydown = e => { if (e.key === 'Enter') img.click(); };
      book.append(img);
    }
  }
  el('count').textContent = page ? page + (last > page ? '–' + last : '') + ' / ' + volume.pagines : 'Portada';
  el('prev').disabled = !page;
  el('next').disabled = page > 0 && last >= volume.pagines;
}
function go(d) {
  const target = !page && d > 0 ? 1 : Math.max(0,page + d * step());
  if (target !== page && target <= volume.pagines) show(target,d > 0 ? 'forward' : 'back');
}
el('home').onclick = () => show(0);
el('prev').onclick = () => go(-1);
el('next').onclick = () => go(1);
el('close').onclick = () => zoom.close();
el('full').hidden = !document.fullscreenEnabled;
el('full').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
document.addEventListener('keydown', e => {
  if (zoom.open || e.target === menu) return;
  if (e.key === 'ArrowRight') go(1);
  if (e.key === 'ArrowLeft') go(-1);
});
let start;
book.ontouchstart = e => { start = e.touches.length === 1 ? e.touches[0] : null; };
book.ontouchend = e => {
  if (!start) return;
  const end = e.changedTouches[0], dx = end.clientX - start.clientX;
  if (Math.abs(dx) > Math.max(45, Math.abs(end.clientY - start.clientY))) {
    if (e.cancelable) e.preventDefault();
    go(dx < 0 ? 1 : -1);
  }
  start = null;
};
single.onchange = () => show(!single.matches && page && page % 2 === 0 ? page - 1 : page);
show(0);
