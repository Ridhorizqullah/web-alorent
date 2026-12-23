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
        'w-full h-11 px-3.5 text-sm rounded-lg border border-[#E1DAD0] dark:border-[#3A4950] bg-white dark:bg-[#273238] text-[#3A4950] dark:text-[#FAFAF9] placeholder:text-[#3A4950]/45 dark:placeholder:text-[#E1DAD0]/45 focus:outline-none focus:border-[#CA4C12] focus:ring-1 focus:ring-[#CA4C12]';

    return (
        <PortalAuthShell>
            <Head title="Buat Akun Baru" />

            <div className="space-y-5">
                <div className="space-y-1.5">
                    <h2 className="text-2xl font-bold tracking-tight text-[#3A4950] dark:text-[#FAFAF9]">
                        Buat akun baru
                    </h2>
                    <p className="text-xs text-[#3A4950]/70 dark:text-[#E1DAD0]/75 leading-relaxed">
                        Daftar gratis. Setelah admin memverifikasi, order langsung &amp; draft aktif; sementara bisa
                        WhatsApp + CS.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-3.5">
                    <div>
                        <label className="block text-xs font-semibold text-[#3A4950] dark:text-[#FAFAF9] mb-1">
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
                        <label className="block text-xs font-semibold text-[#3A4950] dark:text-[#FAFAF9] mb-1">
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
                        <label className="block text-xs font-semibold text-[#3A4950] dark:text-[#FAFAF9] mb-1">
                            No. HP / WhatsApp <span className="font-normal text-[#3A4950]/50 dark:text-[#E1DAD0]/50">(opsional)</span>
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
                        <label className="block text-xs font-semibold text-[#3A4950] dark:text-[#FAFAF9] mb-1">
                            Akun Media Sosial <span className="font-normal text-[#3A4950]/50 dark:text-[#E1DAD0]/50">(opsional)</span>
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
                        <label className="block text-xs font-semibold text-[#3A4950] dark:text-[#FAFAF9] mb-1">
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
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#3A4950]/50 hover:text-[#CA4C12] dark:text-[#E1DAD0]/60 cursor-pointer"
                            >
                                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                            </button>
                        </div>
                        {errors.password && <p className="text-xs text-[#DC2626] mt-1">{errors.password}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full h-11 rounded-lg bg-[#CA4C12] hover:bg-[#B03F0D] text-[#FAFAF9] text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                    >
                        {processing ? 'Mendaftar...' : 'Daftar'}
                    </button>
                </form>

                <p className="text-center text-xs text-[#3A4950]/70 dark:text-[#E1DAD0]/75">
                    Sudah punya akun?{' '}
                    <Link
                        href="/portal/login"
                        className="font-semibold text-[#CA4C12] hover:underline"
                    >
                        Masuk
                    </Link>
                </p>
            </div>
        </PortalAuthShell>
    );
}
