(() => {
  const root = document.documentElement;
  if (!root.classList.contains('anim')) return;
  window.homeAnim = true;

  const span = (className, text) => {
    const el = document.createElement('span');
    el.className = className;
    if (text) el.textContent = text;
    return el;
  };

  // Заголовок проявляется по буквам, абзац — по словам. Неразрывные пробелы остаются внутри слова.
  function split(el, {start, step, letters}) {
    const text = el.textContent;
    const words = text.split(' ');
    let i = 0;
    const delay = part => { part.style.animationDelay = `${(start + step * i++).toFixed(3)}s`; return part; };
    const nodes = words.flatMap((word, n) => {
      const box = letters ? span('anim-word') : delay(span('anim-word anim-part', word));
      if (letters) box.append(...[...word].map(letter => delay(span('anim-part', letter))));
      return n ? [' ', box] : [box];
    });
    if (letters) {
      const visual = span('');
      visual.setAttribute('aria-hidden', 'true');
      visual.append(...nodes);
      el.setAttribute('aria-label', text);
      el.replaceChildren(visual);
    } else {
      el.replaceChildren(...nodes);
    }
  }

  split(document.querySelector('.intro h1'), {start: .1, step: .014, letters: true});
  split(document.querySelector('.intro p'), {start: .42, step: .028});
  document.querySelectorAll('.chips li').forEach((chip, i) => { chip.style.animationDelay = `${(.72 + .05 * i).toFixed(2)}s`; });

  const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

  // Карточку показываем, когда её картинка уже готова, чтобы она не выскакивала позже текста.
  async function show(block, delay) {
    const image = block.querySelector('img');
    if (image && !image.complete) await Promise.race([image.decode().catch(() => {}), wait(900)]);
    block.style.setProperty('--d', `${delay}s`);
    block.classList.add('is-in');
  }

  function watchBlocks() {
    let first = true;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(({target, isIntersecting, boundingClientRect}) => {
        const passed = boundingClientRect.bottom < 0;
        if (!isIntersecting && !passed) return;
        observer.unobserve(target);
        if (passed) target.classList.add('is-in', 'is-now');
        else show(target, first && window.scrollY < 40 ? .7 : 0);
      });
      first = false;
    }, {rootMargin: '0px 0px -10% 0px'});
    document.querySelectorAll('.case-card, .cta').forEach(block => observer.observe(block));
  }

  Promise.race([document.fonts ? document.fonts.ready : wait(0), wait(500)]).then(() => {
    root.classList.add('anim-go');
    watchBlocks();
  });
})();
