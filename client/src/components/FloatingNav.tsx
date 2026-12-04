import { CrownIcon, HomeIcon, UsersIcon } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';

const navItems = [
    { label: 'Home', to: '/', icon: HomeIcon },
    { label: 'Community', to: '/community', icon: UsersIcon },
    { label: 'Plans', to: '/plans', icon: CrownIcon },
] as const;

/**
 * Floating bottom capsule navigation matching the reference design.
 * Hidden inside /admin routes where the dedicated admin sidebar handles navigation.
 */
export default function FloatingNav() {
    const { pathname } = useLocation();

    if (pathname.startsWith('/admin')) {
        return null;
    }

    return (
        <nav
            aria-label="Primary navigation"
            className="fixed bottom-5 sm:bottom-7 left-1/2 -translate-x-1/2 z-50 w-max max-w-[calc(100vw-2rem)]"
        >
            <div className="flex items-center rounded-full bg-[#0d0b14]/90 backdrop-blur-xl border border-white/10 p-1.5 shadow-[0_14px_40px_rgba(0,0,0,0.75)]">
                {navItems.map((item, index) => {
                    const Icon = item.icon;
                    const isActive =
                        item.to === '/'
                            ? pathname === '/'
                            : pathname === item.to || pathname.startsWith(`${item.to}/`);

                    return (
                        <div key={item.to} className="flex items-center">
                            {index > 0 && (
                                <span
                                    aria-hidden="true"
                                    className="mx-1 sm:mx-1.5 h-5 w-px bg-white/10"
                                />
                            )}
                            <Link
                                to={item.to}
                                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                                className={`flex items-center gap-2 rounded-full px-4 sm:px-5 py-2 text-xs sm:text-sm font-medium transition-all duration-300 ${
                                    isActive
                                        ? 'bg-gradient-to-b from-[#2b1f4d] to-[#17112b] text-white border border-violet-400/35 shadow-[0_0_20px_rgba(139,92,246,0.28),inset_0_1px_0_rgba(255,255,255,0.12)]'
                                        : 'text-gray-300/85 hover:text-white hover:bg-white/[0.04] border border-transparent'
                                }`}
                            >
                                <Icon className="size-4 shrink-0" />
                                <span>{item.label}</span>
                            </Link>
                        </div>
                    );
                })}
            </div>
        </nav>
    );
}
