const $ = selector => document.querySelector(selector);
const input = $('#input'), results = $('#results'), query = $('#query');
const searchBox = $('#searchBox'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
const example = 'Hello, world!';
const examples = [example, 'Stay curious', 'Dream big!', 'Coffee first', 'Make it pop', 'Good vibes'];
let exampleIndex = 0, filter = 'All styles', selected = null, noticeTimer;

function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem('typepop:' + key)) ?? fallback; }
  catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem('typepop:' + key, JSON.stringify(value)); }
  catch { notify('Preferences will last for this visit only.'); }
}
const favorites = new Set(read('favorites', []));
function notify(message) {
  const box = $('#notice');
  (searchBox.open ? searchBox : document.body).append(box);
  box.textContent = message;
  box.classList.add('visible');
  clearTimeout(noticeTimer);
  noticeTimer = setTimeout(() => box.classList.remove('visible'), 2200);
}
function setTheme(dark) {
  document.body.classList.toggle('dark', dark);
  $('#theme use').setAttribute('href', dark ? '#sun' : '#moon');
  $('#theme').ariaLabel = dark ? 'Switch to light mode' : 'Switch to dark mode';
}
setTheme(read('dark', false));
$('#theme').onclick = () => {
  const dark = !document.body.classList.contains('dark');
  setTheme(dark);
  save('dark', dark);
};
$('#info').onclick = () => $('dialog').showModal();
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.onclick = event => {
    if (event.target !== dialog) return;
    const rect = dialog.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) dialog.close();
  };
});

function pop(element, frames, duration = 350) {
  if (!reduced.matches) element.animate(frames, {duration, easing: 'ease-out'});
}
async function copyText(button, sample) {
  const text = sample.textContent;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const selection = getSelection(), range = document.createRange();
    range.selectNodeContents(sample);
    selection.removeAllRanges();
    selection.addRange(range);
    if (!document.execCommand('copy')) return notify('Text selected. Use your device’s Copy command.');
    selection.removeAllRanges();
  }
  clearTimeout(button.timer);
  button.classList.add('success');
  button.querySelector('use').setAttribute('href', '#check');
  button.querySelector('span').textContent = 'Copied';
  notify('Copied to clipboard');
  celebrate(button);
  pop($('.pop'), [{transform:'translateY(0)'},{transform:'translateY(-8px) rotate(4deg)'},{transform:'translateY(0)'}]);
  pop(button, [{scale:'.9'},{scale:'1.1'},{scale:'1'}]);
  button.timer = setTimeout(() => {
    button.classList.remove('success');
    button.querySelector('use').setAttribute('href', '#copy');
    button.querySelector('span').textContent = 'Copy';
  }, 1600);
}
function updateFavorite(style) {
  const on = favorites.has(style.name);
  style.heart.ariaPressed = String(on);
  style.heart.ariaLabel = (on ? 'Remove ' : 'Save ') + style.name + (on ? ' from favorites' : ' to favorites');
  $('#total').hidden = !favorites.size;
  $('#total').textContent = favorites.size;
}
for (const style of styles) {
  const card = $('#card').content.firstElementChild.cloneNode(true);
  style.card = card;
  card.querySelector('h2').textContent = style.name;
  style.sample = card.querySelector('.sample');
  style.heart = card.querySelector('.favorite');
  const copy = card.querySelector('.copy');
  copy.ariaLabel = 'Copy ' + style.name;
  copy.onclick = () => copyText(copy, style.sample);
  updateFavorite(style);
  style.heart.onclick = () => {
    if (favorites.has(style.name)) favorites.delete(style.name);
    else favorites.add(style.name);
    save('favorites', [...favorites]);
    updateFavorite(style);
    pop(style.heart, [{scale:'1'},{scale:'1.45',rotate:'-10deg'},{scale:'1'}]);
    if (filter === 'Favorites') render();
  };
  results.append(card);
}
function update() {
  const value = input.value;
  const length = Array.from(value).length;
  $('#counter').textContent = length.toLocaleString() + (length === 1 ? ' character' : ' characters');
  $('#clear').hidden = !length;
  $('#example').hidden = !!length;
  for (const style of styles) {
    if (!style.card.hidden) style.sample.textContent = style.convert(value || example);
  }
}
input.oninput = update;
$('#example').onclick = () => {
  input.value = examples[exampleIndex++ % examples.length];
  update();
  input.select();
};
$('#clear').onclick = () => {
  input.value = '';
  update();
  input.focus();
};
async function paste(field) {
  field.focus();
  try {
    const value = await navigator.clipboard.readText();
    if (!value) return notify('Your clipboard has no text.');
    if (field === input) field.setRangeText(value, field.selectionStart, field.selectionEnd, 'end');
    else field.value = value;
    field.dispatchEvent(new Event('input'));
  } catch {
    notify('Paste directly into the field using your keyboard or device menu.');
  }
}
$('#pasteButton').onclick = () => paste(input);
$('#pasteFont').onclick = () => paste(query);
function choose(group, style = null) {
  filter = group;
  selected = style;
  render();
  let order = 0;
  if (!reduced.matches) for (const {card} of styles) {
    if (!card.hidden) card.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],
      {duration:230, delay:Math.min(order++, 7)*26, fill:'backwards', easing:'ease-out'});
  }
}
for (const name of ['All styles', 'Bold', 'Italic', 'Script', 'Gothic', 'Decorative']) {
  const button = document.createElement('button');
  button.textContent = name;
  button.onclick = () => choose(name);
  $('#filters').append(button);
}
function render() {
  const saved = filter === 'Favorites';
  $('#saved').ariaPressed = String(saved);
  $('#favoritesBar').hidden = !saved && !selected;
  $('#favoritesBar h2').textContent = selected ? 'Search result' : 'Favorites';
  $('#empty').hidden = !saved || !!favorites.size;
  for (const button of $('#filters').children) button.ariaPressed = String(button.textContent === filter);
  for (const style of styles) {
    style.card.hidden = selected ? selected !== style :
      saved ? !favorites.has(style.name) : filter !== 'All styles' && !style.groups.includes(filter);
  }
  update();
}
$('#showAll').onclick = $('#empty button').onclick = () => choose('All styles');
$('#saved').onclick = () => choose(filter === 'Favorites' ? 'All styles' : 'Favorites');
function layout(mode) {
  results.classList.toggle('list', mode === 'list');
  for (const button of $('#layout').children) button.ariaPressed = String(button.dataset.mode === mode);
}
for (const button of $('#layout').children) button.onclick = () => {
  layout(button.dataset.mode);
  save('layout', button.dataset.mode);
};
layout(read('layout', 'grid'));
choose('All styles');

// Infer styles from the actual Unicode characters, including combining marks.
const plainLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const reverse = new Map();
for (const style of styles) {
  if (/Alternating|Mixed/.test(style.name)) continue;
  for (const char of plainLetters) {
    const replacement = style.convert(char);
    if (replacement !== char && [...replacement].length === 1 && !reverse.has(replacement))
      reverse.set(replacement, char);
  }
}
function findStyles(value) {
  if (!value) return styles;
  const plain = [...value].map(c => reverse.get(c) || c).join('').replace(/[\u0332\u0333\u0336]/g, '');
  if (plain !== value) {
    const exact = styles.filter(style => style.convert(plain) === value);
    if (exact.length) return exact;
    // A clipboard selection can contain text in several different styles.
    return styles.filter(style => {
      const converted = style.convert(plain);
      return [...value].some(c => !plain.includes(c) && converted.includes(c));
    });
  }
  const terms = value.toLowerCase().replace(/[-/()]+/g,' ').split(/\s+/);
  const synonyms = {
    script:'cursive handwriting calligraphy', gothic:'fraktur blackletter old english',
    'double struck':'outline double-struck blackboard', bubble:'circle circled',
    fullwidth:'wide vaporwave', monospace:'typewriter code', strikethrough:'strike through crossed out',
    italic:'italics slanted', 'small caps':'smallcaps tiny', square:'boxed'
  };
  return styles.filter(style => {
    let name = style.name.toLowerCase();
    let keywords = name + ' ' + style.groups.join(' ').toLowerCase();
    for (const [word, alias] of Object.entries(synonyms)) if (name.includes(word)) keywords += ' ' + alias;
    return terms.every(term => keywords.includes(term));
  });
}
let matches = [], active = 0;
function highlight(index) {
  if (!matches.length) return;
  active = (index + matches.length) % matches.length;
  const options = $('#matches').children;
  for (const option of options) option.ariaSelected = String(option === options[active]);
  query.setAttribute('aria-activedescendant', options[active].id);
  options[active].scrollIntoView({block:'nearest'});
}
function pick(style) {
  searchBox.close();
  choose('Search', style);
  if (!input.value) input.focus({preventScroll:true});
  $('.editor').scrollIntoView({block:'nearest'});
  style.card.scrollIntoView({block:'nearest'});
}
function search() {
  const value = query.value.trim().slice(0, 500);
  matches = findStyles(value);
  $('#hint').textContent = !value ? 'All styles' : matches.length + (matches.length === 1 ? ' match' : ' matches');
  const list = $('#matches');
  list.replaceChildren();
  query.removeAttribute('aria-activedescendant');
  if (!matches.length) {
    const p = document.createElement('p');
    p.textContent = 'No match. Try “bold”, “script”, or a sample of styled Unicode text.';
    list.append(p);
    return;
  }
  matches.forEach((style, index) => {
    const row = document.createElement('div'), preview = document.createElement('span');
    row.setAttribute('role','option');
    row.id = 'option-' + index;
    row.textContent = style.name;
    preview.textContent = style.convert([...input.value.slice(0, 100) || example].slice(0, 28).join(''));
    row.append(preview);
    row.onclick = () => pick(style);
    list.append(row);
  });
  list.scrollTop = 0;
  highlight(0);
}
function openSearch() {
  query.value = '';
  searchBox.showModal();
  query.focus();
  search();
}
$('#finder').onclick = openSearch;
$('#closeSearch').onclick = () => searchBox.close();
query.oninput = search;
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !$('dialog').open) {
    e.preventDefault();
    if (searchBox.open) searchBox.close(); else openSearch();
  } else if (searchBox.open && e.target === query) {
    if (e.key === 'Enter' && matches.length && !e.isComposing) {
      e.preventDefault();
      pick(matches[active]);
    }
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      highlight(active + (e.key === 'ArrowDown' ? 1 : -1));
    }
  }
});
if (navigator.platform.includes('Mac')) $('kbd').textContent = '⌘ K';
const promptText = $('#finder span');
setInterval(() => {
  if (document.hidden || reduced.matches || searchBox.open || $('#finder:hover')) return;
  promptText.textContent = promptText.textContent.startsWith('What') ? 'Paste a font to find its style' : 'What font are you looking for?';
  pop(promptText, [{opacity:0,translate:'0 8px'},{opacity:1,translate:'0 0'}], 450);
}, 4200);
