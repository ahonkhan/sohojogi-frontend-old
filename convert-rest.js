const fs = require('fs');
const path = require('path');

const admin = path.join(__dirname, '../sohojogi-admin');
const jobs = [
  ['resources/views/user-bookings.blade.php', 'src/app/user-bookings/page.tsx', 'UserBookingsPage'],
  ['Modules/EShastho/resources/views/index.blade.php', 'src/app/eshastho/page.tsx', 'EShasthoPage'],
  ['Modules/EShastho/resources/views/diagnostic_centers/index.blade.php', 'src/app/eshastho/diagnostic-centers/page.tsx', 'DiagnosticCentersPage'],
  ['Modules/EShastho/resources/views/caregivers/index.blade.php', 'src/app/eshastho/caregivers/page.tsx', 'CaregiversPage'],
  ['Modules/EShastho/resources/views/blood_donors/index.blade.php', 'src/app/eshastho/blood-donors/page.tsx', 'BloodDonorsPage'],
  ['Modules/Esheba/resources/views/tuitions/index.blade.php', 'src/app/esheba/tuitions/page.tsx', 'TuitionsPage'],
];

// remove "@name( ...balanced... )" directives
function stripDirective(s, names) {
  const re = new RegExp('@(' + names + ')\\s*\\(', 'g');
  let m;
  while ((m = re.exec(s))) {
    let i = re.lastIndex, depth = 1;
    while (i < s.length && depth > 0) {
      if (s[i] === '(') depth++;
      else if (s[i] === ')') depth--;
      i++;
    }
    s = s.slice(0, m.index) + s.slice(i);
    re.lastIndex = m.index;
  }
  return s;
}

function convert(html) {
  html = html
    .replace(/\{\{--[\s\S]*?--\}\}/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/@push\([\s\S]*?\)[\s\S]*?@endpush/g, '')
    .replace(/<script[\s\S]*?<\/script>/g, '')
    .replace(/@php[\s\S]*?@endphp/g, '')
    .replace(/@php\([\s\S]*?\)/g, '');
  html = stripDirective(html, 'if|elseif|foreach|forelse|for|while|include|isset|empty|auth|can|error|json|method|class|selected|checked|disabled|extends|section|yield');
  html = html
    .replace(/@(else|endif|endforeach|endforelse|endfor|endwhile|empty|endisset|endauth|endguest|guest|auth|csrf|endcan|enderror|endsection|stop)\b/g, '')
    .replace(/\{!![\s\S]*?!!\}/g, '')
    .replace(/\{\{\s*asset\(\s*['"](.*?)['"]\s*\)\s*\}\}/g, '/$1')
    .replace(/\{\{\s*route\([^}]*?\)\s*\}\}/g, '#')
    .replace(/\{\{[\s\S]*?\}\}/g, '');
  html = html
    .replace(/\bclass=/g, 'className=')
    .replace(/\bfor=/g, 'htmlFor=')
    .replace(/\bautocomplete=/g, 'autoComplete=')
    .replace(/\btabindex=/g, 'tabIndex=')
    .replace(/\bcolspan=/g, 'colSpan=')
    .replace(/\bonclick="[^"]*"/g, '')
    .replace(/\bon(change|input|submit|error|load|keyup)="[^"]*"/g, '')
    .replace(/\b(stroke-width|stroke-linecap|stroke-linejoin|fill-rule|clip-rule|stroke-miterlimit)=/g,
      (m, a) => a.replace(/-([a-z])/g, (_, c) => c.toUpperCase()) + '=')
    .replace(/\bviewbox=/gi, 'viewBox=')
    .replace(/style="([^"]*)"/g, (m, rules) => {
      const o = {};
      rules.split(';').forEach(r => {
        const i = r.indexOf(':');
        if (i < 0) return;
        const k = r.slice(0, i).trim().replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        if (k) o[k] = r.slice(i + 1).trim();
      });
      return 'style={' + JSON.stringify(o) + '}';
    })
    .replace(/<(img|input|br|hr|source)\b([^>]*?)(?<!\/)>/g, '<$1$2 />')
    .replace(/<style>([\s\S]*?)<\/style>/g, (m, c) => '<style>{`' + c.replace(/`/g, '\\`') + '`}</style>')
    // boolean attrs without value
    .replace(/\s(required|disabled|checked|selected|readonly|multiple)(?=[\s/>])/g, (m, a) => ' ' + (a === 'readonly' ? 'readOnly' : a))
    // hrefs left empty -> keep
    .replace(/<a\b([^>]*?)href="(?!#|\/|http|tel:|mailto:)[^"]*"/g, '<a$1href="#"')
    .replace(/<a\b/g, '<a')
    // stray text with { or } or loose >
    .replace(/<option([^>]*)value=""/g, '<option$1value=""');
  return html;
}

for (const [src, dst, name] of jobs) {
  const raw = fs.readFileSync(path.join(admin, src), 'utf-8');
  const m = raw.match(/@section\(\s*'content'\s*\)([\s\S]*?)@endsection/);
  const body = convert(m ? m[1] : raw);
  const out = `"use client";
import React from 'react';

export default function ${name}() {
  return (
    <>
${body}
    </>
  );
}
`;
  const full = path.join(__dirname, dst);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, out);
  console.log('wrote', dst);
}
