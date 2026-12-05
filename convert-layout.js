const fs = require('fs');
const path = require('path');

const bladeLayoutPath = path.join(__dirname, '../sohojogi-admin/resources/views/layouts/frontend.blade.php');
const bladeHtml = fs.readFileSync(bladeLayoutPath, 'utf-8');

function htmlToJsx(html) {
  return html
    .replace(/class=/g, 'className=')
    .replace(/for=/g, 'htmlFor=')
    .replace(/<!--[\s\S]*?-->/g, '') // Remove comments
    .replace(/{{ asset\('(.*?)'\) }}/g, '/$1')
    .replace(/{{ route\('(.*?)'\) }}/g, '#')
    .replace(/{{.*?}}/g, '') // remove remaining blade echo
    .replace(/@if.*?|@else|@endif|@foreach.*?|@endforeach/g, '') // remove blade directives
    .replace(/style="(.*?)"/g, (match, p1) => {
      // Basic inline style conversion
      const styleObj = {};
      p1.split(';').forEach(rule => {
        if (!rule.trim()) return;
        const parts = rule.split(':');
        if (parts.length === 2) {
          const key = parts[0].trim().replace(/-([a-z])/g, g => g[1].toUpperCase());
          const value = parts[1].trim();
          styleObj[key] = value;
        }
      });
      return `style={${JSON.stringify(styleObj)}}`;
    });
}

// Extract Header (nav tag)
const headerMatch = bladeHtml.match(/<nav[\s\S]*?<\/nav>/);
if (headerMatch) {
  let headerJsx = htmlToJsx(headerMatch[0]);
  const headerContent = `import React from 'react';\nimport Link from 'next/link';\n\nexport default function Header() {\n  return (\n    ${headerJsx}\n  );\n}`;
  fs.writeFileSync(path.join(__dirname, 'src/components/layout/Header.tsx'), headerContent);
}

// Extract Footer (footer tag)
const footerMatch = bladeHtml.match(/<footer[\s\S]*?<\/footer>/);
if (footerMatch) {
  let footerJsx = htmlToJsx(footerMatch[0]);
  const footerContent = `import React from 'react';\nimport Link from 'next/link';\n\nexport default function Footer() {\n  return (\n    ${footerJsx}\n  );\n}`;
  fs.writeFileSync(path.join(__dirname, 'src/components/layout/Footer.tsx'), footerContent);
}

console.log("Layout components converted successfully.");
