import Link from 'next/link'

export function Footer() {
    return (
        <footer className="w-full border-t border-border bg-background py-16 text-sm text-gray-500">
            <div className="container max-w-screen-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-8">
                <div className="flex flex-col gap-2">
                    <span className="font-bold text-white tracking-widest text-base">UNREALHUB</span>
                    <span className="text-xs text-gray-600">© 2026 UNREALHUB INC.</span>
                </div>

                <nav className="flex flex-wrap gap-x-8 gap-y-4">
                    <Link href="#" className="hover:text-white transition-colors uppercase tracking-wider text-xs font-medium">PRIVACY</Link>
                    <Link href="#" className="hover:text-white transition-colors uppercase tracking-wider text-xs font-medium">TERMS</Link>
                    <Link href="#" className="hover:text-white transition-colors uppercase tracking-wider text-xs font-medium">COMPANY</Link>
                    <Link href="#" className="hover:text-white transition-colors uppercase tracking-wider text-xs font-medium">CAREERS</Link>
                </nav>

                <div className="flex items-center gap-6">
                    <Link href="#" className="hover:text-white transition-colors uppercase tracking-wider text-xs font-medium">X (TWITTER)</Link>
                    <Link href="#" className="hover:text-white transition-colors uppercase tracking-wider text-xs font-medium">GITHUB</Link>
                </div>
            </div>
        </footer>
    )
}
