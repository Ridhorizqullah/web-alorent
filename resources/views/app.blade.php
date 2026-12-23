<!DOCTYPE html>
<html lang="id">
    <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="csrf-token" content="{{ csrf_token() }}" />
        <script>
            (function () {
                try {
                    if (localStorage.getItem('alorent_theme') === 'dark') {
                        document.documentElement.classList.add('dark');
                    }
                } catch (e) {}
            })();
        </script>
        <title inertia>Alorent — Camera & Production Equipment Rental</title>
        <link rel="icon" type="image/png" href="/images/logo/alorent-orange.png" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
        <link
            href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap"
            rel="stylesheet"
        />
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.jsx'])
        @inertiaHead
    </head>
    <body class="bg-[#FAFAF9] text-[#3A4950] antialiased selection:bg-[#CA4C12]/15 selection:text-[#CA4C12]">
        @inertia
    </body>
</html>
