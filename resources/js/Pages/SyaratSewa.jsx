import { Head, Link } from '@inertiajs/react';
import { CheckCircle2, FileCheck2, ShieldAlert } from 'lucide-react';
import PortalLayout from '../Components/PortalLayout';

export default function SyaratSewa() {
    const rules = [
        {
            title: 'Identitas & Verifikasi Penyewa',
            points: [
                'Wajib melampirkan minimal 2 kartu identitas asli yang masih berlaku (KTP + SIM / KTM / Passport) saat pengambilan unit.',
                'Verifikasi data penyewa dilakukan oleh Admin melalui WhatsApp sebelum jadwal pengambilan.',
            ],
        },
        {
            title: 'Hitungan Durasi & Pengembalian',
            points: [
                'Tarif sewa dihitung per hari (24 jam sejak waktu serah terima unit).',
                'Keterlambatan pengembalian tanpa konfirmasi sebelumnya dikenakan biaya tambahan sesuai tarif harian.',
            ],
        },
        {
            title: 'Keamanan & Kondisi Unit',
            points: [
                'Seluruh unit dicek kebersihan sensor, lensa, baterai, dan kelengkapannya bersama penyewa saat pickup.',
                'Kerusakan akibat kelalaian penggunaan atau kehilangan menjadi tanggung jawab penyewa sesuai kesepakatan sewa.',
            ],
        },
    ];

    return (
        <PortalLayout>
            <Head title="Syarat & Ketentuan Sewa" />

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#CA4C12]">
                        Prosedur &amp; Ketentuan
                    </p>
                    <h1 className="text-3xl font-bold tracking-tight text-[#3A4950] mt-1">
                        Syarat &amp; Ketentuan Sewa Alorent
                    </h1>
                    <p className="text-sm text-[#3A4950]/75 mt-2">
                        Ketentuan ringkas agar proses booking, pengambilan, dan pengembalian alat berjalan lancar.
                    </p>
                </div>

                <div className="space-y-4">
                    {rules.map((section, idx) => (
                        <div key={idx} className="bg-white border border-[#E1DAD0] rounded-lg p-6 space-y-3">
                            <div className="flex items-center gap-2.5">
                                {idx === 0 ? (
                                    <FileCheck2 className="w-5 h-5 text-[#CA4C12]" />
                                ) : idx === 1 ? (
                                    <CheckCircle2 className="w-5 h-5 text-[#CA4C12]" />
                                ) : (
                                    <ShieldAlert className="w-5 h-5 text-[#CA4C12]" />
                                )}
                                <h2 className="text-base font-bold text-[#3A4950]">{section.title}</h2>
                            </div>
                            <ul className="space-y-2 text-sm text-[#3A4950]/85 list-disc pl-5">
                                {section.points.map((pt, pIdx) => (
                                    <li key={pIdx}>{pt}</li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <div className="bg-[#E1DAD0]/35 border border-[#E1DAD0] rounded-lg p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <h3 className="text-sm font-bold text-[#3A4950]">Siap memilih perlengkapan?</h3>
                        <p className="text-xs text-[#3A4950]/75 mt-0.5">
                            Buka katalog untuk melihat daftar unit yang tersedia hari ini.
                        </p>
                    </div>
                    <Link
                        href="/catalog"
                        className="inline-flex items-center justify-center h-10 px-5 rounded-md bg-[#CA4C12] hover:bg-[#B03F0D] text-[#FAFAF9] text-sm font-semibold shrink-0"
                    >
                        Lihat Katalog Alat
                    </Link>
                </div>
            </div>
        </PortalLayout>
    );
}
