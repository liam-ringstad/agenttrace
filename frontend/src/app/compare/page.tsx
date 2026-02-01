'use client';

import { useState, useEffect } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import useSWR from 'swr';
import { useAuth } from "@clerk/nextjs";
import { TraceTree } from "@/components/trace-tree";
import { Span } from "@/lib/api";
import { compareTraces } from "@/lib/diff-utils";
import { Play, RefreshCw, GitMerge, ArrowLeft, Loader2 } from "lucide-react";
import Link from 'next/link';

export default function ComparePage() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const originalId = searchParams.get('original');
    const replayId = searchParams.get('replay');
    const { getToken } = useAuth();

    const [inputBuffer, setInputBuffer] = useState<string>('');
    const [isRunning, setIsRunning] = useState(false);

    const fetcher = async (url: string) => {
        const token = await getToken();
        const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
        const res = await fetch(url, { headers });
        if (!res.ok) throw new Error("Failed to fetch");
        return res.json();
    };

    const { data: originalRun, error: err1 } = useSWR(originalId ? `/api/v1/runs/${originalId}` : null, fetcher);
    const { data: replayRun, error: err2 } = useSWR(replayId ? `/api/v1/runs/${replayId}` : null, fetcher);

    useEffect(() => {
        if (replayRun?.inputs && inputBuffer === '') {
            setInputBuffer(JSON.stringify(replayRun.inputs, null, 2));
        }
    }, [replayRun, inputBuffer]);

    const isLoading = (!originalRun && !err1) || (!replayRun && !err2);
    const error = err1 || err2;

    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="card-glass p-8 text-center">
                    <p className="text-red-400">Failed to load traces for comparison.</p>
                    <Link href="/dashboard" className="btn-secondary mt-4">
                        Back to Dashboard
                    </Link>
                </div>
            </div>
        );
    }

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                <div className="text-center">
                    <div className="w-16 h-16 mx-auto rounded-full bg-gradient-neon flex items-center justify-center animate-pulse-neon">
                        <Loader2 className="h-8 w-8 animate-spin text-white" />
                    </div>
                    <p className="text-white/40 mt-4">Loading comparison...</p>
                </div>
            </div>
        );
    }

    const { originalTree, replayTree } = compareTraces(originalRun.spans || [], replayRun.spans || []);

    const handleRunReplay = async () => {
        try {
            setIsRunning(true);
            const token = await getToken();
            const inputs = JSON.parse(inputBuffer);

            const headers: HeadersInit = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const res = await fetch('/api/v1/replay', {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    original_run_id: originalId,
                    inputs: inputs
                })
            });

            if (!res.ok) throw new Error("Replay failed");
            const newRun = await res.json();
            router.push(`/compare?original=${originalId}&replay=${newRun.id}`);
        } catch (e) {
            alert("Failed to run replay: " + e);
        } finally {
            setIsRunning(false);
        }
    };

    const handleMerge = async () => {
        if (!confirm("Promote this Replay to Canonical? This will mark it as the Golden record.")) return;

        try {
            const token = await getToken();
            const headers: HeadersInit = { 'Content-Type': 'application/json' };
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const res = await fetch('/api/v1/merge', {
                method: 'POST',
                headers,
                body: JSON.stringify({
                    original_run_id: originalId,
                    final_run_id: replayId
                })
            });

            if (res.ok) {
                alert("Merged Successfully!");
                router.push('/dashboard');
            } else {
                alert("Merge failed");
            }
        } catch (e) {
            console.error(e);
            alert("Error merging");
        }
    }

    return (
        <div className="min-h-screen">
            <div className="fixed top-20 left-0 w-[400px] h-[400px] bg-neon-purple/10 rounded-full blur-[150px] pointer-events-none" />
            <div className="fixed bottom-0 right-0 w-[300px] h-[300px] bg-neon-cyan/5 rounded-full blur-[150px] pointer-events-none" />

            <div className="container relative py-8">
                <Link
                    href="/dashboard"
                    className="inline-flex items-center gap-2 text-white/50 hover:text-neon-cyan transition-colors mb-6"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Dashboard
                </Link>

                <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8 animate-in">
                    <div>
                        <h1 className="text-2xl font-bold">
                            <span className="gradient-text">Trace Comparison</span>
                        </h1>
                        <div className="flex flex-wrap gap-4 text-sm text-white/50 mt-2">
                            <div>Original: <span className="font-mono text-neon-cyan/70">{originalId?.slice(0, 8)}...</span></div>
                            <div>Replay: <span className="font-mono text-neon-cyan/70">{replayId?.slice(0, 8)}...</span></div>
                        </div>
                    </div>
                    <button onClick={handleMerge} className="btn-neon gap-2">
                        <GitMerge className="w-4 h-4" />
                        Commit Merge
                    </button>
                </header>

                <div className="grid lg:grid-cols-2 gap-6 animate-in-delay-1">
                    {/* Original */}
                    <div className="card-glass h-[600px] flex flex-col overflow-hidden">
                        <div className="flex items-center justify-between border-b border-neon-purple/10 pb-4 mb-4 px-2">
                            <h2 className="text-sm font-semibold uppercase tracking-wider text-white/50">
                                Original Trace
                            </h2>
                            <span className="text-xs text-white/30 bg-navy-200/50 px-2 py-1 rounded">
                                {originalRun.spans?.length || 0} spans
                            </span>
                        </div>
                        <div className="flex-1 overflow-y-auto scrollbar-hide px-2">
                            <TraceTree spans={originalTree as Span[]} />
                        </div>
                    </div>

                    {/* Replay */}
                    <div className="card-glass h-[600px] flex flex-col overflow-hidden border-neon-cyan/20">
                        <div className="border-b border-neon-cyan/10 pb-4 mb-4 px-2">
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-sm font-semibold uppercase tracking-wider text-neon-cyan">
                                    Replay / Fix
                                </h2>
                                <button
                                    onClick={handleRunReplay}
                                    disabled={isRunning}
                                    className="btn-secondary text-sm py-1.5 px-3 gap-2"
                                >
                                    {isRunning ? (
                                        <RefreshCw className="w-3 h-3 animate-spin" />
                                    ) : (
                                        <Play className="w-3 h-3" />
                                    )}
                                    Run Replay
                                </button>
                            </div>
                            <div>
                                <label className="text-xs text-neon-cyan/70 font-medium mb-2 block">
                                    Live Inputs (JSON)
                                </label>
                                <textarea
                                    value={inputBuffer}
                                    onChange={(e) => setInputBuffer(e.target.value)}
                                    className="w-full h-20 bg-navy-200/50 border border-neon-purple/20 rounded-lg p-3 
                                             text-xs font-mono text-white/80 focus:outline-none focus:border-neon-cyan/40 
                                             focus:shadow-neon-sm transition-all duration-300 resize-none"
                                    placeholder='{"input": "your input here"}'
                                />
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto scrollbar-hide px-2">
                            <TraceTree spans={replayTree as Span[]} />
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
