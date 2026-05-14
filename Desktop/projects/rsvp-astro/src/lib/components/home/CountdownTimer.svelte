<script lang="ts">
	import { onMount } from 'svelte';
	import { t } from '$lib/i18n';
	import type { Locale } from '$lib/i18n';

	let { locale }: { locale: Locale } = $props();

	const weddingDate = new Date('2027-01-02T16:00:00');

	let days = $state(0);
	let hours = $state(0);
	let minutes = $state(0);
	let seconds = $state(0);
	let mounted = $state(false);

	function update() {
		const now = new Date();
		const diff = weddingDate.getTime() - now.getTime();

		if (diff <= 0) {
			days = hours = minutes = seconds = 0;
			return;
		}

		days = Math.floor(diff / (1000 * 60 * 60 * 24));
		hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
		minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
		seconds = Math.floor((diff % (1000 * 60)) / 1000);
	}

	onMount(() => {
		update();
		mounted = true;
		const interval = setInterval(update, 1000);
		return () => clearInterval(interval);
	});
</script>

<section class="py-20 px-6 bg-navy-light">
	<div class="max-w-2xl mx-auto">
		{#if mounted}
			<div class="grid grid-cols-4 gap-4 text-center">
				{#each [
					{ value: days, label: t(locale, 'hero.countdown.days') },
					{ value: hours, label: t(locale, 'hero.countdown.hours') },
					{ value: minutes, label: t(locale, 'hero.countdown.minutes') },
					{ value: seconds, label: t(locale, 'hero.countdown.seconds') }
				] as item}
					<div class="space-y-2">
						<div class="font-serif text-4xl md:text-5xl text-gold tabular-nums">
							{String(item.value).padStart(2, '0')}
						</div>
						<div class="text-champagne/50 text-xs tracking-widest uppercase">
							{item.label}
						</div>
					</div>
				{/each}
			</div>
		{/if}
	</div>
</section>
