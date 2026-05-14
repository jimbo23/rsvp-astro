<script lang="ts">
	import { t } from '$lib/i18n';
	import type { Locale } from '$lib/i18n';
	import { supabase } from '$lib/supabase';
	import { rsvpSchema, dietaryOptions, type RsvpFormData } from '$lib/validations';
	import { fade, slide } from 'svelte/transition';

	let { locale }: { locale: Locale } = $props();

	let formData = $state<Partial<RsvpFormData>>({
		name: '',
		email: '',
		attendance: undefined,
		dietary: '',
		plusOne: false,
		plusOneName: '',
		plusOneDietary: '',
		songRequest: '',
		message: ''
	});

	let errors = $state<Record<string, string>>({});
	let submitting = $state(false);
	let submitted = $state(false);
	let emailFocused = $state(false);
	let emailSuggestions = $state<string[]>([]);

	const domains = ['gmail.com', 'outlook.com', 'yahoo.com', 'hotmail.com', 'icloud.com', 'live.com', 'protonmail.com', 'mail.com'];

	let showDietaryFields = $derived(formData.attendance === 'attending');

	$effect(() => {
		const email = formData.email || '';
		const atIndex = email.indexOf('@');
		if (atIndex > 0 && emailFocused) {
			const partial = email.slice(atIndex + 1);
			if (partial && !partial.includes('.')) {
				emailSuggestions = domains
					.filter(d => d.startsWith(partial))
					.map(d => email.slice(0, atIndex + 1) + d);
			} else {
				emailSuggestions = [];
			}
		} else {
			emailSuggestions = [];
		}
	});

	function selectSuggestion(suggestion: string) {
		formData.email = suggestion;
		emailSuggestions = [];
	}

	function validate(): boolean {
		const result = rsvpSchema.safeParse(formData);
		if (!result.success) {
			errors = {};
			for (const issue of result.error.issues) {
				const path = issue.path[0]?.toString() || 'form';
				errors[path] = issue.message;
			}
			return false;
		}
		errors = {};
		return true;
	}

	async function handleSubmit(e: Event) {
		e.preventDefault();
		if (!validate()) return;

		submitting = true;
		try {
			const { error } = await supabase.from('rsvps').insert({
				name: formData.name,
				email: formData.email,
				attendance: formData.attendance,
				dietary: formData.dietary || null,
				plus_one: formData.plusOne,
				plus_one_name: formData.plusOneName || null,
				plus_one_dietary: formData.plusOneDietary || null,
				song_request: formData.songRequest || null,
				message: formData.message || null
			});

			if (error) throw error;
			submitted = true;
		} catch (err) {
			errors = { form: 'Something went wrong. Please try again.' };
		} finally {
			submitting = false;
		}
	}
</script>

{#if submitted}
	<div class="text-center py-10 space-y-4" transition:fade>
		<div class="text-4xl mb-4">{formData.attendance === 'attending' ? '🎉' : '💌'}</div>
		<h3 class="font-serif text-2xl text-navy">
			{formData.attendance === 'attending' ? t(locale, 'rsvp.success.attending') : t(locale, 'rsvp.success.notAttending')}
		</h3>
	</div>
{:else}
	<form onsubmit={handleSubmit} class="space-y-5" transition:fade>
		<h2 class="font-serif text-2xl text-navy text-center mb-2">{t(locale, 'rsvp.title')}</h2>
		<p class="text-navy/50 text-sm text-center mb-6">{t(locale, 'rsvp.subtitle')}</p>

		<!-- Name -->
		<div>
			<label for="name" class="block text-xs text-navy/60 uppercase tracking-wider mb-1">
				{t(locale, 'rsvp.form.name')}
			</label>
			<input
				id="name"
				type="text"
				bind:value={formData.name}
				placeholder={t(locale, 'rsvp.form.namePlaceholder')}
				class="w-full px-4 py-2.5 bg-white border border-champagne-dark/30 rounded-lg text-navy text-sm focus:outline-none focus:border-gold transition-colors"
			/>
			{#if errors.name}<p class="text-rose text-xs mt-1" transition:slide>{errors.name}</p>{/if}
		</div>

		<!-- Email -->
		<div class="relative">
			<label for="email" class="block text-xs text-navy/60 uppercase tracking-wider mb-1">
				{t(locale, 'rsvp.form.email')}
			</label>
			<input
				id="email"
				type="email"
				bind:value={formData.email}
				placeholder={t(locale, 'rsvp.form.emailPlaceholder')}
				onfocus={() => emailFocused = true}
				onblur={() => setTimeout(() => emailFocused = false, 200)}
				class="w-full px-4 py-2.5 bg-white border border-champagne-dark/30 rounded-lg text-navy text-sm focus:outline-none focus:border-gold transition-colors"
			/>
			{#if emailSuggestions.length > 0}
				<div class="absolute z-10 w-full mt-1 bg-white border border-champagne-dark/20 rounded-lg shadow-lg overflow-hidden" transition:slide>
					{#each emailSuggestions as suggestion}
						<button
							type="button"
							class="w-full text-left px-4 py-2 text-sm text-navy hover:bg-champagne/30 transition-colors"
							onclick={() => selectSuggestion(suggestion)}
						>
							{suggestion}
						</button>
					{/each}
				</div>
			{/if}
			{#if errors.email}<p class="text-rose text-xs mt-1" transition:slide>{errors.email}</p>{/if}
		</div>

		<!-- Attendance -->
		<div>
			<p class="block text-xs text-navy/60 uppercase tracking-wider mb-2">
				{t(locale, 'rsvp.form.attendance')}
			</p>
			<div class="grid grid-cols-2 gap-3">
				<button
					type="button"
					onclick={() => formData.attendance = 'attending'}
					class="px-4 py-3 rounded-lg border text-sm transition-all {formData.attendance === 'attending' ? 'bg-gold text-navy border-gold font-medium' : 'border-champagne-dark/30 text-navy/60 hover:border-gold/50'}"
				>
					{t(locale, 'rsvp.form.attending')}
				</button>
				<button
					type="button"
					onclick={() => formData.attendance = 'not_attending'}
					class="px-4 py-3 rounded-lg border text-sm transition-all {formData.attendance === 'not_attending' ? 'bg-navy text-champagne border-navy font-medium' : 'border-champagne-dark/30 text-navy/60 hover:border-navy/50'}"
				>
					{t(locale, 'rsvp.form.notAttending')}
				</button>
			</div>
			{#if errors.attendance}<p class="text-rose text-xs mt-1" transition:slide>{errors.attendance}</p>{/if}
		</div>

		<!-- Conditional fields for attending -->
		{#if showDietaryFields}
			<div transition:slide>
				<!-- Dietary -->
				<div class="mb-4">
					<label for="dietary" class="block text-xs text-navy/60 uppercase tracking-wider mb-1">
						{t(locale, 'rsvp.form.dietary')}
					</label>
					<select
						id="dietary"
						bind:value={formData.dietary}
						class="w-full px-4 py-2.5 bg-white border border-champagne-dark/30 rounded-lg text-navy text-sm focus:outline-none focus:border-gold transition-colors"
					>
						{#each dietaryOptions as option}
							<option value={option}>{option}</option>
						{/each}
					</select>
				</div>

				<!-- Plus one toggle -->
				<div class="mb-4">
					<label class="flex items-center gap-3 cursor-pointer">
						<input
							type="checkbox"
							bind:checked={formData.plusOne}
							class="w-4 h-4 accent-gold"
						/>
						<span class="text-sm text-navy/70">{t(locale, 'rsvp.form.plusOne')}</span>
					</label>
				</div>

				<!-- Plus one fields -->
				{#if formData.plusOne}
					<div class="space-y-3 pl-4 border-l-2 border-gold/20" transition:slide>
						<div>
							<label for="plusOneName" class="block text-xs text-navy/60 uppercase tracking-wider mb-1">
								{t(locale, 'rsvp.form.plusOneName')}
							</label>
							<input
								id="plusOneName"
								type="text"
								bind:value={formData.plusOneName}
								class="w-full px-4 py-2.5 bg-white border border-champagne-dark/30 rounded-lg text-navy text-sm focus:outline-none focus:border-gold transition-colors"
							/>
							{#if errors.plusOneName}<p class="text-rose text-xs mt-1" transition:slide>{errors.plusOneName}</p>{/if}
						</div>
						<div>
							<label for="plusOneDietary" class="block text-xs text-navy/60 uppercase tracking-wider mb-1">
								{t(locale, 'rsvp.form.plusOneDietary')}
							</label>
							<select
								id="plusOneDietary"
								bind:value={formData.plusOneDietary}
								class="w-full px-4 py-2.5 bg-white border border-champagne-dark/30 rounded-lg text-navy text-sm focus:outline-none focus:border-gold transition-colors"
							>
								{#each dietaryOptions as option}
									<option value={option}>{option}</option>
								{/each}
							</select>
						</div>
					</div>
				{/if}

				<!-- Song request -->
				<div class="mt-4">
					<label for="song" class="block text-xs text-navy/60 uppercase tracking-wider mb-1">
						{t(locale, 'rsvp.form.songRequest')}
					</label>
					<input
						id="song"
						type="text"
						bind:value={formData.songRequest}
						placeholder={t(locale, 'rsvp.form.songRequestPlaceholder')}
						class="w-full px-4 py-2.5 bg-white border border-champagne-dark/30 rounded-lg text-navy text-sm focus:outline-none focus:border-gold transition-colors"
					/>
				</div>
			</div>
		{/if}

		<!-- Message -->
		<div>
			<label for="message" class="block text-xs text-navy/60 uppercase tracking-wider mb-1">
				{t(locale, 'rsvp.form.message')}
			</label>
			<textarea
				id="message"
				bind:value={formData.message}
				placeholder={t(locale, 'rsvp.form.messagePlaceholder')}
				rows="3"
				class="w-full px-4 py-2.5 bg-white border border-champagne-dark/30 rounded-lg text-navy text-sm focus:outline-none focus:border-gold transition-colors resize-none"
			></textarea>
		</div>

		<!-- Error -->
		{#if errors.form}
			<p class="text-rose text-sm text-center" transition:fade>{errors.form}</p>
		{/if}

		<!-- Submit -->
		<button
			type="submit"
			disabled={submitting || !formData.attendance}
			class="w-full py-3 bg-gold text-navy font-medium rounded-lg hover:bg-gold-light transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm tracking-wide"
		>
			{submitting ? t(locale, 'rsvp.form.submitting') : t(locale, 'rsvp.form.submit')}
		</button>
	</form>
{/if}
