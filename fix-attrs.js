const fs = require('fs'), p = require('path');
(function w(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = p.join(d, e.name);
    if (e.isDirectory()) w(f);
    else if (e.name === 'page.tsx') {
      const c = fs.readFileSync(f, 'utf8');
      const n = c
        .replace(/tabIndex="(-?\d+)"/g, 'tabIndex={$1}')
        .replace(/\b(rows|cols|colSpan|rowSpan|maxLength)="(\d+)"/g, '$1={$2}');
      if (n !== c) { fs.writeFileSync(f, n); console.log(f); }
    }
  }
})(p.join(__dirname, 'src/app'));
