const judges = Object.fromEntries(
  Array.from(document.querySelectorAll('.scroll tbody tr'), row => {
    const [name, ...values] = Array.from(row.cells, cell => cell.textContent);
    return [name, values];
  })
);
document.querySelectorAll('.toolbar label').forEach(label => label.hidden = false);
const picker = document.querySelector('.plot select');
picker.addEventListener('change', () => {
  const scores = judges[picker.value];
  document.querySelector('#summary strong').textContent = scores[0];
  document.querySelectorAll('.row').forEach((row, index) => {
    const value = scores[index + 3];
    row.querySelector('i').style.width = (Number(value) - .5) * 200 + '%';
    row.querySelector('b').textContent = value;
  });
});
picker.value = Object.keys(judges)[0];
const copy = document.querySelector('#BibTeX button');
if (navigator.clipboard) copy.hidden = false;
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(document.querySelector('code').textContent);
    copy.textContent = 'Copied!';
  } catch {
    window.getSelection().selectAllChildren(document.querySelector('code'));
    copy.textContent = 'Selected — copy manually';
  }
  setTimeout(() => { copy.textContent = 'Copy BibTeX'; }, 2500);
});

// Rank from the same cells that supply the overview chart.
const rank = document.querySelector('#rank');
const body = document.querySelector('.scroll tbody');
const rows = Array.from(body.rows);
const metrics = ['Pooled AUROC', 'Mean AUROC', 'False-positive rate',
  ...Array.from(document.querySelectorAll('.row span'), el => el.textContent)];
metrics.forEach(label => rank.add(new Option(label)));
function sortResults() {
  const column = rank.selectedIndex + 1;
  const value = row => Number(row.cells[column].textContent);
  const direction = column === 3 ? 1 : -1;
  const sorted = [...rows].sort((a, b) => direction * (value(a) - value(b)));
  body.append(...sorted);
  const leaders = sorted.filter(row => value(row) === value(sorted[0]));
  const winner = leaders.length === 1 ? leaders[0].cells[0].textContent : leaders.length + ' settings tied';
  document.querySelector('.ranking output').textContent =
    winner + ' · ' + sorted[0].cells[column].textContent;
  document.querySelectorAll('.scroll thead tr:last-child th').forEach((th, i) => {
    if (i === column - 1) th.setAttribute('aria-sort', direction === 1 ? 'ascending' : 'descending');
    else th.removeAttribute('aria-sort');
  });
}
rank.addEventListener('change', () => {
  sortResults();
  // Bring the ranked column into view beside the pinned judge names on phones.
  const viewport = document.querySelector('.scroll');
  const cell = body.rows[0].cells[rank.selectedIndex + 1];
  const pinned = body.rows[0].cells[0].offsetWidth;
  viewport.scrollLeft += cell.getBoundingClientRect().left - viewport.getBoundingClientRect().left
    - pinned - (viewport.clientWidth - pinned - cell.offsetWidth) / 2;
});
document.querySelector('.ranking').hidden = false;
sortResults();

const reader = document.querySelector('#reader');
const results = JSON.parse(document.querySelector('#ablation').textContent);
const chart = document.querySelector('#reasoning .delta');
function updateReasoning() {
  chart.querySelectorAll('.drow').forEach((row, i) => {
    const [before, after, delta] = results[reader.value][i];
    row.children[1].textContent = before;
    row.children[2].textContent = after;
    row.querySelector('b').textContent = delta;
    row.classList.toggle('gain', Number(delta) > 0);
    row.classList.toggle('loss', Number(delta) <= 0);
    row.querySelector('i').style.width = Math.abs(Number(delta)) * 50 / chart.dataset.limit + '%';
  });
}
reader.addEventListener('change', updateReasoning);
updateReasoning();

// Animate only once. Content stays visible without JS or observer support.
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const reveal = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('arrived');
      reveal.unobserve(entry.target);
    }
  }, {rootMargin: '0px 0px -5% 0px'});
  document.querySelectorAll('section h2, .plot, .pair').forEach(el => reveal.observe(el));
}
