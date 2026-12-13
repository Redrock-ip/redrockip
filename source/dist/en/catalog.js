(() => {
  'use strict';
  const page = document.querySelector('main[data-page]');
  if (!page) return;

  const filterGroup = page.querySelector('[data-catalog-filters]');
  if (filterGroup) {
    const filters = [...filterGroup.querySelectorAll('[data-product-filter]')];
    const cards = [...page.querySelectorAll('[data-product-family]')];
    const status = page.querySelector('[data-filter-status]');
    function filterProducts(value) {
      let count = 0;
      cards.forEach(card => {
        card.hidden = value !== 'all' && card.dataset.productFamily !== value;
        if (!card.hidden) count++;
      });
      filters.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.productFilter === value)));
      status.textContent = value === 'all' ? `Showing all ${cards.length} product types` : `Showing ${count} product ${count === 1 ? 'type' : 'types'}`;
    }
    filters.forEach(button => button.addEventListener('click', () => filterProducts(button.dataset.productFilter)));
    filterGroup.hidden = false;
    status.hidden = false;
    // A linked product always stays visible, including after browser Back/Forward.
    const revealLinkedProduct = () => {
      const key = location.hash.slice(1);
      const card = cards.find(item => item.id === key);
      if (card && card.hidden) { filterProducts('all'); card.scrollIntoView({ behavior: 'auto', block: 'start' }); }
    };
    window.addEventListener('hashchange', revealLinkedProduct);
    revealLinkedProduct();
  }
})();
