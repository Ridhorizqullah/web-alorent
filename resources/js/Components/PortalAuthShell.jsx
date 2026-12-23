import { Link } from '@inertiajs/react';
import { ArrowLeft, Camera, FileText, Package } from 'lucide-react';

const HIGHLIGHTS = [
    {
        icon: Camera,
        title: 'Katalog alat lengkap',
        description: 'Kamera, lensa, lighting, dan perlengkapan produksi dari Alorent.',
    },
    {
        icon: Package,
        title: 'Pesan dalam beberapa langkah',
        description: 'Pilih tanggal shooting, masukkan ke keranjang, lalu kirim pesanan.',
    },
    {
        icon: FileText,
        title: 'Pantau pesanan & dokumen',
        description: 'Status sewa, estimasi biaya, dan riwayat pesanan di satu tempat.',
    },
];

export default function PortalAuthShell({ children }) {
    return (
        <div className="min-h-screen flex bg-white">
            {/* Left brand panel (#0F1419 with subtle dot-grid texture) */}
            <aside
                className="hidden lg:flex lg:w-1/2 bg-[#0F1419] text-brand-white flex-col justify-between p-10 xl:p-14"
                style={{
                    backgroundImage: 'radial-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px)',
                    backgroundSize: '20px 20px',
                }}
            >
                <div>
                    <Link href="/" className="min-w-[132px] inline-flex items-center gap-2.5 shrink-0">
                        <svg
                            viewBox="0 0 34 32"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            className="w-8 h-7 shrink-0"
                            aria-hidden="true"
                        >
                            <path
                                d="M11 2C11 0.89543 11.8954 0 13 0H21C22.1046 0 23 0.89543 23 2V4H29C31.7614 4 34 6.23858 34 9V11.2C32.2 10.4 30.2 10 28 10C21.3726 10 16 15.3726 16 22C16 25.3 17.3 28.3 19.5 30.5C19.3 30.5 19.1 30.5 19 30.5H5C2.23858 30.5 0 28.2614 0 25.5V9C0 6.23858 2.23858 4 5 4H11V2ZM10 9.5C8.61929 9.5 7.5 10.6193 7.5 12C7.5 13.3807 8.61929 14.5 10 14.5C11.3807 14.5 12.5 13.3807 12.5 12C12.5 10.6193 11.3807 9.5 10 9.5Z"
                                fill="#FF4D00"
                            />
                        </svg>
                        <span className="text-[19px] font-extrabold tracking-tight text-white leading-none">
                            ALORENT<span className="text-brand-orange">.</span>
                        </span>
                    </Link>
                </div>

                <div className="max-w-md space-y-8 my-auto py-10">
                    <div className="space-y-3">
                        <h1 className="text-[36px] xl:text-[40px] font-bold tracking-tight leading-[1.12] text-white">
                            Sewa peralatan produksi, tanpa ribet.
                        </h1>
                        <p className="text-sm text-[#94A3B8] leading-relaxed">
                            Satu akun untuk memesan, memantau, dan menyimpan semua dokumen sewa kamu di Alorent.
                        </p>
                    </div>

                    <div className="space-y-5">
                        {HIGHLIGHTS.map(({ icon: Icon, title, description }) => (
                            <div key={title} className="flex items-start gap-3.5">
                                <div className="w-9 h-9 rounded-lg bg-brand-orange flex items-center justify-center shrink-0 mt-0.5">
                                    <Icon className="w-4 h-4 text-white" />
                                </div>
                                <div>
                                    <div className="text-sm font-semibold text-white">{title}</div>
                                    <div className="text-xs text-[#94A3B8] leading-relaxed mt-0.5">{description}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="text-xs text-[#64748B]">
                    © {new Date().getFullYear()} Alorent · Professional Camera &amp; Equipment Rental
                </div>
            </aside>

            {/* Right form panel (Crisp White #FFFFFF) */}
            <main className="auth-light-panel flex-1 flex flex-col justify-between p-6 sm:p-10 bg-white text-brand-black">
                <div className="flex items-center justify-between">
                    <Link
                        href="/catalog"
                        className="inline-flex items-center gap-1.5 text-xs font-medium text-[#6B7280] hover:text-[#111827]"
                    >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        <span>Kembali ke katalog</span>
                    </Link>
                </div>

                <div className="w-full max-w-[380px] mx-auto my-auto py-8">{children}</div>

                <div className="h-4" />
            </main>
        </div>
    );
}
