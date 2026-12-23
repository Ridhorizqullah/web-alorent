import { useForm } from '@inertiajs/react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Settings({ settings = {}, stats = {} }) {
    const settingsForm = useForm({
        whatsapp_number: settings.whatsapp_number || '628139498943',
        business_name: settings.business_name || 'Alorent Camera & Equipment Rental',
        business_address: settings.business_address || '',
    });

    return (
        <AdminLayout title="Pengaturan WA — Panel Admin" active="settings" stats={stats}>
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    settingsForm.post('/admin/settings');
                }}
                className="bg-white border border-brand-pastel rounded-lg p-6 max-w-xl space-y-4"
            >
                <h2 className="text-base font-bold text-brand-black">Pengaturan WhatsApp Business</h2>
                <div>
                    <label className="block text-xs font-semibold mb-1">Nomor WA Admin (Format 628...)</label>
                    <input
                        type="text"
                        required
                        value={settingsForm.data.whatsapp_number}
                        onChange={(e) => settingsForm.setData('whatsapp_number', e.target.value)}
                        className="w-full h-10 px-3 text-sm bg-brand-white border border-brand-pastel rounded-md"
                    />
                </div>
                <div>
                    <label className="block text-xs font-semibold mb-1">Nama Bisnis</label>
                    <input
                        type="text"
                        required
                        value={settingsForm.data.business_name}
                        onChange={(e) => settingsForm.setData('business_name', e.target.value)}
                        className="w-full h-10 px-3 text-sm bg-brand-white border border-brand-pastel rounded-md"
                    />
                </div>
                <div>
                    <label className="block text-xs font-semibold mb-1">Alamat Studio</label>
                    <input
                        type="text"
                        value={settingsForm.data.business_address}
                        onChange={(e) => settingsForm.setData('business_address', e.target.value)}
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
