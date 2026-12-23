import { Head, Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';
import PortalAuthShell from '../../Components/PortalAuthShell';

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        phone: '',
        social_media: '',
        password: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/portal/register');
    };

    const inputClass =
        'w-full h-11 px-3.5 text-sm rounded-lg border border-brand-pastel dark:border-brand-black bg-white dark:bg-[#273238] text-brand-black dark:text-brand-white placeholder:text-brand-black/45 dark:placeholder:text-brand-pastel/45 focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange';

    return (
        <PortalAuthShell>
            <Head title="Buat Akun Baru" />

            <div className="space-y-5">
                <div className="space-y-1.5">
                    <h2 className="text-2xl font-bold tracking-tight text-brand-black dark:text-brand-white">
                        Buat akun baru
                    </h2>
                    <p className="text-xs text-brand-black/70 dark:text-brand-pastel/75 leading-relaxed">
                        Daftar gratis. Setelah admin memverifikasi, order langsung &amp; draft aktif; sementara bisa
                        WhatsApp + CS.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3.5">
                    <div>
                        <label className="block text-xs font-semibold text-brand-black dark:text-brand-white mb-1">
                            Nama lengkap
                        </label>
                        <input
                            type="text"
                            required
                            autoFocus
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            placeholder="Nama sesuai KTP"
                            className={inputClass}
                        />
                        {errors.name && <p className="text-xs text-[#DC2626] mt-1">{errors.name}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-brand-black dark:text-brand-white mb-1">
                            Email
                        </label>
                        <input
                            type="email"
                            required
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="nama@email.com"
                            className={inputClass}
                        />
                        {errors.email && <p className="text-xs text-[#DC2626] mt-1">{errors.email}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-brand-black dark:text-brand-white mb-1">
                            No. HP / WhatsApp <span className="font-normal text-brand-black/50 dark:text-brand-pastel/50">(opsional)</span>
                        </label>
                        <input
                            type="tel"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            placeholder="08xxxxxxxxxx"
                            className={inputClass}
                        />
                        {errors.phone && <p className="text-xs text-[#DC2626] mt-1">{errors.phone}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-brand-black dark:text-brand-white mb-1">
                            Akun Media Sosial <span className="font-normal text-brand-black/50 dark:text-brand-pastel/50">(opsional)</span>
                        </label>
                        <input
                            type="text"
                            value={data.social_media}
                            onChange={(e) => setData('social_media', e.target.value)}
                            placeholder="@instagram, linkedin.com/in/..."
                            className={inputClass}
                        />
                        {errors.social_media && <p className="text-xs text-[#DC2626] mt-1">{errors.social_media}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-brand-black dark:text-brand-white mb-1">
                            Password
                        </label>
                        <div className="relative">
                            <input
                                type={showPassword ? 'text' : 'password'}
                                required
                                minLength={6}
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="Minimal 6 karakter"
                                className={`${inputClass} pr-10`}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? 'Sembunyikan password' : 'Lihat password'}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-black/50 hover:text-brand-orange dark:text-brand-pastel/60 cursor-pointer"
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                        {errors.password && <p className="text-xs text-[#DC2626] mt-1">{errors.password}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full h-11 rounded-lg bg-brand-orange hover:bg-brand-orange-hover text-brand-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                    >
                        {processing ? 'Mendaftar...' : 'Daftar'}
                    </button>
                </form>

                <p className="text-center text-xs text-brand-black/70 dark:text-brand-pastel/75">
                    Sudah punya akun?{' '}
                    <Link
                        href="/portal/login"
                        className="font-semibold text-brand-orange hover:underline"
                    >
                        Masuk
                    </Link>
                </p>
            </div>
        </PortalAuthShell>
    );
}
