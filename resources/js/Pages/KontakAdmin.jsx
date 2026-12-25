import { Head, Link, usePage } from '@inertiajs/react';
import { ExternalLink, MapPin, MessageCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import PortalLayout from '../Components/PortalLayout';
import { buildContactWaMessage, buildWhatsAppUrl } from '../lib/format';

const INQUIRY_PURPOSES = [
    'Cek Stok',
    'Request Paket',
    'Perpanjangan Sewa',
    'Kendala Unit',
];

const BOOKING_STEPS = [
    { step: '01', label: 'Konfirmasi tanggal & unit via WA' },
    { step: '02', label: 'Verifikasi KTP + SIM/KTM' },
    { step: '03', label: 'QC sensor & pickup di studio' },
];

export default function KontakAdmin() {
    const { props } = usePage();
    const waNumber = props?.site?.whatsappNumber || '628139498943';
    const waDirectUrl = buildWhatsAppUrl(
        waNumber,
        'Halo Admin Alorent, saya ingin konsultasi mengenai penyewaan alat.'
    );
    const mapsQuery = encodeURIComponent(props?.site?.businessAddress || 'Studio Alorent Camera');
    const mapsUrl = props?.site?.mapsUrl || `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

    const [senderName, setSenderName] = useState('');
    const [purpose, setPurpose] = useState(INQUIRY_PURPOSES[0]);
    const [schedule, setSchedule] = useState('');
    const [notes, setNotes] = useState('');
    const [formError, setFormError] = useState('');

    const waPreviewMessage = useMemo(
        () => buildContactWaMessage({ purpose, senderName, schedule, notes }),
        [purpose, senderName, schedule, notes]
    );

    const waBuilderUrl = buildWhatsAppUrl(waNumber, waPreviewMessage);

    const handleSubmitInquiry = (e) => {
        e.preventDefault();
        const missing = [];
        if (!senderName.trim()) missing.push('Nama / Production House');
        if (!schedule.trim()) missing.push('Tanggal & Durasi');
        if (!notes.trim()) missing.push('Catatan Singkat');

        if (missing.length > 0) {
            setFormError(`Mohon lengkapi ${missing.join(', ')} sebelum membuka WhatsApp.`);
            return;
        }

        setFormError('');
        window.open(waBuilderUrl, '_blank', 'noopener,noreferrer');
    };

    return (
        <PortalLayout>
            <Head title="Kontak Admin" />

            <div className="max-w-[1280px] mx-auto px-6 py-6 space-y-5">
                {/* Page Header Strip */}
                <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-3 pb-4 border-b border-[#E5E7EB]">
                    <div className="space-y-1">
                        <p className="text-[11px] font-bold uppercase tracking-[0.08em] text-[#C23B00]">
                            LAYANAN PELANGGAN
                        </p>
                        <h1 className="text-[24px] leading-[1.2] font-bold tracking-[-0.02em] text-[#111827]">
                            Kontak Admin Alorent
                        </h1>
                        <p className="text-[13px] text-[#4B5563]">
                            Koordinasi langsung untuk cek ketersediaan unit, penyusunan paket produksi, dan jadwal pickup.
                        </p>
                    </div>

                    <div className="inline-flex items-center gap-2 self-start lg:self-auto px-3 py-1.5 bg-white border border-[#E5E7EB] rounded-[6px] text-[12px] font-medium text-[#1F2937] tabular-nums shrink-0">
                        <span className="w-2 h-2 rounded-full bg-[#16A34A]" aria-hidden="true" />
                        <span>Respon rata-rata &lt; 5 menit · Jam kerja 08.00–21.00 WIB</span>
                    </div>
                </div>

                {/* High-Density 7/5 Split Workspace */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* Left Column (7 cols): Direct Channels & Operational Matrix */}
                    <section className="lg:col-span-7 space-y-4" aria-label="Kanal Langsung & Informasi Operasional">
                        {/* Primary Action Row */}
                        <div className="bg-white border border-[#E5E7EB] rounded-[8px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div className="space-y-1">
                                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
                                    WhatsApp Business Admin
                                </div>
                                <div className="flex items-center gap-2.5 flex-wrap">
                                    <span className="text-[18px] sm:text-[20px] font-bold tracking-tight text-[#111827]">
                                        {props?.site?.businessName || 'Alorent Camera & Equipment Rental'}
                                    </span>
                                    <span className="text-[11px] font-semibold text-[#15803D] bg-[#ECFDF5] border border-[#BBF7D0] px-2 py-0.5 rounded-[6px]">
                                        Respon Cepat &lt; 5 Menit
                                    </span>
                                </div>
                                <p className="text-[12px] text-[#4B5563]">
                                    Konsultasi ketersediaan gear, rekomendasi lensa/lighting, hingga konfirmasi pickup.
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <a
                                    href={waDirectUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-1.5 h-9 px-4 rounded-[6px] bg-[#15803D] hover:bg-[#166534] text-white text-[13px] font-semibold transition-colors"
                                >
                                    <MessageCircle className="w-4 h-4" />
                                    <span>Chat Admin Sekarang</span>
                                </a>

                                <a
                                    href={mapsUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center justify-center gap-1.5 h-9 px-3 rounded-[6px] bg-white hover:bg-[#F8F9FA] border border-[#E5E7EB] text-[#1F2937] text-[12px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D00]"
                                >
                                    <MapPin className="w-3.5 h-3.5 text-brand-orange" />
                                    <span>Buka Maps</span>
                                </a>
                            </div>
                        </div>

                        {/* Structured Key-Value Operational Matrix */}
                        <div className="bg-white border border-[#E5E7EB] rounded-[8px] overflow-hidden">
                            <div className="px-4 py-2.5 bg-[#F8F9FA] border-b border-[#E5E7EB] flex items-center justify-between">
                                <h2 className="text-[12px] font-bold uppercase tracking-wider text-[#111827]">
                                    Matriks Layanan &amp; Operasional
                                </h2>
                                <span className="text-[11px] font-medium text-[#4B5563] tabular-nums">
                                    WIB (UTC+7)
                                </span>
                            </div>

                            <dl className="divide-y divide-[#E5E7EB]">
                                <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline">
                                    <dt className="sm:col-span-4 text-[12px] font-semibold text-[#374151]">
                                        Alur Booking Cepat
                                    </dt>
                                    <dd className="sm:col-span-8">
                                        <div className="flex flex-wrap items-center gap-2">
                                            {BOOKING_STEPS.map((item) => (
                                                <span
                                                    key={item.step}
                                                    className="inline-flex items-center gap-1.5 text-[12px] text-[#111827] bg-[#F8F9FA] border border-[#E5E7EB] px-2.5 py-1 rounded-[6px]"
                                                >
                                                    <span className="text-[11px] font-bold text-[#C23B00] tabular-nums">
                                                        {item.step}
                                                    </span>
                                                    <span>{item.label}</span>
                                                </span>
                                            ))}
                                        </div>
                                    </dd>
                                </div>

                                <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline">
                                    <dt className="sm:col-span-4 text-[12px] font-semibold text-[#374151]">
                                        Instagram Resmi
                                    </dt>
                                    <dd className="sm:col-span-8 space-y-0.5">
                                        <a
                                            href="https://instagram.com/alorentcamera"
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex items-center gap-1 text-[13px] font-semibold text-[#111827] hover:text-[#C23B00] transition-colors"
                                        >
                                            <span>@alorentcamera</span>
                                            <ExternalLink className="w-3.5 h-3.5 text-[#4B5563]" />
                                        </a>
                                        <p className="text-[12px] text-[#4B5563]">
                                            Update unit terbaru, paket bundling sewa, dan showcase produksi.
                                        </p>
                                    </dd>
                                </div>

                                <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline">
                                    <dt className="sm:col-span-4 text-[12px] font-semibold text-[#374151]">
                                        Jam Operasional
                                    </dt>
                                    <dd className="sm:col-span-8 space-y-0.5">
                                        <div className="text-[13px] font-semibold text-[#111827] tabular-nums">
                                            Setiap Hari · 08.00–21.00 WIB
                                        </div>
                                        <p className="text-[12px] text-[#4B5563]">
                                            Layanan pickup, return, dan QC sensor berlangsung di jam operasional.
                                        </p>
                                    </dd>
                                </div>

                                <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline">
                                    <dt className="sm:col-span-4 text-[12px] font-semibold text-[#374151]">
                                        Lokasi &amp; Pickup
                                    </dt>
                                    <dd className="sm:col-span-8 space-y-1">
                                        <div className="flex flex-wrap items-center gap-2.5">
                                            <span className="text-[13px] font-semibold text-[#111827]">
                                                {props?.site?.businessAddress || 'Studio Alorent Camera'}
                                            </span>
                                            <a
                                                href={mapsUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="inline-flex items-center gap-1 text-[12px] font-semibold text-[#C23B00] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D00]"
                                            >
                                                <MapPin className="w-3.5 h-3.5" />
                                                <span>Buka Google Maps</span>
                                                <ExternalLink className="w-3 h-3" />
                                            </a>
                                        </div>
                                        <p className="text-[12px] text-[#4B5563] tabular-nums">
                                            Alamat detail &amp; titik Maps akan diperbarui; batas konfirmasi same-day pickup pukul 19.00 WIB.
                                        </p>
                                    </dd>
                                </div>

                                <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline">
                                    <dt className="sm:col-span-4 text-[12px] font-semibold text-[#374151]">
                                        Eskalasi On-Set / Kendala
                                    </dt>
                                    <dd className="sm:col-span-8 space-y-0.5">
                                        <div className="text-[13px] font-semibold text-[#111827]">
                                            Prioritas Panggilan WA (Unit Aktif)
                                        </div>
                                        <p className="text-[12px] text-[#4B5563]">
                                            Jalur cepat khusus penyewa yang sedang dalam masa sewa jika terjadi kendala teknis di lokasi.
                                        </p>
                                    </dd>
                                </div>
                            </dl>
                        </div>
                    </section>

                    {/* Right Column (5 cols): Quick Inquiry / Prefilled WA Builder */}
                    <section className="lg:col-span-5" aria-label="Quick Inquiry WhatsApp Builder">
                        <form
                            onSubmit={handleSubmitInquiry}
                            className="bg-white border border-[#E5E7EB] rounded-[8px] p-4 space-y-3.5"
                        >
                            <div className="pb-2.5 border-b border-[#E5E7EB]">
                                <h2 className="text-[14px] font-bold text-[#111827]">
                                    Quick Inquiry · Prefilled WA Builder
                                </h2>
                                <p className="text-[12px] text-[#4B5563] mt-0.5">
                                    Pilih keperluan &amp; isi ringkas agar admin langsung membalas status stok.
                                </p>
                            </div>

                            <div className="space-y-3">
                                {formError && (
                                    <div
                                        role="alert"
                                        className="px-3 py-2 rounded-[6px] bg-[#FEF2F2] border border-[#FECACA] text-[12px] font-medium text-[#DC2626]"
                                    >
                                        {formError}
                                    </div>
                                )}

                                <div>
                                    <span className="block text-[12px] font-semibold text-[#1F2937] mb-1.5">
                                        Keperluan
                                    </span>
                                    <div className="grid grid-cols-2 gap-1.5">
                                        {INQUIRY_PURPOSES.map((item) => (
                                            <button
                                                key={item}
                                                type="button"
                                                onClick={() => setPurpose(item)}
                                                className={`h-8 px-2.5 rounded-[6px] text-[12px] font-semibold transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FF4D00] ${
                                                    purpose === item
                                                        ? 'bg-brand-orange text-white'
                                                        : 'bg-white border border-[#E5E7EB] text-[#374151] hover:border-brand-orange'
                                                }`}
                                            >
                                                {item}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label
                                            htmlFor="wa-sender-name"
                                            className="block text-[12px] font-semibold text-[#1F2937] mb-1"
                                        >
                                            Nama / Production House *
                                        </label>
                                        <input
                                            id="wa-sender-name"
                                            type="text"
                                            value={senderName}
                                            onChange={(e) => {
                                                setSenderName(e.target.value);
                                                if (formError) setFormError('');
                                            }}
                                            placeholder="Raka / Studio Visual"
                                            className="w-full h-9 px-3 rounded-[6px] border border-[#E5E7EB] bg-white text-[13px] text-[#111827] placeholder:text-[#6B7280] focus:outline-none focus:border-[#111827]"
                                        />
                                    </div>

                                    <div>
                                        <label
                                            htmlFor="wa-schedule"
                                            className="block text-[12px] font-semibold text-[#1F2937] mb-1"
                                        >
                                            Tanggal &amp; Durasi *
                                        </label>
                                        <input
                                            id="wa-schedule"
                                            type="text"
                                            value={schedule}
                                            onChange={(e) => {
                                                setSchedule(e.target.value);
                                                if (formError) setFormError('');
                                            }}
                                            placeholder="24–26 Des · 3 Hari"
                                            className="w-full h-9 px-3 rounded-[6px] border border-[#E5E7EB] bg-white text-[13px] text-[#111827] placeholder:text-[#6B7280] tabular-nums focus:outline-none focus:border-[#111827]"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label
                                        htmlFor="wa-notes"
                                        className="block text-[12px] font-semibold text-[#1F2937] mb-1"
                                    >
                                        Catatan Singkat *
                                    </label>
                                    <textarea
                                        id="wa-notes"
                                        rows={2}
                                        value={notes}
                                        onChange={(e) => {
                                            setNotes(e.target.value);
                                            if (formError) setFormError('');
                                        }}
                                        placeholder="Unit yang dicari, kebutuhan lensa/lighting, atau jam pickup..."
                                        className="w-full px-3 py-2 rounded-[6px] border border-[#E5E7EB] bg-white text-[13px] text-[#111827] placeholder:text-[#6B7280] resize-none focus:outline-none focus:border-[#111827]"
                                    />
                                </div>
                            </div>

                            {/* Live Compact WA Message Preview */}
                            <div className="space-y-1">
                                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#4B5563]">
                                    Pratinjau Pesan WhatsApp
                                </div>
                                <div className="border-l-2 border-[#16A34A] bg-[#F8F9FA] px-3 py-2 rounded-r-[6px] text-[12px] leading-relaxed text-[#1F2937] whitespace-pre-line tabular-nums">
                                    {waPreviewMessage}
                                </div>
                            </div>

                            <button
                                type="submit"
                                className="w-full h-10 px-4 rounded-[6px] bg-[#15803D] hover:bg-[#166534] text-white text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                            >
                                <MessageCircle className="w-4 h-4" />
                                <span>Buka di WhatsApp</span>
                            </button>
                        </form>
                    </section>
                </div>
            </div>
        </PortalLayout>
    );
}
