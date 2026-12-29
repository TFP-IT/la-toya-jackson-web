<header class="sticky top-0 z-50 flex w-full shrink-0 border-gray-200 bg-white xl:border-b dark:border-gray-800 dark:bg-gray-900"
    x-data="{ menuOpen: false }">
    <div class="flex grow flex-col items-center justify-between xl:flex-row xl:px-6">
        <div class="flex w-full items-center justify-between gap-2 border-b border-gray-200 px-3 py-3 sm:gap-4 xl:justify-normal xl:border-b-0 xl:px-0 xl:py-4 dark:border-gray-800">
            <x-ui.button variant="outline" size="icon" class="text-gray-500 xl:hidden lg:size-11 dark:text-gray-400"
                aria-label="Toggle sidebar" @click.stop="$store.sidebar.toggleMobileOpen()">
                <x-svg.x x-show="$store.sidebar.isMobileOpen" x-cloak class="size-6" />
                <x-svg.menu-two x-show="!$store.sidebar.isMobileOpen" class="size-auto!" />
            </x-ui.button>

            <a href="{{ route('admin.dashboard') }}" class="flex items-center gap-2 xl:hidden">
                <span class="flex size-8 items-center justify-center rounded-lg bg-brand-500 text-xs font-bold text-white">LTJ</span>
            </a>

            <x-ui.button variant="ghost" size="icon" aria-label="Toggle application menu" class="text-gray-700 xl:hidden dark:text-gray-400" @click="menuOpen = !menuOpen">
                <x-svg.horizontal-dots />
            </x-ui.button>
        </div>

        @can('products.view')
            <form method="GET" action="{{ route('admin.products.index') }}" role="search"
                class="w-full border-b border-gray-200 px-3 py-2.5 xl:w-96 xl:max-w-md xl:border-b-0 xl:p-0 dark:border-gray-800"
                x-data="{ focused: false }"
                @keydown.window.prevent.slash="if (document.activeElement.tagName !== 'INPUT' && document.activeElement.tagName !== 'TEXTAREA') $refs.searchInput.focus()">
                <div class="group relative flex items-center rounded-xl border border-gray-200/90 bg-gray-50/90 shadow-theme-xs transition-all duration-200 hover:border-gray-300 hover:bg-white dark:border-white/10 dark:bg-white/[0.04] dark:hover:border-white/20 dark:hover:bg-white/[0.06]"
                    :class="focused ? 'border-brand-400! bg-white! ring-4 ring-brand-500/15 shadow-md dark:border-brand-500/70! dark:bg-[#141416]!' : ''">
                    <span class="pointer-events-none flex items-center ps-3.5 transition-colors duration-200"
                        :class="focused ? 'text-brand-500' : 'text-gray-400 group-hover:text-gray-600 dark:text-gray-500 dark:group-hover:text-gray-300'">
                        <x-svg.search class="size-4.5" />
                    </span>
                    <input x-ref="searchInput" type="search" name="q" value="{{ request('q') }}"
                        placeholder="Search products by name or SKU..." aria-label="Search products"
                        @focus="focused = true" @blur="focused = false"
                        class="h-10.5 w-full border-0 bg-transparent px-3 text-sm text-gray-800 placeholder:text-gray-400 focus:ring-0! focus:shadow-none! focus:outline-hidden dark:text-white/90 dark:placeholder:text-gray-500">
                    <div class="flex shrink-0 items-center gap-1.5 pe-2.5">
                        <kbd class="hidden rounded-md border border-gray-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-semibold text-gray-400 shadow-2xs sm:inline-block dark:border-white/10 dark:bg-white/5 dark:text-gray-400">/</kbd>
                        <button type="submit" aria-label="Submit search"
                            class="inline-flex h-7 items-center rounded-lg bg-brand-500 px-2.5 text-[11px] font-semibold text-white shadow-xs transition hover:brightness-105 cursor-pointer">
                            Go
                        </button>
                    </div>
                </div>
            </form>
        @endcan

        <div :class="menuOpen ? 'flex' : 'hidden'" class="w-full items-center justify-between gap-4 px-5 py-4 shadow-theme-md xl:flex xl:justify-end xl:px-0 xl:shadow-none">
            <div class="flex items-center gap-2 2xsm:gap-3">
                <x-ui.button variant="outline" size="icon-lg" aria-label="Toggle theme" @click="$store.theme.toggle()">
                    <x-svg.sun x-show="$store.theme.isDark" x-cloak />
                    <x-svg.moon x-show="!$store.theme.isDark" />
                </x-ui.button>

                <a href="/" target="_blank" rel="noopener"
                    class="hidden h-11 items-center gap-2 rounded-[10px] border border-gray-300 px-4 text-sm font-medium text-gray-700 shadow-theme-xs transition hover:bg-gray-50 sm:inline-flex dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700/50">
                    Storefront <x-svg.arrow-up class="size-4 rotate-45" />
                </a>
            </div>

            @auth
                <div class="relative" x-data="{ open: false }" @keydown.escape.window="open = false" @click.outside="open = false">
                    <button type="button" class="flex items-center text-gray-700 dark:text-gray-400" @click="open = !open" :aria-expanded="open" aria-haspopup="true">
                        <span class="me-3 flex size-11 items-center justify-center overflow-hidden rounded-lg bg-brand-50 text-sm font-semibold text-brand-600 dark:bg-brand-500/15 dark:text-brand-400">
                            {{ \Illuminate\Support\Str::of(auth()->user()->name)->substr(0, 1)->upper() }}
                        </span>
                        <span class="me-1 hidden text-sm font-medium sm:block">{{ auth()->user()->name }}</span>
                        <x-svg.chevron-down class="size-5 text-gray-500 duration-200 dark:text-gray-400" x-bind:class="open ? 'rotate-180' : 'rotate-0'" />
                    </button>

                    <div x-show="open" x-cloak
                        x-transition:enter="transition ease-out duration-150" x-transition:enter-start="opacity-0 -translate-y-1" x-transition:enter-end="opacity-100 translate-y-0"
                        x-transition:leave="transition ease-in duration-100" x-transition:leave-start="opacity-100" x-transition:leave-end="opacity-0"
                        class="absolute end-0 top-full z-999 mt-3 w-65 rounded-2xl border border-gray-200 bg-white p-3 shadow-theme-lg dark:border-gray-800 dark:bg-gray-dark">
                        <div class="px-3 py-2">
                            <span class="block text-sm font-medium text-gray-700 dark:text-gray-400">{{ auth()->user()->name }}</span>
                            <span class="mt-0.5 block text-xs text-gray-500 capitalize dark:text-gray-400">{{ auth()->user()->primaryRoleLabel() }}</span>
                        </div>
                        <div class="my-2 h-px bg-gray-200 dark:bg-gray-800"></div>
                        <a href="{{ route('admin.dashboard') }}" class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5">
                            <x-svg.user-circle class="size-6" /> Dashboard
                        </a>
                        <a href="/" target="_blank" rel="noopener" class="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:text-gray-400 dark:hover:bg-white/5">
                            <x-svg.globe class="size-6" /> View Storefront
                        </a>
                        <div class="my-2 h-px bg-gray-200 dark:bg-gray-800"></div>
                        <form method="POST" action="{{ route('admin.logout') }}">
                            @csrf
                            <button type="submit" class="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-start text-sm font-medium text-error-600 hover:bg-error-50 dark:text-error-500 dark:hover:bg-error-500/10">
                                <x-svg.log-out class="size-6" /> Sign Out
                            </button>
                        </form>
                    </div>
                </div>
            @endauth
        </div>
    </div>
</header>
