"use client";
import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import SearchableSelect from '@/components/common/SearchableSelect';
import { tuitionApi, apiClient } from '@/lib/api';

export default function TutorJoinPage() {
    const [districts, setDistricts] = useState<any[]>([]);
    const [upazilas, setUpazilas] = useState<any[]>([]);

    // Form fields
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [qualification, setQualification] = useState('');
    const [institution, setInstitution] = useState('');
    const [department, setDepartment] = useState('');
    const [interestedSubjects, setInterestedSubjects] = useState('');
    const [classLevels, setClassLevels] = useState('');
    const [medium, setMedium] = useState('Bangla');
    const [districtId, setDistrictId] = useState('');
    const [upazilaId, setUpazilaId] = useState('');
    const [teachingArea, setTeachingArea] = useState('');
    const [expectedSalary, setExpectedSalary] = useState('');
    const [aboutMe, setAboutMe] = useState('');
    const [imageFile, setImageFile] = useState<File | null>(null);

    const [submitting, setSubmitting] = useState(false);
    const [successMessage, setSuccessMessage] = useState('');
    const [errorMessage, setErrorMessage] = useState('');

    useEffect(() => {
        // Load active districts
        apiClient.get('/districts')
            .then(res => setDistricts(res.data.data || res.data || []))
            .catch(console.error);
    }, []);

    const handleDistrictChange = async (dId: string) => {
        setDistrictId(dId);
        setUpazilaId('');
        if (dId) {
            try {
                const res = await apiClient.get(`/districts/${dId}/upazilas`);
                setUpazilas(res.data.data || res.data || []);
            } catch (err) {
                console.error(err);
                setUpazilas([]);
            }
        } else {
            setUpazilas([]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setErrorMessage('');
        setSuccessMessage('');

        if (password !== passwordConfirmation) {
            setErrorMessage('Password and Confirm Password do not match.');
            return;
        }

        if (!districtId) {
            setErrorMessage('Please select your District.');
            return;
        }

        setSubmitting(true);
        try {
            const formData = new FormData();
            formData.append('name', name);
            formData.append('email', email);
            formData.append('phone', phone);
            formData.append('password', password);
            formData.append('qualification', qualification);
            formData.append('institution', institution);
            if (department) formData.append('department', department);
            formData.append('interested_subjects', interestedSubjects);
            if (classLevels) formData.append('class_levels', classLevels);
            formData.append('medium', medium);
            formData.append('district_id', districtId);
            if (upazilaId) formData.append('upazila_id', upazilaId);
            if (teachingArea) formData.append('teaching_area', teachingArea);
            if (expectedSalary) formData.append('expected_salary', expectedSalary);
            if (aboutMe) formData.append('about_me', aboutMe);
            if (imageFile) formData.append('image', imageFile);

            const res = await tuitionApi.register(formData);
            setSuccessMessage(res.message || 'Your tutor registration was successful!');
        } catch (err: any) {
            console.error('Registration error:', err);
            const msg = err.response?.data?.message || err.response?.data?.errors 
                ? Object.values(err.response?.data?.errors || {}).flat().join(', ')
                : 'Failed to complete registration. Please verify all details.';
            setErrorMessage(msg);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 py-10">
            <div className="mx-auto w-full max-w-3xl px-4">
                
                {/* Header */}
                <div className="text-center mb-8">
                    <span className="inline-block bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2">
                        Educator Network
                    </span>
                    <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900">
                        Register as a Sohojogi Tutor
                    </h1>
                    <p className="text-sm text-slate-500 mt-1 max-w-lg mx-auto">
                        Connect with thousands of students and guardians looking for verified home & online tutors across Bangladesh.
                    </p>
                </div>

                {successMessage ? (
                    <div className="bg-white rounded-3xl p-8 md:p-12 border shadow-sm text-center">
                        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <span className="material-symbols-rounded text-4xl">check_circle</span>
                        </div>
                        <h2 className="text-2xl font-bold text-slate-800 mb-2">Application Submitted!</h2>
                        <p className="text-sm text-slate-600 max-w-md mx-auto mb-8">
                            {successMessage} Your profile has been listed on the Sohojogi platform. Students in your preferred areas can now discover your services and submit tuition requests.
                        </p>
                        <div className="flex justify-center gap-4">
                            <Link
                                href="/esheba/tuitions"
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-2.5 rounded-xl text-sm transition shadow-xs"
                            >
                                Browse All Tutors
                            </Link>
                            <Link
                                href="/esheba/tutor/login"
                                className="bg-slate-100 hover:bg-slate-200 text-slate-800 font-semibold px-6 py-2.5 rounded-xl text-sm transition"
                            >
                                Tutor Login
                            </Link>
                        </div>
                    </div>
                ) : (
                    <div className="bg-white rounded-3xl p-6 md:p-10 border shadow-sm">
                        {errorMessage && (
                            <div className="mb-6 p-4 bg-red-50 text-red-700 text-xs rounded-2xl border border-red-200 flex items-center gap-2">
                                <span className="material-symbols-rounded text-lg">error</span>
                                <div>{errorMessage}</div>
                            </div>
                        )}

                        <form onSubmit={handleSubmit} className="space-y-6">
                            
                            {/* Personal & Login Details */}
                            <div>
                                <h3 className="font-bold text-slate-800 text-base mb-3 pb-2 border-b flex items-center gap-2">
                                    <span className="material-symbols-rounded text-emerald-600">person</span>
                                    Personal & Account Information
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name *</label>
                                        <input
                                            type="text"
                                            required
                                            value={name}
                                            onChange={e => setName(e.target.value)}
                                            placeholder="e.g. Md. Tanvir Ahmed"
                                            className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Mobile Phone (11 digits) *</label>
                                        <input
                                            type="tel"
                                            required
                                            value={phone}
                                            onChange={e => setPhone(e.target.value)}
                                            placeholder="017XXXXXXXX"
                                            className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address (Login ID) *</label>
                                        <input
                                            type="email"
                                            required
                                            value={email}
                                            onChange={e => setEmail(e.target.value)}
                                            placeholder="tutor@example.com"
                                            className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Password *</label>
                                        <input
                                            type="password"
                                            required
                                            value={password}
                                            onChange={e => setPassword(e.target.value)}
                                            placeholder="Minimum 6 characters"
                                            className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Confirm Password *</label>
                                        <input
                                            type="password"
                                            required
                                            value={passwordConfirmation}
                                            onChange={e => setPasswordConfirmation(e.target.value)}
                                            placeholder="Re-enter password"
                                            className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Profile Photo (Optional)</label>
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={e => setImageFile(e.target.files ? e.target.files[0] : null)}
                                            className="w-full text-xs px-3 py-2 border rounded-xl file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-emerald-50 file:text-emerald-700 hover:file:bg-emerald-100"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Academic Background */}
                            <div>
                                <h3 className="font-bold text-slate-800 text-base mb-3 pb-2 border-b flex items-center gap-2">
                                    <span className="material-symbols-rounded text-emerald-600">school</span>
                                    Educational Credentials
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Highest Qualification *</label>
                                        <input
                                            type="text"
                                            required
                                            value={qualification}
                                            onChange={e => setQualification(e.target.value)}
                                            placeholder="e.g. B.Sc. in CSE, HSC"
                                            className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Institution / University *</label>
                                        <input
                                            type="text"
                                            required
                                            value={institution}
                                            onChange={e => setInstitution(e.target.value)}
                                            placeholder="e.g. BUET, Dhaka University"
                                            className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Department / Subject</label>
                                        <input
                                            type="text"
                                            value={department}
                                            onChange={e => setDepartment(e.target.value)}
                                            placeholder="e.g. Electrical Engineering"
                                            className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            {/* Tuition Preferences */}
                            <div>
                                <h3 className="font-bold text-slate-800 text-base mb-3 pb-2 border-b flex items-center gap-2">
                                    <span className="material-symbols-rounded text-emerald-600">tune</span>
                                    Teaching Specialization & Location
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Subjects You Wish to Teach *</label>
                                        <input
                                            type="text"
                                            required
                                            value={interestedSubjects}
                                            onChange={e => setInterestedSubjects(e.target.value)}
                                            placeholder="e.g. Physics, Higher Math, ICT, English"
                                            className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Preferred Medium</label>
                                        <select
                                            value={medium}
                                            onChange={e => setMedium(e.target.value)}
                                            className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                        >
                                            <option value="Bangla">Bangla Medium</option>
                                            <option value="English">English Version / Medium</option>
                                            <option value="Both">Both Bangla & English</option>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Target Class Levels</label>
                                        <input
                                            type="text"
                                            value={classLevels}
                                            onChange={e => setClassLevels(e.target.value)}
                                            placeholder="e.g. Class 9-10 (SSC), Class 11-12 (HSC)"
                                            className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">District *</label>
                                        <SearchableSelect
                                            options={districts.map((d: any) => ({
                                                value: d.id,
                                                label: d.bn_name ? `${d.bn_name} (${d.name})` : d.name,
                                            }))}
                                            value={districtId}
                                            onChange={handleDistrictChange}
                                            placeholder="Select District"
                                            searchPlaceholder="Search district..."
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Upazila / Area</label>
                                        <SearchableSelect
                                            options={upazilas.map((u: any) => ({
                                                value: u.id,
                                                label: u.bn_name ? `${u.bn_name} (${u.name})` : u.name,
                                            }))}
                                            value={upazilaId}
                                            onChange={(val) => setUpazilaId(val)}
                                            disabled={!districtId || upazilas.length === 0}
                                            placeholder="Select Upazila"
                                            searchPlaceholder="Search upazila..."
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Specific Teaching Areas</label>
                                        <input
                                            type="text"
                                            value={teachingArea}
                                            onChange={e => setTeachingArea(e.target.value)}
                                            placeholder="e.g. Dhanmondi, Mohammadpur, Lalmatia"
                                            className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">Expected Monthly Fee (৳)</label>
                                        <input
                                            type="number"
                                            value={expectedSalary}
                                            onChange={e => setExpectedSalary(e.target.value)}
                                            placeholder="e.g. 5000"
                                            className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                        />
                                    </div>
                                    <div className="md:col-span-2">
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">About Me / Teaching Approach</label>
                                        <textarea
                                            rows={3}
                                            value={aboutMe}
                                            onChange={e => setAboutMe(e.target.value)}
                                            placeholder="Share your teaching experience, methodology, and student achievements..."
                                            className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                                        ></textarea>
                                    </div>
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={submitting}
                                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 rounded-2xl text-sm transition shadow-md flex items-center justify-center gap-2 disabled:opacity-50"
                            >
                                <span className="material-symbols-rounded text-lg">how_to_reg</span>
                                {submitting ? 'Submitting Registration...' : 'Complete Tutor Registration'}
                            </button>

                            <div className="text-center text-xs text-slate-500">
                                Already registered as an educator?{' '}
                                <Link href="/esheba/tutor/login" className="text-emerald-700 font-bold hover:underline">
                                    Login to Tutor Portal
                                </Link>
                            </div>
                        </form>
                    </div>
                )}
            </div>
        </div>
    );
}
