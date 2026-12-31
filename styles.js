// Code point ranges with letterlike symbols filling the gaps in the math block.
const styles = (() => {
  const identity = char => char;
  function alphabet(upper, lower, digits, exceptions = {}) {
    return char => {
      if (Object.hasOwn(exceptions, char)) return exceptions[char];
      const n = char.codePointAt(0);
      if (upper && n >= 65 && n <= 90) return String.fromCodePoint(upper + n - 65);
      if (lower && n >= 97 && n <= 122) return String.fromCodePoint(lower + n - 97);
      if (digits && n >= 48 && n <= 57) return String.fromCodePoint(digits + n - 48);
      return char;
    };
  }
  const bold = alphabet(0x1d400, 0x1d41a, 0x1d7ce);
  const italic = alphabet(0x1d434, 0x1d44e, null, {h:'ℎ'});
  const both = alphabet(0x1d468, 0x1d482);
  const sansItalic = alphabet(0x1d608, 0x1d622);
  const script = alphabet(0x1d49c, 0x1d4b6, null, {
    B:'ℬ', E:'ℰ', F:'ℱ', H:'ℋ', I:'ℐ', L:'ℒ', M:'ℳ', R:'ℛ', e:'ℯ', g:'ℊ', o:'ℴ'
  });
  const gothic = alphabet(0x1d504, 0x1d51e, null, {C:'ℭ', H:'ℌ', I:'ℑ', R:'ℜ', Z:'ℨ'});
  const double = alphabet(0x1d538, 0x1d552, 0x1d7d8, {
    C:'ℂ', H:'ℍ', N:'ℕ', P:'ℙ', Q:'ℚ', R:'ℝ', Z:'ℤ'
  });
  const alternate = (first, second) => (char, index) => (index % 2 ? second : first)(char);
  const decorate = mark => char => /[\p{L}\p{N}]/u.test(char) ? char + mark : char;
  const small = [...'ᴀʙᴄᴅᴇꜰɢʜɪᴊᴋʟᴍɴᴏᴘǫʀꜱᴛᴜᴠᴡxʏᴢ'];
  const definitions = [
    ['Bold Serif', 'Bold', bold],
    ['Italic Serif', 'Italic', italic],
    ['Bold Italic Serif', 'Bold Italic', both],
    ['Script', 'Script', script],
    ['Double Struck', 'Decorative', double],
    ['Gothic', 'Gothic', gothic],
    ['Bold Sans', 'Bold', alphabet(0x1d5d4, 0x1d5ee, 0x1d7ec)],
    ['Italic Sans', 'Italic', sansItalic],
    ['Bold Italic Sans', 'Bold Italic', alphabet(0x1d63c, 0x1d656)],
    ['Bold Script', 'Bold Script', alphabet(0x1d4d0, 0x1d4ea)],
    ['Bold Gothic', 'Bold Gothic', alphabet(0x1d56c, 0x1d586)],
    ['Monospace', 'Decorative', alphabet(0x1d670, 0x1d68a, 0x1d7f6)],
    ['Bubble', 'Decorative', alphabet(0x24b6, 0x24d0, 0x245f, {0:'⓪'})],
    ['Small Caps', 'Decorative', char => /[a-z]/i.test(char) ? small[char.toLowerCase().charCodeAt(0) - 97] : char],
    ['Fullwidth', 'Decorative', alphabet(0xff21, 0xff41, 0xff10)],
    ['Alternating Bold', 'Bold', alternate(bold, identity)],
    ['Alternating Italic', 'Italic', alternate(italic, identity)],
    ['Alternating Bold Italic', 'Bold Italic', alternate(bold, both)],
    ['Mixed Italic', 'Italic', alternate(italic, sansItalic)],
    ['Sans Serif', 'Decorative', alphabet(0x1d5a0, 0x1d5ba, 0x1d7e2)],
    ['Square', 'Decorative', alphabet(0x1f130, 0x1f130)],
    ['Underline', 'Decorative', decorate('\u0332')],
    ['Strikethrough', 'Decorative', decorate('\u0336')],
    ['Double Underline', 'Decorative', decorate('\u0333')]
  ];
  return definitions.map(([name, groups, transform]) => ({
    name, groups: groups.split(' '),
    convert(value) {
      let result = '', index = 0;
      for (const char of value) {
        result += transform(char, index);
        if (/[A-Za-z0-9]/.test(char)) index++;
      }
      return result;
    }
  }));
})();
