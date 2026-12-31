const $ = selector => document.querySelector(selector);
const input = $('#input'), results = $('#results'), query = $('#query');
const searchBox = $('#searchBox'), reduced = matchMedia('(prefers-reduced-motion: reduce)');
const example = 'Hello, world!';
const examples = [example, 'Stay curious', 'Dream big!', 'Coffee first', 'Make it pop', 'Good vibes'];
let exampleIndex = 0, filter = 'Featured', selected = null, noticeTimer;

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
  const code = !!sample.closest('.wide') && $('#asCode').checked;
  const raw = sample.textContent;
  const fence = code ? '`'.repeat((raw.match(/`+/g)||[]).reduce((n,s)=>Math.max(n,s.length+1),3)) : '';
  const text = code ? fence+'\n'+raw+'\n'+fence : raw;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const selection = getSelection(), range = document.createRange();
    const fallback = document.createElement('pre');
    fallback.textContent = text;
    fallback.style.cssText='position:fixed;left:-200vw;top:0';
    document.body.append(fallback);
    range.selectNodeContents(fallback);
    selection.removeAllRanges();
    selection.addRange(range);
    let copied=false;
    try { copied=document.execCommand('copy'); } catch {}
    fallback.remove();
    if (!copied) {
      selection.selectAllChildren(sample);
      return notify('Art selected. Use your device’s Copy command.');
    }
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
function cardFor(style) {
  if (style.card) return style.card;
  const card = $('#card').content.firstElementChild.cloneNode(true);
  style.card = card;
  card.classList.toggle('ascii',!!style.ascii);
  card.classList.toggle('wide',!!style.multi);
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
  return card;
}
function update() {
  const value = input.value;
  const length = Array.from(value).length;
  $('#counter').textContent = length.toLocaleString() + (length === 1 ? ' character' : ' characters');
  $('#clear').hidden = !length;
  $('#example').hidden = !!length;
  for (const style of visibleStyles) {
    style.sample.textContent = style.convert(value || example);
    if (style.multi) {
      const columns=style.sample.textContent.split('\n').reduce((n,line)=>Math.max(n,line.length),1);
      style.sample.style.setProperty('--fit',(160/columns)+'cqw');
    }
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
const library = $('#library'), pageSize = 24;
let visibleStyles = [], limit = pageSize;
function collection(name) {
  if (name === 'Featured') return homeStyles;
  if (name === 'ASCII') return styles.filter(s=>s.ascii);
  if (name === 'All styles') return styles;
  if (name === 'Favorites') return styles.filter(s=>favorites.has(s.name));
  if (name === 'Search') return [selected];
  return styles.filter(s=>s.groups.includes(name));
}
const routes = new Map(['Featured','All styles','ASCII',...librarySections.flatMap(s=>s[1])]
  .map(name=>[name.toLowerCase().replace(/[^a-z]+/g,'-'),name]));
function choose(group, style = null) {
  const key = [...routes.keys()].find(key=>routes.get(key)===group);
  if (key && location.protocol !== 'file:') {
    const url = new URL(location.href);
    url.hash = group==='Featured' ? '' : key;
    history.replaceState(null,'',url);
  }
  filter = group;
  selected = style;
  limit = group==='ASCII'?48:pageSize;
  render();
  if (!reduced.matches) visibleStyles.slice(0,12).forEach(({card},index) =>
    card.animate([{opacity:0,translate:'0 10px'},{opacity:1,translate:'0 0'}],
      {duration:230, delay:Math.min(index, 7)*26, fill:'backwards', easing:'ease-out'}));
}
const quickGroups = ['Featured', ...librarySections[0][1], 'ASCII'];
for (const name of quickGroups) {
  const button = document.createElement('button');
  button.textContent = name;
  button.onclick = () => choose(name);
  if (name==='ASCII') button.id='asciiFilter';
  $('#filters').insertBefore(button,$('#browse'));
}
$('#browse span').textContent = 'Browse ' + styles.length + ' styles';
function openLibrary() {
  library.showModal();
  library.scrollTop = 0;
  for (const btn of library.querySelectorAll('[data-category]')) {
    btn.ariaPressed = String(btn.dataset.category === filter);
  }
}
$('#browse').onclick = $('#browseMore').onclick = openLibrary;
function categoryButton(name) {
  const button = document.createElement('button');
  button.dataset.category = name;
  const size = document.createElement('small');
  size.textContent = collection(name).length;
  button.append(name, size);
  button.onclick = () => {
    library.close();
    choose(name);
    $('#browse').focus({preventScroll:true});
    const top = $('.toolbar').getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight - 200) $('.editor').scrollIntoView({block:'start'});
  };
  return button;
}
const categoryList = $('#categories');
const shortcuts = document.createElement('div');
shortcuts.className='shortcuts';
shortcuts.append(categoryButton('Featured'),categoryButton('All styles'));
categoryList.append(shortcuts);
for (const [title,names] of librarySections) {
  const section = document.createElement('section'), heading = document.createElement('h3');
  heading.textContent = title;
  section.append(heading);
  for (const name of names) {
    const button = categoryButton(name), sample = document.createElement('span');
    const examples = {
      Bold:'𝐀𝐛', Italic:'𝐴𝑏', Script:'𝒜𝒷', Gothic:'𝔄𝔟', Decorative:'𝔸𝕓',
      'ASCII banners':'#A#', 'ASCII boxes':'[A]', 'ASCII single line':'<A>',
      Alternative:'Ⱥƀ','Small & raised':'ᴬᵇ', Enclosed:'Ⓐⓑ', Spaced:'ＡＢ', 'Mixed fonts':'𝐀𝒷',
      Lines:'A̲b̲', Accents:'Åb̊', Glitch:'A̸̐b̷̞', Symbols:'A⋆B', Flipped:'ɐq',
      Minimal:'「A」','Stars & space':'☾✦',Hearts:'♡',Nature:'❀',Gaming:'♛',Cute:'^ᴗ^'
    };
    sample.textContent=examples[name];
    sample.setAttribute('aria-hidden','true');
    button.prepend(sample);
    section.append(button);
  }
  categoryList.append(section);
}
function render() {
  const saved = filter === 'Favorites';
  const filtered = collection(filter);
  $('#saved').ariaPressed = String(saved);
  $('#favoritesBar').hidden = filter==='Featured';
  $('#favoritesBar h2').textContent = selected ? 'Search result' : filter+' ('+filtered.length+')';
  $('#empty').hidden = !saved || !!favorites.size;
  for (const button of $('#filters').children) {
    if (button.id!=='browse') button.ariaPressed = String(button.textContent === filter);
  }
  visibleStyles=filtered.slice(0,limit);
  $('#asciiNote').hidden = !visibleStyles.some(s=>s.ascii);
  $('#codeLabel').hidden = !visibleStyles.some(s=>s.multi);
  $('#loadMore').hidden = limit >= filtered.length;
  $('#loadMore').textContent = 'Show more ('+visibleStyles.length+' of '+filtered.length+')';
  $('#more').hidden = !visibleStyles.length;
  results.replaceChildren(...visibleStyles.map(cardFor));
  update();
}
$('#loadMore').onclick = () => {
  const before=visibleStyles.length;
  limit+=pageSize;
  render();
  visibleStyles[before]?.heart.focus({preventScroll:true});
  visibleStyles[before]?.card.scrollIntoView({block:'start'});
};
$('#showAll').onclick = $('#empty button').onclick = () => choose('Featured');
$('#saved').onclick = () => choose(filter === 'Favorites' ? 'Featured' : 'Favorites');
function layout(mode) {
  results.classList.toggle('list', mode === 'list');
  for (const button of $('#layout').children) button.ariaPressed = String(button.dataset.mode === mode);
}
for (const button of $('#layout').children) button.onclick = () => {
  layout(button.dataset.mode);
  save('layout', button.dataset.mode);
};
layout(read('layout', 'grid'));
choose(routes.get(location.hash.slice(1)) || 'Featured');
window.addEventListener('hashchange',()=>{
  const name=routes.get(location.hash.slice(1));
  if (name) choose(name);
});

// Infer styles from the actual Unicode characters, including combining marks.
const plainLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const reverse = new Map();
for (const style of homeStyles) {
  if (/Alternating|Mixed/.test(style.name)) continue;
  for (const char of plainLetters) {
    const replacement = style.convert(char);
    if (replacement !== char && [...replacement].length === 1 && !reverse.has(replacement))
      reverse.set(replacement, char);
  }
}
const synonyms = {
  script:'cursive handwriting calligraphy', gothic:'fraktur blackletter old english',
  'double struck':'outline double-struck blackboard', bubble:'circle circled',
  fullwidth:'wide vaporwave', monospace:'typewriter code', strikethrough:'strike through crossed out',
  italic:'italics slanted', 'small caps':'smallcaps tiny', square:'boxed', glitch:'zalgo corrupted',
  gaming:'gamer username', hearts:'love romantic', nature:'flowers floral', stars:'celestial'
};
for (const style of styles) {
  let keys = [style.name,...style.groups,style.keywords||''].join(' ').toLowerCase();
  for (const [word, alias] of Object.entries(synonyms)) if (keys.includes(word)) keys+=' '+alias;
  style.searchKeys=keys;
}
function findStyles(value) {
  if (!value.trim()) return styles;
  const fenced = value.match(/^(`{3,})\n([\s\S]*)\n\1\s*$/);
  if (fenced) value=fenced[2];
  const key=value.trim().toLowerCase();
  const terms=key.replace(/[-/()]+/g,' ').split(/\s+/).filter(Boolean);
  const names=terms.length ? styles.filter(s=>terms.every(t=>s.searchKeys.includes(t))) : [];
  names.sort((a,b)=>Number(b.name.toLowerCase()===key)-Number(a.name.toLowerCase()===key));
  if (names.length && /^[a-z0-9 &()/-]+$/i.test(key)) return names;
  const plain=[...value].map(c=>reverse.get(c)||c).join('').replace(/[\u0332\u0333\u0336]/g,'');
  const exact=plain===value ? [] : homeStyles.filter(s=>s.convert(plain)===value);
  for (const style of styles) {
    if (style.identify?.(value)) exact.push(style);
    if (!style.undo || style.name==='Backward') continue;
    const source=style.undo(value);
    if (source!=null && source!==value && style.convert(source)===value) exact.push(style);
  }
  if (exact.length) return exact;
  if (names.length || plain===value) return names;
  const chars=new Set([...value].filter(c=>!plain.includes(c)));
  return homeStyles.filter(style=>[...style.convert(plain)].some(c=>chars.has(c)));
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
  const value = query.value.slice(0, 5000);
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
    if (style.multi) preview.className='artPreview';
    const sample=style.multi?'ABC':(input.value.slice(0,100) || example);
    preview.textContent = style.convert([...sample].slice(0,28).join(''));
    row.append(preview);
    row.onclick = () => pick(style);
    list.append(row);
  });
  list.scrollTop = 0;
  highlight(0);
}
function openSearch() {
  query.value = '';
  searchBox.append($('.pop'));
  searchBox.showModal();
  query.focus();
  search();
}
searchBox.addEventListener('close',()=>{
  if (!searchBox.open) $('.intro').append($('.pop'));
});
$('#finder').onclick = openSearch;
$('#closeSearch').onclick = () => searchBox.close();
query.oninput = search;
document.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !$('dialog').open) {
    e.preventDefault();
    if (searchBox.open) searchBox.close(); else openSearch();
  } else if (searchBox.open && e.target === query) {
    if (e.key === 'Enter' && !e.isComposing) {
      e.preventDefault();
      if (matches.length) pick(matches[active]);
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
