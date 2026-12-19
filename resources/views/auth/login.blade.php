<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Login - {{ config('app.name') }}</title>

    @vite(['resources/css/app.css', 'resources/js/app.js'])

    <style>
        @keyframes fade-in-up { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes float-y { 0%, 100% { transform: translate3d(0, 0, 0); } 50% { transform: translate3d(0, -22px, 0); } }
        @keyframes tile-pop { from { opacity: 0; transform: scale(.5); } to { opacity: 1; transform: scale(1); } }

        .animate-fade-in { animation: fade-in-up .55s cubic-bezier(.2, .8, .2, 1) both; }
        .anim-d1 { animation-delay: .1s; }
        .anim-d2 { animation-delay: .2s; }
        .anim-d3 { animation-delay: .3s; }
        .anim-d4 { animation-delay: .4s; }
        .animate-float { animation: float-y 8s ease-in-out infinite; }
        .animate-float-rev { animation: float-y 10s ease-in-out infinite reverse; }
        .tile-pop { animation: tile-pop .5s cubic-bezier(.2, .8, .2, 1) both; }
        .dot-grid {
            background-image: radial-gradient(rgba(255, 255, 255, .22) 1px, transparent 1px);
            background-size: 24px 24px;
            -webkit-mask-image: radial-gradient(ellipse at center, #000 30%, transparent 75%);
            mask-image: radial-gradient(ellipse at center, #000 30%, transparent 75%);
        }

        @media (prefers-reduced-motion: reduce) {
            .animate-fade-in, .animate-float, .animate-float-rev, .tile-pop { animation: none; }
        }
    </style>
</head>
<body class="bg-gray-50 font-sans text-gray-800 antialiased">
<div class="min-h-screen lg:grid lg:grid-cols-2">

    {{-- Brand panel (desktop only) --}}
    <aside class="relative hidden overflow-hidden bg-linear-to-br from-blue-700 via-blue-600 to-indigo-700 text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div aria-hidden="true" class="dot-grid absolute inset-0"></div>
        <div aria-hidden="true" class="animate-float absolute -left-24 top-8 size-80 rounded-full bg-white/10 blur-3xl"></div>
        <div aria-hidden="true" class="animate-float-rev absolute -bottom-28 -right-20 size-96 rounded-full bg-indigo-300/25 blur-3xl"></div>

        <div class="animate-fade-in relative flex items-center gap-3">
            <span class="inline-flex size-11 items-center justify-center rounded-xl bg-white/15 text-lg font-bold ring-1 ring-white/25 backdrop-blur">
                {{ strtoupper(substr(config('app.name'), 0, 1)) }}
            </span>
            <span class="text-lg font-semibold tracking-tight">{{ config('app.name') }}</span>
        </div>

        <div class="relative max-w-md">
            <h2 class="animate-fade-in anim-d1 text-4xl font-semibold leading-tight tracking-tight">
                Every stall, every payment, <span class="text-blue-200">at a glance.</span>
            </h2>
            <p class="animate-fade-in anim-d2 mt-4 text-base text-blue-100/90">
                Track monthly collections, spot overdue accounts early, and keep the market running smoothly.
            </p>

            @php
                $tones = ['g' => 'bg-green-300/90', 'a' => 'bg-amber-300/90', 'r' => 'bg-red-300/90'];
                $tiles = 'ggagrgagggrgagraag';
            @endphp
            <div class="animate-fade-in anim-d3 mt-8 rounded-2xl border border-white/20 bg-white/10 p-5 shadow-2xl shadow-blue-950/20 backdrop-blur-md">
                <div class="mb-3 text-xs font-medium text-blue-100">Market at a glance</div>
                <div class="grid grid-cols-6 gap-2">
                    @foreach (str_split($tiles) as $i => $t)
                        <span class="tile-pop h-8 rounded-md {{ $tones[$t] }}" style="animation-delay: {{ 500 + $i * 45 }}ms"></span>
                    @endforeach
                </div>
                <div class="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-blue-100">
                    <span class="flex items-center gap-1.5"><span class="size-2.5 rounded-sm bg-green-300"></span>Paid</span>
                    <span class="flex items-center gap-1.5"><span class="size-2.5 rounded-sm bg-amber-300"></span>Partial</span>
                    <span class="flex items-center gap-1.5"><span class="size-2.5 rounded-sm bg-red-300"></span>Overdue</span>
                </div>
            </div>
        </div>

        <p class="animate-fade-in anim-d4 relative text-xs text-blue-100/70">
            &copy; {{ date('Y') }} {{ config('app.name') }} &middot; Authorized personnel only
        </p>
    </aside>

    {{-- Form panel --}}
    <main class="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10 sm:px-8 lg:min-h-0">
        <div aria-hidden="true" class="pointer-events-none absolute inset-0 -z-10 bg-linear-to-br from-blue-50 via-gray-50 to-indigo-50 lg:from-gray-50 lg:via-white lg:to-gray-50"></div>
        <div aria-hidden="true" class="animate-float pointer-events-none absolute -right-24 -top-24 -z-10 size-72 rounded-full bg-blue-200/40 blur-3xl lg:hidden"></div>
        <div aria-hidden="true" class="animate-float-rev pointer-events-none absolute -bottom-24 -left-24 -z-10 size-80 rounded-full bg-indigo-200/40 blur-3xl lg:hidden"></div>

        <div class="w-full max-w-sm">

            {{-- Brand (mobile only) --}}
            <div class="animate-fade-in mb-8 flex flex-col items-center text-center lg:hidden">
                <span class="inline-flex size-12 items-center justify-center rounded-xl bg-linear-to-br from-blue-600 to-indigo-600 text-lg font-bold text-white shadow-lg shadow-blue-600/30">
                    {{ strtoupper(substr(config('app.name'), 0, 1)) }}
                </span>
                <span class="mt-3 text-base font-semibold text-gray-900">{{ config('app.name') }}</span>
            </div>

            <div class="animate-fade-in anim-d1">
                <h1 class="text-3xl font-semibold tracking-tight text-gray-900">Welcome back</h1>
                <p class="mt-2 text-sm text-gray-500">Sign in to continue to your dashboard.</p>
            </div>

            @if ($errors->any())
                <div role="alert" class="animate-fade-in mt-6 flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-700">
                    <svg class="mt-0.5 size-4 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                        <path fill-rule="evenodd" d="M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Zm-8-5a.75.75 0 0 1 .75.75v4.5a.75.75 0 0 1-1.5 0v-4.5A.75.75 0 0 1 10 5Zm0 10a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" clip-rule="evenodd"/>
                    </svg>
                    <span>{{ $errors->first() }}</span>
                </div>
            @endif

            <form method="POST" action="{{ route('login') }}" id="login-form" class="animate-fade-in anim-d2 mt-8 space-y-5">
                @csrf

                {{-- Email --}}
                <div>
                    <label for="email" class="mb-1.5 block text-sm font-medium text-gray-700">Email</label>
                    <div class="relative">
                        <input type="email" id="email" name="email"
                               value="{{ old('email', request()->cookie('remembered_email')) }}" required autofocus
                               autocomplete="email" placeholder="you@example.com"
                               class="peer w-full rounded-xl border bg-white py-3 pl-11 pr-3.5 text-sm shadow-sm outline-none transition placeholder:text-gray-400 focus:ring-4 {{ $errors->has('email') ? 'border-red-300 focus:border-red-500 focus:ring-red-500/15' : 'border-gray-300 hover:border-gray-400 focus:border-blue-600 focus:ring-blue-600/15' }}">
                        <span class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400 transition peer-focus:text-blue-600">
                            <svg class="size-5" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M3 4a2 2 0 0 0-2 2v1.161l8.441 4.221a1.25 1.25 0 0 0 1.118 0L19 7.162V6a2 2 0 0 0-2-2H3Z"/>
                                <path d="m19 8.839-7.77 3.885a2.75 2.75 0 0 1-2.46 0L1 8.839V14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V8.839Z"/>
                            </svg>
                        </span>
                    </div>
                </div>

                {{-- Password --}}
                <div>
                    <label for="password" class="mb-1.5 block text-sm font-medium text-gray-700">Password</label>
                    <div class="relative">
                        <input type="password" id="password" name="password" required
                               autocomplete="current-password" placeholder="Enter your password"
                               class="peer w-full rounded-xl border border-gray-300 bg-white py-3 pl-11 pr-11 text-sm shadow-sm outline-none transition placeholder:text-gray-400 hover:border-gray-400 focus:border-blue-600 focus:ring-4 focus:ring-blue-600/15">
                        <span class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-gray-400 transition peer-focus:text-blue-600">
                            <svg class="size-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fill-rule="evenodd" d="M10 1a4.5 4.5 0 0 0-4.5 4.5V9H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-.5V5.5A4.5 4.5 0 0 0 10 1Zm3 8V5.5a3 3 0 1 0-6 0V9h6Z" clip-rule="evenodd"/>
                            </svg>
                        </span>
                        <button type="button" id="toggle-password" aria-label="Show password"
                                class="absolute inset-y-0 right-0 flex items-center px-3.5 text-gray-400 transition hover:text-gray-600 focus:outline-none focus-visible:text-blue-600">
                            <svg id="eye-open" class="size-5" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M10 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z"/>
                                <path fill-rule="evenodd" d="M.66 10.37a1 1 0 0 1 0-.74C1.9 6.4 5.6 3.5 10 3.5s8.1 2.9 9.34 6.13a1 1 0 0 1 0 .74C18.1 13.6 14.4 16.5 10 16.5S1.9 13.6.66 10.37ZM14 10a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z" clip-rule="evenodd"/>
                            </svg>
                            <svg id="eye-closed" class="hidden size-5" viewBox="0 0 20 20" fill="currentColor">
                                <path fill-rule="evenodd" d="M3.28 2.22a.75.75 0 0 0-1.06 1.06l14.5 14.5a.75.75 0 1 0 1.06-1.06l-1.75-1.75a10.03 10.03 0 0 0 2.31-3.57 1 1 0 0 0 0-.74C18.1 6.4 14.4 3.5 10 3.5a9.7 9.7 0 0 0-3.4.6L3.28 2.22ZM7.8 6.74l1.2 1.2a2.5 2.5 0 0 1 3.06 3.06l1.2 1.2A4 4 0 0 0 7.8 6.74Z" clip-rule="evenodd"/>
                                <path d="M10.75 16.45 8.2 13.9A4 4 0 0 1 6.1 11.8L3.6 9.3a10.03 10.03 0 0 0-2.94 1.07 1 1 0 0 0 0 .74C1.9 14.3 5.6 17.2 10 17.2c.25 0 .5-.01.75-.03Z"/>
                            </svg>
                        </button>
                    </div>
                </div>

                {{-- Remember --}}
                <label for="remember" class="flex cursor-pointer select-none items-center gap-2 text-sm text-gray-600">
                    <input type="checkbox" id="remember" name="remember" value="1"
                           class="size-4 cursor-pointer rounded border-gray-300 accent-blue-600">
                    Keep me signed in
                </label>

                {{-- Submit --}}
                <button type="submit" id="submit-btn"
                        class="group flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/30 transition duration-200 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-blue-600/40 active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600/40 focus-visible:ring-offset-2 disabled:translate-y-0 disabled:cursor-not-allowed disabled:opacity-70">
                    <svg id="spinner" class="hidden size-4 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" class="opacity-25"/>
                        <path d="M4 12a8 8 0 0 1 8-8" stroke="currentColor" stroke-width="4" stroke-linecap="round" class="opacity-90"/>
                    </svg>
                    <span id="submit-label">Sign in</span>
                    <svg id="submit-arrow" class="size-4 transition-transform group-hover:translate-x-1" viewBox="0 0 20 20" fill="currentColor">
                        <path fill-rule="evenodd" d="M3 10a.75.75 0 0 1 .75-.75h10.638L10.23 5.29a.75.75 0 1 1 1.04-1.08l5.5 5.25a.75.75 0 0 1 0 1.08l-5.5 5.25a.75.75 0 1 1-1.04-1.08l4.158-3.96H3.75A.75.75 0 0 1 3 10Z" clip-rule="evenodd"/>
                    </svg>
                </button>
            </form>

            <p class="animate-fade-in anim-d3 mt-8 text-center text-xs text-gray-400 lg:hidden">
                &copy; {{ date('Y') }} {{ config('app.name') }} &middot; Authorized personnel only
            </p>
        </div>
    </main>
</div>

@vite(['resources/js/pages/login.js'])
</body>
</html>