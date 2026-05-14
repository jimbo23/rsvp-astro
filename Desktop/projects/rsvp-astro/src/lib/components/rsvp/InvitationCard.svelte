<script lang="ts">
	import { onMount } from 'svelte';
	import { t } from '$lib/i18n';
	import type { Locale } from '$lib/i18n';
	import emblaCarouselSvelte from 'embla-carousel-svelte';
	import RsvpMultiStep from './RsvpMultiStep.svelte';

	let { locale, onClose, initialPanel = 'cover' }: { locale: Locale; onClose: () => void; initialPanel?: 'cover' | 'rsvp' } = $props();

	const panels = ['cover', 'details', 'gallery', 'rsvp'] as const;
	const startIndex = initialPanel === 'rsvp' ? 3 : 0;
	let currentPage = $state(startIndex);
	let layoutReady = $state(false);
	let emblaApi: any = $state(null);
	let showMap = $state(false);

	const PANEL_HEIGHT = 'min(82dvh, 640px)';

	function onEmblaInit(event: CustomEvent) {
		emblaApi = event.detail;
		emblaApi.on('select', () => {
			currentPage = emblaApi.selectedScrollSnap();
			if (navigator.vibrate) navigator.vibrate(8);
		});
	}

	onMount(() => {
		setTimeout(() => { layoutReady = true; }, 400);
	});

	function scrollTo(index: number) {
		emblaApi?.scrollTo(index);
	}
</script>

<div
	class="fixed inset-0 z-[100] flex items-center justify-center p-4 overscroll-none"
	style="opacity: 1;"
>
	<!-- Close button -->
	<button
		onclick={onClose}
		class="absolute top-6 right-6 z-[110] flex h-10 w-10 items-center justify-center rounded-full border border-gold-400/20 text-gold-300/60 transition-colors hover:border-gold-400/40 hover:text-gold-300"
		class:opacity-0={!layoutReady}
		class:opacity-100={layoutReady}
		style="transition: opacity 0.4s cubic-bezier(0.23, 1, 0.32, 1) 0.8s;"
		aria-label="Close invitation"
	>
		<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
			<path d="M12 4L4 12M4 4l8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
		</svg>
	</button>

	<!-- Card container -->
	<div
		class="relative w-full max-w-[400px] rounded-sm overflow-hidden"
		style="height: {PANEL_HEIGHT}; background: linear-gradient(to bottom, #faf6f0, #f5efe5); box-shadow: 0 25px 60px rgba(0,0,0,0.4), 0 10px 20px rgba(0,0,0,0.3);"
	>
		<!-- Shadow -->
		<div class="absolute -bottom-4 left-[5%] right-[5%] h-8 rounded-full bg-black/20 blur-xl"></div>

		<!-- Placeholder — fades out after layout morph -->
		{#if !layoutReady}
			<div class="absolute inset-0 z-[2] flex items-center justify-center rounded-sm">
				<div class="flex flex-col items-center gap-2">
					<div class="h-px w-8 bg-[#c9a84c]/30"></div>
					<p class="font-display text-sm text-[#0d1b2a]/20">K & C</p>
				</div>
			</div>
		{/if}

		<!-- Carousel -->
		<div
			class="absolute inset-0 z-[1] transition-opacity duration-200"
			style="opacity: {layoutReady ? 1 : 0};"
		>
			<div
				class="h-full w-full overflow-hidden rounded-sm cursor-grab active:cursor-grabbing"
				use:emblaCarouselSvelte={{ options: { startIndex, dragFree: false, containScroll: 'trimSnaps', axis: 'x' }, plugins: [] }}
				onemblaInit={onEmblaInit}
			>
				<div class="flex h-full">
					{#each panels as panel, i}
						<div class="h-full min-w-0 flex-[0_0_100%]">
							{#if panel === 'cover'}
								<div class="relative flex h-full flex-col items-center justify-center px-6 py-12">
									<div class="absolute inset-0 rounded-sm bg-gradient-to-b from-[#faf6f0] to-[#f5efe5]">
										<div class="absolute inset-0 rounded-sm opacity-20 bg-[url('data:image/svg+xml,%3Csvg%20viewBox%3D%220%200%20256%20256%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cfilter%20id%3D%22p%22%3E%3CfeTurbulence%20type%3D%22fractalNoise%22%20baseFrequency%3D%220.8%22%20numOctaves%3D%224%22%20stitchTiles%3D%22stitch%22%2F%3E%3C%2Ffilter%3E%3Crect%20width%3D%22100%25%22%20height%3D%22100%25%22%20filter%3D%22url(%23p)%22%2F%3E%3C%2Fsvg%3E')]"></div>
									</div>
									<!-- Corner flourishes -->
									<div class="absolute top-5 left-5 h-10 w-10 border-t border-l border-[#a67c2e]/30"></div>
									<div class="absolute top-5 right-5 h-10 w-10 border-t border-r border-[#a67c2e]/30"></div>
									<div class="absolute bottom-5 left-5 h-10 w-10 border-b border-l border-[#a67c2e]/30"></div>
									<div class="absolute bottom-5 right-5 h-10 w-10 border-b border-r border-[#a67c2e]/30"></div>

									<div class="relative z-10 flex flex-col items-center text-center">
										<p class="mb-4 font-sans text-[10px] tracking-[0.4em] text-[#a67c2e]/70 uppercase">
											{t(locale, 'previewB.cover.families')}
										</p>
										<h1 class="font-display text-4xl tracking-wide text-[#070f1a] sm:text-5xl">
											{t(locale, 'previewB.cover.groom')}
										</h1>
										<div class="my-2 flex items-center gap-3">
											<div class="h-px w-10 bg-[#c9a84c]/50"></div>
											<span class="font-serif text-base text-[#a67c2e]">&</span>
											<div class="h-px w-10 bg-[#c9a84c]/50"></div>
										</div>
										<h1 class="font-display text-4xl tracking-wide text-[#070f1a] sm:text-5xl">
											{t(locale, 'previewB.cover.bride')}
										</h1>
										<div class="mt-6 flex flex-col items-center gap-1.5">
											<p class="font-serif text-xs tracking-[0.15em] text-[#0d1b2a]/60 uppercase">
												{t(locale, 'previewB.cover.request')}
											</p>
											<p class="font-serif text-xs tracking-[0.15em] text-[#0d1b2a]/60 uppercase">
												{t(locale, 'previewB.cover.marriage')}
											</p>
										</div>
										<p class="mt-8 font-serif text-base text-[#a67c2e]">{t(locale, 'previewB.cover.date')}</p>
									</div>
								</div>
							{:else if panel === 'details'}
								<div class="relative h-full overflow-y-auto px-6 py-8">
									<div class="absolute inset-0 rounded-sm bg-gradient-to-b from-[#f8f4ee] to-[#f2ece2]">
										<div class="absolute inset-0 rounded-sm opacity-20 bg-[url('data:image/svg+xml,%3Csvg%20viewBox%3D%220%200%20256%20256%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cfilter%20id%3D%22p%22%3E%3CfeTurbulence%20type%3D%22fractalNoise%22%20baseFrequency%3D%220.8%22%20numOctaves%3D%224%22%20stitchTiles%3D%22stitch%22%2F%3E%3C%2Ffilter%3E%3Crect%20width%3D%22100%25%22%20height%3D%22100%25%22%20filter%3D%22url(%23p)%22%2F%3E%3C%2Fsvg%3E')]"></div>
									</div>
									<div class="relative z-10">
										<h2 class="mb-6 text-center font-display text-2xl tracking-wide text-[#070f1a]">
											{t(locale, 'previewB.details.title')}
										</h2>
										<div class="space-y-4">
											<div class="rounded-sm border border-[#c9a84c]/20 bg-white/40 p-4">
												<h3 class="mb-1 font-serif text-base font-semibold text-[#070f1a]">
													{t(locale, 'previewB.details.ceremony')}
												</h3>
												<p class="font-sans text-sm text-[#0d1b2a]/70">
													{t(locale, 'previewB.details.date')}
												</p>
												<button
													type="button"
													onclick={() => showMap = true}
													class="mt-1 font-sans text-sm text-[#0d1b2a]/80 underline underline-offset-2 decoration-[#a67c2e]/50 hover:decoration-[#a67c2e] transition-colors cursor-pointer"
												>
													{t(locale, 'previewB.details.venue')}
												</button>
											</div>
											<div class="rounded-sm border border-[#c9a84c]/20 bg-white/40 p-4">
												<h3 class="mb-1 font-serif text-base font-semibold text-[#070f1a]">
													{t(locale, 'previewB.details.reception')}
												</h3>
												<p class="font-sans text-sm text-[#0d1b2a]/70">
													{t(locale, 'previewB.details.receptionDesc')}
												</p>
											</div>
											<div class="rounded-sm border border-[#c9a84c]/20 bg-white/40 p-4">
												<h3 class="mb-1 font-serif text-base font-semibold text-[#070f1a]">
													{t(locale, 'previewB.details.dressCode')}
												</h3>
												<p class="font-sans text-sm text-[#0d1b2a]/70">
													{t(locale, 'previewB.details.dressCodeDesc')}
												</p>
											</div>
										</div>
									</div>
								</div>
							{:else if panel === 'gallery'}
								<div class="relative h-full px-6 py-8">
									<div class="absolute inset-0 rounded-sm bg-gradient-to-b from-[#f8f4ee] to-[#f2ece2]">
										<div class="absolute inset-0 rounded-sm opacity-20 bg-[url('data:image/svg+xml,%3Csvg%20viewBox%3D%220%200%20256%20256%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cfilter%20id%3D%22p%22%3E%3CfeTurbulence%20type%3D%22fractalNoise%22%20baseFrequency%3D%220.8%22%20numOctaves%3D%224%22%20stitchTiles%3D%22stitch%22%2F%3E%3C%2Ffilter%3E%3Crect%20width%3D%22100%25%22%20height%3D%22100%25%22%20filter%3D%22url(%23p)%22%2F%3E%3C%2Fsvg%3E')]"></div>
									</div>
									<div class="relative z-10">
										<h2 class="mb-5 text-center font-display text-2xl tracking-wide text-[#070f1a]">
											{t(locale, 'previewB.gallery.title')}
										</h2>
										<div class="grid grid-cols-2 gap-2">
											<div class="flex aspect-square items-center justify-center rounded-sm bg-gradient-to-br from-[#c9a84c]/20 to-[#a67c2e]/10 border border-[#c9a84c]/10">
												<p class="px-2 text-center font-serif text-[11px] text-[#0d1b2a]/50">{t(locale, 'previewB.gallery.firstDate')}</p>
											</div>
											<div class="flex aspect-square items-center justify-center rounded-sm bg-gradient-to-br from-[#f5e6ce]/30 to-[#f2d68a]/10 border border-[#c9a84c]/10">
												<p class="px-2 text-center font-serif text-[11px] text-[#0d1b2a]/50">{t(locale, 'previewB.gallery.proposal')}</p>
											</div>
											<div class="flex aspect-square items-center justify-center rounded-sm bg-gradient-to-br from-[#0d1b2a]/10 to-[#c9a84c]/10 border border-[#c9a84c]/10">
												<p class="px-2 text-center font-serif text-[11px] text-[#0d1b2a]/50">{t(locale, 'previewB.gallery.adventures')}</p>
											</div>
											<div class="flex aspect-square items-center justify-center rounded-sm bg-gradient-to-br from-[#f2d68a]/20 to-[#f5e6ce]/20 border border-[#c9a84c]/10">
												<p class="px-2 text-center font-serif text-[11px] text-[#0d1b2a]/50">{t(locale, 'previewB.gallery.home')}</p>
											</div>
										</div>
										<p class="mt-5 text-center font-serif text-sm text-[#0d1b2a]/40 italic">
											{t(locale, 'previewB.gallery.caption')}
										</p>
									</div>
								</div>
							{:else if panel === 'rsvp'}
								<RsvpMultiStep {locale} isActive={i === currentPage} />
							{/if}
						</div>
					{/each}
				</div>
			</div>

			<!-- Swipe edge indicators -->
			{#if currentPage > 0}
				<div class="absolute left-1.5 top-1/2 -translate-y-1/2 z-[15] pointer-events-none">
					<svg width="12" height="12" viewBox="0 0 16 16" fill="none" class="text-[#0d1b2a]/20">
						<path d="M10 12L6 8l4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
					</svg>
				</div>
			{/if}
			{#if currentPage < panels.length - 1}
				<div class="absolute right-1.5 top-1/2 -translate-y-1/2 z-[15] pointer-events-none">
					<svg width="12" height="12" viewBox="0 0 16 16" fill="none" class="text-[#0d1b2a]/20">
						<path d="M6 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
					</svg>
				</div>
			{/if}
		</div>
	</div>

	<!-- Navigation arrows — below the panel -->
	<div
		class="absolute left-4 right-4 z-[110] flex justify-between pointer-events-none transition-opacity duration-300"
		style="top: calc(50% + {PANEL_HEIGHT} / 2 + 16px); opacity: {layoutReady ? 1 : 0};"
	>
		<button
			onclick={() => emblaApi?.scrollPrev()}
			disabled={currentPage === 0}
			class="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-200 {currentPage === 0 ? 'border-[#c9a84c]/10 text-[#c9a84c]/20 cursor-default' : 'border-[#c9a84c]/30 text-[#c9a84c]/60 cursor-pointer hover:border-[#c9a84c]/50 hover:text-[#c9a84c] active:scale-90'}"
			aria-label="Previous page"
		>
			<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
				<path d="M10 12L6 8l4-4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
			</svg>
		</button>
		<button
			onclick={() => emblaApi?.scrollNext()}
			disabled={currentPage === panels.length - 1}
			class="pointer-events-auto flex h-9 w-9 items-center justify-center rounded-full border transition-all duration-200 {currentPage === panels.length - 1 ? 'border-[#c9a84c]/10 text-[#c9a84c]/20 cursor-default' : 'border-[#c9a84c]/30 text-[#c9a84c]/60 cursor-pointer hover:border-[#c9a84c]/50 hover:text-[#c9a84c] active:scale-90'}"
			aria-label="Next page"
		>
			<svg width="16" height="16" viewBox="0 0 16 16" fill="none">
				<path d="M6 4l4 4-4 4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" />
			</svg>
		</button>
	</div>

	<!-- Navigation dots — below panel -->
	<div
		class="absolute left-0 right-0 z-[110] transition-opacity duration-400"
		style="top: calc(50% + {PANEL_HEIGHT} / 2 + 10px); opacity: {layoutReady ? 1 : 0};"
	>
		<div class="flex items-center justify-center gap-3">
			{#each panels as _, i}
				<button
					onclick={() => scrollTo(i)}
					class="relative flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border border-[#c9a84c]/30 transition-[border-color] duration-200 hover:border-[#c9a84c]/60"
					aria-label="Go to page {i + 1}"
				>
					<div
						class="h-2 w-2 rounded-full bg-[#c9a84c] transition-transform duration-200"
						style="transform: scale({i === currentPage ? 1 : 0});"
					></div>
				</button>
			{/each}
		</div>
	</div>
</div>

<!-- Venue map modal -->
{#if showMap}
	<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_noninteractive_element_interactions -->
	<div
		class="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 p-4"
		onclick={() => showMap = false}
		role="dialog"
		aria-modal="true"
	>
		<!-- svelte-ignore a11y_click_events_have_key_events a11y_no_noninteractive_element_interactions -->
		<div
			class="relative max-h-[85vh] max-w-[95vw] overflow-auto rounded-sm"
			onclick={(e) => e.stopPropagation()}
			role="document"
		>
			<img
				src="/venue-map.webp"
				alt="Monkey Canopy Resort Map"
				class="h-auto w-full max-w-[900px] rounded-sm"
			/>
			<button
				type="button"
				onclick={() => showMap = false}
				class="absolute top-3 right-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white/80 hover:bg-black/70 transition-colors cursor-pointer"
				aria-label="Close map"
			>
				<svg width="14" height="14" viewBox="0 0 16 16" fill="none">
					<path d="M12 4L4 12M4 4l8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" />
				</svg>
			</button>
		</div>
	</div>
{/if}

<style>
</style>
