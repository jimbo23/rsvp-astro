<script lang="ts">
	import { page } from '$app/state';
	import { t } from '$lib/i18n';
	import type { Locale } from '$lib/i18n';
	import EventCard from '$lib/components/details/EventCard.svelte';
	import Timeline from '$lib/components/details/Timeline.svelte';

	let locale = $derived(page.params.locale as Locale);
</script>

<div class="min-h-screen pt-24 pb-16 px-6">
	<div class="max-w-3xl mx-auto space-y-16">
		<header class="text-center space-y-4">
			<h1 class="font-serif text-5xl text-champagne">{t(locale, 'details.title')}</h1>
			<div class="w-16 h-px bg-gold/40 mx-auto"></div>
		</header>

		<Timeline {locale} />

		<div class="grid md:grid-cols-2 gap-6">
			<EventCard
				title={t(locale, 'details.ceremony.title')}
				time={t(locale, 'details.ceremony.time')}
				venue={t(locale, 'details.ceremony.venue')}
				description={t(locale, 'details.ceremony.description')}
			/>
			<EventCard
				title={t(locale, 'details.reception.title')}
				time={t(locale, 'details.reception.time')}
				venue={t(locale, 'details.reception.venue')}
				description={t(locale, 'details.reception.description')}
			/>
		</div>

		<div class="text-center p-8 border border-gold/20 rounded-xl">
			<h3 class="font-serif text-xl text-gold mb-2">{t(locale, 'details.dressCode.title')}</h3>
			<p class="text-champagne/60 text-sm">{t(locale, 'details.dressCode.description')}</p>
		</div>
	</div>
</div>
