'use client';

import Link from 'next/link';
import { SignedIn, SignedOut, SignInButton } from '@clerk/nextjs';
import { ArrowRight, Terminal } from 'lucide-react';
import { XaiHero } from '@/components/xai-hero';
import { XaiFeatures } from '@/components/xai-features';
import { XaiFooter } from '@/components/xai-footer';

function LandingPage() {
    return (
        <div className="relative">
            <XaiHero />

            <XaiFeatures />

            {/* Quick Start Section */}
            <section className="py-24 border-t border-white/5 bg-black">
                <div className="mx-auto w-full px-4 lg:px-6 xl:max-w-7xl">
                    <div className="flex flex-col lg:flex-row gap-16 items-start">
                        <div className="lg:w-1/2 space-y-8">
                            <div className="mono-tag text-xs">[ Quick Start ]</div>
                            <h2 className="text-4xl md:text-5xl font-medium tracking-tight text-white">
                                Integrate in seconds, not hours.
                            </h2>
                            <p className="text-lg text-primary/50 leading-relaxed">
                                AgentTrace works with LangGraph, LangChain, and any Python-based agent framework.
                                Just one decorator and you&apos;re ready to start tracing.
                            </p>
                            <div className="flex items-center gap-6 pt-4">
                                <Link href="/docs" className="btn-xai-outline">
                                    Full Documentation
                                </Link>
                                <Link href="/dashboard" className="mono-tag text-[10px] flex items-center gap-2">
                                    View Live Demo <ArrowRight className="size-3" />
                                </Link>
                            </div>
                        </div>

                        <div className="lg:w-1/2 w-full">
                            <div className="glass-card p-0 overflow-hidden">
                                <div className="border-b border-white/5 bg-white/5 px-6 py-3 flex items-center justify-between">
                                    <div className="flex gap-1.5">
                                        <div className="size-2.5 rounded-full bg-white/10" />
                                        <div className="size-2.5 rounded-full bg-white/10" />
                                        <div className="size-2.5 rounded-full bg-white/10" />
                                    </div>
                                    <div className="flex items-center gap-2 text-[10px] mono-tag">
                                        <Terminal className="size-3" /> main.py
                                    </div>
                                </div>
                                <div className="p-8">
                                    <pre className="text-sm font-mono text-primary/80 overflow-x-auto whitespace-pre">
                                        {`# 1. Install SDK
pip install agenttrace

# 2. Add Decorator
from agenttrace import trace

@trace
def my_agent(input_data):
    # Your agent logic here
    return result`}
                                    </pre>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Final CTA */}
            <section className="py-32 relative text-center overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-white/[0.02] to-transparent pointer-events-none" />
                <div className="mx-auto w-full px-4 lg:px-6 xl:max-w-4xl relative z-10 space-y-12">
                    <h2 className="text-5xl md:text-7xl font-medium tracking-tight text-white">
                        Ready to trace?
                    </h2>
                    <p className="text-xl text-primary/50 max-w-2xl mx-auto">
                        Join the next generation of AI developers building reliable, observable, and trustworthy multi-agent systems.
                    </p>
                    <div className="pt-8 flex justify-center gap-6">
                        <SignInButton mode="modal">
                            <button className="btn-xai-primary px-8 py-3">
                                Start Tracing Now
                            </button>
                        </SignInButton>
                        <Link href="/contact" className="btn-xai-outline px-8 py-3">
                            Talk To Sales
                        </Link>
                    </div>
                </div>
            </section>

            <XaiFooter />
        </div>
    );
}

function DashboardRedirect() {
    return (
        <div className="min-h-screen flex items-center justify-center p-6">
            <div className="glass-card text-center max-w-md w-full animate-fade-in">
                <div className="size-16 mx-auto mb-8 rounded-full border border-white/10 flex items-center justify-center">
                    <div className="size-6 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                </div>
                <h3 className="text-2xl font-medium text-white mb-2">Redirecting</h3>
                <p className="text-primary/40 mb-8">Synchronizing your dashboard workspace...</p>
                <Link href="/dashboard" className="btn-xai-primary w-full">
                    Go to Dashboard
                </Link>
            </div>
        </div>
    );
}

export default function HomePage() {
    return (
        <>
            <SignedOut>
                <LandingPage />
            </SignedOut>
            <SignedIn>
                <DashboardRedirect />
            </SignedIn>
        </>
    );
}
