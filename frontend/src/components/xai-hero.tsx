"use client"

import React from 'react'
import { ArrowUpRight } from 'lucide-react'

export const XaiHero = () => {
    return (
        <section className="relative min-h-[90vh] flex flex-col items-center justify-center pt-32 pb-16 overflow-hidden">
            <div className="mx-auto w-full px-4 lg:px-6 xl:max-w-7xl relative z-10 flex flex-col items-center text-center">

                <div className="animate-fade-in opacity-0 [animation-delay:200ms]">
                    <span className="mono-tag text-xs px-3 py-1 border border-white/10 rounded-full bg-white/5 mb-8 inline-block">
                        UnrealHub AgentTrace
                    </span>
                </div>

                <h1 className="text-5xl md:text-7xl lg:text-9xl font-medium tracking-tight leading-[1.2] bg-gradient-to-tr from-white to-white/40 bg-clip-text text-transparent mb-6 pb-6 animate-fade-in opacity-0 [animation-delay:400ms]">
                    Control <br /> Your Agents
                </h1>

                <div className="space-y-4 mb-12 animate-fade-in opacity-0 [animation-delay:600ms]">
                    <h2 className="text-xl md:text-2xl font-medium text-indigo-400 tracking-wide uppercase">
                        Making Multi-Agent AI Trustworthy
                    </h2>
                    <p className="max-w-2xl mx-auto text-lg text-primary/60 leading-relaxed uppercase tracking-widest text-[12px]">
                        Trace, replay, and evolve LangGraph workflows with precision. <br />
                        Turn flaky failures into reliable systems.
                    </p>
                </div>

                <div className="flex flex-col sm:flex-row items-center gap-6 animate-fade-in opacity-0 [animation-delay:800ms]">
                    <a
                        href="/dashboard"
                        className="group relative px-8 py-4 bg-white text-black rounded-full font-bold transition-all duration-300 hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(99,102,241,0.4)] hover:shadow-[0_0_30px_rgba(192,132,252,0.6)]"
                    >
                        Experience Replay Now
                    </a>
                    <a
                        href="/docs"
                        className="btn-xai-outline"
                    >
                        View Docs
                    </a>
                </div>

                <div className="mt-20 flex flex-wrap justify-center gap-8 animate-fade-in opacity-0 [animation-delay:1000ms]">
                    <div className="flex flex-col items-center gap-2">
                        <span className="text-3xl font-mono text-white">REPLAY</span>
                        <span className="mono-tag text-[10px]">Controllability</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 border-l border-white/10 pl-8">
                        <span className="text-3xl font-mono text-white">DIFF</span>
                        <span className="mono-tag text-[10px]">Structural Analysis</span>
                    </div>
                    <div className="flex flex-col items-center gap-2 border-l border-white/10 pl-8">
                        <span className="text-3xl font-mono text-white">MERGE</span>
                        <span className="mono-tag text-[10px]">Canonical Fixes</span>
                    </div>
                </div>
            </div>
        </section>
    )
}
