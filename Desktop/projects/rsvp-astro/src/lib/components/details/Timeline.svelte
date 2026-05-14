<script lang="ts">
	import { onMount } from 'svelte';
	import type { Locale } from '$lib/i18n';

	let { locale }: { locale: Locale } = $props();

	let line: HTMLDivElement;

	const events = [
		{ time: '3:30 PM', label: 'Guest Arrival', labelZh: '宾客到达' },
		{ time: '4:00 PM', label: 'Ceremony', labelZh: '婚礼仪式' },
		{ time: '5:00 PM', label: 'Cocktail Hour', labelZh: '鸡尾酒时间' },
		{ time: '6:00 PM', label: 'Reception & Dinner', labelZh: '婚宴晚餐' },
		{ time: '8:00 PM', label: 'Dancing & Celebration', labelZh: '舞蹈与庆祝' }
	];

	onMount(async () => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		const { gsap } = await import('gsap');
		const { ScrollTrigger } = await import('gsap/ScrollTrigger');
		gsap.registerPlugin(ScrollTrigger);

		gsap.fromTo(line,
			{ scaleY: 0 },
			{
				scaleY: 1, duration: 1.5, ease: 'power2.out',
				scrollTrigger: { trigger: line, start: 'top 80%' }
			}
		);
	});
</script>

<div class="relative py-8">
	<div bind:this={line} class="absolute left-4 md:left-1/2 top-0 bottom-0 w-px bg-gold/30 origin-top scale-y-0"></div>

	<div class="space-y-8">
		{#each events as event, i}
			<div class="relative flex items-center gap-6 {i % 2 === 0 ? 'md:flex-row' : 'md:flex-row-reverse'} pl-10 md:pl-0">
				<!-- Dot -->
				<div class="absolute left-3 md:left-1/2 md:-translate-x-1/2 w-3 h-3 rounded-full bg-gold border-2 border-navy"></div>

				<!-- Content -->
				<div class="md:w-1/2 {i % 2 === 0 ? 'md:text-right md:pr-10' : 'md:text-left md:pl-10'}">
					<p class="text-gold text-xs tracking-wider">{event.time}</p>
					<p class="text-champagne font-serif text-lg">{locale === 'zh' ? event.labelZh : event.label}</p>
				</div>
				<div class="hidden md:block md:w-1/2"></div>
			</div>
		{/each}
	</div>
</div>
