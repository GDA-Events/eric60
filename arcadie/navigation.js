(() => {
  const bar = document.querySelector('.topbar');
  const nav = bar?.querySelector('nav');
  const galleryScript = document.createElement('script');
  galleryScript.src = './galleries.js';
  document.body.append(galleryScript);
  if (!nav) return;

  // Anchor the menu to the viewport even where the cover clips its children.
  document.body.prepend(bar);
  const about = document.createElement('a');
  about.href = './about.html';
  about.target = '_blank';
  about.rel = 'noopener';
  about.textContent = 'About GDA';
  nav.append(about);
  document.querySelectorAll('.photo-credit').forEach(credit => credit.remove());
})();
