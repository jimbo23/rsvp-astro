<script lang="ts">
	import HeroSection from '$lib/components/home/HeroSection.svelte';
	import CountdownTimer from '$lib/components/home/CountdownTimer.svelte';
	import { page } from '$app/state';
	import type { Locale } from '$lib/i18n';

	let locale = $derived(page.params.locale as Locale);
</script>

<div class="min-h-screen">
	<HeroSection {locale} />
	<CountdownTimer {locale} />
</div>
