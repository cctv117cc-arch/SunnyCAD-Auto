(() => {
  // Add published tools here as their screens become available.
  const tools = [];
  const categories = ['Tất cả', 'Tài chính', 'Tiện ích', 'Sức khỏe'];
  const search = document.querySelector('#tool-search');
  const categoryList = document.querySelector('#category-list');
  const grid = document.querySelector('#tool-grid');
  const emptyState = document.querySelector('#empty-state');
  const count = document.querySelector('#tool-count');
  let activeCategory = 'Tất cả';

  function renderCategories() {
    categoryList.replaceChildren(...categories.map((category) => {
      const button = document.createElement('button');
      button.className = 'category-pill';
      button.type = 'button';
      button.textContent = category;
      button.setAttribute('aria-pressed', String(activeCategory === category));
      button.addEventListener('click', () => {
        activeCategory = category;
        renderCategories();
        renderTools();
      });
      return button;
    }));
  }

  function renderTools() {
    const query = search.value.trim().toLocaleLowerCase('vi');
    const visibleTools = tools.filter((tool) => {
      const matchesCategory = activeCategory === 'Tất cả' || tool.category === activeCategory;
      const matchesSearch = `${tool.name} ${tool.description}`.toLocaleLowerCase('vi').includes(query);
      return matchesCategory && matchesSearch;
    });
    grid.replaceChildren(...visibleTools.map((tool) => {
      const link = document.createElement('a');
      link.className = 'tool-card';
      link.href = tool.href;
      link.innerHTML = `<div class="card-top"><span class="tool-icon" aria-hidden="true">${tool.icon}</span><span class="tool-category"></span></div><h3></h3><p></p>`;
      link.querySelector('.tool-category').textContent = tool.category;
      link.querySelector('h3').textContent = tool.name;
      link.querySelector('p').textContent = tool.description;
      return link;
    }));
    count.textContent = `${visibleTools.length} công cụ`;
    emptyState.hidden = visibleTools.length > 0;
    if (tools.length > 0 && visibleTools.length === 0) {
      emptyState.querySelector('h3').textContent = 'Chưa tìm thấy công cụ';
      emptyState.querySelector('p').textContent = 'Thử từ khóa khác hoặc chọn một danh mục khác.';
    }
  }

  search.addEventListener('input', renderTools);
  document.addEventListener('keydown', (event) => {
    if (event.key === '/' && !['INPUT', 'TEXTAREA'].includes(document.activeElement.tagName)) {
      event.preventDefault();
      search.focus();
    }
  });
  renderCategories();
  renderTools();
})();
