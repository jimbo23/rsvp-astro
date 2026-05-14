<script lang="ts">
	import { page } from '$app/state';
	import { supabase } from '$lib/supabase';
	import { onMount } from 'svelte';
	import type { Locale } from '$lib/i18n';
	import RsvpTable from '$lib/components/admin/RsvpTable.svelte';
	import StatsCards from '$lib/components/admin/StatsCards.svelte';

	import { goto } from '$app/navigation';

	let locale = $derived(page.params.locale as Locale);

	interface Guest {
		id: string;
		name: string;
		email: string;
		attendance: string;
		dietary: string | null;
		plus_one: boolean;
		plus_one_name: string | null;
		plus_one_dietary: string | null;
		song_request: string | null;
		message: string | null;
		created_at: string;
	}

	let guests = $state<Guest[]>([]);
	let loading = $state(true);

	onMount(async () => {
		const { data } = await supabase
			.from('rsvps')
			.select('*')
			.order('created_at', { ascending: false });

		guests = data || [];
		loading = false;
	});

	let stats = $derived({
		total: guests.length,
		attending: guests.filter(g => g.attendance === 'attending').length,
		declined: guests.filter(g => g.attendance === 'not_attending').length,
		plusOnes: guests.filter(g => g.plus_one).length
	});

	async function deleteGuest(id: string) {
		guests = guests.filter(g => g.id !== id);
		await supabase.from('rsvps').delete().eq('id', id);
	}

	async function signOut() {
		await supabase.auth.signOut();
		goto(`/${locale}/admin/login`);
	}

	function exportCsv() {
		const headers = ['Name', 'Email', 'Attendance', 'Dietary', 'Plus One', 'Plus One Name', 'Song Request', 'Message'];
		const rows = guests.map(g => [
			g.name, g.email, g.attendance, g.dietary || '', g.plus_one ? 'Yes' : 'No',
			g.plus_one_name || '', g.song_request || '', g.message || ''
		]);
		const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
		const blob = new Blob([csv], { type: 'text/csv' });
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = 'rsvp-guests.csv';
		a.click();
		URL.revokeObjectURL(url);
	}
</script>

<div class="space-y-8">
	<div class="flex items-center justify-between">
		<h1 class="font-serif text-3xl text-champagne">Dashboard</h1>
		<div class="flex gap-3">
			<button
				onclick={exportCsv}
				class="px-4 py-2 text-xs border border-gold/30 text-gold rounded hover:bg-gold/10 transition-colors"
			>
				Export CSV
			</button>
			<button
				onclick={signOut}
				class="px-4 py-2 text-xs border border-rose/30 text-rose rounded hover:bg-rose/10 transition-colors"
			>
				Sign Out
			</button>
		</div>
	</div>

	<StatsCards {stats} />

	{#if loading}
		<div class="flex justify-center py-10">
			<div class="w-6 h-6 border-2 border-gold border-t-transparent rounded-full animate-spin"></div>
		</div>
	{:else}
		<RsvpTable {guests} onDelete={deleteGuest} />
	{/if}
</div>
