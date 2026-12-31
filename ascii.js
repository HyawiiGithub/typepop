// Original pixel alphabets for fixed-width ASCII output. Each row is a bit mask.
librarySections.splice(1,0,['ASCII',['ASCII banners','ASCII boxes','ASCII single line']]);
(() => {
  const block = {
    A:[14,17,31,17,17], B:[30,17,30,17,30], C:[15,16,16,16,15], D:[30,17,17,17,30],
    E:[31,16,30,16,31], F:[31,16,30,16,16], G:[15,16,23,17,15], H:[17,17,31,17,17],
    I:[31,4,4,4,31], J:[7,2,2,18,12], K:[17,18,28,18,17], L:[16,16,16,16,31],
    M:[17,27,21,17,17], N:[17,25,21,19,17], O:[14,17,17,17,14], P:[30,17,30,16,16],
    Q:[14,17,17,19,15], R:[30,17,30,18,17], S:[15,16,14,1,30], T:[31,4,4,4,4],
    U:[17,17,17,17,14], V:[17,17,17,10,4], W:[17,17,21,27,17], X:[17,10,4,10,17],
    Y:[17,10,4,4,4], Z:[31,2,4,8,31],
    0:[14,19,21,25,14],1:[4,12,4,4,14],2:[30,1,14,16,31],3:[30,1,14,1,30],4:[18,18,31,2,2],
    5:[31,16,30,1,30],6:[14,16,30,17,14],7:[31,2,4,8,8],8:[14,17,14,17,14],9:[14,17,15,1,14],
    ' ':[0,0,0,0,0],'!':[4,4,4,0,4],'?':[14,17,6,0,4],'.':[0,0,0,0,4],',':[0,0,0,4,8],
    ':':[0,4,0,4,0],';':[0,4,0,4,8],'-':[0,0,14,0,0],'_':[0,0,0,0,31],'+':[0,4,14,4,0],
    '=':[0,14,0,14,0],'/':[1,2,4,8,16],'\\':[16,8,4,2,1],'@':[14,17,23,22,15],
    '#':[10,31,10,31,10],'$':[15,20,14,5,30],'%':[25,26,4,11,19],'^':[4,10,17,0,0],
    '&':[12,18,12,21,10],'*':[0,21,14,21,0],'(':[2,4,4,4,2],')':[8,4,4,4,8],
    '[':[6,4,4,4,6],']':[12,4,4,4,12],'{':[6,4,8,4,6],'}':[12,4,2,4,12],
    '<':[2,4,8,4,2],'>':[8,4,2,4,8],'|':[4,4,4,4,4],"'":[4,4,0,0,0],'"':[10,10,0,0,0],
    '~':[0,8,21,2,0],'`':[8,4,0,0,0]
  };
  const narrow = {
    A:'25755', B:'65656', C:'34443', D:'65556', E:'74647', F:'74644', G:'34553', H:'55755',
    I:'72227', J:'11152', K:'55655', L:'44447', M:'57755', N:'57555', O:'25552', P:'65644',
    Q:'25571', R:'65655', S:'34216', T:'72222', U:'55557', V:'55552', W:'55775', X:'55255',
    Y:'55222', Z:'71247', 0:'75557',1:'26227',2:'71247',3:'71217',4:'55711',5:'74717',6:'64757',
    7:'71122',8:'75757',9:'75713'
  };
  const clean = text => text.replace(/\r\n?/g,'\n').replace(/\t/g,'    ').normalize('NFD')
    .replace(/\p{M}/gu,'').replace(/[^\x20-\x7e\n]/gu,'?');
  function add(name, group, convert, options={}) {
    styles.push({name, groups:['ASCII '+group], ascii:true, multi:group!=='single line',
      keywords:'ascii text art monospace plain '+group,convert:v=>convert(clean(v)),...options});
  }
  function glyph(char, thin) {
    if (!thin) return block[char];
    if (narrow[char]) return [...narrow[char]].map(Number);
    return block[char].map(row=>(row & 24 ? 4 : 0) | (row & 4 ? 2 : 0) | (row & 3 ? 1 : 0));
  }
  // Stroke, shading and perspective vary by design. A cached glyph table keeps
  // editing responsive even when several banners are visible.
  const banners = [
    ['Block','#'],['Mini Pixel','*','thin'],['Slant','/','slant'],['Shadow','#','shadow'],
    ['Terminal','01','binary'],['Outline','O','outline'],['Neon Tubes','+','tube'],['Dot Matrix','o','thin'],
    ['Jumbo','@','double'],['Scan Lines','=','scan'],['Speed','>','speed'],['Ice','X','ice'],
    ['LCD',':','lcd'],['Stencil','%','stencil'],['Echo','H','echo'],['Blueprint','+','blue']
  ];
  for (const [label,ink,mode] of banners) {
    const thin = mode==='thin' || mode==='lcd';
    const width = thin ? 3 : 5;
    const cache = new Map();
    function draw(char) {
      if (cache.has(char)) return cache.get(char);
      const rows = glyph(char,thin);
      const on = (x,y) => x>=0 && x<width && !!(rows[y] & (1<<(width-x-1)));
      const height = mode==='shadow'?6:5;
      const lines = [];
      for (let y=0;y<height;y++) {
        let line = '';
        for (let x=0;x<width+Number(mode==='shadow');x++) {
          const lit=on(x,y);
          const horizontal=on(x-1,y)||on(x+1,y);
          let pixel=lit ? ink : ' ';
          switch (mode) {
            case 'shadow': if (!lit && on(x-1,y-1)) pixel='.'; break;
            case 'binary': pixel=lit?'1':'0'; break;
            case 'outline': pixel=lit?(horizontal?'=':'|'):' '; break;
            case 'tube': if (lit) pixel=horizontal?(on(x,y-1)||on(x,y+1)?'+':'-'):'|'; break;
            case 'double': pixel=lit?'@@':'  '; break;
            case 'scan': if (lit) pixel=y%2?'!':'='; break;
            case 'speed': if (!lit && on(x+1,y)) pixel='-'; break;
            case 'ice': if (lit) pixel=horizontal?'X':(x<2?'/':'\\'); break;
            case 'lcd': if (lit) pixel=horizontal?'_':':'; break;
            case 'stencil': if (lit) pixel=x===2?':':'%'; break;
            case 'echo': if (lit) pixel=char; break;
            case 'blue': pixel=lit?'+':'.'; break;
          }
          line+=pixel;
        }
        lines.push(line);
      }
      cache.set(char,lines);
      return lines;
    }
    function banner(value) {
      return value.toUpperCase().split('\n').map(line=>{
        if (!line) return '';
        const cells=[...line].map(draw);
        return cells[0].map((_,y)=>{
          const indent=mode==='slant'?4-y:mode==='speed'?Math.floor((4-y)/2):0;
          return ' '.repeat(indent)+cells.map(c=>c[y]).join(' ').trimEnd();
        }).join('\n');
      }).join('\n\n');
    }
    // Identify pasted banners by reconstructing their fixed-width character cells.
    const keys = new Map(Object.keys(block).map(c=>[draw(c).join('\n'),c]));
    const identify = value=>{
      const height=draw('A').length, w=draw('A')[0].length;
      const lines=value.split('\n');
      if (lines.length < height || /[^\x20-\x7e\n]/.test(value)) return false;
      const parts=lines.slice(0,height).map((s,y)=>s.slice(mode==='slant'?4-y:mode==='speed'?Math.floor((4-y)/2):0));
      const n=Math.max(...parts.map(s=>s.length));
      for (let x=0;x<n;x+=w+1) {
        const key=parts.map(s=>s.slice(x,x+w).padEnd(w)).join('\n');
        if (!keys.has(key)) return false;
      }
      return n>0;
    };
    add('ASCII '+label,'banners',banner,{identify});
  }

  for (const [name,tl,h,tr,l,r,bl,b,br] of [
    ['Classic','+','-','+','|','|','+','-','+'],['Double','+','=','+','|','|','+','=','+'],
    ['Rounded','.','-','.','|','|',"'","-","'"],['Asterisk','*','*','*','*','*','*','*','*'],
    ['Hash','#','#','#','#','#','#','#','#'],['Speech','.','-','.','<','>',"'","-","'"],
    ['Ticket','/','-','\\','|','|','\\','-','/'],['Diamond','<>','=','<>','||','||','<>','=','<>'],
    ['Wave','+','~','+','|','|','+','~','+'],['Code','/*','*','*/','/*','*/','/*','*','*/'],
    ['Heavy','[','=',']','[',']','[','=',']'],['Terminal','+','-','+','>','|','+','-','+'],
    ['Dash','/','/','/','/','/','/','/','/'],['X Frame','x','x','x','x','x','x','x','x'],
    ['Ribbon','>>','-','<<','||','||','>>','-','<<'],['Dotted','.', '.','.',':',':',"'",'.',"'"]
  ]) {
    const box=v=>{
      const lines=v.split('\n').flatMap(line=>line.match(/.{1,120}/g)||['']);
      const width=lines.reduce((max,line)=>Math.max(max,line.length),0);
      return [tl+h.repeat(width+2)+tr,...lines.map(s=>l+' '+s.padEnd(width)+' '+r),bl+b.repeat(width+2)+br].join('\n');
    };
    add('ASCII '+name+' Box','boxes',box,{identify:v=>{
      const lines=v.split('\n');
      return lines.length>=3 && box(lines.slice(1,-1).map(s=>s.slice(l.length+1,-r.length-1).trimEnd()).join('\n'))===v;
    }});
  }
  for (const [name,left,right] of [
    ['Arrows','>>> ',' <<<'],['Spark','*.: ',' :.*'],['Hearts','<3 ',' <3'],['Tag','[ ',' ]'],
    ['Wings','<\\> ',' <\\>'],['Laser','=>> ',' <<='],['Comment','/* ',' */'],['Console','$ ',' _'],
    ['Cat','(=^.^=) ',' (=^.^=)'],['Emote','(^_^) ',' (^_^)'],['Music','d[-_-]b ',' ~d'],
    ['Sword','o==[]====> ',' <====[]==o']
  ]) add('ASCII '+name,'single line',v=>left+v+right,{undo:v=>v.startsWith(left)&&v.endsWith(right)?v.slice(left.length,-right.length):null});
  const leet = {A:'4',B:'8',E:'3',G:'6',I:'1',O:'0',S:'5',T:'7',Z:'2'};
  add('ASCII Leet','single line',v=>v.toUpperCase().replace(/[ABEGIOSTZ]/g,c=>leet[c]),{keywords:'ascii leet 1337 hacker',identify:v=>/[0-8]/.test(v)&&/^[A-Z0-9 ,.!?]+$/.test(v)});
  for (const [name,s] of [['Snake','_'],['Dash Type','-'],['Dot Type','.']]) {
    add('ASCII '+name,'single line',v=>v.replace(/[a-z0-9]+/gi,word=>[...word].join(s)),{undo:v=>v.split(s).join('')});
  }
})();
