<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount } from 'svelte';

	let selectedLocale = $state('en');

	onMount(() => {
		const saved = document.cookie
			.split('; ')
			.find(row => row.startsWith('locale='))
			?.split('=')[1];
		if (saved === 'en' || saved === 'zh') {
			goto(`/${saved}/rsvp`);
		}
	});

	function selectLocale(locale: string) {
		document.cookie = `locale=${locale};path=/;max-age=31536000`;
		goto(`/${locale}/rsvp`);
	}
</script>

<div class="min-h-screen flex items-center justify-center bg-navy">
	<div class="text-center space-y-8">
		<h1 class="font-serif text-5xl text-champagne">Kiefer & Caryin</h1>
		<p class="text-champagne/60 text-sm tracking-widest uppercase">Select your language</p>
		<div class="flex gap-6">
			<button
				onclick={() => selectLocale('en')}
				class="px-8 py-3 border border-gold/40 text-gold hover:bg-gold/10 transition-colors rounded font-sans text-sm tracking-wide"
			>
				English
			</button>
			<button
				onclick={() => selectLocale('zh')}
				class="px-8 py-3 border border-gold/40 text-gold hover:bg-gold/10 transition-colors rounded font-sans text-sm tracking-wide"
			>
				中文
			</button>
		</div>
	</div>
</div>
