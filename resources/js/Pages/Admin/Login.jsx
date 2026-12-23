import { Head, Link, useForm } from '@inertiajs/react';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <div className="min-h-screen bg-[#FAFAF9] flex flex-col items-center justify-center px-4">
            <Head title="Login Admin" />

            <div className="w-full max-w-md bg-white border border-[#E1DAD0] rounded-lg p-8 space-y-6">
                <div className="space-y-2">
                    <Link href="/" className="inline-block">
                        <img
                            src="/images/logo/alorent-orange.png"
                            alt="Alorent"
                            className="h-9 w-auto object-contain"
                        />
                    </Link>
                    <h1 className="text-xl font-bold text-[#3A4950]">Login Panel Admin</h1>
                    <p className="text-xs text-[#3A4950]/70">
                        Kelola katalog peralatan, status ketersediaan, dan pesanan WhatsApp.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="block text-xs font-semibold text-[#3A4950] mb-1.5">Email Admin</label>
                        <input
                            type="email"
                            required
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            placeholder="admin@alorent.store"
                            className="w-full h-10 px-3 text-sm bg-[#FAFAF9] border border-[#E1DAD0] rounded-md focus:outline-none focus:border-[#CA4C12]"
                        />
                        {errors.email && <p className="text-xs text-[#DC2626] mt-1">{errors.email}</p>}
                    </div>

                    <div>
                        <label className="block text-xs font-semibold text-[#3A4950] mb-1.5">Password</label>
                        <input
                            type="password"
                            required
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            className="w-full h-10 px-3 text-sm bg-[#FAFAF9] border border-[#E1DAD0] rounded-md focus:outline-none focus:border-[#CA4C12]"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full h-10 rounded-md bg-[#CA4C12] hover:bg-[#B03F0D] text-[#FAFAF9] text-sm font-semibold transition-colors cursor-pointer"
                    >
                        {processing ? 'Masuk...' : 'Masuk ke Admin'}
                    </button>
                </form>

                <div className="pt-4 border-t border-[#E1DAD0] text-center">
                    <Link href="/catalog" className="text-xs font-semibold text-[#3A4950]/70 hover:text-[#CA4C12]">
                        ← Kembali ke Katalog Publik
                    </Link>
                </div>
            </div>
        </div>
    );
}
