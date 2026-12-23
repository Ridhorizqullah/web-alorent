import { Head, usePage } from '@inertiajs/react';
import { Camera, Clock, MapPin, MessageCircle } from 'lucide-react';
import PortalLayout from '../Components/PortalLayout';
import { normalizeWaPhone } from '../lib/format';

export default function KontakAdmin() {
    const { props } = usePage();
    const waNumber = normalizeWaPhone(props?.site?.whatsappNumber || '6281234567890');
    const waUrl = `https://wa.me/${waNumber}?text=${encodeURIComponent(
        'Halo Admin Alorent, saya ingin konsultasi mengenai penyewaan alat.'
    )}`;

    return (
        <PortalLayout>
            <Head title="Kontak Admin" />

            <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#CA4C12]">Layanan Pelanggan</p>
                    <h1 className="text-3xl font-bold tracking-tight text-[#3A4950] mt-1">Kontak Admin Alorent</h1>
                    <p className="text-sm text-[#3A4950]/75 mt-2">
                        Hubungi Admin WhatsApp Business kami untuk cek ketersediaan jadwal, konsultasi gear, atau
                        konfirmasi pengambilan unit.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white border border-[#E1DAD0] rounded-lg p-6 space-y-3">
                        <MessageCircle className="w-6 h-6 text-[#16A34A]" />
                        <h2 className="text-base font-bold text-[#3A4950]">WhatsApp Business Admin</h2>
                        <p className="text-sm text-[#3A4950]/80 tabular-nums">+{waNumber}</p>
                        <a
                            href={waUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 h-10 px-4 rounded-md bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-semibold"
                        >
                            Chat Admin Sekarang
                        </a>
                    </div>

                    <div className="bg-white border border-[#E1DAD0] rounded-lg p-6 space-y-3">
                        <Camera className="w-6 h-6 text-[#CA4C12]" />
                        <h2 className="text-base font-bold text-[#3A4950]">Instagram Resmi</h2>
                        <p className="text-sm text-[#3A4950]/80">@alorentcamera</p>
                        <p className="text-xs text-[#3A4950]/65">
                            Info update unit terbaru, promo paket, dan dokumentasi produksi.
                        </p>
                    </div>

                    <div className="bg-white border border-[#E1DAD0] rounded-lg p-6 space-y-2">
                        <Clock className="w-6 h-6 text-[#3A4950]" />
                        <h2 className="text-base font-bold text-[#3A4950]">Jam Operasional</h2>
                        <p className="text-sm text-[#3A4950]/80">Setiap Hari: 08.00 – 21.00 WIB</p>
                    </div>

                    <div className="bg-white border border-[#E1DAD0] rounded-lg p-6 space-y-2">
                        <MapPin className="w-6 h-6 text-[#3A4950]" />
                        <h2 className="text-base font-bold text-[#3A4950]">Pickup &amp; Pengembalian</h2>
                        <p className="text-sm text-[#3A4950]/80">Studio Alorent Camera (Alamat dikirim via WA)</p>
                    </div>
                </div>
            </div>
        </PortalLayout>
    );
}
