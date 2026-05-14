<script lang="ts">
	let { stats }: { stats: { total: number; attending: number; declined: number; plusOnes: number } } = $props();
</script>

<div class="grid grid-cols-2 md:grid-cols-4 gap-4">
	{#each [
		{ label: 'Total', value: stats.total, color: 'text-champagne' },
		{ label: 'Attending', value: stats.attending, color: 'text-sage' },
		{ label: 'Declined', value: stats.declined, color: 'text-rose' },
		{ label: 'Plus Ones', value: stats.plusOnes, color: 'text-gold' }
	] as card}
		<div class="p-5 bg-navy-light border border-gold/10 rounded-xl">
			<p class="text-champagne/50 text-xs uppercase tracking-wider">{card.label}</p>
			<p class="font-serif text-3xl {card.color} mt-1">{card.value}</p>
		</div>
	{/each}
</div>
