const fs = require('fs');
const path = require('path');

function fixJsx(filePath) {
  let content = fs.readFileSync(filePath, 'utf-8');
  
  // Fix unclosed tags
  content = content.replace(/<img([^>]*?)(?<!\/)>/g, '<img$1 />');
  content = content.replace(/<input([^>]*?)(?<!\/)>/g, '<input$1 />');
  content = content.replace(/<br([^>]*?)(?<!\/)>/g, '<br$1 />');
  content = content.replace(/<hr([^>]*?)(?<!\/)>/g, '<hr$1 />');
  
  // The naive style conversion in Header generated bad JSON.
  // We have style blocks like: @media (min-width: 576px) { .mega-menu-masonry { column-count: 2; } }
  // Wait, there are actual <style> tags inside the header!
  // I should convert the contents of <style>...</style> into raw CSS strings inside <style>{`...`}</style>
  content = content.replace(/<style>([\s\S]*?)<\/style>/g, '<style>{`$1`}</style>');

  fs.writeFileSync(filePath, content);
}

fixJsx(path.join(__dirname, 'src/components/layout/Header.tsx'));
fixJsx(path.join(__dirname, 'src/components/layout/Footer.tsx'));

console.log('Fixed JSX');
