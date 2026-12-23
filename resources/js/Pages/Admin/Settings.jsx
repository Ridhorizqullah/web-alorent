import { useForm } from '@inertiajs/react';
import { useEffect, useState } from 'react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Settings({ settings = {}, stats = {} }) {
    const currentWa = (settings.whatsapp_number || '628139498943').trim();
    const currentName = (settings.business_name || 'Alorent Camera & Equipment Rental').trim();
    const currentAddress = (settings.business_address || '').trim();

    const [noChangeAlert, setNoChangeAlert] = useState(null);
    const [isFading, setIsFading] = useState(false);
    const settingsForm = useForm({
        whatsapp_number: currentWa,
        business_name: currentName,
        business_address: currentAddress,
    });

    useEffect(() => {
        if (!noChangeAlert?.message) return;

        setIsFading(false);
        const fadeTimer = window.setTimeout(() => setIsFading(true), 3200);
        const hideTimer = window.setTimeout(() => setNoChangeAlert(null), 3500);

        return () => {
            window.clearTimeout(fadeTimer);
            window.clearTimeout(hideTimer);
        };
    }, [noChangeAlert?.key]);

    const handleSubmit = (e) => {
        e.preventDefault();

        const hasChanged =
            settingsForm.data.whatsapp_number.trim() !== currentWa ||
            settingsForm.data.business_name.trim() !== currentName ||
            settingsForm.data.business_address.trim() !== currentAddress;

        if (!hasChanged) {
            setNoChangeAlert((prev) => ({
                message: 'Tidak ada perubahan pada pengaturan. Ubah minimal satu data sebelum menyimpan.',
                key: (prev?.key ?? 0) + 1,
            }));
            return;
        }

        setNoChangeAlert(null);
        settingsForm.post('/admin/settings', { preserveScroll: true });
    };

    return (
        <AdminLayout title="Pengaturan WA — Panel Admin" active="settings" stats={stats}>
            <form
                onSubmit={handleSubmit}
                className="bg-white border border-brand-pastel rounded-lg p-6 max-w-xl space-y-4"
            >
                <h2 className="text-base font-bold text-brand-black">Pengaturan WhatsApp Business</h2>
                {noChangeAlert?.message && (
                    <div
                        role="alert"
                        className={`p-3 rounded-md bg-[#FFFBEB] border border-[#FDE68A] text-xs font-medium text-[#B45309] transition-all duration-300 ${
                            isFading ? 'opacity-0 -translate-y-1' : 'opacity-100 translate-y-0'
                        }`}
                    >
                        {noChangeAlert.message}
                    </div>
                )}
                {Object.keys(settingsForm.errors).length > 0 && (
                    <div className="p-3 rounded-md bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]">
                        {Object.values(settingsForm.errors)[0]}
                    </div>
                )}
                <div>
                    <label className="block text-xs font-semibold mb-1">Nomor WA Admin (Format 628...)</label>
                    <input
                        type="text"
                        required
                        value={settingsForm.data.whatsapp_number}
                        onChange={(e) => {
                            settingsForm.setData('whatsapp_number', e.target.value);
                            if (noChangeAlert) setNoChangeAlert(null);
                        }}
                        className="w-full h-10 px-3 text-sm bg-brand-white border border-brand-pastel rounded-md"
                    />
                </div>
                <div>
                    <label className="block text-xs font-semibold mb-1">Nama Bisnis</label>
                    <input
                        type="text"
                        required
                        value={settingsForm.data.business_name}
                        onChange={(e) => {
                            settingsForm.setData('business_name', e.target.value);
                            if (noChangeAlert) setNoChangeAlert(null);
                        }}
                        className="w-full h-10 px-3 text-sm bg-brand-white border border-brand-pastel rounded-md"
                    />
                </div>
                <div>
                    <label className="block text-xs font-semibold mb-1">Alamat Studio</label>
                    <input
                        type="text"
                        value={settingsForm.data.business_address}
                        onChange={(e) => {
                            settingsForm.setData('business_address', e.target.value);
                            if (noChangeAlert) setNoChangeAlert(null);
                        }}
                        className="w-full h-10 px-3 text-sm bg-brand-white border border-brand-pastel rounded-md"
                    />
                </div>
                <button
                    type="submit"
                    disabled={settingsForm.processing}
                    className="h-10 px-5 rounded-md bg-brand-orange hover:bg-brand-orange-hover text-white text-sm font-semibold cursor-pointer"
                >
                    Simpan Pengaturan
                </button>
            </form>
        </AdminLayout>
    );
}
