import {
    CoinsIcon,
    DollarSignIcon,
    FolderEditIcon,
    GalleryHorizontalEnd,
    LogInIcon,
    ShieldCheckIcon,
    SparkleIcon,
    UserIcon,
    UserPlusIcon,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth, useClerk, UserButton, useUser } from '@clerk/clerk-react';
import api from '../configs/axios';

export default function Navbar() {
    const navigate = useNavigate();
    const { user } = useUser();
    const { openSignIn, openSignUp } = useClerk();
    const { getToken } = useAuth();
    const { pathname } = useLocation();

    const [isAdmin, setIsAdmin] = useState(false);
    const [credits, setCredits] = useState<number | null>(null);
    const [accountMenuOpen, setAccountMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement | null>(null);

    useEffect(() => {
        if (!user) {
            setIsAdmin(false);
            setCredits(null);
            return;
        }

        let cancelled = false;

        const loadAccountMeta = async () => {
            try {
                const token = await getToken();
                if (!token || cancelled) return;

                const [creditsRes, adminRes] = await Promise.allSettled([
                    api.get('/api/user/credits', {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                    api.get('/api/admin/me', {
                        headers: { Authorization: `Bearer ${token}` },
                    }),
                ]);

                if (cancelled) return;

                if (creditsRes.status === 'fulfilled') {
                    setCredits(creditsRes.value.data.credits);
                }
                setIsAdmin(adminRes.status === 'fulfilled');
            } catch {
                if (!cancelled) {
                    setIsAdmin(false);
                }
            }
        };

        loadAccountMeta();
        return () => {
            cancelled = true;
        };
    }, [user, pathname, getToken]);

    useEffect(() => {
        if (!accountMenuOpen) return;

        const handleOutsideClick = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setAccountMenuOpen(false);
            }
        };

        const handleEscape = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                setAccountMenuOpen(false);
            }
        };

        document.addEventListener('mousedown', handleOutsideClick);
        document.addEventListener('keydown', handleEscape);
        return () => {
            document.removeEventListener('mousedown', handleOutsideClick);
            document.removeEventListener('keydown', handleEscape);
        };
    }, [accountMenuOpen]);

    const isHome = pathname === '/';

    return (
        <header
            className={`fixed top-0 left-0 right-0 z-40 px-5 sm:px-8 md:px-10 py-4 sm:py-5 transition-colors ${
                isHome
                    ? 'bg-transparent'
                    : 'bg-gradient-to-b from-[#06050a]/90 via-[#06050a]/60 to-transparent'
            }`}
        >
            <div className="mx-auto flex max-w-[1440px] items-center justify-between">
                {/* Top-left brand mark */}
                <Link
                    to="/"
                    onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="group flex items-center select-none"
                >
                    <span className="text-lg sm:text-xl font-medium tracking-[-0.02em] text-white transition-opacity duration-200 group-hover:opacity-90">
                        WeaveYour<span className="text-[#9d8cff]">AD</span>
                    </span>
                </Link>

                {/* Top-right account controls */}
                {!user ? (
                    <div ref={menuRef} className="relative">
                        <button
                            type="button"
                            onClick={() => setAccountMenuOpen((prev) => !prev)}
                            aria-label="Account menu"
                            aria-expanded={accountMenuOpen}
                            className="flex size-10 items-center justify-center rounded-full border border-white/12 bg-[#13111c]/90 text-gray-200 shadow-lg backdrop-blur-md transition-all duration-200 hover:border-violet-400/50 hover:bg-[#1b1828] hover:text-white"
                        >
                            <UserIcon className="size-4.5" />
                        </button>

                        {accountMenuOpen && (
                            <div className="absolute right-0 mt-2.5 w-48 rounded-2xl border border-white/10 bg-[#100e18]/95 p-1.5 shadow-[0_18px_45px_rgba(0,0,0,0.75)] backdrop-blur-xl">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setAccountMenuOpen(false);
                                        openSignIn();
                                    }}
                                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-gray-200 transition hover:bg-white/[0.06] hover:text-white"
                                >
                                    <LogInIcon className="size-4 text-violet-300" />
                                    <span>Sign In</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setAccountMenuOpen(false);
                                        openSignUp();
                                    }}
                                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-gray-200 transition hover:bg-white/[0.06] hover:text-white"
                                >
                                    <UserPlusIcon className="size-4 text-violet-300" />
                                    <span>Create Account</span>
                                </button>
                                <div className="my-1 h-px bg-white/10" />
                                <button
                                    type="button"
                                    onClick={() => {
                                        setAccountMenuOpen(false);
                                        openSignIn({ afterSignInUrl: '/admin' });
                                    }}
                                    className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm text-violet-300 transition hover:bg-violet-500/10 hover:text-violet-200"
                                >
                                    <ShieldCheckIcon className="size-4" />
                                    <span>Admin Login</span>
                                </button>
                            </div>
                        )}
                    </div>
                ) : (
                    <div className="flex items-center gap-2.5">
                        <Link
                            to="/generate"
                            className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-violet-400/30 bg-[#181326]/90 px-3.5 py-1.5 text-xs font-medium text-violet-100 transition hover:border-violet-400/60 hover:bg-[#231b38]"
                        >
                            <SparkleIcon className="size-3.5 text-violet-300" />
                            <span>Create Ad</span>
                        </Link>

                        {credits !== null && (
                            <Link
                                to="/plans"
                                className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-[#13111c]/90 px-3 py-1.5 text-xs font-medium text-gray-200 transition hover:border-white/25 hover:text-white"
                            >
                                <CoinsIcon className="size-3.5 text-violet-300" />
                                <span>{credits}</span>
                            </Link>
                        )}

                        {isAdmin && (
                            <Link
                                to="/admin"
                                className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-violet-400/25 bg-[#13111c]/90 px-3 py-1.5 text-xs font-medium text-violet-300 transition hover:border-violet-400/50 hover:text-white"
                            >
                                <ShieldCheckIcon className="size-3.5" />
                                <span>Admin</span>
                            </Link>
                        )}

                        <div className="flex items-center rounded-full border border-white/12 bg-[#13111c]/90 p-0.5">
                            <UserButton>
                                <UserButton.MenuItems>
                                    <UserButton.Action
                                        label="Create Ad"
                                        labelIcon={<SparkleIcon size={14} />}
                                        onClick={() => navigate('/generate')}
                                    />
                                    <UserButton.Action
                                        label="My Generations"
                                        labelIcon={<FolderEditIcon size={14} />}
                                        onClick={() => navigate('/my-generations')}
                                    />
                                    <UserButton.Action
                                        label="Community"
                                        labelIcon={<GalleryHorizontalEnd size={14} />}
                                        onClick={() => navigate('/community')}
                                    />
                                    <UserButton.Action
                                        label="Plans"
                                        labelIcon={<DollarSignIcon size={14} />}
                                        onClick={() => navigate('/plans')}
                                    />
                                </UserButton.MenuItems>
                            </UserButton>
                        </div>
                    </div>
                )}
            </div>
        </header>
    );
}
