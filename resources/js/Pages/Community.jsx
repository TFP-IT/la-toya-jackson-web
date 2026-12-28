import { Head, router, usePage } from '@inertiajs/react';
import { MessageSquare, Send, UserCheck, UserPlus } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import AnimatedCounter from '@/Components/ui/AnimatedCounter';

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

            <div className="max-w-7xl mx-auto px-6 py-12 md:py-16 space-y-16">
                {/* Editorial Header */}
                <div className="border-b border-[#383115]/15 pb-6">
                    <span className="text-[11px] uppercase tracking-[0.2em] ltj-gold-ink font-medium">
                        Member Forum
                    </span>
                    <h1 className="mt-1.5 font-serif text-4xl md:text-5xl font-normal ltj-ink">
                        Community & Advisory Polls
                    </h1>
                    <p className="mt-2 text-sm ltj-muted max-w-2xl">
                        Shape upcoming seasonal directions, share styling notes, and connect with fellow house members.
                    </p>
                </div>

                {/* Advisory Polls */}
                {polls.length > 0 && (
                    <section className="space-y-7">
                        <div className="flex items-baseline justify-between border-b border-[#383115]/15 pb-3">
                            <h2 className="font-serif text-2xl sm:text-3xl ltj-ink">Advisory Polls</h2>
                            <span className="text-xs ltj-muted tabular-nums">{polls.length} active</span>
                        </div>

                        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-7">
                            {polls.map((poll) => (
                                <div
                                    key={poll.id}
                                    className="rounded-sm border border-[#383115]/15 bg-white/84 p-6 flex flex-col justify-between gap-5"
                                >
                                    <div>
                                        <span className="text-[10px] uppercase tracking-[0.18em] ltj-gold-ink font-medium">
                                            {poll.topic}
                                        </span>
                                        <h3 className="font-serif text-xl ltj-ink mt-1.5 leading-snug">
                                            {poll.question}
                                        </h3>
                                    </div>

                                    <div className="space-y-3">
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
                                                    className={`w-full text-left rounded-sm p-3 border transition cursor-pointer ${
                                                        selected
                                                            ? 'border-[#383115] bg-[#F6EFE0]'
                                                            : 'border-[#383115]/12 bg-[#FAF8F3] hover:border-[#383115]/40'
                                                    }`}
                                                >
                                                    <div className="flex justify-between text-xs mb-2 gap-2">
                                                        <span className="ltj-ink font-medium">{opt}</span>
                                                        <span className="ltj-muted font-mono tabular-nums shrink-0">
                                                            <AnimatedCounter value={pct} suffix="%" /> ({count})
                                                        </span>
                                                    </div>
                                                    <div className="h-1.5 rounded-sm bg-[#383115]/10 overflow-hidden">
                                                        <div
                                                            className="h-full bg-[#383115] transition-all duration-700"
                                                            style={{ width: `${pct}%` }}
                                                        />
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Forum Split: Composer + Hairline Feed */}
                <section className="grid lg:grid-cols-12 gap-12 items-start border-t border-[#383115]/15 pt-14">
                    <div className="lg:col-span-5 lg:sticky lg:top-24 rounded-sm border border-[#383115]/15 bg-white/86 p-7 space-y-5">
                        <div className="border-b border-[#383115]/12 pb-3">
                            <h2 className="font-serif text-2xl ltj-ink">Start a Thread</h2>
                            <p className="text-xs ltj-muted mt-1">Share fit notes, styling ideas, or archive finds.</p>
                        </div>

                        <form onSubmit={submit} className="space-y-4">
                            <div>
                                <label className="block text-[10px] uppercase tracking-[0.18em] ltj-muted mb-1.5">
                                    Topic
                                </label>
                                <select
                                    value={campaign}
                                    onChange={(e) => setCampaign(e.target.value)}
                                    className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm"
                                >
                                    {campaigns.map((c) => (
                                        <option key={c} value={c}>
                                            {c}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div>
                                <label className="block text-[10px] uppercase tracking-[0.18em] ltj-muted mb-1.5">
                                    Headline
                                </label>
                                <input
                                    type="text"
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="Post title..."
                                    className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-[10px] uppercase tracking-[0.18em] ltj-muted mb-1.5">
                                    Message
                                </label>
                                <textarea
                                    rows={4}
                                    value={body}
                                    onChange={(e) => setBody(e.target.value)}
                                    placeholder="Share a fit note, styling update, or collection feedback..."
                                    className="w-full rounded-sm ltj-input-glass px-3.5 py-2.5 text-sm"
                                    required
                                />
                            </div>

                            <button
                                type="submit"
                                className="w-full inline-flex items-center justify-center gap-2 px-6 py-3 rounded-sm bg-[#383115] text-[#FAF5E4] text-xs uppercase tracking-[0.18em] font-medium hover:bg-[#4F451D] transition cursor-pointer"
                            >
                                <Send className="w-3.5 h-3.5" /> {auth?.user ? 'Publish Post' : 'Sign In to Post'}
                            </button>
                        </form>
                    </div>

                    <div className="lg:col-span-7 space-y-6">
                        <div className="flex items-baseline justify-between border-b border-[#383115]/15 pb-3">
                            <h2 className="font-serif text-2xl sm:text-3xl ltj-ink">Recent Discussions</h2>
                            <span className="text-xs ltj-muted tabular-nums">{posts.length} posts</span>
                        </div>

                        {posts.length > 0 ? (
                            <div className="divide-y divide-[#383115]/14 border-b border-[#383115]/14">
                                {posts.map((post) => (
                                    <article key={post.id} className="py-6 first:pt-0 space-y-2.5">
                                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                                            <span className="text-[10px] uppercase tracking-[0.16em] ltj-gold-ink font-medium">
                                                {post.campaign}
                                            </span>
                                            <div className="flex items-center gap-3">
                                                <span className="ltj-muted">
                                                    {post.user?.name} · {post.user?.membership_tier}
                                                </span>
                                                {post.user && auth?.user?.id !== post.user.id && (
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleFollow(post.user.id)}
                                                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-sm border text-[10px] uppercase tracking-[0.14em] cursor-pointer transition ${
                                                            post.is_following
                                                                ? 'ltj-badge-emerald'
                                                                : 'border-[#383115]/20 bg-white/80 ltj-ink hover:border-[#383115]'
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

                                        <h3 className="font-serif text-2xl ltj-ink leading-snug">{post.title}</h3>
                                        <p className="text-sm ltj-muted leading-relaxed">{post.body}</p>
                                    </article>
                                ))}
                            </div>
                        ) : (
                            <div className="py-12 text-center ltj-muted">
                                <MessageSquare className="w-7 h-7 mx-auto mb-2 opacity-50" />
                                Be the first member to share an editorial look or discussion note.
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </AppLayout>
    );
}
