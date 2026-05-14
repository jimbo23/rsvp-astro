<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { t } from '$lib/i18n';
	import type { Locale } from '$lib/i18n';
	import Envelope from '$lib/components/rsvp/Envelope.svelte';
	import InvitationCard from '$lib/components/rsvp/InvitationCard.svelte';
	import { onMount, tick } from 'svelte';

	let locale = $derived(page.params.locale as Locale);
	let envelopeState = $state<'sealed' | 'open'>('sealed');
	let startPanel = $state<'cover' | 'rsvp'>('cover');
	let showSkip = $state(false);
	let paperEl = $state<HTMLDivElement | null>(null);

	onMount(() => {
		const timer = setTimeout(() => { showSkip = true; }, 2000);
		return () => clearTimeout(timer);
	});

	async function handleOpenEnvelope() {
		startPanel = 'cover';
		await animateOpen();
	}

	async function handleSkipToRsvp() {
		startPanel = 'rsvp';
		await animateOpen();
	}

	async function animateOpen() {
		if (!paperEl) {
			envelopeState = 'open';
			return;
		}

		const { gsap } = await import('gsap');
		const { Flip } = await import('gsap/Flip');
		gsap.registerPlugin(Flip);

		const state = Flip.getState(paperEl);
		envelopeState = 'open';
		await tick();

		Flip.from(state, {
			duration: 0.7,
			ease: 'power3.out',
			absolute: true,
		});
	}

	async function handleClose() {
		if (!paperEl) {
			envelopeState = 'sealed';
			return;
		}

		const { gsap } = await import('gsap');
		const { Flip } = await import('gsap/Flip');
		gsap.registerPlugin(Flip);

		const state = Flip.getState(paperEl);
		envelopeState = 'sealed';
		await tick();

		Flip.from(state, {
			duration: 0.6,
			ease: 'power3.inOut',
		});
	}

	function handleToggleLanguage() {
		const nextLocale = locale === 'en' ? 'zh' : 'en';
		document.cookie = `locale=${nextLocale};path=/;max-age=${60 * 60 * 24 * 365};SameSite=Lax`;
		goto(`/${nextLocale}/rsvp`);
	}
</script>

<main class="relative min-h-dvh bg-[#1a0a0a] overscroll-none">
	<div class="fixed inset-0 bg-[radial-gradient(ellipse_at_center,rgba(160,30,30,0.4)_0%,rgba(30,8,8,1)_70%)]"></div>

	<!-- Envelope always rendered -->
	<Envelope
		{locale}
		onOpen={handleOpenEnvelope}
		isOpen={envelopeState === 'open'}
		hidePaper={true}
	/>

	<!-- Shared morph paper element -->
	<div
		bind:this={paperEl}
		data-flip-id="paper"
		class="rounded-sm"
		class:paper-in-envelope={envelopeState === 'sealed'}
		class:paper-as-card={envelopeState === 'open'}
		style="background: linear-gradient(to bottom, #faf6f0, #f5efe5);"
	>
		{#if envelopeState === 'sealed'}
			<div class="absolute inset-0 flex items-center justify-center">
				<div class="flex flex-col items-center gap-2">
					<div class="h-px w-8 bg-[#d4a853]/30"></div>
					<p class="font-serif text-sm text-[#0f172a]/20">K & C</p>
				</div>
			</div>
		{/if}
	</div>

	<!-- Card content overlays on top when open -->
	{#if envelopeState === 'open'}
		<InvitationCard {locale} onClose={handleClose} initialPanel={startPanel} />
	{/if}

	<!-- Language toggle -->
	<button
		onclick={handleToggleLanguage}
		class="fixed top-6 right-6 z-[60] text-[11px] uppercase tracking-[0.3em] text-champagne/40 transition-colors duration-200 hover:text-champagne/80 active:scale-[0.95]"
		aria-label="Switch language"
	>
		{locale === 'en' ? '中文' : 'EN'}
	</button>

	<!-- Skip to RSVP link -->
	{#if envelopeState === 'sealed' && showSkip}
		<button
			onclick={handleSkipToRsvp}
			class="fixed bottom-8 right-8 z-[60] text-[11px] uppercase tracking-[0.3em] text-champagne/30 transition-colors duration-200 hover:text-champagne/60 animate-fade-in"
		>
			{t(locale, 'previewB.skipToRsvp')}
		</button>
	{/if}
</main>

<style>
	@keyframes fade-in {
		from { opacity: 0; }
		to { opacity: 1; }
	}
	.animate-fade-in {
		animation: fade-in 0.5s ease-out both;
	}

	.paper-in-envelope {
		position: fixed;
		z-index: 35;
		top: 50%;
		left: 50%;
		width: min(68vw, 320px);
		height: calc(min(68vw, 320px) * 4 / 3);
		transform: translate(-50%, -50%);
		box-shadow: 0 2px 12px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.8);
		pointer-events: none;
	}

	.paper-as-card {
		position: fixed;
		z-index: 99;
		top: 50%;
		left: 50%;
		width: min(calc(100vw - 32px), 400px);
		height: min(82dvh, 640px);
		transform: translate(-50%, -50%);
		box-shadow: 0 25px 60px rgba(0,0,0,0.4), 0 10px 20px rgba(0,0,0,0.3);
		pointer-events: none;
	}
</style>
