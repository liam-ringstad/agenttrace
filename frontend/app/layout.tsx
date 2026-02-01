import { ClerkProvider } from '@clerk/nextjs';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { XaiNav } from '@/components/xai-nav';
import { StarsBackground } from '@/components/stars-background';
import './globals.css';

const inter = Inter({
    subsets: ['latin'],
    variable: '--font-inter'
});

const mono = JetBrains_Mono({
    subsets: ['latin'],
    variable: '--font-mono'
});

export const metadata = {
    title: 'AgentTrace | Understand Your Agents',
    description: 'The industrial-grade observability platform for LangGraph and multi-agent systems.',
    keywords: 'AI observability, LangGraph, multi-agent, tracing, debugging',
};

export default function RootLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <ClerkProvider>
            <html lang="en" className="dark scroll-smooth">
                <body className={`${inter.variable} ${mono.variable} font-sans min-h-screen bg-black text-white antialiased selection:bg-white selection:text-black`}>
                    <StarsBackground />
                    <XaiNav />
                    <main className="relative z-10 pt-20">
                        {children}
                    </main>
                </body>
            </html>
        </ClerkProvider>
    );
}
