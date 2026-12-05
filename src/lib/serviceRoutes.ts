// Legacy Laravel service URL -> Next.js route mapping (shared by Header + MobileBottomNav)
export const routeMap: Record<string, string> = {
  '/doctors': '/eshastho/doctors',
  '/doctor': '/eshastho/doctors',
  '/blood-donor/join': '/eshastho/blood-donors/join',
  '/blood-donor': '/eshastho/blood-donors',
  '/blood-banks': '/eshastho/blood-banks',
  '/home-collection-tests': '/eshastho/home-collection-tests',
  '/caregivers': '/eshastho/caregivers',
  '/physiotherapy': '/eshastho/physiotherapy',
  '/physiotherapists': '/eshastho/physiotherapists',
  '/health-card': '/eshastho/health-card',
  '/hospitals': '/eshastho/hospitals',
  '/eshasthos': '/eshastho/diagnostic-centers',
  '/diagnostic': '/eshastho/diagnostic-centers',
  '/home-care': '/eshastho/home-care',
  '/family-associate': '/esheba/family-associate',
  '/tuitions': '/esheba/tuitions',
  '/to-let': '/esheba/to-let',
  '/photographer': '/esheba/photographer',
  '/event-boy': '/esheba/event-boy',
  '/buy-sell': '/esheba/buy-sell',
  '/car-rental': '/esheba/car-rental',
  '/cctv-installation': '/eshurokkha/cctv',
  '/security-guard-service': '/eshurokkha/guards',
  '/job-search': '/career/jobs',
  '/freelance': '/career/freelance',
  '/matrimonial-service': '/biyeshadi',
  '/onushondhan-service': '/onushondhan',
};

export const mapUrl = (url: string) => {
  const [base, qs] = url.split('?');
  const mapped = routeMap[base];
  if (mapped) return qs ? `${mapped}?${qs}` : mapped;
  if (base === '/software-services') return `/esheba/software-services${qs ? '?' + qs : ''}`;
  return url;
};

export interface Service { name: string; icon?: string; url: string }
export interface ServiceCategory { category: string; icon?: string; services: Service[] }
