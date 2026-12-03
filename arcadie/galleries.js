(() => {
  const style = document.createElement('style');
  style.textContent = `
    .gallery-open,.gallery-dialog button{font:inherit;color:inherit;background:transparent;border:1px solid currentColor;padding:.7rem 1rem;cursor:pointer}
    .gallery-open{grid-column:1/-1;justify-self:start;margin-top:8px}
    .gallery-dialog{box-sizing:border-box;width:min(960px,94vw);max-height:92dvh;background:#211a23;color:#f7f0e5;border:1px solid #756878;padding:0;overscroll-behavior:contain}
    .gallery-dialog::backdrop{background:rgba(12,9,13,.85)}
    .gallery-dialog header{position:sticky;top:0;background:#211a23;display:flex;align-items:center;justify-content:space-between;padding:1rem;z-index:1}
    .gallery-dialog header h2{font-size:clamp(23px,4vw,36px);margin:0}
    .gallery-dialog .gallery-list{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(320px,100%),1fr));gap:10px;padding:0 1rem 1rem}
    .gallery-dialog img{display:block;width:100%;height:auto;align-self:center}
    body:has(.gallery-dialog[open]){overflow:hidden}
  `;
  document.head.append(style);
  document.querySelectorAll('.venue .gallery').forEach((gallery, index) => {
    const venue = gallery.closest('.venue');
    const name = venue.querySelector('h2,h3')?.textContent.trim() || 'Venue';
    const photos = new Map();
    const addPhoto = (url, alt) => {
      if (!url) return;
      const key = new URL(url, document.baseURI).pathname;
      if (!photos.has(key)) photos.set(key, {url, alt});
    };
    venue.querySelectorAll('.venue-splash img,.gallery img').forEach(image => addPhoto(image.src, image.alt));
    if (!photos.size) return;
    const dialog = document.createElement('dialog');
    dialog.className = 'gallery-dialog';
    const headingId = 'gallery-title-' + index;
    dialog.setAttribute('aria-labelledby', headingId);
    dialog.innerHTML = '<header><h2></h2><button type="button" autofocus>Close</button></header><div class="gallery-list"></div>';
    const heading = dialog.querySelector('h2');
    heading.id = headingId;
    heading.textContent = name;
    document.body.append(dialog);
    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'gallery-open';
    trigger.textContent = 'View all ' + photos.size + ' photos';
    trigger.setAttribute('aria-label', trigger.textContent + ' of ' + name);
    trigger.setAttribute('aria-haspopup', 'dialog');
    gallery.append(trigger);
    const list = dialog.querySelector('.gallery-list');
    const open = () => {
      if (!list.childElementCount) {
        photos.forEach(({url, alt}) => {
          const image = new Image();
          image.alt = alt || name + ' event space';
          image.loading = 'lazy';
          image.src = url;
          list.append(image);
        });
      }
      dialog.showModal();
      dialog.scrollTop = 0;
    };
    trigger.addEventListener('click', open);
    gallery.querySelectorAll('img').forEach(image => {
      image.style.cursor = 'zoom-in';
      image.addEventListener('click', open);
    });
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const box = dialog.getBoundingClientRect();
      if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) dialog.close();
    });
    dialog.addEventListener('close', () => trigger.focus({preventScroll:true}));
  });
})();
