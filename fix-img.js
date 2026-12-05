const fs = require('fs');
const m = {
  'src/app/esheba/tuitions/page.tsx': 'doctor-default.png',
  'src/app/eshastho/page.tsx': 'hospital-default.png',
  'src/app/eshastho/caregivers/page.tsx': 'doctor-default.png',
  'src/app/eshastho/diagnostic-centers/page.tsx': 'diagnostic-default.png',
  'src/app/eshastho/blood-donors/page.tsx': 'donor-default.png',
};
for (const [f, img] of Object.entries(m)) {
  const t = fs.readFileSync(f, 'utf8');
  fs.writeFileSync(f, t.split('src=""').join(`src="/assets/images/${img}"`));
}
