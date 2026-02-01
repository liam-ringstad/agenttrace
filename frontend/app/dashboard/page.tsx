'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@clerk/nextjs';
import { TraceList } from '@/components/trace-list';
import { api, Run } from '@/lib/api';

export default function DashboardPage() {
    const { isLoaded, isSignedIn, getToken } = useAuth();
    const router = useRouter();
    const [runs, setRuns] = useState<Run[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (isLoaded && !isSignedIn) {
            router.push('/');
        }
    }, [isLoaded, isSignedIn, router]);

    useEffect(() => {
        async function fetchRuns() {
            try {
                const token = await getToken();
                const data = await api.runs.list(token);
                setRuns(data);
            } catch (err) {
                console.error("Failed to fetch runs:", err);
                setError("Failed to load runs. Is the backend running?");
            } finally {
                setIsLoading(false);
            }
        }

        if (isSignedIn) {
            fetchRuns();
        }
    }, [isSignedIn, getToken]);

    if (!isLoaded || !isSignedIn) {
        return (
            <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    return (
        <div className="max-w-6xl mx-auto px-6 py-10">
            <div className="mb-8">
                <h1 className="text-2xl font-bold text-white mb-1">Dashboard</h1>
                <p className="text-gray-500 text-sm">Overview of your multi-agent systems.</p>
            </div>

            {error && (
                <div className="mb-6 rounded-md border border-red-900/50 bg-red-950/20 p-4 text-red-400 text-sm">
                    {error}
                </div>
            )}

            <TraceList
                runs={runs}
                isLoading={isLoading}
                onReplay={(runId) => router.push(`/runs/${runId}`)}
            />
        </div>
    );
}
