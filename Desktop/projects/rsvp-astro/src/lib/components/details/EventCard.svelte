<script lang="ts">
	import { onMount } from 'svelte';

	let { title, time, venue, description }: {
		title: string;
		time: string;
		venue: string;
		description: string;
	} = $props();

	let card: HTMLDivElement;
	let glowX = $state(50);
	let glowY = $state(50);

	function handleMouseMove(e: MouseEvent) {
		const rect = card.getBoundingClientRect();
		glowX = ((e.clientX - rect.left) / rect.width) * 100;
		glowY = ((e.clientY - rect.top) / rect.height) * 100;
	}

	onMount(async () => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

		const { gsap } = await import('gsap');
		const { ScrollTrigger } = await import('gsap/ScrollTrigger');
		gsap.registerPlugin(ScrollTrigger);

		gsap.fromTo(card,
			{ opacity: 0, y: 40 },
			{
				opacity: 1, y: 0, duration: 0.8, ease: 'power3.out',
				scrollTrigger: { trigger: card, start: 'top 85%' }
			}
		);
	});
</script>

<div
	bind:this={card}
	class="relative p-8 rounded-xl border border-gold/15 bg-navy-light/50 overflow-hidden opacity-0 group"
	onmousemove={handleMouseMove}
>
	<!-- Mouse-tracking glow -->
	<div
		class="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
		style="background: radial-gradient(300px circle at {glowX}% {glowY}%, rgba(212,175,55,0.06), transparent)"
	></div>

	<div class="relative z-10 space-y-3">
		<h3 class="font-serif text-2xl text-champagne">{title}</h3>
		<p class="text-gold text-sm font-medium">{time}</p>
		<p class="text-champagne/70 text-sm">{venue}</p>
		<p class="text-champagne/50 text-sm leading-relaxed">{description}</p>
	</div>
</div>
