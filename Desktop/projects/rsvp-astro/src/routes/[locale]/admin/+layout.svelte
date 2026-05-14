<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { supabase } from '$lib/supabase';
	import { onMount } from 'svelte';

	let { children } = $props();
	let locale = $derived(page.params.locale || 'en');
	let isLoginPage = $derived(page.url.pathname.endsWith('/login'));
	let authenticated = $state(false);
	let loading = $state(true);

	onMount(async () => {
		const { data: { session } } = await supabase.auth.getSession();
		if (!session && !isLoginPage) {
			goto(`/${locale}/admin/login`);
		} else if (session) {
			authenticated = true;
		}
		loading = false;
	});
</script>

{#if isLoginPage}
	{@render children()}
{:else if loading}
	<div class="min-h-screen flex items-center justify-center">
		<div class="w-6 h-6 border-2 border-gold border-t-transparent rounded-full animate-spin"></div>
	</div>
{:else if authenticated}
	<div class="min-h-screen pt-20 pb-10 px-6">
		<div class="max-w-6xl mx-auto">
			{@render children()}
		</div>
	</div>
{/if}
