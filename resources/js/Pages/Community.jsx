import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import AnimatedCounter from '@/Components/ui/AnimatedCounter';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import MotionReveal from '@/Components/ui/MotionReveal';
import { MessageSquare, Send, UserCheck, UserPlus, Vote } from 'lucide-react';

export default function Community({ posts = [], polls = [], campaigns = [] }) {
    const { auth } = usePage().props;
    const [campaign, setCampaign] = useState(campaigns[0] || 'My LTJ Look');
    const [title, setTitle] = useState('');
    const [body, setBody] = useState('');

    const submit = (e) => {
        e.preventDefault();
        if (!auth?.user) {
            router.visit('/login');
            return;
        }
        router.post(
            '/community',
            { campaign, title, body },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setTitle('');
                    setBody('');
                },
            }
        );
    };

    const toggleFollow = (userId) => {
        if (!auth?.user) {
            router.visit('/login');
            return;
        }
        router.post(`/community/follow/${userId}`, {}, { preserveScroll: true });
    };

    const votePoll = (pollId, optionIndex) => {
        if (!auth?.user) {
            router.visit('/login');
            return;
        }
        router.post(`/community/polls/${pollId}/vote`, { option_index: optionIndex }, { preserveScroll: true });
    };

    return (
        <AppLayout>
            <Head title="Community & Polls" />

            <div className="max-w-5xl mx-auto px-6 py-16 space-y-12">
                <div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#E7C888]">
                        Member Forum
                    </span>
                    <h1 className="mt-2 font-serif text-4xl md:text-5xl text-[#F5EFE6]">
                        Community & Advisory Polls
                    </h1>
                </div>

                {polls.length > 0 && (
                    <section className="space-y-5">
                        <h2 className="font-serif text-2xl text-[#F5EFE6] flex items-center gap-2">
                            <Vote className="w-5 h-5 text-[#E7C888]" /> Collection Advisory Polls
                        </h2>
                        <div className="grid md:grid-cols-2 gap-5">
                            {polls.map((poll, idx) => (
                                <MotionReveal key={poll.id} delayMs={idx * 80}>
                                    <GlassCard variant="prestige" className="p-6 space-y-4 h-full">
                                        <div>
                                            <span className="font-mono text-[10px] uppercase tracking-wider text-[#E7C888]">
                                                {poll.topic}
                                            </span>
                                            <h3 className="font-serif text-lg text-[#F5EFE6] mt-1">{poll.question}</h3>
                                        </div>
                                        <div className="space-y-2.5">
                                            {poll.options.map((opt, optionIndex) => {
                                                const count = Number(poll.counts?.[optionIndex] || 0);
                                                const pct =
                                                    poll.total_votes > 0
                                                        ? Math.round((count / poll.total_votes) * 100)
                                                        : 0;
                                                const selected = poll.user_vote === optionIndex;
                                                return (
                                                    <button
                                                        key={optionIndex}
                                                        type="button"
                                                        onClick={() => votePoll(poll.id, optionIndex)}
                                                        className={`w-full text-left rounded-xl p-3.5 transition duration-200 cursor-pointer active:scale-[0.99] ${
                                                            selected
                                                                ? 'ltj-glass-elevated ring-1 ring-[#E7C888]'
                                                                : 'ltj-glass-well hover:border-[#E7C888]/40'
                                                        }`}
                                                    >
                                                        <div className="flex justify-between text-xs mb-2">
                                                            <span className="text-[#F5EFE6] font-medium">{opt}</span>
                                                            <span className="text-[#E7C888] font-mono">
                                                                <AnimatedCounter value={pct} suffix="%" /> ({count})
                                                            </span>
                                                        </div>
                                                        <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                                                            <div
                                                                className="h-full bg-gradient-to-r from-[#C9A35E] to-[#F3DAA3] transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
                                                                style={{ width: `${pct}%` }}
                                                            />
                                                        </div>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </GlassCard>
                                </MotionReveal>
                            ))}
                        </div>
                    </section>
                )}

                <MotionReveal>
                    <GlassCard variant="elevated" className="p-6 md:p-7">
                        <form onSubmit={submit} className="space-y-4">
                            <div className="grid md:grid-cols-2 gap-4">
                                <select
                                    value={campaign}
                                    onChange={(e) => setCampaign(e.target.value)}
                                    className="rounded-xl ltj-input-glass px-4 py-2.5 text-sm"
                                >
                                    {campaigns.map((c) => (
                                        <option key={c} value={c}>
                                            {c}
                                        </option>
                                    ))}
                                </select>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Post title..."
                                    className="rounded-xl ltj-input-glass px-4 py-2.5 text-sm"
                                    required
                                />
                            </div>
                            <textarea
                                rows={3}
                                value={body}
                                onChange={(e) => setBody(e.target.value)}
                                placeholder="Share a fit note, styling update, or collection feedback..."
                                className="w-full rounded-xl ltj-input-glass px-4 py-2.5 text-sm"
                                required
                            />
                            <GlassButton type="submit" variant="primary">
                                <Send className="w-3.5 h-3.5" /> {auth?.user ? 'Publish Post' : 'Sign In to Post'}
                            </GlassButton>
                        </form>
                    </GlassCard>
                </MotionReveal>

                <div className="space-y-4">
                    {posts.map((post, idx) => (
                        <MotionReveal key={post.id} delayMs={Math.min(idx * 55, 275)}>
                            <GlassCard interactive className="p-6">
                                <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2.5">
                                    <span className="px-3 py-0.5 rounded-full bg-[#E7C888]/15 border border-[#E7C888]/30 text-[#E7C888] font-medium">
                                        {post.campaign}
                                    </span>
                                    <div className="flex items-center gap-3">
                                        <span className="text-[#B4ADA2]">
                                            {post.user?.name} ({post.user?.membership_tier})
                                        </span>
                                        {post.user && auth?.user?.id !== post.user.id && (
                                            <button
                                                type="button"
                                                onClick={() => toggleFollow(post.user.id)}
                                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] uppercase tracking-wider cursor-pointer transition active:scale-95 ${
                                                    post.is_following
                                                        ? 'border-emerald-400/30 bg-emerald-500/15 text-emerald-200'
                                                        : 'border-white/15 bg-white/5 text-[#F5EFE6] hover:border-[#E7C888]'
                                                }`}
                                            >
                                                {post.is_following ? (
                                                    <UserCheck className="w-3 h-3" />
                                                ) : (
                                                    <UserPlus className="w-3 h-3" />
                                                )}
                                                {post.is_following ? 'Following' : 'Follow'}
                                            </button>
                                        )}
                                    </div>
                                </div>
                                <h2 className="font-serif text-xl text-[#F5EFE6]">{post.title}</h2>
                                <p className="mt-2 text-sm text-[#B4ADA2] leading-relaxed">{post.body}</p>
                            </GlassCard>
                        </MotionReveal>
                    ))}
                    {posts.length === 0 && (
                        <GlassCard className="p-12 text-center text-[#B4ADA2]">
                            <MessageSquare className="w-8 h-8 mx-auto mb-2 text-[#B4ADA2]/50" />
                            Be the first member to share an editorial look or discussion note.
                        </GlassCard>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
