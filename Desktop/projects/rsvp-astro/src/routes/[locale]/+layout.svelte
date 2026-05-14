<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import Navbar from '$lib/components/layout/Navbar.svelte';
	import { setContext, onMount } from 'svelte';

	let { children } = $props();

	let locale = $derived(page.params.locale || 'en');
	let isFullscreenPage = $derived(
		page.url.pathname.includes('/rsvp') ||
		page.url.pathname.includes('/preview-b')
	);

	setContext('locale', () => locale);

	$effect(() => {
		document.documentElement.lang = locale;
		document.cookie = `locale=${locale};path=/;max-age=${60 * 60 * 24 * 365};SameSite=Lax`;
	});

	onMount(() => {
		const path = page.url.pathname;
		if (path === `/${locale}` || path === `/${locale}/`) {
			goto(`/${locale}/rsvp`, { replaceState: true });
		}
	});
</script>

<svelte:head>
	<meta name="content-language" content={locale} />
</svelte:head>

{#if !isFullscreenPage}
	<Navbar {locale} />
{/if}

{@render children()}
