const judges = Object.fromEntries(
  Array.from(document.querySelectorAll('.scroll tbody tr'), row => {
    const [name, ...values] = Array.from(row.cells, cell => cell.textContent);
    return [name, values];
  })
);
document.querySelector('.toolbar label').hidden = false;
const picker = document.querySelector('select');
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
const copy = document.querySelector('button');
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
