<script lang="ts">
	import { onMount } from 'svelte';
	import { t } from '$lib/i18n';
	import type { Locale } from '$lib/i18n';

	let { locale, onOpen, isOpen, hidePaper = false }: { locale: Locale; onOpen: () => void; isOpen: boolean; hidePaper?: boolean } = $props();

	let envelope: HTMLDivElement;
	let leftDoor: HTMLDivElement;
	let rightDoor: HTMLDivElement;
	let overlay: HTMLDivElement;
	let cardPeek = $state<HTMLDivElement | null>(null);
	let hintEl = $state<HTMLDivElement | null>(null);
	let isOpening = $state(false);
	let reducedMotion = $state(false);

	function playOpenSound() {
		try {
			const ctx = new AudioContext();
			const duration = 0.12;
			const bufferSize = ctx.sampleRate * duration;
			const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
			const data = buffer.getChannelData(0);

			for (let i = 0; i < bufferSize; i++) {
				const t = i / ctx.sampleRate;
				const env = Math.exp(-t * 50) * 0.7 + Math.exp(-t * 15) * 0.3;
				const click = Math.sin(t * 1800) * 0.7;
				const noise = (Math.random() * 2 - 1) * 0.3;
				data[i] = (click + noise) * env * 0.12;
			}

			const source = ctx.createBufferSource();
			source.buffer = buffer;
			const filter = ctx.createBiquadFilter();
			filter.type = 'bandpass';
			filter.frequency.value = 1800;
			filter.Q.value = 0.5;
			const gain = ctx.createGain();
			gain.gain.value = 0.3;
			source.connect(filter);
			filter.connect(gain);
			gain.connect(ctx.destination);
			source.start();
		} catch {}
	}

	onMount(() => {
		reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
	});

	async function handleOpen() {
		if (isOpening || isOpen) return;
		isOpening = true;
		playOpenSound();

		if (reducedMotion) {
			setTimeout(() => onOpen(), 200);
			return;
		}

		const { gsap } = await import('gsap');

		// Fade out overlay (gold border + 囍)
		gsap.to(overlay, {
			opacity: 0,
			scale: 1.1,
			duration: 0.4,
			ease: 'power2.out'
		});

		// Open left door (spring-like: overshoot then settle)
		gsap.to(leftDoor, {
			clipPath: 'inset(0 100% 0 0)',
			duration: 1.4,
			ease: 'elastic.out(0.4, 0.3)',
			delay: 0.1
		});

		// Open right door
		gsap.to(rightDoor, {
			clipPath: 'inset(0 0 0 100%)',
			duration: 1.4,
			ease: 'elastic.out(0.4, 0.3)',
			delay: 0.1
		});

		// After doors open, call onOpen
		setTimeout(() => onOpen(), 1400);
	}

	// When isOpen changes back to false, reset doors
	$effect(() => {
		if (!isOpen && leftDoor && rightDoor) {
			isOpening = false;
			if (leftDoor.style) leftDoor.style.clipPath = 'inset(0 0% 0 0)';
			if (rightDoor.style) rightDoor.style.clipPath = 'inset(0 0 0 0%)';
			if (overlay) {
				overlay.style.opacity = '1';
				overlay.style.transform = 'scale(1)';
			}
		}
	});
</script>

<div
	class="fixed inset-0 flex items-center justify-center overscroll-none"
	style="z-index: {isOpen ? 1 : 40}; isolation: isolate;"
>
	<div
		bind:this={envelope}
		class="relative w-[85vw] max-w-[400px]"
		style="transform: {isOpen ? 'translateY(40px) scale(0.85)' : 'translateY(0) scale(1)'}; opacity: {isOpen ? 0 : 1}; transition: transform 0.8s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.8s cubic-bezier(0.4, 0, 0.2, 1);"
	>
		<!-- Envelope body -->
		<div
			class="relative w-full overflow-hidden rounded-[3px]"
			style="aspect-ratio: 3 / 4;"
		>
			<!-- Base with layered shadow -->
			<div
				class="absolute inset-0 rounded-[3px]"
				style="box-shadow: 0 1px 2px rgba(0,0,0,0.3), 0 4px 8px rgba(0,0,0,0.25), 0 12px 24px rgba(0,0,0,0.3), 0 24px 48px rgba(0,0,0,0.35), 0 48px 96px rgba(0,0,0,0.4);"
			>
				<!-- Inner red background -->
				<div class="absolute inset-0 rounded-[3px] bg-gradient-to-b from-[#a01818] to-[#7a1010]">
					<div class="absolute inset-0 rounded-[3px] bg-[radial-gradient(ellipse_at_center,rgba(180,40,40,0.3)_0%,transparent_70%)]"></div>
				</div>

				<!-- Card peek inside -->
				{#if !isOpen && !hidePaper}
					<div
						bind:this={cardPeek}
						class="absolute inset-[10%] z-[1] flex items-center justify-center rounded-sm"
						style="background: linear-gradient(to bottom, #faf6f0, #f5efe5); box-shadow: 0 2px 12px rgba(0,0,0,0.2), inset 0 1px 0 rgba(255,255,255,0.8);"
					>
						<div class="flex flex-col items-center gap-2">
							<div class="h-px w-8 bg-[#d4a853]/30"></div>
							<p class="font-serif text-sm text-[#0f172a]/20">K & C</p>
						</div>
					</div>
				{/if}
			</div>

			<!-- Left door panel -->
			<div
				bind:this={leftDoor}
				class="absolute inset-y-0 left-0 w-1/2 z-[10]"
				style="clip-path: inset(0 0% 0 0);"
			>
				<div
					class="absolute inset-0 rounded-l-[3px]"
					style="background: linear-gradient(180deg, #dc3030 0%, #c62828 15%, #b91c1c 40%, #a01515 75%, #8b1010 100%); box-shadow: inset -3px 0 8px rgba(0,0,0,0.2), inset 0 3px 6px rgba(255,200,150,0.12), inset 0 -3px 6px rgba(0,0,0,0.15);"
				>
					<div class="absolute inset-0 rounded-l-[3px] opacity-[0.04] bg-[url('data:image/svg+xml,%3Csvg%20viewBox%3D%220%200%20256%20256%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cfilter%20id%3D%22n%22%3E%3CfeTurbulence%20type%3D%22fractalNoise%22%20baseFrequency%3D%221.2%22%20numOctaves%3D%223%22%20stitchTiles%3D%22stitch%22%2F%3E%3C%2Ffilter%3E%3Crect%20width%3D%22100%25%22%20height%3D%22100%25%22%20filter%3D%22url(%23n)%22%2F%3E%3C%2Fsvg%3E')]"></div>
					<div class="absolute top-0 left-0 right-0 h-[20%] rounded-tl-[3px] bg-gradient-to-b from-white/[0.07] to-transparent"></div>
					<div class="absolute top-0 left-0 right-0 h-[1px] bg-[#e84040]/40"></div>
					<div class="absolute bottom-0 left-0 right-0 h-[1px] bg-[#600]/50"></div>
				</div>
			</div>

			<!-- Right door panel -->
			<div
				bind:this={rightDoor}
				class="absolute inset-y-0 right-0 w-1/2 z-[10]"
				style="clip-path: inset(0 0 0 0%);"
			>
				<div
					class="absolute inset-0 rounded-r-[3px]"
					style="background: linear-gradient(180deg, #dc3030 0%, #c62828 15%, #b91c1c 40%, #a01515 75%, #8b1010 100%); box-shadow: inset 3px 0 8px rgba(0,0,0,0.2), inset 0 3px 6px rgba(255,200,150,0.12), inset 0 -3px 6px rgba(0,0,0,0.15);"
				>
					<div class="absolute inset-0 rounded-r-[3px] opacity-[0.04] bg-[url('data:image/svg+xml,%3Csvg%20viewBox%3D%220%200%20256%20256%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cfilter%20id%3D%22n%22%3E%3CfeTurbulence%20type%3D%22fractalNoise%22%20baseFrequency%3D%221.2%22%20numOctaves%3D%223%22%20stitchTiles%3D%22stitch%22%2F%3E%3C%2Ffilter%3E%3Crect%20width%3D%22100%25%22%20height%3D%22100%25%22%20filter%3D%22url(%23n)%22%2F%3E%3C%2Fsvg%3E')]"></div>
					<div class="absolute top-0 left-0 right-0 h-[20%] rounded-tr-[3px] bg-gradient-to-b from-white/[0.07] to-transparent"></div>
					<div class="absolute top-0 left-0 right-0 h-[1px] bg-[#e84040]/40"></div>
					<div class="absolute bottom-0 left-0 right-0 h-[1px] bg-[#600]/50"></div>
				</div>
			</div>

			<!-- Gold border with decorative corners - overlays both panels -->
			<div bind:this={overlay} class="pointer-events-none absolute inset-0 z-[20]">
				<svg class="absolute inset-0 h-full w-full" viewBox="0 0 300 400" fill="none" preserveAspectRatio="none">
					<rect x="12" y="12" width="276" height="376" rx="2" stroke="#d4a853" stroke-width="1.5" opacity="0.6" />
					<rect x="20" y="20" width="260" height="360" rx="2" stroke="#d4a853" stroke-width="1" opacity="0.4" />
					<path d="M20 40 Q20 20 40 20" stroke="#d4a853" stroke-width="2" fill="none" opacity="0.7" />
					<path d="M12 48 Q12 12 48 12" stroke="#d4a853" stroke-width="2" fill="none" opacity="0.7" />
					<path d="M260 20 Q280 20 280 40" stroke="#d4a853" stroke-width="2" fill="none" opacity="0.7" />
					<path d="M252 12 Q288 12 288 48" stroke="#d4a853" stroke-width="2" fill="none" opacity="0.7" />
					<path d="M20 360 Q20 380 40 380" stroke="#d4a853" stroke-width="2" fill="none" opacity="0.7" />
					<path d="M12 352 Q12 388 48 388" stroke="#d4a853" stroke-width="2" fill="none" opacity="0.7" />
					<path d="M280 360 Q280 380 260 380" stroke="#d4a853" stroke-width="2" fill="none" opacity="0.7" />
					<path d="M288 352 Q288 388 252 388" stroke="#d4a853" stroke-width="2" fill="none" opacity="0.7" />
				</svg>

				<!-- 囍 character centered -->
				<div class="absolute inset-0 flex flex-col items-center justify-center">
					<div class="mb-8" style="filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));">
						<div class="w-[clamp(70px,22vw,130px)] h-[clamp(70px,22vw,130px)]">
							<svg width="100%" height="100%" viewBox="0 0 200 200" fill="none">
								<g fill="#d4a853">
									<rect x="15" y="18" width="60" height="8" rx="1" />
									<rect x="41" y="10" width="8" height="24" rx="1" />
									<rect x="20" y="38" width="50" height="7" rx="1" />
									<rect x="24" y="50" width="42" height="7" rx="1" />
									<rect x="24" y="50" width="7" height="28" rx="1" />
									<rect x="59" y="50" width="7" height="28" rx="1" />
									<rect x="24" y="71" width="42" height="7" rx="1" />
									<rect x="15" y="84" width="60" height="7" rx="1" />
									<rect x="15" y="96" width="7" height="38" rx="1" />
									<rect x="15" y="127" width="30" height="7" rx="1" />
									<rect x="45" y="96" width="7" height="38" rx="1" />
									<rect x="45" y="127" width="30" height="7" rx="1" />
									<rect x="68" y="96" width="7" height="38" rx="1" />
									<rect x="38" y="91" width="7" height="50" rx="1" />
									<rect x="15" y="140" width="60" height="7" rx="1" />
									<rect x="15" y="140" width="7" height="42" rx="1" />
									<rect x="68" y="140" width="7" height="42" rx="1" />
									<rect x="15" y="175" width="60" height="8" rx="1" />
									<rect x="125" y="18" width="60" height="8" rx="1" />
									<rect x="151" y="10" width="8" height="24" rx="1" />
									<rect x="130" y="38" width="50" height="7" rx="1" />
									<rect x="134" y="50" width="42" height="7" rx="1" />
									<rect x="134" y="50" width="7" height="28" rx="1" />
									<rect x="169" y="50" width="7" height="28" rx="1" />
									<rect x="134" y="71" width="42" height="7" rx="1" />
									<rect x="125" y="84" width="60" height="7" rx="1" />
									<rect x="125" y="96" width="7" height="38" rx="1" />
									<rect x="125" y="127" width="30" height="7" rx="1" />
									<rect x="155" y="96" width="7" height="38" rx="1" />
									<rect x="155" y="127" width="30" height="7" rx="1" />
									<rect x="178" y="96" width="7" height="38" rx="1" />
									<rect x="148" y="91" width="7" height="50" rx="1" />
									<rect x="125" y="140" width="60" height="7" rx="1" />
									<rect x="125" y="140" width="7" height="42" rx="1" />
									<rect x="178" y="140" width="7" height="42" rx="1" />
									<rect x="125" y="175" width="60" height="8" rx="1" />
									<rect x="75" y="38" width="50" height="7" rx="1" />
									<rect x="75" y="84" width="50" height="7" rx="1" />
									<rect x="93" y="18" width="14" height="8" rx="1" />
									<rect x="96" y="10" width="8" height="24" rx="1" />
									<rect x="75" y="50" width="50" height="7" rx="1" />
									<rect x="75" y="71" width="50" height="7" rx="1" />
									<rect x="96" y="50" width="8" height="28" rx="1" />
								</g>
							</svg>
						</div>
					</div>
				</div>
			</div>

			<!-- Tap target -->
			{#if !isOpen && !isOpening}
				<button
					onclick={handleOpen}
					class="absolute inset-0 z-[30] cursor-pointer"
					aria-label="Open envelope"
				></button>
			{/if}
		</div>

		<!-- Hint text -->
		{#if !isOpening && !isOpen}
			<div bind:this={hintEl} class="mt-6 flex flex-col items-center gap-2 animate-fade-in">
				<div class="animate-pulse-scale">
					<svg width="20" height="20" viewBox="0 0 20 20" fill="none" class="text-[#d4a853]/50">
						<circle cx="10" cy="10" r="7" stroke="currentColor" stroke-width="1.2" />
						<circle cx="10" cy="10" r="2" fill="currentColor" />
					</svg>
				</div>
				<p class="text-center font-serif text-xs tracking-[0.3em] text-[#d4a853]/50 uppercase">
					{t(locale, 'previewB.tapToOpen')}
				</p>
			</div>
		{/if}
	</div>
</div>

<style>
	@keyframes fade-in {
		from { opacity: 0; }
		to { opacity: 1; }
	}
	.animate-fade-in {
		animation: fade-in 0.8s ease-out 1.2s both;
	}
	@keyframes pulse-scale {
		0%, 100% { transform: scale(1); }
		50% { transform: scale(1.08); }
	}
	.animate-pulse-scale {
		animation: pulse-scale 2s ease-in-out infinite;
	}
</style>
