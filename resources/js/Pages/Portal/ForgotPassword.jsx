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
        'w-full h-11 px-3.5 text-sm rounded-lg border border-[#E1DAD0] dark:border-[#3A4950] bg-white dark:bg-[#273238] text-[#3A4950] dark:text-[#FAFAF9] placeholder:text-[#3A4950]/45 dark:placeholder:text-[#E1DAD0]/45 focus:outline-none focus:border-[#CA4C12] focus:ring-1 focus:ring-[#CA4C12]';

    return (
        <PortalAuthShell>
            <Head title="Lupa Password" />

            <div className="space-y-6">
                <div className="space-y-1.5">
                    <h2 className="text-2xl font-bold tracking-tight text-[#3A4950] dark:text-[#FAFAF9]">
                        Lupa password?
                    </h2>
                    <p className="text-xs text-[#3A4950]/70 dark:text-[#E1DAD0]/75 leading-relaxed">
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
                        <label className="block text-xs font-semibold text-[#3A4950] dark:text-[#FAFAF9] mb-1.5">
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
                        className="w-full h-11 rounded-lg bg-[#CA4C12] hover:bg-[#B03F0D] text-[#FAFAF9] text-sm font-semibold transition-colors cursor-pointer disabled:opacity-60"
                    >
                        {processing ? 'Mengirim...' : 'Kirim Link Reset Password'}
                    </button>
                </form>

                <div className="space-y-2 text-center text-xs text-[#3A4950]/70 dark:text-[#E1DAD0]/75">
                    <p>
                        Ingat password kamu?{' '}
                        <Link href="/portal/login" className="font-semibold text-[#CA4C12] hover:underline">
                            Kembali masuk
                        </Link>
                    </p>
                    <p>
                        Butuh bantuan cepat?{' '}
                        <Link href="/kontak-admin" className="font-semibold text-[#3A4950] dark:text-[#FAFAF9] hover:underline">
                            Hubungi Admin via WhatsApp
                        </Link>
                    </p>
                </div>
            </div>
        </PortalAuthShell>
    );
}
