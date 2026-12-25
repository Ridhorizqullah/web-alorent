import { router, useForm } from '@inertiajs/react';
import { Plus, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import AdminLayout from '../../Layouts/AdminLayout';

export default function Promotions({ promotions = [], stats = {} }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);

    const form = useForm({
        title: '',
        subtitle: '',
        placement: 'both',
        media_type: 'image',
        cta_label: 'Lihat Katalog',
        cta_url: '/catalog',
        sort_order: 0,
        is_active: true,
        starts_at: '',
        ends_at: '',
        media: null,
    });

    const openCreate = () => {
        setEditing(null);
        form.reset();
        setModalOpen(true);
    };

    const openEdit = (promo) => {
        setEditing(promo);
        form.setData({
            title: promo.title || '',
            subtitle: promo.subtitle || '',
            placement: promo.placement || 'both',
            media_type: promo.media_type || 'image',
            cta_label: promo.cta_label || '',
            cta_url: promo.cta_url || '',
            sort_order: promo.sort_order ?? 0,
            is_active: Boolean(promo.is_active),
            starts_at: promo.starts_at || '',
            ends_at: promo.ends_at || '',
            media: null,
        });
        setModalOpen(true);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const url = editing ? `/admin/promotions/${editing.id}` : '/admin/promotions';
        form.post(url, {
            forceFormData: true,
            onSuccess: () => setModalOpen(false),
        });
    };

    return (
        <AdminLayout title="Panel Promosi — Panel Admin" active="promotions" stats={stats}>
            <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h2 className="text-base font-bold text-brand-black">Panel Promosi Beranda &amp; Katalog</h2>
                        <p className="text-xs text-brand-black/65">
                            Atur slide banner promo (gambar/video) yang tampil di halaman Beranda dan Katalog Alat.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={openCreate}
                        className="inline-flex items-center gap-1.5 h-10 px-4 rounded-md bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-semibold cursor-pointer"
                    >
                        <Plus className="w-4 h-4" /> Tambah Banner Promosi
                    </button>
                </div>

                <div className="bg-white border border-brand-pastel rounded-lg overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="bg-brand-white border-b border-brand-pastel text-[11px] font-bold uppercase tracking-wider text-brand-black/70">
                                <th className="py-3 px-4">Banner</th>
                                <th className="py-3 px-4">Penempatan</th>
                                <th className="py-3 px-4">Periode</th>
                                <th className="py-3 px-4">Status</th>
                                <th className="py-3 px-4 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-brand-pastel text-sm">
                            {promotions.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="py-10 text-center text-xs text-brand-black/65">
                                        Belum ada banner promosi custom. Beranda &amp; Katalog menampilkan unit unggulan.
                                    </td>
                                </tr>
                            ) : (
                                promotions.map((p) => (
                                    <tr key={p.id}>
                                        <td className="py-3 px-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-16 h-10 rounded bg-brand-white border border-brand-pastel overflow-hidden shrink-0 flex items-center justify-center">
                                                    {p.media_type === 'video' ? (
                                                        <span className="text-[10px] font-bold">VIDEO</span>
                                                    ) : (
                                                        <img src={p.media_path} alt={p.title} className="w-full h-full object-cover" />
                                                    )}
                                                </div>
                                                <div>
                                                    <div className="font-semibold text-xs">{p.title}</div>
                                                    <div className="text-[11px] text-brand-black/65">{p.subtitle || '-'}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="py-3 px-4 text-xs font-semibold uppercase">{p.placement}</td>
                                        <td className="py-3 px-4 text-xs tabular-nums">
                                            {p.starts_at || 'Sekarang'} – {p.ends_at || 'Selamanya'}
                                        </td>
                                        <td className="py-3 px-4">
                                            <button
                                                type="button"
                                                onClick={() => router.patch(`/admin/promotions/${p.id}/toggle`)}
                                                className={`px-2.5 py-1 rounded text-xs font-semibold cursor-pointer ${
                                                    p.is_active
                                                        ? 'bg-[#ECFDF5] text-[#059669]'
                                                        : 'bg-[#F3F4F6] text-[#4B5563]'
                                                }`}
                                            >
                                                {p.is_active ? 'Aktif' : 'Nonaktif'}
                                            </button>
                                        </td>
                                        <td className="py-3 px-4 text-right space-x-2">
                                            <button
                                                type="button"
                                                onClick={() => openEdit(p)}
                                                className="px-2.5 py-1 rounded border border-brand-pastel text-xs font-semibold hover:border-brand-orange cursor-pointer"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (confirm(`Hapus banner ${p.title}?`)) {
                                                        router.delete(`/admin/promotions/${p.id}`);
                                                    }
                                                }}
                                                className="p-1.5 rounded text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer align-middle"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" />
                                            </button>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {modalOpen && (
                <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
                    <form
                        onSubmit={handleSubmit}
                        className="bg-white border border-brand-pastel rounded-lg w-full max-w-lg p-6 space-y-4 max-h-[90vh] overflow-y-auto"
                    >
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-bold">{editing ? 'Edit Banner Promosi' : 'Tambah Banner Promosi'}</h3>
                            <button type="button" onClick={() => setModalOpen(false)} className="cursor-pointer">
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {Object.keys(form.errors).length > 0 && (
                            <div className="p-2.5 rounded bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#DC2626]">
                                {Object.values(form.errors)[0]}
                            </div>
                        )}

                        <div>
                            <label className="block text-xs font-semibold mb-1">Judul Promo *</label>
                            <input
                                type="text"
                                required
                                value={form.data.title}
                                onChange={(e) => form.setData('title', e.target.value)}
                                className="w-full h-9 px-2.5 text-sm border border-brand-pastel rounded"
                            />
                        </div>

                        <div>
                            <label className="block text-xs font-semibold mb-1">Subjudul</label>
                            <input
                                type="text"
                                value={form.data.subtitle}
                                onChange={(e) => form.setData('subtitle', e.target.value)}
                                className="w-full h-9 px-2.5 text-sm border border-brand-pastel rounded"
                            />
                        </div>

                        <div className="grid grid-cols-3 gap-3">
                            <div>
                                <label className="block text-xs font-semibold mb-1">Penempatan</label>
                                <select
                                    value={form.data.placement}
                                    onChange={(e) => form.setData('placement', e.target.value)}
                                    className="w-full h-9 px-2 text-xs border border-brand-pastel rounded"
                                >
                                    <option value="both">Beranda &amp; Katalog</option>
                                    <option value="beranda">Beranda Saja</option>
                                    <option value="catalog">Katalog Saja</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Tipe Media</label>
                                <select
                                    value={form.data.media_type}
                                    onChange={(e) => form.setData('media_type', e.target.value)}
                                    className="w-full h-9 px-2 text-xs border border-brand-pastel rounded"
                                >
                                    <option value="image">Gambar</option>
                                    <option value="video">Video MP4/WebM</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Urutan</label>
                                <input
                                    type="number"
                                    min={0}
                                    value={form.data.sort_order}
                                    onChange={(e) => form.setData('sort_order', e.target.value)}
                                    className="w-full h-9 px-2.5 text-sm border border-brand-pastel rounded"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold mb-1">Teks Tombol CTA</label>
                                <input
                                    type="text"
                                    value={form.data.cta_label}
                                    onChange={(e) => form.setData('cta_label', e.target.value)}
                                    className="w-full h-9 px-2.5 text-sm border border-brand-pastel rounded"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">URL Tujuan</label>
                                <input
                                    type="text"
                                    value={form.data.cta_url}
                                    onChange={(e) => form.setData('cta_url', e.target.value)}
                                    className="w-full h-9 px-2.5 text-sm border border-brand-pastel rounded"
                                />
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-xs font-semibold mb-1">Mulai Tayang</label>
                                <input
                                    type="date"
                                    value={form.data.starts_at}
                                    onChange={(e) => form.setData('starts_at', e.target.value)}
                                    className="w-full h-9 px-2.5 text-sm border border-brand-pastel rounded"
                                />
                            </div>
                            <div>
                                <label className="block text-xs font-semibold mb-1">Berakhir</label>
                                <input
                                    type="date"
                                    value={form.data.ends_at}
                                    onChange={(e) => form.setData('ends_at', e.target.value)}
                                    className="w-full h-9 px-2.5 text-sm border border-brand-pastel rounded"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold mb-1">
                                Upload Media {editing ? '(opsional)' : '*'}
                            </label>
                            <input
                                type="file"
                                required={!editing}
                                accept="image/*,video/mp4,video/webm"
                                onChange={(e) => form.setData('media', e.target.files[0])}
                                className="text-xs"
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setModalOpen(false)}
                                className="h-9 px-4 rounded border border-brand-pastel text-xs font-semibold cursor-pointer"
                            >
                                Batal
                            </button>
                            <button
                                type="submit"
                                disabled={form.processing}
                                className="h-9 px-4 rounded bg-brand-orange text-white text-xs font-semibold cursor-pointer"
                            >
                                {form.processing ? 'Menyimpan...' : 'Simpan'}
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </AdminLayout>
    );
}
