<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { t } from '$lib/i18n';
	import type { Locale } from '$lib/i18n';
	import { Menu, X } from 'lucide-svelte';

	let { locale }: { locale: string } = $props();

	let mobileOpen = $state(false);
	let scrolled = $state(false);

	const typedLocale = $derived(locale as Locale);

	const navItems = $derived([
		{ href: `/${locale}/`, label: t(typedLocale, 'nav.home') },
		{ href: `/${locale}/details`, label: t(typedLocale, 'nav.details') },
		{ href: `/${locale}/rsvp`, label: t(typedLocale, 'nav.rsvp') },
		{ href: `/${locale}/gallery`, label: t(typedLocale, 'nav.gallery') }
	]);

	function toggleLocale() {
		const newLocale = locale === 'en' ? 'zh' : 'en';
		const path = page.url.pathname.replace(`/${locale}`, `/${newLocale}`);
		document.cookie = `locale=${newLocale};path=/;max-age=31536000`;
		goto(path);
	}

	$effect(() => {
		function onScroll() {
			scrolled = window.scrollY > 50;
		}
		window.addEventListener('scroll', onScroll);
		return () => window.removeEventListener('scroll', onScroll);
	});
</script>

<nav
	class="fixed top-0 left-0 right-0 z-50 transition-all duration-300 {scrolled ? 'bg-navy/90 backdrop-blur-md shadow-lg' : 'bg-transparent'}"
>
	<div class="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
		<a href="/{locale}/" class="font-serif text-xl text-gold">K & C</a>

		<!-- Desktop nav -->
		<div class="hidden md:flex items-center gap-8">
			{#each navItems as item}
				<a
					href={item.href}
					class="text-sm text-champagne/70 hover:text-gold transition-colors tracking-wide"
				>
					{item.label}
				</a>
			{/each}
			<button
				onclick={toggleLocale}
				class="text-xs border border-gold/30 px-3 py-1 rounded text-gold hover:bg-gold/10 transition-colors"
			>
				{locale === 'en' ? '中文' : 'EN'}
			</button>
		</div>

		<!-- Mobile toggle -->
		<button class="md:hidden text-champagne" onclick={() => mobileOpen = !mobileOpen}>
			{#if mobileOpen}
				<X size={24} />
			{:else}
				<Menu size={24} />
			{/if}
		</button>
	</div>

	<!-- Mobile menu -->
	{#if mobileOpen}
		<div class="md:hidden bg-navy/95 backdrop-blur-md border-t border-gold/10 px-6 py-4 space-y-3">
			{#each navItems as item}
				<a
					href={item.href}
					class="block text-champagne/70 hover:text-gold transition-colors py-2"
					onclick={() => mobileOpen = false}
				>
					{item.label}
				</a>
			{/each}
			<button
				onclick={toggleLocale}
				class="text-xs border border-gold/30 px-3 py-1 rounded text-gold"
			>
				{locale === 'en' ? '中文' : 'EN'}
			</button>
		</div>
	{/if}
</nav>
