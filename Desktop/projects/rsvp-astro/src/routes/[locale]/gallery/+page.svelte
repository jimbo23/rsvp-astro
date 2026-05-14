<script lang="ts">
	import { page } from '$app/state';
	import type { Locale } from '$lib/i18n';
	import PhotoGrid from '$lib/components/gallery/PhotoGrid.svelte';

	let locale = $derived(page.params.locale as Locale);
</script>

<div class="min-h-screen pt-24 pb-16 px-6">
	<div class="max-w-5xl mx-auto space-y-10">
		<header class="text-center space-y-4">
			<h1 class="font-serif text-5xl text-champagne">Gallery</h1>
			<div class="w-16 h-px bg-gold/40 mx-auto"></div>
		</header>

		<PhotoGrid />
	</div>
</div>
