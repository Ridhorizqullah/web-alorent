import { Head, Link, useForm, usePage } from '@inertiajs/react';
import PortalAuthShell from '../../Components/PortalAuthShell';

export default function ForgotPassword() {
    const { props } = usePage();
    const status = props?.flash?.status;

    const { data, setData, post, processing, errors } = useForm({
        email: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/portal/forgot-password');
    };

    const inputClass =
        'w-full h-11 px-3.5 text-sm rounded-lg border border-brand-pastel dark:border-brand-black bg-white dark:bg-[#273238] text-brand-black dark:text-brand-white placeholder:text-brand-black/45 dark:placeholder:text-brand-pastel/45 focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange';

    return (
        <PortalAuthShell>
            <Head title="Lupa Password" />

            <div className="space-y-6">
                <div className="space-y-1.5">
                    <h2 className="text-2xl font-bold tracking-tight text-brand-black dark:text-brand-white">
                        Lupa password?
                    </h2>
                    <p className="text-xs text-brand-black/70 dark:text-brand-pastel/75 leading-relaxed">
                        Masukkan email yang terdaftar. Kami akan mengirimkan link untuk mengatur ulang password kamu.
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
                        <input
                            type="email"
                            required
                            autoFocus
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="nama@email.com"
                            className={inputClass}
                        />
                        {errors.email && <p className="text-xs text-[#DC2626] mt-1">{errors.email}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full h-11 rounded-lg bg-brand-orange hover:bg-brand-orange-hover text-brand-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                    >
                        {processing ? 'Mengirim...' : 'Kirim Link Reset Password'}
                    </button>
                </form>

                <div className="space-y-2 text-center text-xs text-brand-black/70 dark:text-brand-pastel/75">
                    <p>
                        Ingat password kamu?{' '}
                        <Link href="/portal/login" className="font-semibold text-brand-orange hover:underline">
                            Kembali masuk
                        </Link>
                    </p>
                    <p>
                        Butuh bantuan cepat?{' '}
                        <Link href="/kontak-admin" className="font-semibold text-brand-black dark:text-brand-white hover:underline">
                            Hubungi Admin via WhatsApp
                        </Link>
                    </p>
                </div>
            </div>
        </PortalAuthShell>
    );
}
