<script lang="ts">
	import { Trash2 } from 'lucide-svelte';

	interface Guest {
		id: string;
		name: string;
		email: string;
		attendance: string;
		dietary: string | null;
		plus_one: boolean;
		plus_one_name: string | null;
		created_at: string;
	}

	let { guests, onDelete }: { guests: Guest[]; onDelete: (id: string) => void } = $props();

	let search = $state('');
	let filter = $state<'all' | 'attending' | 'not_attending'>('all');
	let sortBy = $state<'name' | 'created_at'>('created_at');
	let sortDir = $state<'asc' | 'desc'>('desc');

	let filtered = $derived.by(() => {
		let result = guests;
		if (filter !== 'all') {
			result = result.filter(g => g.attendance === filter);
		}
		if (search) {
			const q = search.toLowerCase();
			result = result.filter(g => g.name.toLowerCase().includes(q) || g.email.toLowerCase().includes(q));
		}
		result = [...result].sort((a, b) => {
			const aVal = a[sortBy] || '';
			const bVal = b[sortBy] || '';
			return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
		});
		return result;
	});

	function toggleSort(col: 'name' | 'created_at') {
		if (sortBy === col) {
			sortDir = sortDir === 'asc' ? 'desc' : 'asc';
		} else {
			sortBy = col;
			sortDir = 'asc';
		}
	}
</script>

<div class="space-y-4">
	<!-- Filters -->
	<div class="flex flex-wrap gap-3">
		<input
			type="text"
			bind:value={search}
			placeholder="Search guests..."
			class="px-4 py-2 bg-navy-light border border-gold/20 rounded-lg text-champagne text-sm focus:outline-none focus:border-gold transition-colors placeholder:text-champagne/30 flex-1 min-w-[200px]"
		/>
		<div class="flex gap-2">
			{#each [
				{ value: 'all', label: 'All' },
				{ value: 'attending', label: 'Attending' },
				{ value: 'not_attending', label: 'Declined' }
			] as opt}
				<button
					onclick={() => filter = opt.value as typeof filter}
					class="px-3 py-2 text-xs rounded-lg transition-colors {filter === opt.value ? 'bg-gold text-navy' : 'border border-gold/20 text-champagne/60 hover:border-gold/40'}"
				>
					{opt.label}
				</button>
			{/each}
		</div>
	</div>

	<!-- Table -->
	<div class="overflow-x-auto rounded-xl border border-gold/10">
		<table class="w-full text-sm">
			<thead>
				<tr class="border-b border-gold/10 bg-navy-light">
					<th class="text-left p-3 text-champagne/50 font-normal cursor-pointer hover:text-gold" onclick={() => toggleSort('name')}>
						Name {sortBy === 'name' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
					</th>
					<th class="text-left p-3 text-champagne/50 font-normal">Email</th>
					<th class="text-left p-3 text-champagne/50 font-normal">Status</th>
					<th class="text-left p-3 text-champagne/50 font-normal">Dietary</th>
					<th class="text-left p-3 text-champagne/50 font-normal">Plus One</th>
					<th class="text-left p-3 text-champagne/50 font-normal cursor-pointer hover:text-gold" onclick={() => toggleSort('created_at')}>
						Date {sortBy === 'created_at' ? (sortDir === 'asc' ? '↑' : '↓') : ''}
					</th>
					<th class="p-3"></th>
				</tr>
			</thead>
			<tbody>
				{#each filtered as guest (guest.id)}
					<tr class="border-b border-gold/5 hover:bg-navy-light/50 transition-colors">
						<td class="p-3 text-champagne">{guest.name}</td>
						<td class="p-3 text-champagne/60">{guest.email}</td>
						<td class="p-3">
							<span class="px-2 py-0.5 rounded text-xs {guest.attendance === 'attending' ? 'bg-sage/20 text-sage' : 'bg-rose/20 text-rose'}">
								{guest.attendance === 'attending' ? 'Attending' : 'Declined'}
							</span>
						</td>
						<td class="p-3 text-champagne/60">{guest.dietary || '—'}</td>
						<td class="p-3 text-champagne/60">{guest.plus_one ? guest.plus_one_name : '—'}</td>
						<td class="p-3 text-champagne/40 text-xs">{new Date(guest.created_at).toLocaleDateString()}</td>
						<td class="p-3">
							<button
								onclick={() => onDelete(guest.id)}
								class="text-champagne/30 hover:text-rose transition-colors"
							>
								<Trash2 size={14} />
							</button>
						</td>
					</tr>
				{/each}
			</tbody>
		</table>
	</div>

	<p class="text-champagne/30 text-xs">{filtered.length} guests</p>
</div>
