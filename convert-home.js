const fs = require('fs');
const path = require('path');

const bladePath = path.join(__dirname, '../sohojogi-admin/resources/views/home.blade.php');
let content = fs.readFileSync(bladePath, 'utf-8');

// Extract content section
const sectionMatch = content.match(/@section\('content'\)([\s\S]*?)@endsection/);
if (!sectionMatch) {
  console.log('No @section("content") found');
  process.exit(1);
}
let bodyHtml = sectionMatch[1];

// Function to convert HTML to JSX
function htmlToJsx(html) {
  return html
    .replace(/class=/g, 'className=')
    .replace(/for=/g, 'htmlFor=')
    .replace(/<!--[\s\S]*?-->/g, '') // Remove HTML comments
    .replace(/{{ asset\('(.*?)'\) }}/g, '/$1') // Asset links
    .replace(/{{ route\('(.*?)'.*?\) }}/g, '#') // Route links
    .replace(/{{ route\('(.*?)'\) }}/g, '#')
    // Remove complex blade php blocks
    .replace(/@php[\s\S]*?@endphp/g, '{/* PHP block removed */}')
    .replace(/@if\([\s\S]*?\)/g, '{/* If condition */}')
    .replace(/@else/g, '')
    .replace(/@endif/g, '')
    .replace(/@foreach\([\s\S]*?\)/g, '{/* Foreach loop */}')
    .replace(/@endforeach/g, '')
    // Replace remaining echo
    .replace(/{{ (.*?) }}/g, (match, expr) => `{/* ${expr.replace(/"/g, "'")} */}`)
    // Fix styles
    .replace(/style="(.*?)"/g, (match, rules) => {
      let cssObj = {};
      rules.split(';').forEach(rule => {
        let parts = rule.split(':');
        if (parts.length === 2) {
          let key = parts[0].trim().replace(/-([a-z])/g, g => g[1].toUpperCase());
          let value = parts[1].trim();
          cssObj[key] = value;
        }
      });
      return `style={${JSON.stringify(cssObj)}}`;
    })
    // Fix unclosed tags
    .replace(/<img([^>]*?)(?<!\/)>/g, '<img$1 />')
    .replace(/<input([^>]*?)(?<!\/)>/g, '<input$1 />')
    .replace(/<br([^>]*?)(?<!\/)>/g, '<br$1 />')
    .replace(/<hr([^>]*?)(?<!\/)>/g, '<hr$1 />')
    // Replace <style> to <style>{`...`}</style>
    .replace(/<style>([\s\S]*?)<\/style>/g, '<style>{`$1`}</style>');
}

bodyHtml = htmlToJsx(bodyHtml);

const tsxContent = `"use client";
import React, { useEffect } from 'react';
import Link from 'next/link';

export default function HomePage() {
  
  useEffect(() => {
    // Client-side initialization if needed
  }, []);

  return (
    <>
      ${bodyHtml}
    </>
  );
}
`;

fs.writeFileSync(path.join(__dirname, 'src/app/page.tsx'), tsxContent);
console.log('Home page converted successfully.');
