// Keep the original collection in its original order, including saved names.
const homeStyles = styles.slice();
const librarySections = [
  ['Classics', ['Bold', 'Italic', 'Script', 'Gothic', 'Decorative']],
  ['Letterforms', ['Alternative', 'Small & raised', 'Enclosed', 'Spaced', 'Mixed fonts']],
  ['Text effects', ['Lines', 'Accents', 'Glitch', 'Symbols', 'Flipped']],
  ['Frames & flourishes', ['Minimal', 'Stars & space', 'Hearts', 'Nature', 'Gaming', 'Cute']]
];

(() => {
  const latin = 'abcdefghijklmnopqrstuvwxyz';
  const charset = latin + latin.toUpperCase() + '0123456789';
  const byName = name => styles.find(style => style.name === name);
  const plain = {name:'Plain', groups:[], convert: value => value};
  const get = name => name === 'Plain' ? plain : byName(name);
  function add(name, category, convert, options = {}) {
    const {base = plain, keywords = '', undo, groups = []} = options;
    const style = {
      name, convert, keywords, undo,
      groups: [...new Set([category, ...groups, ...base.groups.filter(group => group !== 'Decorative')])]
    };
    styles.push(style);
    return style;
  }
  function include(group, ...names) {
    for (const name of names) get(name).groups.push(group);
  }
  include('Lines', 'Underline', 'Double Underline', 'Strikethrough');
  include('Enclosed', 'Bubble', 'Square');
  include('Small & raised', 'Small Caps');
  include('Spaced', 'Fullwidth', 'Monospace');
  include('Mixed fonts', 'Alternating Bold', 'Alternating Italic', 'Alternating Bold Italic', 'Mixed Italic');

  // Use one substitution per source letter. Leave other scripts and emoji intact.
  function letters(name, group, lower, upper = lower, digits = '0123456789', keywords = '') {
    const glyphs = [...lower, ...upper, ...digits];
    if (glyphs.length !== charset.length) throw new Error('Invalid alphabet for ' + name);
    const table = new Map([...charset].map((c, i) => [c, glyphs[i]]));
    const reverse = new Map([...charset].map((c, i) => [glyphs[i], c]));
    const map = (value, replacements) => value.replace(/./gu, c => replacements.get(c) ?? c);
    return add(name, group, v => map(v, table), {keywords, undo: v => map(v,reverse)});
  }
  const special = [
    ['Slashed', 'Ⱥƀȼđɇƒǥħɨɉꝁłɱƞøᵽꝗɍsŧᵾvꝡxɏƶ', 'ȺɃȻĐɆƑǤĦƗɈꝀŁⱮȠØⱣꝖɌSŦɄVꝠXɎƵ'],
    ['Curly', 'αв¢∂єƒgнιנкℓмησρqяѕтυνωχуz'],
    ['Round', 'ɑɓƈɗɛƒɠɦıʝƙℓɱɳσρզɾʂƭʋѵωҳყȥ'],
    ['Rune', 'ᚨᛒᚲᛞᛖᚠᚷᚺᛁᛃᚴᛚᛗᚾᛟᛈᛩᚱᛋᛏᚢᚡᚹᛪᛦᛉ'],
    ['Circuit', 'Λ乃ϾÐΞҒƓĦĪĴҠŁΜИΘƤǪЯƧŦƱѴШЖҰƵ'],
    ['Soft', 'αɓςժεբցհίյƙլɱηօթզɾςԵυνա×ყՀ'],
    ['Angular', 'ΔβCDΣҒGHIJKLMΠΩPQRSTUVШXΨZ'],
    ['Hollow', 'ᗩᗷᑕᗪᗴᖴᘜᕼIᒍKᒪᗰᑎOᑭᑫᖇSTᑌᐯᗯ᙭Yᘔ'],
    ['Arcade', '卂乃匚ᗪ乇千Ꮆ卄丨ﾌҜㄥ爪几ㄖ卩Ɋ尺丂ㄒㄩᐯ山乂ㄚ乙'],
    ['Quill', 'ąɓçďęƒɠħįʝķłɱņǫƥɋŗşţųṽŵҳýž', 'ĄƁÇĎĘƑƓĦĮĴĶŁⱮŅǪƤɊŖŞŢŲṼŴӾÝŽ'],
    ['Reverse curves', 'αႦƈԃҽϝɠԋιʝƙʅɱɳσρϙɾʂƚυʋɯxყȥ'],
    ['Blueprint', '₳฿₵ĐɆ₣₲ⱧłJ₭Ⱡ₥₦Ø₱QⱤ₴₮ɄV₩ӾɎⱫ'],
    ['Pixel', 'ᴀʙᴄᴅᴇғɢʜɪᴊᴋʟᴍɴᴏᴘǫʀsᴛᴜᴠᴡxʏᴢ', 'ΛBCDEFGᕼIJKLMNΘPQRSTUVWXYZ'],
    ['Hooks', 'ค๒ς๔єŦɠђเʝкɭ๓ภ๏ρợгรՇยѵฬхყչ'],
    ['Chisel', 'ꋬꃳꉔ꒯ꏂꊰꍌꁝ꒐꒻ꀘ꒒ꂵꋊꄲꉣꆰꋪꇙ꓄꒤꒦ꅐꉧꌦꁴ'],
    ['Pointed', 'ᗅᏴᏟᗫᗴᖴᏀᕼᏆᒍᏦᏞᗰᑎᎾᑭᑫᎡᏚᎢᑌᏙᎳ᙭ᎩᏃ'],
    ['Swash', 'ɑცƈɖɛʄɠɧıʝƙƖɱŋơ℘զཞʂɬųѵῳҳყʑ'],
    ['Neon', 'คᖯᑢᕲᘿᖴᘜᕼᓰᒚᖽᐸᘻᘉᓍᕵᕴᖇSᖶᑘᐺᘺ᙭ᖻᗱ'],
    ['Box Cut', '卂乃匚刀乇下厶卄工丁长乚从冂口尸㔿尺丂十凵丷山乂丫乙'],
    ['Vintage', 'àƀçðèƒģħìĵķłɱñøþɋřšŧùṽŵxÿž', 'ÀɃÇÐÈƑĢĦÌĴĶŁⱮÑØÞɊŘŠŦÙṼŴXŸŽ'],
    ['Swoop', 'ᥲᑲᥴძᥱƒɠɦіȷƙᥣ꧑ᥒ᥆ρ𝗊ɾs𝗍ᥙ᥎ᥕ᥊ᥡȥ'],
    ['Crossbar', 'ȺβȻĐɆŦǤĦƗɈꝀŁӍŊØ₱ǪɌƧŦɄѴ₩ӾҰƵ']
  ];
  for (const [name, lower, upper] of special) letters(name,'Alternative',lower,upper);
  const tiny = 'ᵃᵇᶜᵈᵉᶠᵍʰⁱʲᵏˡᵐⁿᵒᵖᑫʳˢᵗᵘᵛʷˣʸᶻ';
  const tinyCaps = 'ᴬᴮᶜᴰᴱᶠᴳᴴᴵᴶᴷᴸᴹᴺᴼᴾᑫᴿˢᵀᵁⱽᵂˣʸᶻ';
  const low = 'ₐᵦ꜀ᑯₑꜰ₉ₕᵢⱼₖₗₘₙₒₚᑫᵣₛₜᵤᵥᴡₓᵧ₂';
  const supers = '⁰¹²³⁴⁵⁶⁷⁸⁹', subs = '₀₁₂₃₄₅₆₇₈₉';
  letters('Superscript','Small & raised',tiny,tinyCaps,supers,'high mini tiny');
  letters('Raised Lowercase','Small & raised',tiny,tiny,supers);
  letters('Raised Capitals','Small & raised',tinyCaps,tinyCaps,supers);
  letters('Subscript','Small & raised',low,low,subs,'low mini tiny');
  letters('Petite Caps','Small & raised','ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ',latin.toUpperCase());
  const range = start => Array.from({length:26},(_,i)=>String.fromCodePoint(start+i)).join('');
  for (const [name,start] of [['Dark Bubble',0x1f150],['Dark Square',0x1f170],['Parenthesized',0x249c],['Capital Brackets',0x1f110],['Bubble Caps',0x24b6],['Bubble Lowercase',0x24d0]]) {
    letters(name,'Enclosed',range(start),range(start),name.includes('Dark')?'⓿❶❷❸❹❺❻❼❽❾':'⓪①②③④⑤⑥⑦⑧⑨','circle black boxed');
  }

  // Mix alphabets by character position, skipping punctuation and whitespace.
  const duos = [
    ['Script & Serif','Script','Bold Serif'],['Twin Script','Script','Bold Script'],
    ['Ink & Outline','Bold Sans','Double Struck'],['Gothic Script','Gothic','Script'],
    ['Gothic Contrast','Bold Gothic','Gothic'],['Bubble Mix','Bubble','Dark Bubble'],
    ['Square Mix','Square','Dark Square'],['Bubble & Square','Bubble','Square'],
    ['Light & Dark','Dark Square','Bubble'],['Two Tone','Dark Bubble','Square'],
    ['Wide & Tiny','Fullwidth','Raised Lowercase'],['Big & Small','Bold Sans','Small Caps'],
    ['High & Low','Superscript','Subscript'],['Bouncy','Plain','Superscript'],
    ['Tiny Waves','Raised Lowercase','Small Caps'],['Tiny Script','Script','Raised Lowercase'],
    ['Sans Switch','Bold Sans','Italic Sans'],['Bookish','Bold Serif','Italic Serif'],
    ['Mono Script','Monospace','Script'],['Double Gothic','Double Struck','Gothic'],
    ['Alternating Gothic','Gothic','Plain'],['Alternating Script','Script','Plain'],
    ['Alternating Bubble','Bubble','Plain'],['Alternating Mono','Monospace','Plain'],
    ['Double & Script','Double Struck','Bold Script'],['Bold Bounce','Bold Italic Sans','Superscript'],
    ['Shadow Type','Bold Gothic','Double Struck'],['Slanted Ink','Italic Serif','Bold Script'],
    ['Typewriter Bold','Monospace','Bold Serif'],['Thin & Thick','Sans Serif','Bold Sans'],
    ['Script Wave','Bold Script','Small Caps'],['Serif & Sans','Bold Serif','Bold Sans'],
    ['Small & Tall','Small Caps','Fullwidth'],['Italic Bounce','Italic Sans','Raised Lowercase']
  ];
  for (const [name, first, second] of duos) {
    const bases = [get(first),get(second)];
    const groups = bases.flatMap(s=>s.groups.filter(g=>g!=='Decorative'));
    const maps = bases.map(b=>new Map([...charset].map(c=>[b.convert(c),c])));
    const reverse = new Map(maps.flatMap(m=>[...m]));
    add(name,'Mixed fonts',v=>{
      let i=0;
      return v.replace(/[a-z0-9]/gi,c=>bases[i++%2].convert(c));
    },{groups, keywords:'alternating ' + first + ' ' + second, undo:v=>[...v].map(c=>reverse.get(c)??c).join('')});
  }

  const flips = [
    ['Upside Down','ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz','∀𐐒ƆᗡƎℲפHIſꓘ˥WNOԀΌᴚS⊥∩ΛMX⅄Z'],
    ['Mirror','ɒdɔbɘꟻϱʜiꞁʞlmnoqpɿƨƚuvwxyz','AꓭƆꓷƎꟻᎮHIႱꓘ⅃MИOꟼϘЯƧTUVWXYZ']
  ];
  const segmenter = typeof Intl.Segmenter === 'function' && new Intl.Segmenter(undefined,{granularity:'grapheme'});
  const reverseLine = v => v.split('\n').map(line => (segmenter ?
    Array.from(segmenter.segment(line),part=>part.segment) : [...line]).reverse().join('')).join('\n');
  // Reversing any string twice is a match. Only suggest a flipped style
  // when its alphabet also provides evidence in the pasted text.
  const undoFlip = base => value => {
    const reversed = reverseLine(value);
    const decoded = decode(base,reversed);
    return decoded===reversed ? null : decoded;
  };
  for (const [name, lower, upper] of flips) {
    const base = letters(name + ' Letters','Flipped',lower,upper);
    add(name,'Flipped',v=>reverseLine(base.convert(v)),{keywords:'reverse backwards flip',undo:undoFlip(base)});
  }
  for (const n of ['Plain','Script','Gothic','Bold Serif','Bubble','Monospace','Small Caps','Double Struck']) {
    const base = get(n);
    add(n==='Plain'?'Backward':'Backward '+n,'Flipped',v=>reverseLine(base.convert(v)),{base,keywords:'reverse backwards',undo:undoFlip(base)});
  }

  // Reverse a specific alphabet when matching pasted text. This keeps ambiguous
  // letter shapes in different alphabets from interfering with one another.
  const inverse = new Map();
  function decode(base,value) {
    if (base.undo) return base.undo(value);
    if (!inverse.has(base)) inverse.set(base,new Map([...charset].map(c=>[base.convert(c),c])));
    const map=inverse.get(base);
    return [...value].map(c=>map.get(c)??c).join('');
  }
  const basics = ['Plain','Bold Serif','Italic Serif','Script','Bold Script','Gothic','Bold Gothic','Double Struck','Bold Sans','Monospace','Small Caps','Fullwidth'];
  function effect(name, group, base, marks) {
    const unique = new Set(marks.join(''));
    add(name,group, v=>{
      let i=0;
      return base.convert(v).replace(/[\p{L}\p{N}]/gu,c=>c+marks[i++%marks.length]);
    }, {base,undo:v=>decode(base,[...v].filter(c=>!unique.has(c)).join(''))});
  }
  for (const [label,mark] of [['Underline','\u0332'], ['Double Underline','\u0333'], ['Strike','\u0336'], ['Overline','\u0305'], ['Slash','\u0338'], ['Dotted','\u0307'], ['Ripple','\u0303'], ['Halo','\u030a']]) {
    const lines=['Underline','Double Underline','Strike','Overline','Slash'].includes(label);
    for (const n of basics) {
      if (n==='Plain' && ['Underline','Double Underline','Strike'].includes(label)) continue;
      effect(n==='Plain'?label:n+' '+label,lines?'Lines':'Accents',get(n),[mark]);
    }
  }
  for (const [name, mark] of [
    ['Double Overline','\u033f'],['Low Wave','\u0330'],['Top & Bottom','\u0305\u0332'],['Dash Through','\u0335'],
    ['Thin Slash','\u0337'],['Dots Below','\u0323'],['Diaeresis','\u0308'],['Hats','\u0302'],['Caron','\u030c'],
    ['Acute','\u0301'],['Grave','\u0300'],['Breve','\u0306'],['Hook Above','\u0309'],['Double Acute','\u030b'],
    ['Teardrops','\u0325'],['Triplets','\u20db'],['Crowns','\u035b'],['Little Stars','\u0359'],['Rain','\u0324'],
    ['Joined Arrows','\u20d7'],['Mini A','\u0363'],['Macron','\u0304'],['Crosses','\u033d'],['Twin Rings','\u030a\u0325']
  ]) effect(name,'Accents',plain,[mark]);

  for (const [label, marks] of [
    ['Static',['̷͝','̸͙','̶̽','̷̹']],['Ghost',['̤̇','̱̑','̯̓','̼̍']],['Zalgo',['̸̘͗','̷̹͗','̶̜͝','̵̻̐']],
    ['Flicker',['̶','̵','̷','̸']],['Frost',['͓̊','̦̈','̤̊','̞̇']],['Distortion',['̪͛','̫̓','̘͝','̟̆']],
    ['Signal',['̇','̈','⃛','̈']],['Ripple Shift',['̰','̃','̰','̃']]
  ]) {
    for (const n of ['Plain','Bold Sans','Gothic','Monospace']) {
      effect(n==='Plain'?label:n+' '+label,'Glitch',get(n),marks);
    }
  }

  function space(label, group, separator, bases) {
    for (const n of bases) {
      const base = get(n);
      const name = n==='Plain' ? label : n+' '+label;
      add(name,group,v=>v.replace(/[a-z0-9]+/gi,word=>[...base.convert(word)].join(separator)),{
        base,undo:v=>decode(base,v.split(separator).join(''))
      });
    }
  }
  space('Tracking','Spaced','\u2009',basics);
  space('Wide','Spaced','\u2002',basics);
  for (const [name,sep] of [
    ['Dots','·'],['Diamonds','⋄'],['Stars','⋆'],['Sparkles','✧'],['Flowers','✿'],['Hearts','♡'],
    ['Bullets','•'],['Links','∘'],['Pipes','|'],['Slashes','/'],['Tildes','~'],['Crosses','✕'],
    ['Arrows','›'],['Waves','∿'],['Pluses','+'],['Music','♪']
  ]) space(name==='Crosses'?'X Marks':name,'Symbols',sep,['Plain','Small Caps','Bold Sans']);

  // Text frames are deliberately separate from alphabet and effect categories.
  const frames = {
    'Minimal': [
      ['Corner','「','」'],['Book','『','』'],['Angle','〈','〉'],['Brackets','【','】'],
      ['Outline','〖','〗'],['Double Angle','《','》'],['Quotes','“','”'],['Guillemets','« ',' »'],
      ['Cutout','⟦','⟧'],['Tall','⌈','⌋'],['Pillars','║ ',' ║'],['Dash','─ ',' ─']
    ],
    'Stars & space': [
      ['Stardust','⋆｡°✩ ',' ✩°｡⋆'],['Moonlight','☾ ',' ☽'],['Nova','✦ ',' ✦'],['Orbit','⊹ ࣪ ',' ࣪ ⊹'],
      ['Constellation','⋆⁺₊⋆ ',' ⋆₊⁺⋆'],['Galaxy','✧˖° ',' °˖✧'],['Comet','☄ ',' ⋆'],['Shooting Star','☆彡 ',' ミ☆'],
      ['North Star','✵ ',' ✵'],['Sunny','☀ ',' ☀'],['Twilight','☽⋆ ',' ⋆☾'],['Cosmos','🪐 ',' ✧']
    ],
    'Hearts': [
      ['Sweetheart','♡ ',' ♡'],['Love Note','💌 ',' ♡'],['Lace','୨♡୧ ',' ୨♡୧'],['Cupid','➳♡ ',' ♡'],
      ['Black Heart','♥ ',' ♥'],['Blush','💕 ',' 💕'],['Heartbeats','♡‧₊ ',' ₊‧♡'],['Adore','ღ ',' ღ'],
      ['Heart Chain','♡₊˚ ',' ˚₊♡'],['Valentine','❥ ',' ❥']
    ],
    'Nature': [
      ['Bloom','✿ ',' ✿'],['Daisy','❀ ',' ❀'],['Spring','🌷 ',' 🌷'],['Fern','🌿 ',' 🌿'],
      ['Snow','❄ ',' ❄'],['Rose','🥀 ',' 🥀'],['Butterfly','🦋 ',' 🦋'],['Garden','❁ • ',' • ❁'],
      ['Cloud','☁ ',' ☁'],['Ocean','≈ ',' ≈'],['Cherry','🍒 ',' 🍒'],['Forest','🍃 ',' 🍃']
    ],
    'Gaming': [
      ['Crown','♛ ',' ♛'],['Knight','♞ ',' ♞'],['Swords','⚔ ',' ⚔'],['Lightning','ϟ ',' ϟ'],
      ['Shield','꧁','꧂'],['Squad','乂 ',' 乂'],['Target','⌖ ',' ⌖'],['Blaze','🔥 ',' 🔥'],
      ['Ranked','◢ ',' ◣'],['Spades','♠ ',' ♠'],['Boss','☠ ',' ☠'],['Winged','༺ ',' ༻']
    ],
    'Cute': [
      ['Kitten','ฅ^•ﻌ•^ฅ ',' ♡'],['Ribbon','୨୧ ',' ୨୧'],['Bear','ʕ•ᴥ•ʔ ',' ♡'],['Bunny','(ᵔᴥᵔ) ',' ✿'],
      ['Bows','🎀 ',' 🎀'],['Happy','☻ ',' ☻'],['Melody','♫ ',' ♫'],['Candy','🍬 ',' 🍬'],
      ['Tiny Friends','(•ᴗ•) ',' (•ᴗ•)'],['Cherries','🍓 ',' 🍓'],['Magic','｡･:* ',' *:･｡'],['Paws','🐾 ',' 🐾']
    ]
  };
  const pairings = {
    Minimal:['Monospace','Bold Serif','Double Struck'], 'Stars & space':['Script','Italic Serif','Small Caps'],
    Hearts:['Bold Script','Script','Italic Sans'], Nature:['Script','Small Caps','Italic Serif'],
    Gaming:['Bold Gothic','Bold Sans','Double Struck'], Cute:['Small Caps','Script','Bubble']
  };
  for (const [group, designs] of Object.entries(frames)) {
    for (const fancy of [false,true]) designs.forEach(([label,left,right],index)=>{
      const base = fancy ? get(pairings[group][index%3]) : plain;
      add(fancy ? label+' '+base.name : label,group,v=>left+base.convert(v)+right,{
        base, keywords:'frame decoration aesthetic',
        undo:v=>v.startsWith(left) && v.endsWith(right) ? decode(base,v.slice(left.length,-right.length)) : null
      });
    });
  }
})();
