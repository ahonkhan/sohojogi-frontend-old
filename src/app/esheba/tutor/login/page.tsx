"use client";
import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/lib/api';

export default function TutorLoginPage() {
    const router = useRouter();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setErrorMessage('');

        try {
            const res = await apiClient.post('/auth/login', {
                email,
                password,
            });

            if (res.data.token) {
                localStorage.setItem('sohojogi_token', res.data.token);
                if (res.data.user) {
                    localStorage.setItem('sohojogi_user', JSON.stringify(res.data.user));
                }
                router.push('/esheba/tuitions');
            } else {
                setErrorMessage('Invalid response from server.');
            }
        } catch (err: any) {
            console.error('Login error:', err);
            setErrorMessage(err.response?.data?.message || 'Invalid email or password.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center py-12 px-4">
            <div className="bg-white rounded-3xl p-8 max-w-md w-full border shadow-sm">
                
                <div className="text-center mb-6">
                    <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-xs">
                        <span className="material-symbols-rounded text-3xl">school</span>
                    </div>
                    <h1 className="text-2xl font-extrabold text-slate-800">Tutor Portal Login</h1>
                    <p className="text-xs text-slate-500 mt-1">
                        Sign in to access student inquiries, manage fees, and update availability
                    </p>
                </div>

                {errorMessage && (
                    <div className="mb-4 p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200">
                        {errorMessage}
                    </div>
                )}

                <form onSubmit={handleLogin} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Email Address</label>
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
                        <label className="block text-xs font-semibold text-slate-600 mb-1">Password</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            placeholder="••••••••"
                            className="w-full text-sm px-3.5 py-2.5 border rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-none"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-xl text-sm transition shadow-xs flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                        <span className="material-symbols-rounded text-base">login</span>
                        {loading ? 'Authenticating...' : 'Sign In as Tutor'}
                    </button>
                </form>

                <div className="mt-6 pt-4 border-t text-center text-xs text-slate-500">
                    Don&apos;t have a tutor account?{' '}
                    <Link href="/esheba/tutor/join" className="text-emerald-700 font-bold hover:underline">
                        Register as a Tutor
                    </Link>
                </div>
            </div>
        </div>
    );
}
