"use client"

import React from 'react'
import Link from 'next/link'

export const XaiFooter = () => {
    return (
        <footer className="border-t border-white/5 bg-black py-24 pb-32">
            <div className="mx-auto w-full px-4 lg:px-6 xl:max-w-7xl">
                <div className="flex flex-col md:flex-row items-center justify-center gap-6 text-[11px] mono-tag tracking-[0.3em] text-primary/30 py-8">
                    <span>UnrealHub © 2026</span>
                    <span className="hidden md:block text-white/10">•</span>
                    <span>Making AI Trustworthy</span>
                    <span className="hidden md:block text-white/10">•</span>
                    <Link href="https://github.com/unrealhub/agenttrace" className="hover:text-indigo-400 transition-colors">GitHub</Link>
                    <span className="hidden md:block text-white/10">•</span>
                    <Link href="/docs" className="hover:text-indigo-400 transition-colors">Docs</Link>
                    <span className="hidden md:block text-white/10">•</span>
                    <Link href="mailto:support@unrealhub.ai" className="hover:text-indigo-400 transition-colors">Contact</Link>
                </div>
            </div>
        </footer>
    )
}
