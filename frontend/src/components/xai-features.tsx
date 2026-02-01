"use client"

import React from 'react'
import { RotateCcw, GitCompare, GitMerge, Activity } from 'lucide-react'

const features = [
    {
        title: "Interactive Replay",
        description: "Edit inputs, re-execute steps—fix failures in seconds. No more manual recreation.",
        icon: RotateCcw,
        tag: "Controllability"
    },
    {
        title: "Real-Time Diffing",
        description: "Compare runs instantly—see exactly what changed to break or fix.",
        icon: GitCompare,
        tag: "Analysis"
    },
    {
        title: "Live Merge Fixes",
        description: "Commit successful replays as canonical—evolve agents definitively.",
        icon: GitMerge,
        tag: "Evolution"
    },
    {
        title: "Granular Tracing + Cost Control",
        description: "Zero-overhead capture of every step, token, and dollar—optimize with precision.",
        icon: Activity,
        tag: "Observability"
    }
]

export const XaiFeatures = () => {
    return (
        <section className="py-24 relative overflow-hidden">
            {/* Ambient background glow */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-500/5 blur-[120px] rounded-full pointer-events-none" />

            <div className="mx-auto w-full px-4 lg:px-6 xl:max-w-7xl relative z-10">
                <div className="mb-16 space-y-4">
                    <div className="mono-tag flex items-center gap-2 text-sm">
                        <span>[</span> <span>Core Capabilities</span> <span>]</span>
                    </div>
                    <h2 className="text-4xl md:text-5xl font-medium text-white tracking-tight">
                        Built for high-stakes agents
                    </h2>
                </div>

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
                    {features.map((feature, i) => (
                        <div
                            key={i}
                            className="glass-card group relative p-8 flex flex-col h-full hover:shadow-[0_0_30px_rgba(99,102,241,0.1)] transition-all duration-500"
                        >
                            <div className="relative z-10 flex flex-col h-full">
                                <div className="mb-6 size-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-indigo-400 group-hover:text-white group-hover:bg-indigo-500/20 group-hover:border-indigo-500/30 transition-all duration-300">
                                    <feature.icon className="size-6" />
                                </div>

                                <h3 className="text-xl font-medium text-white mb-3 tracking-tight">
                                    {feature.title}
                                </h3>

                                <p className="text-primary/40 leading-relaxed text-sm mb-6 flex-grow">
                                    {feature.description}
                                </p>

                                <div className="flex items-center">
                                    <span className="mono-tag text-[10px] tracking-[0.2em] text-indigo-400/70">
                                        {feature.tag}
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}
