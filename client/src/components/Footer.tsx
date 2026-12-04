import { footerLinks } from '../assets/dummy-data';
import { Link } from 'react-router-dom';

export default function Footer() {
    return (
        <footer className="border-t border-white/10 bg-[#08070d]/80 pt-10 text-gray-300">
            <div className="max-w-6xl mx-auto px-6">
                <div className="flex flex-col md:flex-row items-start justify-between gap-10 py-10 border-b border-white/10">
                    <div>
                        <Link
                            to="/"
                            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                            className="inline-flex items-center gap-2.5"
                        >
                            <span className="text-xl font-medium tracking-[-0.02em] text-white">
                                WeaveYour<span className="text-[#9d8cff]">AD</span>
                            </span>
                        </Link>
                        <p className="max-w-[380px] mt-4 text-sm text-gray-400 leading-relaxed">
                            Create campaign-ready product imagery and short-form ad creatives from a product photo and model reference.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-12">
                        {footerLinks.map((section) => (
                            <div key={section.title}>
                                <h3 className="font-medium text-sm text-white mb-4">
                                    {section.title}
                                </h3>
                                <ul className="text-sm text-gray-400 space-y-2">
                                    {section.links.map((link: { name: string; url: string }) => (
                                        <li key={link.name}>
                                            <Link
                                                to={link.url}
                                                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                                                className="hover:text-white transition"
                                            >
                                                {link.name}
                                            </Link>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </div>
                </div>

                <p className="py-5 text-center text-xs text-gray-500">
                    © {new Date().getFullYear()} WeaveYourAD. All rights reserved.
                </p>
            </div>
        </footer>
    );
}
