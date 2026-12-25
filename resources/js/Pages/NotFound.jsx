import { Head, Link } from '@inertiajs/react';
import { ArrowLeft, Search } from 'lucide-react';
import PortalLayout from '../Components/PortalLayout';

export default function NotFound() {
    return (
        <PortalLayout>
            <Head title="404 — Halaman Tidak Ditemukan" />

            <div className="max-w-xl mx-auto px-6 py-16">
                <div className="bg-white border border-brand-pastel rounded-2xl p-8 text-center space-y-4">
                    <span className="inline-block px-3 py-1 rounded-md bg-brand-orange/10 text-brand-orange text-xs font-bold tabular-nums">
                        ERROR 404
                    </span>
                    <h1 className="text-2xl font-bold tracking-tight text-brand-black">
                        Halaman Tidak Ditemukan
                    </h1>
                    <p className="text-xs sm:text-sm text-brand-black/70 leading-relaxed">
                        Tautan yang Anda buka mungkin sudah dipindahkan atau tidak tersedia. Silakan kembali ke
                        Beranda atau cari alat di katalog.
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
                        <Link
                            href="/"
                            className="h-9 px-4 rounded-xl bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Beranda
                        </Link>
                        <Link
                            href="/catalog"
                            className="h-9 px-4 rounded-xl border border-brand-pastel bg-white hover:border-brand-orange text-brand-black text-xs font-semibold inline-flex items-center gap-1.5"
                        >
                            <Search className="w-3.5 h-3.5" /> Buka Katalog Alat
                        </Link>
                    </div>
                </div>
            </div>
        </PortalLayout>
    );
}
