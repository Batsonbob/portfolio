(() => {
  const sections = [...document.querySelectorAll('.toc a[href^="#"]')]
    .map(link => ({link, heading: document.getElementById(link.hash.slice(1))}))
    .filter(section => section.heading);
  if (!sections.length) return;

  const root = document.documentElement;
  let currentLink;
  let frame;

  function updateCurrentSection() {
    frame = undefined;
    const readingLine = (parseFloat(getComputedStyle(root).scrollPaddingTop) || 0) + 8;
    const atEnd = window.scrollY > 0 && root.scrollHeight - window.innerHeight - window.scrollY <= 1;
    const section = atEnd ? sections.at(-1) : sections.findLast(({heading}) => heading.getBoundingClientRect().top <= readingLine);
    const nextLink = section?.link;
    if (nextLink === currentLink) return;

    currentLink?.removeAttribute('aria-current');
    nextLink?.setAttribute('aria-current', 'location');
    currentLink = nextLink;
  }

  function scheduleUpdate() {
    if (frame === undefined) frame = requestAnimationFrame(updateCurrentSection);
  }

  window.addEventListener('scroll', scheduleUpdate, {passive: true});
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('pageshow', scheduleUpdate);
  new ResizeObserver(scheduleUpdate).observe(document.body);
  scheduleUpdate();
})();
