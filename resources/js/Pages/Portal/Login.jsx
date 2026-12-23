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
        'w-full h-11 px-3.5 text-sm rounded-lg border border-[#E1DAD0] dark:border-[#3A4950] bg-white dark:bg-[#273238] text-[#3A4950] dark:text-[#FAFAF9] placeholder:text-[#3A4950]/45 dark:placeholder:text-[#E1DAD0]/45 focus:outline-none focus:border-[#CA4C12] focus:ring-1 focus:ring-[#CA4C12]';

    return (
        <PortalAuthShell>
            <Head title="Masuk ke Akun" />

            <div className="space-y-6">
                <div className="space-y-1.5">
                    <h2 className="text-2xl font-bold tracking-tight text-[#3A4950] dark:text-[#FAFAF9]">
                        Masuk ke akun kamu
                    </h2>
                    <p className="text-xs text-[#3A4950]/70 dark:text-[#E1DAD0]/75 leading-relaxed">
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
                        <label className="block text-xs font-semibold text-[#3A4950] dark:text-[#FAFAF9] mb-1.5">
                            Email
                        </label>
                        <div className="relative">
                            <User className="w-4 h-4 text-[#3A4950]/45 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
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
                        <label className="block text-xs font-semibold text-[#3A4950] dark:text-[#FAFAF9] mb-1.5">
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
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#3A4950]/50 hover:text-[#CA4C12] dark:text-[#E1DAD0]/60 cursor-pointer"
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                        {errors.password && <p className="text-xs text-[#DC2626] mt-1">{errors.password}</p>}

                        <div className="mt-2 text-right">
                            <Link
                                href="/portal/forgot-password"
                                className="text-xs font-semibold text-[#CA4C12] hover:underline"
                            >
                                Lupa password?
                            </Link>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full h-11 rounded-lg bg-[#CA4C12] hover:bg-[#B03F0D] text-[#FAFAF9] text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                    >
                        {processing ? 'Memproses...' : 'Masuk'}
                    </button>
                </form>

                <p className="text-center text-xs text-[#3A4950]/70 dark:text-[#E1DAD0]/75">
                    Belum punya akun?{' '}
                    <Link
                        href="/portal/register"
                        className="font-semibold text-[#CA4C12] hover:underline"
                    >
                        Daftar sekarang
                    </Link>
                </p>
            </div>
        </PortalAuthShell>
    );
}
