'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { FiArrowLeft, FiFeather, FiBookOpen, FiLock, FiSend, FiHeart } from 'react-icons/fi';
import { monerJanalaApi } from '@/lib/api';

interface MonerJanalaPost {
  id: number;
  mood: string;
  is_anonymous: boolean;
  author_name: string | null;
  title: string | null;
  message: string;
  created_at: string;
}

function MonerJanalaContent() {
  const searchParams = useSearchParams();
  const initialTab = searchParams.get('tab') === 'write' || searchParams.get('tab') === 'anonymous' ? 'write' : 'feed';

  const [activeTab, setActiveTab] = useState<'feed' | 'write'>(initialTab);
  const [posts, setPosts] = useState<MonerJanalaPost[]>([]);
  const [loadingPosts, setLoadingPosts] = useState(true);
  const [filterMood, setFilterMood] = useState('all');

  const [mood, setMood] = useState<'thought' | 'gratitude' | 'confession' | 'question' | 'story'>('thought');
  const [isAnonymous, setIsAnonymous] = useState(searchParams.get('tab') === 'anonymous');
  const [authorName, setAuthorName] = useState('');
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoadingPosts(true);
    monerJanalaApi
      .getPosts(filterMood)
      .then((data) => {
        if (!cancelled) setPosts(Array.isArray(data) ? data : []);
      })
      .catch(() => {
        if (!cancelled) setPosts([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingPosts(false);
      });
    return () => {
      cancelled = true;
    };
  }, [filterMood]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;
    setSubmitting(true);
    setSuccessMsg('');
    setErrorMsg('');
    try {
      const res = await monerJanalaApi.submitPost({
        mood,
        is_anonymous: isAnonymous,
        author_name: isAnonymous ? undefined : authorName.trim() || undefined,
        title: title.trim() || undefined,
        message: message.trim(),
      });
      setSuccessMsg(res?.message || 'Your reflection has been submitted for moderation.');
      setTitle('');
      setMessage('');
    } catch (err: any) {
      setErrorMsg(err?.response?.data?.message || 'Failed to submit your reflection. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f8f7] text-slate-800 pb-16">
      <div
        className="w-full py-10 px-4 text-white"
        style={{ background: 'linear-gradient(135deg, #14532D 0%, #0f6b4a 60%, #059669 100%)' }}
      >
        <div className="page-container">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs text-emerald-200 hover:text-white mb-4 transition font-medium"
          >
            <FiArrowLeft /> Back to Home
          </Link>

          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-white/25 px-3 py-1 text-xs font-bold mb-3">
              <FiHeart className="text-orange-300" />
              <span>Moner Janala — Safe Expression Space</span>
            </span>
            <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight mb-2">
              Open Your Window, Express Your Feelings
            </h1>
            <p className="text-sm sm:text-base text-emerald-100 leading-relaxed mb-0">
              A calm, respectful place to share thoughts, gratitude, stories, reflections, or anonymous notes from your heart.
            </p>
          </div>
        </div>
      </div>

      <div className="page-container -mt-6">
        <div className="bg-white rounded-full shadow-md border border-slate-200/80 p-1.5 mb-8 flex items-center gap-2 max-w-xl">
          <button
            type="button"
            onClick={() => setActiveTab('feed')}
            className={`flex-1 py-2.5 rounded-full font-bold text-xs sm:text-sm transition inline-flex items-center justify-center gap-2 ${
              activeTab === 'feed'
                ? 'bg-[#0f6b4a] text-white shadow-sm'
                : 'text-slate-700 hover:bg-emerald-50'
            }`}
          >
            <FiBookOpen />
            <span>Read Feelings ({posts.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('write')}
            className={`flex-1 py-2.5 rounded-full font-bold text-xs sm:text-sm transition inline-flex items-center justify-center gap-2 ${
              activeTab === 'write'
                ? 'bg-[#0f6b4a] text-white shadow-sm'
                : 'text-slate-700 hover:bg-emerald-50'
            }`}
          >
            <FiFeather />
            <span>Share a Thought</span>
          </button>
        </div>

        {activeTab === 'feed' ? (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {['all', 'thought', 'story', 'gratitude', 'confession', 'question'].map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setFilterMood(m)}
                  className={`rounded-full px-4 py-1.5 text-xs font-bold border capitalize transition ${
                    filterMood === m
                      ? 'bg-[#0f6b4a] text-white border-[#0f6b4a]'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {loadingPosts ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
                Loading reflections...
              </div>
            ) : posts.length === 0 ? (
              <div className="rounded-3xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-[#0f6b4a] border border-emerald-200">
                  <FiBookOpen className="text-3xl" />
                </div>
                <h2 className="text-xl font-extrabold text-slate-900 mb-2">No approved reflections yet</h2>
                <p className="text-sm text-slate-500 max-w-md mx-auto mb-6">
                  Be the first to share your thoughts. Approved posts from the Admin Panel will appear here automatically.
                </p>
                <button
                  type="button"
                  onClick={() => setActiveTab('write')}
                  className="inline-flex items-center gap-2 rounded-full bg-brand px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-brand-deep"
                >
                  <FiFeather />
                  <span>Write Your First Note</span>
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
                {posts.map((post) => (
                  <article key={post.id} className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm flex flex-col justify-between">
                    <div>
                      <div className="mb-3 flex items-center justify-between">
                        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 text-[11px] font-bold capitalize text-[#0f6b4a]">
                          {post.mood}
                        </span>
                        <span className="text-[11px] text-slate-400">
                          {new Date(post.created_at).toLocaleDateString('en-US')}
                        </span>
                      </div>
                      {post.title && (
                        <h3 className="mb-2 text-base font-extrabold text-slate-900">{post.title}</h3>
                      )}
                      <p className="mb-4 whitespace-pre-line text-sm leading-relaxed text-slate-600">
                        {post.message}
                      </p>
                    </div>
                    <div className="border-t border-slate-100 pt-3 text-xs font-semibold text-slate-500">
                      — {post.is_anonymous ? 'Anonymous' : post.author_name || 'Guest'}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="max-w-2xl rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-sm">
            <h2 className="text-xl font-extrabold text-slate-900 mb-1">Share Your Expression</h2>
            <p className="text-xs text-slate-500 mb-5">
              Choose a category and write freely. Posts are reviewed in the Admin Panel before appearing publicly.
            </p>

            {successMsg && (
              <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-xs font-semibold text-emerald-800">
                {successMsg}
              </div>
            )}
            {errorMsg && (
              <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-xs font-semibold text-rose-700">
                {errorMsg}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-2">Expression Type</label>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'thought', label: 'Thought' },
                    { id: 'story', label: 'Life Story' },
                    { id: 'gratitude', label: 'Gratitude' },
                    { id: 'confession', label: 'Confession' },
                    { id: 'question', label: 'Seek Advice' },
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setMood(item.id as typeof mood)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-bold border transition ${
                        mood === item.id
                          ? 'bg-[#0f6b4a] text-white border-[#0f6b4a]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-emerald-300'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isAnonymous}
                  onChange={(e) => setIsAnonymous(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#0f6b4a]"
                />
                <FiLock className="text-[#0f6b4a]" />
                <span>Post anonymously (hide my name)</span>
              </label>

              {!isAnonymous && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Your Name</label>
                  <input
                    type="text"
                    value={authorName}
                    onChange={(e) => setAuthorName(e.target.value)}
                    placeholder="Enter your name"
                    className="input-tl"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Title (optional)</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Give your note a short title..."
                  className="input-tl"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Your Message *</label>
                <textarea
                  required
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Write what is on your mind..."
                  className="input-tl"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-brand py-3 text-sm font-bold text-white shadow-sm transition hover:bg-brand-deep disabled:opacity-60"
              >
                <FiSend />
                <span>{submitting ? 'Submitting...' : 'Share Expression'}</span>
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MonerJanalaPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f4f8f7] p-8 text-center text-sm text-slate-500">Loading...</div>}>
      <MonerJanalaContent />
    </Suspense>
  );
}
