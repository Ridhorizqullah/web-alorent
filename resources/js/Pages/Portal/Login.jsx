import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Eye, EyeOff, User } from 'lucide-react';
import { useState } from 'react';
import PortalAuthShell from '../../Components/PortalAuthShell';

export default function Login() {
    const { props } = usePage();
    const status = props?.flash?.status;
    const [showPassword, setShowPassword] = useState(false);
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/portal/login');
    };

    const inputClass =
        'w-full h-11 px-3.5 text-sm rounded-lg border border-brand-pastel dark:border-brand-black bg-white dark:bg-[#273238] text-brand-black dark:text-brand-white placeholder:text-brand-black/45 dark:placeholder:text-brand-pastel/45 focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange';

    return (
        <PortalAuthShell>
            <Head title="Masuk ke Akun" />

            <div className="space-y-6">
                <div className="space-y-1.5">
                    <h2 className="text-2xl font-bold tracking-tight text-brand-black dark:text-brand-white">
                        Masuk ke akun kamu
                    </h2>
                    <p className="text-xs text-brand-black/70 dark:text-brand-pastel/75 leading-relaxed">
                        Selamat datang kembali. Masukkan email dan password untuk melanjutkan.
                    </p>
                </div>

                {status && (
                    <div className="p-3.5 rounded-lg bg-[#ECFDF5] border border-[#059669]/30 text-xs font-medium text-[#065F46]">
                        {status}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-brand-black dark:text-brand-white mb-1.5">
                            Email
                        </label>
                        <div className="relative">
                            <User className="w-4 h-4 text-brand-black/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                                type="email"
                                required
                                autoFocus
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="nama@email.com"
                                className={`${inputClass} pl-10`}
                            />
                        </div>
                        {errors.email && <p className="text-xs text-[#DC2626] mt-1">{errors.email}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-brand-black dark:text-brand-white mb-1.5">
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
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-black/50 hover:text-brand-orange dark:text-brand-pastel/60 cursor-pointer"
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                        {errors.password && <p className="text-xs text-[#DC2626] mt-1">{errors.password}</p>}

                        <div className="mt-2 text-right">
                            <Link
                                href="/portal/forgot-password"
                                className="text-xs font-semibold text-brand-orange hover:underline"
                            >
                                Lupa password?
                            </Link>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full h-11 rounded-lg bg-brand-orange hover:bg-brand-orange-hover text-brand-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                    >
                        {processing ? 'Memproses...' : 'Masuk'}
                    </button>
                </form>

                <p className="text-center text-xs text-brand-black/70 dark:text-brand-pastel/75">
                    Belum punya akun?{' '}
                    <Link
                        href="/portal/register"
                        className="font-semibold text-brand-orange hover:underline"
                    >
                        Daftar sekarang
                    </Link>
                </p>
            </div>
        </PortalAuthShell>
    );
}
