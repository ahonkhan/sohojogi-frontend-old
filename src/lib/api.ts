import axios from 'axios';

export const API_ORIGIN = 'https://ap.sohojogi360.com';
export const API_V1 = `${API_ORIGIN}/api/v1`;

export const getFullImageUrl = (path?: string | null) => {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://') || path.startsWith('data:')) {
    return path;
  }
  const cleanPath = path.startsWith('/') ? path : `/${path}`;
  return `${API_ORIGIN}${cleanPath}`;
};

export const apiClient = axios.create({
  baseURL: API_V1,
  headers: {
    Accept: 'application/json',
  },
});

export const api = apiClient;
export async function ensureCsrf() {
  return;
}

// Attach bearer token if present in localStorage
apiClient.interceptors.request.use((config) => {
  if (typeof window !== 'undefined') {
    const token = localStorage.getItem('sohojogi_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  }
  return config;
});

// API Helper Services
export const locationApi = {
  getDistricts: async (search?: string) => {
    const res = await apiClient.get('/districts', { params: { search } });
    return res.data.data;
  },
  getUpazilas: async (districtId: number, search?: string) => {
    const res = await apiClient.get(`/districts/${districtId}/upazilas`, { params: { search } });
    return res.data.data;
  },
};

export const serviceCategoryApi = {
  getAll: async () => {
    const res = await apiClient.get('/service-categories');
    return res.data.data;
  },
};

export const hospitalApi = {
  getAll: async (params?: { district_id?: number; upazila_id?: number; search?: string; page?: number }) => {
    const res = await apiClient.get('/hospitals', { params });
    return res.data;
  },
  getBySlug: async (slug: string) => {
    const res = await apiClient.get(`/hospitals/${slug}`);
    return res.data.data;
  },
};

export const diagnosticApi = {
  getAll: async (params?: { district_id?: number; upazila_id?: number; search?: string; page?: number; per_page?: number; is_b2b?: boolean | number }) => {
    const res = await apiClient.get('/diagnostics', { params });
    return res.data;
  },
  getBySlug: async (slug: string) => {
    const res = await apiClient.get(`/diagnostics/${slug}`);
    return res.data.data;
  },
};

export const bloodBankApi = {
  getAll: async (params?: { district_id?: number; upazila_id?: number; search?: string; page?: number }) => {
    const res = await apiClient.get('/blood-banks', { params });
    return res.data;
  },
  getBySlug: async (slug: string) => {
    const res = await apiClient.get(`/blood-banks/${slug}`);
    return res.data.data;
  },
};

export const bloodDonorApi = {
  getAll: async (params?: { blood_group?: string; district_id?: number; upazila_id?: number; is_available?: boolean; page?: number }) => {
    const res = await apiClient.get('/blood-donors', { params });
    return res.data;
  },
  getById: async (id: number) => {
    const res = await apiClient.get(`/blood-donors/${id}`);
    return res.data.data;
  },
};

export const doctorApi = {
  getAll: async (params?: { specialization_id?: number | string; department?: string; district_id?: number; upazila_id?: number; search?: string; gender?: string; is_featured?: boolean; hospital_id?: number; hospital?: string; diagnostic_id?: number; diagnostic?: string; page?: number; per_page?: number }) => {
    const res = await apiClient.get('/doctors', { params });
    return res.data;
  },
  getBySlug: async (slug: string) => {
    const res = await apiClient.get(`/doctors/${slug}`);
    return res.data.data;
  },
  getSpecializations: async () => {
    const res = await apiClient.get('/specializations');
    return res.data.data;
  },
  getChamberAvailability: async (chamberId: number, date: string) => {
    const res = await apiClient.get(`/chambers/${chamberId}/schedule-availability`, { params: { date } });
    return res.data.data;
  },
};

export const advertisementApi = {
  getForDoctor: async (idOrSlug: string | number) => {
    try {
      const res = await apiClient.get(`/advertisements/doctor/${idOrSlug}`);
      return res.data.data || [];
    } catch {
      return [];
    }
  },
  recordImpression: async (adIds: number[]) => {
    try {
      if (adIds && adIds.length > 0) {
        await apiClient.post('/advertisements/impression', { ad_ids: adIds });
      }
    } catch {
      // silent fail
    }
  },
  recordClick: async (adId: number) => {
    try {
      const res = await apiClient.post('/advertisements/click', { ad_id: adId });
      return res.data;
    } catch {
      return null;
    }
  },
};

export const heroShowcaseApi = {
  getAll: async () => {
    try {
      const res = await apiClient.get('/hero-showcase');
      return res.data.data;
    } catch {
      return [];
    }
  },
};

export const healthCardApi = {
  getPlan: async () => {
    const res = await apiClient.get('/health-card/plan');
    return res.data.data;
  },
  getPlans: async () => {
    const res = await apiClient.get('/health-card/plans');
    return res.data.data;
  },
  apply: async (formData: FormData) => {
    const res = await apiClient.post('/health-card/apply', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data;
  },
  track: async (trackingId: string) => {
    const res = await apiClient.get(`/health-card/track/${trackingId}`);
    return res.data.data;
  },
};

export const paymentApi = {
  submit: async (data: {
    payable_type: string;
    tracking_id: string;
    gateway: string;
    sender_number?: string;
    transaction_ref: string;
    amount: number;
  }) => {
    const res = await apiClient.post('/payments/submit', data);
    return res.data;
  },
};

// PHASE 2 DOCTOR PORTAL APIS

export const doctorAuthApi = {
  login: async (credentials: { login?: string; email?: string; phone?: string; password: string }) => {
    const loginValue = credentials.login || credentials.email || credentials.phone;
    const res = await apiClient.post('/auth/login', {
      login: loginValue,
      ...credentials,
    });
    if (res.data.data?.token) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('sohojogi_token', res.data.data.token);
        localStorage.setItem('sohojogi_user', JSON.stringify(res.data.data.user));
      }
    }
    return res.data;
  },
  register: async (data: any) => {
    const res = await apiClient.post('/doctor/register', data);
    if (res.data.data?.token) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('sohojogi_token', res.data.data.token);
        localStorage.setItem('sohojogi_user', JSON.stringify(res.data.data.user));
      }
    }
    return res.data;
  },
  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch { }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('sohojogi_token');
      localStorage.removeItem('sohojogi_user');
    }
  },
  getProfile: async () => {
    const res = await apiClient.get('/doctor/profile');
    return res.data.data;
  },
  updateProfile: async (data: any) => {
    const res = await apiClient.put('/doctor/profile', data);
    return res.data.data;
  },
  uploadDocument: async (formData: FormData) => {
    const res = await apiClient.post('/doctor/documents', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data.data;
  },
  getPackages: async () => {
    const res = await apiClient.get('/doctor/packages');
    return res.data.data;
  },
  getSubscription: async () => {
    const res = await apiClient.get('/doctor/subscription');
    return res.data.data;
  },
  renewSubscription: async (data: { package_id: number; duration_months?: number; payment_method: string; sender_number: string; trx_id: string }) => {
    const res = await apiClient.post('/doctor/subscription/renew', data);
    return res.data.data;
  },
  getDashboard: async () => {
    const res = await apiClient.get('/doctor/dashboard');
    return res.data.data;
  },
};

export const doctorChamberApi = {
  getAll: async () => {
    const res = await apiClient.get('/doctor/chambers');
    return res.data.data;
  },
  getById: async (id: number) => {
    const res = await apiClient.get(`/doctor/chambers/${id}`);
    return res.data.data;
  },
  create: async (data: any) => {
    const res = await apiClient.post('/doctor/chambers', data);
    return res.data.data;
  },
  update: async (id: number, data: any) => {
    const res = await apiClient.put(`/doctor/chambers/${id}`, data);
    return res.data.data;
  },
  delete: async (id: number) => {
    const res = await apiClient.delete(`/doctor/chambers/${id}`);
    return res.data;
  },
  saveSchedules: async (chamberId: number, schedules: any[]) => {
    const res = await apiClient.post(`/doctor/chambers/${chamberId}/schedules`, { schedules });
    return res.data.data;
  },
  saveException: async (chamberId: number, data: any) => {
    const res = await apiClient.post(`/doctor/chambers/${chamberId}/exceptions`, data);
    return res.data.data;
  },
  deleteException: async (chamberId: number, exceptionId: number) => {
    const res = await apiClient.delete(`/doctor/chambers/${chamberId}/exceptions/${exceptionId}`);
    return res.data;
  },
  getReservedSerials: async (chamberId: number, date?: string) => {
    const res = await apiClient.get(`/doctor/chambers/${chamberId}/reserved-serials`, { params: { date } });
    return res.data.data;
  },
  saveReservedSerial: async (chamberId: number, data: { serial_number: number; specific_date?: string; reserved_for?: string }) => {
    const res = await apiClient.post(`/doctor/chambers/${chamberId}/reserved-serials`, data);
    return res.data.data;
  },
  deleteReservedSerial: async (chamberId: number, reservedId: number) => {
    const res = await apiClient.delete(`/doctor/chambers/${chamberId}/reserved-serials/${reservedId}`);
    return res.data;
  },
};

export const doctorAppointmentApi = {
  getAll: async (params?: { chamber_id?: number; date?: string; queue_status?: string; payment_status?: string; search?: string; page?: number; per_page?: number }) => {
    const res = await apiClient.get('/doctor/appointments', { params });
    return res.data;
  },
  getById: async (id: number) => {
    const res = await apiClient.get(`/doctor/appointments/${id}`);
    return res.data.data;
  },
  createOffline: async (data: any) => {
    const res = await apiClient.post('/doctor/appointments/offline', data);
    return res.data.data;
  },
  updateStatus: async (id: number, queue_status: string, notes?: string) => {
    const res = await apiClient.patch(`/doctor/appointments/${id}/status`, { queue_status, notes });
    return res.data.data;
  },
  markPaid: async (id: number) => {
    const res = await apiClient.patch(`/doctor/appointments/${id}/payment`);
    return res.data.data;
  },
  getLiveQueue: async (chamberId: number, date?: string) => {
    const res = await apiClient.get(`/doctor/queue/${chamberId}`, { params: { date } });
    return res.data.data;
  },
};

export const publicAppointmentApi = {
  book: async (data: {
    chamber_id: number;
    appointment_date: string;
    serial_number?: number;
    patient_name: string;
    patient_phone: string;
    patient_gender: string;
    patient_dob?: string;
    patient_type: 'new' | 'old';
    notes?: string;
  }) => {
    const res = await apiClient.post('/public/appointments/book', data);
    return res.data;
  },
  getPublicQueue: async (chamberId: number, date?: string) => {
    const res = await apiClient.get(`/public/queue/${chamberId}`, { params: { date } });
    return res.data.data;
  },
};

export const doctorPatientApi = {
  getAll: async (params?: { search?: string; page?: number; per_page?: number }) => {
    const res = await apiClient.get('/doctor/patients', { params });
    return res.data;
  },
  getById: async (id: number) => {
    const res = await apiClient.get(`/doctor/patients/${id}`);
    return res.data.data;
  },
  create: async (data: any) => {
    const res = await apiClient.post('/doctor/patients', data);
    return res.data.data;
  },
};

export const doctorPrescriptionApi = {
  getAll: async (params?: { search?: string; page?: number; per_page?: number }) => {
    const res = await apiClient.get('/doctor/prescriptions', { params });
    return res.data;
  },
  getById: async (id: number) => {
    const res = await apiClient.get(`/doctor/prescriptions/${id}`);
    return res.data.data;
  },
  create: async (data: any) => {
    const res = await apiClient.post('/doctor/prescriptions', data);
    return res.data.data;
  },
  update: async (id: number, data: any) => {
    const res = await apiClient.put(`/doctor/prescriptions/${id}`, data);
    return res.data.data;
  },
  searchMedicines: async (search: string) => {
    const res = await apiClient.get('/doctor/medicines', { params: { search } });
    return res.data.data;
  },
};

export const doctorAssistantApi = {
  getAll: async () => {
    const res = await apiClient.get('/doctor/assistants');
    return res.data.data;
  },
  create: async (data: any) => {
    const res = await apiClient.post('/doctor/assistants', data);
    return res.data.data;
  },
  update: async (id: number, data: any) => {
    const res = await apiClient.put(`/doctor/assistants/${id}`, data);
    return res.data.data;
  },
  delete: async (id: number) => {
    const res = await apiClient.delete(`/doctor/assistants/${id}`);
    return res.data;
  },
};

export const servicePackageApi = {
  getAll: async (type: string = 'caregiver') => {
    const res = await apiClient.get('/service-packages', { params: { type } });
    return res.data;
  },
  getById: async (id: number | string) => {
    const res = await apiClient.get(`/service-packages/${id}`);
    return res.data.data || res.data;
  },
};

export const caregiverApi = {
  getAll: async (params?: { district_id?: string | number; upazila_id?: string | number; shift?: string; day?: string; search?: string; page?: number }) => {
    const res = await apiClient.get('/caregivers', { params });
    return res.data;
  },
  getById: async (id: number | string) => {
    const res = await apiClient.get(`/caregivers/${id}`);
    return res.data.data || res.data;
  },
  register: async (formData: FormData | any) => {
    const headers = formData instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {};
    const res = await apiClient.post('/caregiver/register', formData, { headers });
    return res.data;
  },
  requestService: async (id: number | string, data: any) => {
    const res = await apiClient.post(`/caregivers/${id}/request-service`, data);
    return res.data;
  },
  bookPackage: async (data: any) => {
    const res = await apiClient.post('/caregivers/book-package', data);
    return res.data;
  },
  updateSchedule: async (data: any) => {
    const res = await apiClient.post('/caregiver/schedule', data);
    return res.data;
  },
};

export const physiotherapistApi = {
  getAll: async (params?: { district_id?: string | number; upazila_id?: string | number; shift?: string; day?: string; search?: string; page?: number }) => {
    const res = await apiClient.get('/physiotherapists', { params });
    return res.data;
  },
  getById: async (id: number | string) => {
    const res = await apiClient.get(`/physiotherapists/${id}`);
    return res.data.data || res.data;
  },
  register: async (formData: FormData | any) => {
    const headers = formData instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {};
    const res = await apiClient.post('/physiotherapist/register', formData, { headers });
    return res.data;
  },
  requestService: async (id: number | string, data: any) => {
    const res = await apiClient.post(`/physiotherapists/${id}/request-service`, data);
    return res.data;
  },
  bookPackage: async (data: any) => {
    const res = await apiClient.post('/physiotherapists/book-package', data);
    return res.data;
  },
  updateSchedule: async (data: any) => {
    const res = await apiClient.post('/physiotherapist/schedule', data);
    return res.data;
  },
};

export const homeCollectionApi = {
  getCategories: async () => {
    const res = await apiClient.get('/home-collection/categories');
    return res.data.data;
  },
  getPromoPackages: async () => {
    const res = await apiClient.get('/home-collection/packages');
    return res.data.data;
  },
  getTests: async (params?: { category_id?: number | string; search?: string; district_id?: number | string; upazila_id?: number | string }) => {
    const res = await apiClient.get('/home-collection/tests', { params });
    return res.data.data;
  },
  getTestsWithMeta: async (params?: { category_id?: number | string; search?: string; district_id?: number | string; upazila_id?: number | string }) => {
    const res = await apiClient.get('/home-collection/tests', { params });
    return res.data;
  },
  getTestBySlug: async (slug: string) => {
    const res = await apiClient.get(`/home-collection/tests/${slug}`);
    return res.data.data;
  },
  getUpazilas: async (districtId?: number | string) => {
    const res = await apiClient.get('/home-collection/upazilas', { params: { district_id: districtId } });
    return res.data.data;
  },
  getLabs: async () => {
    const res = await apiClient.get('/home-collection/labs');
    return res.data.data;
  },
  book: async (data: any) => {
    const res = await apiClient.post('/home-collection/book', data);
    return res.data;
  },
  track: async (query: string) => {
    const res = await apiClient.get(`/home-collection/track/${encodeURIComponent(query)}`);
    return res.data.data;
  },
};

export const tuitionApi = {
  getAll: async (params?: { query?: string; search?: string; class_level?: string; subject?: string; medium?: string; district_id?: string | number; upazila_id?: string | number; page?: number; per_page?: number }) => {
    const res = await apiClient.get('/tuitions', { params });
    return res.data;
  },
  getById: async (id: number | string) => {
    const res = await apiClient.get(`/tuitions/${id}`);
    return res.data;
  },
  requestTutor: async (id: number | string, data: { contact_name: string; phone: string; class_level?: string; class?: string; subjects?: string; message?: string }) => {
    const res = await apiClient.post(`/tuitions/${id}/request`, data);
    return res.data;
  },
  register: async (formData: FormData | any) => {
    const headers = formData instanceof FormData ? { 'Content-Type': 'multipart/form-data' } : {};
    const res = await apiClient.post('/tutor/register', formData, { headers });
    return res.data;
  },
  getPlans: async () => {
    const res = await apiClient.get('/tuitions/plans');
    return res.data;
  },
};

// 20. eSheba All Services API
export const eshebaApi = {
  // Family Associates
  getFamilyAssociates: async (params?: { category?: string; search?: string }) => {
    const res = await apiClient.get('/esheba/family-associates', { params });
    return res.data;
  },
  requestFamilyAssociate: async (data: any) => {
    const res = await apiClient.post('/esheba/family-associates/request', data);
    return res.data;
  },

  // To-Let
  getToLetListings: async (params?: {
    type?: string;
    search?: string;
    min_rent?: number | string;
    max_rent?: number | string;
    bedrooms?: number | string;
    sort?: string;
  }) => {
    const res = await apiClient.get('/esheba/to-let', { params });
    return res.data;
  },
  getToLetDetail: async (id: number | string) => {
    const res = await apiClient.get(`/esheba/to-let/${id}`);
    return res.data;
  },
  postToLetAd: async (data: any) => {
    const res = await apiClient.post('/esheba/to-let/post', data);
    return res.data;
  },

  // Photographers
  getPhotographers: async (params?: { category?: string; search?: string }) => {
    const res = await apiClient.get('/esheba/photographers', { params });
    return res.data;
  },
  bookPhotographer: async (data: any) => {
    const res = await apiClient.post('/esheba/photographers/book', data);
    return res.data;
  },

  // Event Boys
  getEventBoys: async () => {
    const res = await apiClient.get('/esheba/event-boys');
    return res.data;
  },
  bookEventBoys: async (data: any) => {
    const res = await apiClient.post('/esheba/event-boys/book', data);
    return res.data;
  },

  // Buy Sell
  getBuySellProducts: async (params?: { category?: string; search?: string; min_price?: string; max_price?: string; sort?: string }) => {
    const res = await apiClient.get('/esheba/buy-sell', { params });
    return res.data;
  },
  getBuySellDetail: async (id: number | string) => {
    const res = await apiClient.get(`/esheba/buy-sell/${id}`);
    return res.data;
  },
  postBuySellAd: async (data: any) => {
    const res = await apiClient.post('/esheba/buy-sell/post', data);
    return res.data;
  },

  // Car Rental
  getCarRentals: async (params?: { category?: string }) => {
    const res = await apiClient.get('/esheba/cars', { params });
    return res.data;
  },
  bookCarRental: async (data: any) => {
    const res = await apiClient.post('/esheba/cars/book', data);
    return res.data;
  },
};

// 21. eSurokkha Security Services API
export const esurokkhaApi = {
  // CCTV Installation
  getCctvPackages: async () => {
    const res = await apiClient.get('/esurokkha/cctv-packages');
    return res.data;
  },
  bookCctv: async (data: any) => {
    const res = await apiClient.post('/esurokkha/cctv/book', data);
    return res.data;
  },

  // Security Guards
  getGuardPackages: async () => {
    const res = await apiClient.get('/esurokkha/guards');
    return res.data;
  },
  bookGuard: async (data: any) => {
    const res = await apiClient.post('/esurokkha/guards/book', data);
    return res.data;
  },
};

// 22. User / Citizen Authentication & Dashboard API
export const userAuthApi = {
  login: async (credentials: { login: string; password: string }) => {
    const res = await apiClient.post('/auth/login', credentials);
    if (res.data.data?.token) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('sohojogi_token', res.data.data.token);
        localStorage.setItem('sohojogi_user', JSON.stringify(res.data.data.user));
      }
    }
    return res.data;
  },
  register: async (data: { name: string; phone: string; email?: string; password: string }) => {
    const res = await apiClient.post('/auth/register', data);
    if (res.data.data?.token) {
      if (typeof window !== 'undefined') {
        localStorage.setItem('sohojogi_token', res.data.data.token);
        localStorage.setItem('sohojogi_user', JSON.stringify(res.data.data.user));
      }
    }
    return res.data;
  },
  logout: async () => {
    try {
      await apiClient.post('/auth/logout');
    } catch { }
    if (typeof window !== 'undefined') {
      localStorage.removeItem('sohojogi_token');
      localStorage.removeItem('sohojogi_user');
    }
  },
  me: async () => {
    const res = await apiClient.get('/auth/me');
    return res.data.data;
  },
};

export const userDashboardApi = {
  getOverview: async () => {
    const res = await apiClient.get('/user/dashboard');
    return res.data.data;
  },
  getAppointments: async (page = 1) => {
    const res = await apiClient.get('/user/appointments', { params: { page } });
    return res.data.data;
  },
  getDiagnosticBookings: async (page = 1) => {
    const res = await apiClient.get('/user/diagnostic-bookings', { params: { page } });
    return res.data.data;
  },
  updateProfile: async (data: { name: string; phone: string; email?: string }) => {
    const res = await apiClient.put('/user/profile', data);
    if (res.data.data && typeof window !== 'undefined') {
      localStorage.setItem('sohojogi_user', JSON.stringify(res.data.data));
    }
    return res.data.data;
  },
  updatePassword: async (data: { current_password: string; password: string; password_confirmation: string }) => {
    const res = await apiClient.put('/user/password', data);
    return res.data;
  },
};

export const biyeshadiApi = {
  getStats: async () => {
    const res = await apiClient.get('/biyeshadi/stats');
    return res.data.data;
  },
  getBiodatas: async (params?: {
    code?: string;
    gender?: string;
    marital_status?: string;
    min_age?: number | string;
    max_age?: number | string;
    district?: string;
    education_medium?: string;
  }) => {
    const res = await apiClient.get('/biyeshadi/biodatas', { params });
    return res.data;
  },
  getBiodataByCode: async (code: string) => {
    const res = await apiClient.get(`/biyeshadi/biodatas/${encodeURIComponent(code)}`);
    return res.data.data;
  },
  createBiodata: async (payload: Record<string, any>) => {
    const res = await apiClient.post('/biyeshadi/biodatas', payload);
    return res.data;
  },
};

export const softwareApi = {
  getAll: async (type?: 'ready' | 'custom') => {
    const res = await apiClient.get('/software', { params: type ? { type } : undefined });
    return res.data?.data || [];
  },
  submitOrder: async (payload: {
    software_product_id?: number | null;
    software_title: string;
    order_type?: 'ready' | 'custom';
    client_name: string;
    client_phone: string;
    client_company?: string;
    notes?: string;
  }) => {
    const res = await apiClient.post('/software/orders', payload);
    return res.data;
  },
};

export const homeCareApi = {
  getServices: async (category?: string) => {
    const res = await apiClient.get('/home-care/services', {
      params: category && category !== 'all' ? { category } : undefined,
    });
    return res.data?.data || [];
  },
  bookService: async (payload: {
    home_care_service_id?: number | null;
    service_name: string;
    patient_name: string;
    phone: string;
    address: string;
    preferred_date?: string;
    preferred_time?: string;
    amount?: number;
    notes?: string;
  }) => {
    const res = await apiClient.post('/home-care/bookings', payload);
    return res.data;
  },
};

export const careerApi = {
  getJobs: async (params?: { search?: string; type?: string; category?: string }) => {
    const res = await apiClient.get('/career/jobs', { params });
    return res.data?.data || [];
  },
  postJob: async (payload: Record<string, any>) => {
    const res = await apiClient.post('/career/jobs', payload);
    return res.data;
  },
  applyJob: async (id: number, payload: Record<string, any>) => {
    const res = await apiClient.post(`/career/jobs/${id}/apply`, payload);
    return res.data;
  },
  getGigs: async (params?: { search?: string; category?: string }) => {
    const res = await apiClient.get('/career/freelance', { params });
    return res.data?.data || [];
  },
  postGig: async (payload: Record<string, any>) => {
    const res = await apiClient.post('/career/freelance', payload);
    return res.data;
  },
  hireGig: async (id: number, payload: Record<string, any>) => {
    const res = await apiClient.post(`/career/freelance/${id}/hire`, payload);
    return res.data;
  },
};

export const onushondhanApi = {
  getRequests: async (service_type?: string) => {
    const res = await apiClient.get('/onushondhan/requests', {
      params: service_type && service_type !== 'all' ? { service_type } : undefined,
    });
    return res.data?.data || [];
  },
  submitRequest: async (payload: {
    service_type: string;
    name: string;
    phone: string;
    district: string;
    details: string;
  }) => {
    const res = await apiClient.post('/onushondhan/requests', payload);
    return res.data;
  },
};

export const monerJanalaApi = {
  getPosts: async (mood?: string) => {
    const res = await apiClient.get('/moner-janala/posts', {
      params: mood && mood !== 'all' ? { mood } : undefined,
    });
    return res.data?.data || [];
  },
  submitPost: async (payload: {
    mood: string;
    is_anonymous: boolean;
    author_name?: string;
    title?: string;
    message: string;
  }) => {
    const res = await apiClient.post('/moner-janala/posts', payload);
    return res.data;
  },
};

export const forgotPasswordApi = {
  sendResetLink: async (email: string) => {
    const res = await apiClient.post('/auth/forgot-password', { email });
    return res.data;
  },
};

