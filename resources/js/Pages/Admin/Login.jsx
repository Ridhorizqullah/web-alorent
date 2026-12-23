import { Head, Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import PortalAuthShell from '../../Components/PortalAuthShell';

export default function Login() {
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/login');
    };

    const inputClass =
        'w-full h-11 px-3.5 text-sm rounded-lg border border-brand-pastel bg-white text-brand-black placeholder:text-brand-black/45 focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange';

    return (
        <PortalAuthShell>
            <Head title="Login Admin" />

            <div className="space-y-6">
                <div className="space-y-1.5">
                    <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-brand-orange/15 text-brand-orange">
                        Admin Portal
                    </span>
                    <h2 className="text-2xl font-bold tracking-tight text-brand-black">
                        Masuk ke Panel Admin
                    </h2>
                    <p className="text-xs text-brand-black/70 leading-relaxed">
                        Kelola katalog peralatan, status ketersediaan unit, dan riwayat pesanan WhatsApp.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-brand-black mb-1.5">
                            Email Admin
                        </label>
                        <input
                            type="email"
                            required
                            autoFocus
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="admin@alorent.store"
                            className={inputClass}
                        />
                        {errors.email && <p className="text-xs text-[#DC2626] mt-1">{errors.email}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-brand-black mb-1.5">
                            Password
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                required
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="Masukkan password"
                                className={`${inputClass} pr-10`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-black/50 hover:text-brand-orange cursor-pointer"
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full h-11 rounded-lg bg-brand-orange hover:bg-brand-orange-hover text-brand-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                    >
                        {processing ? 'Memproses...' : 'Masuk ke Admin'}
                    </button>
                </form>

                <p className="text-center text-xs text-brand-black/70">
                    Bukan admin?{' '}
                    <Link href="/portal/login" className="font-semibold text-brand-orange hover:underline">
                        Masuk sebagai penyewa
                    </Link>
                </p>
            </div>
        </PortalAuthShell>
    );
}
