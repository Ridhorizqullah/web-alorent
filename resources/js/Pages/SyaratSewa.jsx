import { Head, Link } from '@inertiajs/react';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { useState } from 'react';
import PortalLayout from '../Components/PortalLayout';

const RULE_SECTIONS = [
    {
        id: 'identitas',
        code: '01',
        title: 'Identitas & Verifikasi Penyewa',
        summary: 'Syarat kartu identitas asli dan verifikasi admin sebelum pickup.',
        points: [
            'Wajib melampirkan minimal 2 kartu identitas asli yang masih berlaku (KTP + SIM / KTM / Passport) saat pengambilan unit.',
            'Verifikasi data penyewa dilakukan oleh Admin melalui WhatsApp sebelum jadwal pengambilan unit dikonfirmasi.',
        ],
    },
    {
        id: 'durasi',
        code: '02',
        title: 'Hitungan Durasi & Pengembalian',
        summary: 'Sistem hitungan 24 jam per hari dan ketentuan keterlambatan.',
        points: [
            'Tarif sewa dihitung per hari (24 jam sejak waktu serah terima unit di Studio Alorent).',
            'Keterlambatan pengembalian tanpa konfirmasi sebelumnya dikenakan biaya tambahan sesuai tarif harian berlaku.',
        ],
    },
    {
        id: 'keamanan',
        code: '03',
        title: 'Keamanan & Kondisi Unit',
        summary: 'Pengecekan sensor/kelengkapan bersama dan tanggung jawab unit.',
        points: [
            'Seluruh unit dicek kebersihan sensor, lensa, baterai, dan kelengkapannya bersama penyewa saat pickup.',
            'Kerusakan akibat kelalaian penggunaan atau kehilangan menjadi tanggung jawab penyewa sesuai kesepakatan sewa.',
        ],
    },
];

export default function SyaratSewa() {
    const [activeFilter, setActiveFilter] = useState('all');
    const [openIds, setOpenIds] = useState(() => RULE_SECTIONS.map((s) => s.id));

    const visibleSections =
        activeFilter === 'all' ? RULE_SECTIONS : RULE_SECTIONS.filter((sec) => sec.id === activeFilter);

    const handleSelectFilter = (filterId) => {
        setActiveFilter(filterId);
        if (filterId !== 'all' && !openIds.includes(filterId)) {
            setOpenIds((prev) => [...prev, filterId]);
        }
    };

    const toggleSection = (sectionId) => {
        setOpenIds((prev) =>
            prev.includes(sectionId) ? prev.filter((id) => id !== sectionId) : [...prev, sectionId]
        );
    };

    return (
        <PortalLayout>
            <Head title="Syarat & Ketentuan Sewa" />

            <div className="max-w-[1280px] mx-auto px-6 py-6 space-y-5">
                {/* Page Header Strip */}
                <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3 pb-4 border-b border-[#E5E7EB]">
                    <div className="space-y-1">
                        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#C23B00]">
                            PROSEDUR &amp; KETENTUAN
                        </p>
                        <h1 className="text-[24px] leading-[1.2] font-bold tracking-[-0.02em] text-[#111827]">
                            Syarat &amp; Ketentuan Sewa Alorent
                        </h1>
                        <p className="text-[13px] text-[#4B5563]">
                            Ketentuan ringkas agar proses booking, pengambilan, dan pengembalian alat berjalan lancar.
                        </p>
                    </div>

                    <div className="inline-flex items-center gap-2 self-start lg:self-auto px-3 py-1.5 bg-white border border-[#E5E7EB] rounded-[6px] text-[12px] font-medium text-[#1F2937] tabular-nums shrink-0">
                        <span>3 Bagian · 6 Poin Ketentuan</span>
                    </div>
                </div>

                {/* Single Unified Interactive Card */}
                <section
                    className="bg-white border border-[#E5E7EB] rounded-[8px] overflow-hidden"
                    aria-label="Daftar Syarat dan Ketentuan Sewa"
                >
                    {/* Card Top Filter Bar */}
                    <div className="px-4 sm:px-5 py-3 bg-[#F8F9FA] border-b border-[#E5E7EB] flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter bagian syarat sewa">
                            <button
                                type="button"
                                role="tab"
                                aria-selected={activeFilter === 'all'}
                                onClick={() => handleSelectFilter('all')}
                                className={`h-8 px-3 rounded-[6px] text-[12px] font-semibold transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D00] ${
                                    activeFilter === 'all'
                                        ? 'bg-brand-orange text-white'
                                        : 'bg-white border border-[#E5E7EB] text-[#374151] hover:border-brand-orange'
                                }`}
                            >
                                Semua (3)
                            </button>
                            {RULE_SECTIONS.map((sec) => (
                                <button
                                    key={sec.id}
                                    type="button"
                                    role="tab"
                                    aria-selected={activeFilter === sec.id}
                                    onClick={() => handleSelectFilter(sec.id)}
                                    className={`h-8 px-3 rounded-[6px] text-[12px] font-semibold tabular-nums transition-all duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D00] ${
                                        activeFilter === sec.id
                                            ? 'bg-brand-orange text-white'
                                            : 'bg-white border border-[#E5E7EB] text-[#374151] hover:border-brand-orange'
                                    }`}
                                >
                                    {sec.code} {sec.title.split(' ')[0]}
                                </button>
                            ))}
                        </div>

                        <span className="text-[11px] font-medium text-[#4B5563]">
                            Klik bagian untuk buka atau tutup detail
                        </span>
                    </div>

                    {/* Accordion Sections inside the same 1 card */}
                    <div className="divide-y divide-[#E5E7EB]">
                        {visibleSections.map((section) => {
                            const isOpen = openIds.includes(section.id);

                            return (
                                <div key={section.id} className="alorent-page-enter">
                                    <button
                                        type="button"
                                        onClick={() => toggleSection(section.id)}
                                        aria-expanded={isOpen}
                                        className="w-full px-4 sm:px-5 py-3.5 flex items-center justify-between gap-4 text-left hover:bg-[#F8F9FA] transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#FF4D00]"
                                    >
                                        <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                                            <span
                                                className={`w-7 h-7 rounded-[6px] text-[12px] font-bold tabular-nums flex items-center justify-center shrink-0 transition-colors duration-150 ${
                                                    isOpen
                                                        ? 'bg-brand-orange text-white'
                                                        : 'bg-[#F8F9FA] text-[#374151] border border-[#E5E7EB]'
                                                }`}
                                            >
                                                {section.code}
                                            </span>
                                            <div className="min-w-0">
                                                <h2 className="text-[14px] font-bold text-[#111827] leading-snug">
                                                    {section.title}
                                                </h2>
                                                <p className="text-[12px] text-[#4B5563] truncate">
                                                    {section.summary}
                                                </p>
                                            </div>
                                        </div>

                                        <ChevronDown
                                            className={`w-4 h-4 text-[#4B5563] shrink-0 transition-transform duration-200 ${
                                                isOpen ? 'rotate-180 text-brand-orange' : ''
                                            }`}
                                        />
                                    </button>

                                    <div className="alorent-collapse" data-open={isOpen ? 'true' : 'false'}>
                                        <div>
                                            <ul className="px-4 sm:px-5 pb-4 pt-1 sm:pl-[62px] space-y-2">
                                                {section.points.map((pt, idx) => (
                                                    <li
                                                        key={idx}
                                                        className="flex items-start gap-2.5 text-[13px] leading-relaxed text-[#1F2937]"
                                                    >
                                                        <span
                                                            className="mt-2 w-1.5 h-1.5 rounded-full bg-brand-orange shrink-0"
                                                            aria-hidden="true"
                                                        />
                                                        <span>{pt}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Card Bottom CTA Strip (inside the 1 card) */}
                    <div className="px-4 sm:px-5 py-3.5 bg-[#F8F9FA] border-t border-[#E5E7EB] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <h3 className="text-[13px] font-bold text-[#111827]">Siap memilih perlengkapan?</h3>
                            <p className="text-[12px] text-[#4B5563]">
                                Buka katalog untuk melihat daftar unit yang tersedia hari ini.
                            </p>
                        </div>
                        <Link
                            href="/catalog"
                            className="inline-flex items-center justify-center gap-2 h-9 px-4 rounded-[6px] bg-brand-orange hover:bg-brand-orange-hover text-white text-[13px] font-semibold transition-colors duration-150 shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D00]"
                        >
                            <span>Lihat Katalog Alat</span>
                            <ArrowRight className="w-4 h-4" />
                        </Link>
                    </div>
                </section>
            </div>
        </PortalLayout>
    );
}
