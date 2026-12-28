import { Head, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import GlassButton from '@/Components/ui/GlassButton';
import GlassCard from '@/Components/ui/GlassCard';
import { MessageSquare, Send, Sparkles, UserCheck, UserPlus, Vote } from 'lucide-react';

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
            <Head title="LTJ Community" />

            <div className="max-w-5xl mx-auto px-6 py-16 space-y-12">
                <div>
                    <span className="text-[10px] font-mono uppercase tracking-[0.26em] text-[#C8A96E] flex items-center gap-2">
                        <Sparkles className="w-3.5 h-3.5" /> Your Fashion. Your Voice. Your Choice.
                    </span>
                    <h1 className="mt-2 font-serif text-4xl md:text-5xl text-[#F6F2EB]">
                        LTJ Community & Fashion Parliament
                    </h1>
                </div>

                {/* Fashion Parliament Advisory Polls */}
                {polls.length > 0 && (
                    <section className="space-y-5">
                        <h2 className="font-serif text-2xl text-[#F6F2EB] flex items-center gap-2">
                            <Vote className="w-5 h-5 text-[#C8A96E]" /> Fashion Parliament Polls
                        </h2>
                        <div className="grid md:grid-cols-2 gap-5">
                            {polls.map((poll) => (
                                <GlassCard key={poll.id} variant="prestige" className="p-6 space-y-4">
                                    <div>
                                        <span className="font-mono text-[10px] uppercase tracking-wider text-[#DFC38D]">
                                            {poll.topic}
                                        </span>
                                        <h3 className="font-serif text-lg text-[#F6F2EB] mt-1">{poll.question}</h3>
                                    </div>
                                    <div className="space-y-2.5">
                                        {poll.options.map((opt, idx) => {
                                            const count = Number(poll.counts?.[idx] || 0);
                                            const pct =
                                                poll.total_votes > 0
                                                    ? Math.round((count / poll.total_votes) * 100)
                                                    : 0;
                                            const selected = poll.user_vote === idx;
                                            return (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => votePoll(poll.id, idx)}
                                                    className={`w-full text-left rounded-xl p-3.5 transition cursor-pointer ${
                                                        selected
                                                            ? 'ltj-glass-prestige ring-1 ring-[#C8A96E]/60'
                                                            : 'ltj-glass-well hover:border-white/25'
                                                    }`}
                                                >
                                                    <div className="flex justify-between text-xs mb-2">
                                                        <span className="text-[#F6F2EB] font-medium">{opt}</span>
                                                        <span className="text-[#DFC38D] font-mono">
                                                            {pct}% ({count})
                                                        </span>
                                                    </div>
                                                    <div className="h-2 rounded-full bg-black/60 border border-white/10 overflow-hidden">
                                                        <div
                                                            className="h-full bg-gradient-to-r from-[#B89352] to-[#DFC38D] transition-all duration-300"
                                                            style={{ width: `${pct}%` }}
                                                        />
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </GlassCard>
                            ))}
                        </div>
                    </section>
                )}

                {/* Post Composer */}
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
                            placeholder="Share your look, feedback, or Fashion Parliament proposal..."
                            className="w-full rounded-xl ltj-input-glass px-4 py-2.5 text-sm"
                            required
                        />
                        <GlassButton type="submit" variant="gold">
                            <Send className="w-3.5 h-3.5" /> {auth?.user ? 'Publish Post' : 'Sign In to Post'}
                        </GlassButton>
                    </form>
                </GlassCard>

                {/* Community Feed */}
                <div className="space-y-4">
                    {posts.map((post) => (
                        <GlassCard key={post.id} interactive className="p-6">
                            <div className="flex flex-wrap items-center justify-between gap-2 text-xs mb-2.5">
                                <span className="px-3 py-0.5 rounded-full bg-[#C8A96E]/15 border border-[#C8A96E]/30 text-[#DFC38D]">
                                    {post.campaign}
                                </span>
                                <div className="flex items-center gap-3">
                                    <span className="text-white/55">
                                        {post.user?.name} ({post.user?.membership_tier})
                                    </span>
                                    {post.user && auth?.user?.id !== post.user.id && (
                                        <button
                                            type="button"
                                            onClick={() => toggleFollow(post.user.id)}
                                            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full border text-[10px] uppercase tracking-wider cursor-pointer transition ${
                                                post.is_following
                                                    ? 'border-emerald-400/40 bg-emerald-500/15 text-emerald-300'
                                                    : 'border-white/20 bg-white/[0.04] text-white/75 hover:border-[#C8A96E] hover:text-[#DFC38D]'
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
                            <h2 className="font-serif text-xl text-[#F6F2EB]">{post.title}</h2>
                            <p className="mt-2 text-sm text-white/65 leading-relaxed">{post.body}</p>
                        </GlassCard>
                    ))}
                    {posts.length === 0 && (
                        <GlassCard className="p-12 text-center text-white/50">
                            <MessageSquare className="w-8 h-8 mx-auto mb-2 text-white/30" />
                            Be the first to share a look or proposal in the Fashion Parliament.
                        </GlassCard>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
