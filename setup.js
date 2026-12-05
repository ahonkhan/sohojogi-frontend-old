const fs = require('fs');
const path = require('path');

const paths = [
  "src/app/dashboard",
  "src/app/profile/edit",
  "src/app/user-bookings/[id]",
  "src/app/live-waiting-room",
  "src/app/booking-success",
  "src/app/auth/login",
  "src/app/auth/register",
  "src/app/auth/verify-login-otp",
  "src/app/auth/verify-register-otp",
  "src/app/doctor/dashboard",
  "src/app/doctor/details/[id]",
  "src/app/doctor/login",
  "src/app/doctor/register",
  "src/app/doctor/join",
  "src/app/doctor/payment-form",
  "src/app/eshastho/hospitals/[id]",
  "src/app/eshastho/home-collection-tests",
  "src/app/eshastho/health-card",
  "src/app/eshastho/diagnostic-centers/track",
  "src/app/eshastho/caregivers/[id]",
  "src/app/eshastho/caregiver/join",
  "src/app/eshastho/caregiver/login",
  "src/app/eshastho/blood-donors/join",
  "src/app/eshastho/ambulances",
  "src/app/esheba/software-services",
  "src/app/esheba/tuitions/[id]",
  "src/app/esheba/tutor/join",
  "src/app/esheba/tutor/login",
  "src/app/eshurokkha/guards",
  "src/components/layout",
  "src/store",
  "src/lib"
];

const basePath = path.join(__dirname);

paths.forEach(p => {
  const fullPath = path.join(basePath, p);
  fs.mkdirSync(fullPath, { recursive: true });
  
  if (p.startsWith('src/app')) {
    const pagePath = path.join(fullPath, 'page.tsx');
    if (!fs.existsSync(pagePath)) {
      const content = `export default function Page() {\n  return (\n    <div className="p-8">\n      <h1 className="text-2xl font-bold">${p}</h1>\n    </div>\n  );\n}\n`;
      fs.writeFileSync(pagePath, content);
    }
  }
});

console.log("Directories and page files created successfully.");
