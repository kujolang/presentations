const form = document.querySelector('.filters');
const cards = [...document.querySelectorAll('[data-card]')].map(node => ({node, fields: JSON.parse(node.dataset.card)}));
const count = document.querySelector('[data-count]');
const empty = document.querySelector('[data-empty]');
form.hidden = false;

const keys = ['q', 'industry', 'format', 'style', 'length', 'motion', 'data', 'interactive', 'featured'];

function readQuery() {
  const query = new URL(location.href).searchParams;
  for (const key of keys) {
    const field = form.elements.namedItem(key);
    if (!field) continue;
    if (field.type === 'checkbox') field.checked = query.get(key) === 'on';
    else field.value = query.get(key) || '';
  }
}

function filter() {
  const active = new FormData(form);
  const words = (active.get('q') || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
  let matches = 0;
  for (const {node,fields} of cards) {
    const visible = words.every(word => fields.search.includes(word)) && keys.slice(1).every(key => {
      const value = active.get(key);
      return !value || (typeof fields[key] === 'boolean' ? fields[key] : fields[key] === value);
    });
    node.hidden = !visible;
    if (visible) matches++;
  }
  count.textContent = matches + (matches === 1 ? ' presentation' : ' presentations');
  empty.hidden = matches !== 0;
  const url = new URL(location.href);
  for (const key of keys) {
    const value = active.get(key);
    if (value) url.searchParams.set(key, value);
    else url.searchParams.delete(key);
  }
  if (location.href !== url.href) history.replaceState(null, '', url);
}

readQuery();
filter();
form.addEventListener('input', filter);
form.addEventListener('submit', event => { event.preventDefault(); filter(); });
form.addEventListener('reset', () => requestAnimationFrame(filter));
window.addEventListener('popstate', () => { readQuery(); filter(); });
