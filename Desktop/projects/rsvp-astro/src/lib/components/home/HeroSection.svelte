<script lang="ts">
	import { onMount } from 'svelte';
	import { t } from '$lib/i18n';
	import type { Locale } from '$lib/i18n';

	let { locale }: { locale: Locale } = $props();

	let section: HTMLElement;
	let heading: HTMLHeadingElement;
	let subtitle: HTMLParagraphElement;
	let divider: HTMLDivElement;

	onMount(async () => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		const { gsap } = await import('gsap');

		gsap.fromTo(heading,
			{ opacity: 0, y: 30 },
			{ opacity: 1, y: 0, duration: 1.2, ease: 'power3.out' }
		);
		gsap.fromTo(divider,
			{ scaleX: 0 },
			{ scaleX: 1, duration: 0.8, delay: 0.6, ease: 'power2.out' }
		);
		gsap.fromTo(subtitle,
			{ opacity: 0, y: 20 },
			{ opacity: 1, y: 0, duration: 1, delay: 0.8, ease: 'power3.out' }
		);
	});
</script>

<section bind:this={section} class="min-h-screen flex flex-col items-center justify-center px-6 relative overflow-hidden">
	<!-- Background gradient -->
	<div class="absolute inset-0 bg-gradient-to-b from-navy-dark via-navy to-navy-light"></div>

	<!-- Subtle radial glow -->
	<div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-gold/5 rounded-full blur-3xl"></div>

	<div class="relative text-center space-y-6 z-10">
		<p class="text-gold/60 text-xs tracking-[0.4em] uppercase">{t(locale, 'hero.invitation')}</p>

		<h1 bind:this={heading} class="font-serif text-6xl md:text-8xl text-champagne opacity-0">
			{t(locale, 'hero.groom')} <span class="text-gold">&</span> {t(locale, 'hero.bride')}
		</h1>

		<div bind:this={divider} class="w-24 h-px bg-gold/50 mx-auto origin-center scale-x-0"></div>

		<p bind:this={subtitle} class="text-champagne/60 text-sm md:text-base tracking-wide opacity-0">
			{t(locale, 'hero.date')} — {t(locale, 'hero.venue')}
		</p>
	</div>

	<!-- Scroll indicator -->
	<div class="absolute bottom-10 left-1/2 -translate-x-1/2 animate-bounce">
		<div class="w-5 h-8 border border-champagne/30 rounded-full flex justify-center pt-1.5">
			<div class="w-1 h-2 bg-champagne/50 rounded-full"></div>
		</div>
	</div>
</section>
