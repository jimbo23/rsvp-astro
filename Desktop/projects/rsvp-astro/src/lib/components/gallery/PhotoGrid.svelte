<script lang="ts">
	import { onMount } from 'svelte';

	let items: HTMLDivElement[] = [];

	const placeholders = Array(9).fill(null).map((_, i) => ({
		id: i,
		aspect: i % 3 === 0 ? 'aspect-[3/4]' : i % 3 === 1 ? 'aspect-square' : 'aspect-[4/3]'
	}));

	onMount(async () => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		const { gsap } = await import('gsap');
		const { ScrollTrigger } = await import('gsap/ScrollTrigger');
		gsap.registerPlugin(ScrollTrigger);

		items.forEach((item, i) => {
			gsap.fromTo(item,
				{ opacity: 0, y: 30 },
				{
					opacity: 1, y: 0, duration: 0.6, delay: i * 0.1, ease: 'power3.out',
					scrollTrigger: { trigger: item, start: 'top 90%' }
				}
			);
		});
	});
</script>

<div class="columns-2 md:columns-3 gap-4 space-y-4">
	{#each placeholders as photo, i}
		<div
			bind:this={items[i]}
			class="{photo.aspect} bg-navy-light border border-gold/10 rounded-lg overflow-hidden opacity-0 hover:border-gold/30 transition-colors"
		>
			<div class="w-full h-full flex items-center justify-center text-champagne/20 text-xs">
				Photo {photo.id + 1}
			</div>
		</div>
	{/each}
</div>
