"use client"

import React from 'react'
import Link from 'next/link'
import { SignInButton, SignedIn, SignedOut, UserButton } from "@clerk/nextjs"
import { UnrealHubLogo } from './unrealhub-logo'

export const XaiNav = () => {
    return (
        <header className="group fixed inset-x-0 top-0 z-50 transition-all duration-300">
            <div className="absolute inset-0 bg-black/50 backdrop-blur-md border-b border-white/5 opacity-100" />

            <div className="mx-auto w-full px-4 lg:px-6 xl:max-w-7xl relative">
                <nav className="flex items-center justify-between gap-4 py-4 lg:h-20">
                    <Link aria-label="UnrealHub AgentTrace Homepage" href="/" className="flex items-center group">
                        <UnrealHubLogo className="h-8" />
                    </Link>

                    <ul className="ml-8 hidden flex-grow gap-6 lg:flex">
                        <li><Link className="mono-tag text-xs" href="/docs">Docs</Link></li>
                        <li><Link className="mono-tag text-xs" href="/projects">Projects</Link></li>
                        <li><Link className="mono-tag text-xs" href="/news">News</Link></li>
                    </ul>

                    <div className="flex items-center gap-4">
                        <SignedOut>
                            <SignInButton mode="modal">
                                <button className="btn-xai-ghost px-4 py-1.5 h-10">Sign In</button>
                            </SignInButton>
                            <Link href="/dashboard" className="btn-xai-primary px-4 py-1.5 h-10">
                                Get Started
                            </Link>
                        </SignedOut>
                        <SignedIn>
                            <Link href="/dashboard" className="btn-xai-ghost px-4 py-1.5 h-10">
                                Dashboard
                            </Link>
                            <UserButton
                                afterSignOutUrl="/"
                                appearance={{
                                    elements: {
                                        userButtonAvatarBox: "size-9 border border-white/20"
                                    }
                                }}
                            />
                        </SignedIn>
                    </div>
                </nav>
            </div>
        </header>
    )
}
