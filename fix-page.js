const fs = require('fs');
const path = require('path');

function fixJsx(filePath) {
  let content = fs.readFileSync(filePath, 'utf-8');
  
  // Fix unclosed tags
  content = content.replace(/<img([^>]*?)(?<!\/)>/g, '<img$1 />');
  content = content.replace(/<input([^>]*?)(?<!\/)>/g, '<input$1 />');
  content = content.replace(/<br([^>]*?)(?<!\/)>/g, '<br$1 />');
  content = content.replace(/<hr([^>]*?)(?<!\/)>/g, '<hr$1 />');
  
  content = content.replace(/autocomplete=/g, 'autoComplete=');
  content = content.replace(/onclick=/g, 'onClick=');
  content = content.replace(/onerror=/g, 'onError=');
  
  // Escape loose ">" inside text
  content = content.replace(/(<a[^>]*?>[^<]*)>([^<]*<\/a>)/g, '$1&gt;$2');

  // Any remaining stray Blade directives
  content = content.replace(/@if\([\s\S]*?\)/g, '{/* If condition */}');
  content = content.replace(/@elseif\([\s\S]*?\)/g, '{/* ElseIf condition */}');
  content = content.replace(/@else/g, '{/* Else */}');
  content = content.replace(/@endif/g, '{/* EndIf */}');
  content = content.replace(/@foreach\([\s\S]*?\)/g, '{/* Foreach loop */}');
  content = content.replace(/@empty/g, '{/* Empty */}');
  content = content.replace(/@endforeach/g, '{/* EndForeach */}');
  content = content.replace(/@php[\s\S]*?@endphp/g, '{/* PHP block */}');
  content = content.replace(/{{ (.*?) }}/g, '{/* blade expression */}');
  
  // Custom fix for weird parentheses like `($doctors->count())` left by blade conversions
  content = content.replace(/\(\$doctors->count\(\)\)/g, '');
  content = content.replace(/\(\$bannerDoctors as \$doctor\)/g, '');
  content = content.replace(/\(\$doctors as \$doctor\)/g, '');

  fs.writeFileSync(filePath, content);
}

fixJsx(path.join(__dirname, 'src/app/page.tsx'));
console.log('Fixed page.tsx JSX');
