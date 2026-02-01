'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { SignedIn, SignedOut, SignInButton, UserButton } from '@clerk/nextjs';

const navItems = [
    { href: '/dashboard', label: 'Dashboard' },
    { href: '/projects', label: 'Projects' },
    { href: '/docs', label: 'Docs' },
];

export function Header() {
    const pathname = usePathname();

    return (
        <header className="fixed top-0 left-0 right-0 z-50 border-b border-border bg-black/90 backdrop-blur-sm">
            <div className="mx-auto max-w-6xl px-6 flex h-14 items-center justify-between">
                {/* Logo */}
                <div className="flex items-center gap-8">
                    <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
                        <div className="w-6 h-6 rounded bg-white flex items-center justify-center">
                            <span className="text-black font-bold text-xs">AT</span>
                        </div>
                        <span className="font-semibold text-white hidden sm:inline">AgentTrace</span>
                    </Link>

                    {/* Nav - visible when signed in */}
                    <SignedIn>
                        <nav className="hidden md:flex items-center gap-6">
                            {navItems.map((item) => (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={pathname === item.href ? 'nav-link-active' : 'nav-link'}
                                >
                                    {item.label}
                                </Link>
                            ))}
                        </nav>
                    </SignedIn>
                </div>

                {/* Right side */}
                <div className="flex items-center gap-4">
                    <SignedOut>
                        <Link href="/docs" className="nav-link hidden sm:inline-block">
                            Docs
                        </Link>
                        <SignInButton mode="modal">
                            <button className="btn-solid text-xs">
                                Get Access
                            </button>
                        </SignInButton>
                    </SignedOut>

                    <SignedIn>
                        <UserButton
                            appearance={{
                                elements: {
                                    avatarBox: "h-8 w-8 rounded-full ring-1 ring-white/20 hover:ring-white/40 transition-all"
                                }
                            }}
                        />
                    </SignedIn>
                </div>
            </div>
        </header>
    );
}
