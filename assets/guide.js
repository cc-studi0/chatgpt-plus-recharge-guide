(() => {
  const article = document.querySelector('#guide');
  const nav = document.querySelector('#outline');
  const menu = document.querySelector('.menu');
  const list = nav.querySelector('ol');
  const headings = [...article.querySelectorAll('h2[id]')];
  const compact = matchMedia('(max-width: 64rem)');
  const canPop = 'showPopover' in HTMLElement.prototype;
  const nativeTracking = CSS.supports('scroll-target-group: auto') && CSS.supports('selector(:target-current)');

  // The original Markdown disclosure remains usable without JavaScript.
  const disclosure = article.querySelector('details a[href^="#"]')?.closest('details');
  const links = headings.map((heading, i) => {
    heading.tabIndex = -1;
    const item = document.createElement('li');
    const link = document.createElement('a');
    const number = document.createElement('span');
    number.textContent = String(i + 1).padStart(2, '0');
    number.setAttribute('aria-hidden', 'true');
    link.href = '#' + encodeURIComponent(heading.id);
    link.append(number, heading.textContent.replace(/^[一二三四五六七八九十]+、/, ''));
    item.append(link);
    list.append(item);
    return link;
  });

  function positionOutline() {
    const mobile = compact.matches;
    // A top-layer popover may not share the document's native scroll targets.
    list.classList.toggle('fallback', mobile || !nativeTracking);
    if (canPop && nav.matches(':popover-open')) nav.hidePopover();
    nav.hidden = mobile && !canPop;
    nav.toggleAttribute('popover', mobile && canPop);
    menu.hidden = !mobile || !canPop;
    if (disclosure) disclosure.hidden = !nav.hidden;
  }

  let active;
  function markSection() {
    if (nav.hidden || (compact.matches && !nav.matches(':popover-open'))) return;
    let current = nativeTracking && !compact.matches && list.querySelector('a:target-current');
    if (!current) {
      const edge = parseFloat(getComputedStyle(headings[0]).scrollMarginTop) + 2;
      let index = 0;
      while (index + 1 < headings.length && headings[index + 1].getBoundingClientRect().top <= edge) index++;
      current = links[index];
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        const target = document.querySelector('h2:target');
        current = target && target.getBoundingClientRect().top >= 0 ? links[headings.indexOf(target)] : links.at(-1);
      }
    }
    if (active !== current) {
      active?.removeAttribute('aria-current');
      current.setAttribute('aria-current', 'location');
      active = current;
    }
    // Move only the outline's own scroll area, never the article.
    if (current.offsetTop < list.scrollTop) list.scrollTop = current.offsetTop;
    else if (current.offsetTop + current.offsetHeight > list.scrollTop + list.clientHeight) {
      list.scrollTop = current.offsetTop + current.offsetHeight - list.clientHeight;
    }
  }

  // The browser resolves :target-current after scrollend and popover layout.
  function syncAfterLayout() {
    requestAnimationFrame(() => requestAnimationFrame(markSection));
  }

  if (headings.length) {
    positionOutline();
    compact.addEventListener('change', positionOutline);
    window.addEventListener('resize', syncAfterLayout);
    nav.addEventListener('toggle', syncAfterLayout);
    nav.addEventListener('click', event => {
      if (event.target.closest('a') && compact.matches && canPop) nav.hidePopover();
    });
    document.addEventListener('scrollend', syncAfterLayout);
    window.addEventListener('hashchange', syncAfterLayout);
    if (!nativeTracking && 'IntersectionObserver' in window) {
      const observer = new IntersectionObserver(markSection, { rootMargin: '-8% 0px 0px' });
      headings.forEach(h => observer.observe(h));
    }
    syncAfterLayout();
  }

  // Add a keyboard stop only when there is actually something to scroll.
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(entries => {
      for (const { target } of entries) {
        if (target.scrollWidth > target.clientWidth) target.tabIndex = 0;
        else target.removeAttribute('tabindex');
      }
    });
    let heading = article.querySelector('h1');
    article.querySelectorAll('h2, h3, .table-scroll, pre').forEach(el => {
      if (el.matches('h2, h3')) { heading = el; return; }
      el.setAttribute('role', 'region');
      if (heading?.id) el.setAttribute('aria-labelledby', heading.id);
      else el.setAttribute('aria-label', el.matches('pre') ? '代码' : '表格');
      observer.observe(el);
    });
  }
})();
