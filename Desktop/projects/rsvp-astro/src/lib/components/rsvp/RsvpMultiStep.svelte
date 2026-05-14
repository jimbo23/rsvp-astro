<script lang="ts">
	import { onMount } from 'svelte';
	import { t } from '$lib/i18n';
	import type { Locale } from '$lib/i18n';
	import { supabase } from '$lib/supabase';
	import { slide } from 'svelte/transition';

	let { locale, isActive = false }: { locale: Locale; isActive?: boolean } = $props();

	let step = $state<'attend' | 'details' | 'dietary' | 'success'>('attend');
	let direction = $state(1);
	let name = $state('');
	let email = $state('');
	let phonePrefix = $state('+65');
	let phone = $state('');
	let attending = $state<'yes' | 'no' | ''>('');
	let showCelebration = $state(false);
	let showDeclineReaction = $state(false);
	let dietary = $state('None');
	let guests = $state<{ name: string; dietary: string }[]>([]);
	let songRequest = $state('');
	let error = $state('');
	let isPending = $state(false);
	let nameInput = $state<HTMLInputElement | null>(null);
	let declineNameInput = $state<HTMLInputElement | null>(null);

	// Email autocomplete
	let emailFocused = $state(false);
	let emailSuggestions = $state<string[]>([]);
	const domains = ['gmail.com', 'outlook.com', 'yahoo.com', 'hotmail.com', 'icloud.com', 'live.com', 'protonmail.com', 'mail.com'];

	onMount(() => {
		const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
		if (tz === 'Asia/Kuala_Lumpur') phonePrefix = '+60';
	});

	$effect(() => {
		const atIndex = email.indexOf('@');
		if (atIndex > 0 && emailFocused) {
			const partial = email.slice(atIndex + 1);
			if (partial && !partial.includes('.')) {
				emailSuggestions = domains.filter(d => d.startsWith(partial)).map(d => email.slice(0, atIndex + 1) + d);
			} else {
				emailSuggestions = [];
			}
		} else {
			emailSuggestions = [];
		}
	});

	$effect(() => {
		if (isActive && step === 'details' && !name && nameInput) {
			setTimeout(() => nameInput?.focus(), 100);
		}
	});

	function selectSuggestion(suggestion: string) {
		email = suggestion;
		emailSuggestions = [];
	}

	function handleAttendingSelect(value: 'yes' | 'no') {
		attending = value;
		if (value === 'yes') {
			showCelebration = true;
			showDeclineReaction = false;
			setTimeout(() => { showCelebration = false; }, 3800);
		} else {
			showDeclineReaction = true;
			showCelebration = false;
			setTimeout(() => { showDeclineReaction = false; }, 1600);
			setTimeout(() => declineNameInput?.focus(), 300);
		}
	}

	async function handleDeclineSubmit() {
		if (!name.trim()) return;
		error = '';
		isPending = true;
		try {
			const { error: err } = await supabase.from('rsvps').insert({
				name: name.trim(),
				email: '',
				attendance: 'not_attending',
				dietary: null,
				plus_one: false,
				plus_one_name: null,
				plus_one_dietary: null,
				song_request: null,
				message: null
			});
			if (err) throw err;
			step = 'success';
		} catch {
			error = 'Something went wrong. Please try again.';
		} finally {
			isPending = false;
		}
	}

	async function handleFinalSubmit() {
		if (!name.trim()) return;
		error = '';
		isPending = true;
		try {
			const { error: err } = await supabase.from('rsvps').insert({
				name: name.trim(),
				email: email.trim(),
				attendance: 'attending',
				dietary: dietary,
				plus_one: guests.length > 0,
				plus_one_name: guests.map(g => g.name.trim()).filter(Boolean).join(', ') || null,
				plus_one_dietary: guests[0]?.dietary || null,
				song_request: songRequest.trim() || null,
				message: null
			});
			if (err) throw err;
			step = 'success';
		} catch {
			error = 'Something went wrong. Please try again.';
		} finally {
			isPending = false;
		}
	}

	let ctaLabel = $derived.by(() => {
		if (isPending) return t(locale, 'previewB.rsvp.sending');
		if (step === 'attend' && attending === 'no') return t(locale, 'previewB.rsvp.sendRsvp');
		if (step === 'dietary') return t(locale, 'previewB.rsvp.sendRsvp');
		return t(locale, 'previewB.rsvp.continue');
	});
</script>

{#if step === 'success'}
	<div class="relative flex h-full flex-col items-center justify-center px-6 py-8">
		<div class="absolute inset-0 rounded-sm bg-gradient-to-b from-[#f5f0e8] to-[#efe8dc]">
			<div class="absolute inset-0 rounded-sm opacity-25 bg-[url('data:image/svg+xml,%3Csvg%20viewBox%3D%220%200%20256%20256%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cfilter%20id%3D%22p%22%3E%3CfeTurbulence%20type%3D%22fractalNoise%22%20baseFrequency%3D%220.8%22%20numOctaves%3D%224%22%20stitchTiles%3D%22stitch%22%2F%3E%3C%2Ffilter%3E%3Crect%20width%3D%22100%25%22%20height%3D%22100%25%22%20filter%3D%22url(%23p)%22%2F%3E%3C%2Fsvg%3E')]"></div>
		</div>
		<div class="relative z-10 flex flex-col items-center text-center">
			<div class="relative mb-5">
				<div class="success-particles">
					{#each Array(10) as _, i}
						<div
							class="particle"
							style="--angle: {(i / 10) * 360}deg; --radius: {30 + Math.random() * 20}px; --delay: {Math.random() * 0.3 + 0.3}s; --color: {['#d4a853', '#e8c875', '#b8942e', '#f0d68a'][i % 4]};"
						></div>
					{/each}
				</div>
				<div class="flex h-14 w-14 items-center justify-center rounded-full border border-[#a67c2e]/30 bg-[#a67c2e]/5 animate-success-pop">
					<svg viewBox="0 0 24 24" class="h-7 w-7 text-[#a67c2e]" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round">
						<path d="M5 13l4 4L19 7" class="animate-check-draw" />
					</svg>
				</div>
			</div>
			<h3 class="font-display text-xl text-[#070f1a] animate-fade-up" style="animation-delay: 0.6s;">
				{t(locale, 'previewB.rsvp.thankYou')}
			</h3>
			<p class="mt-2 font-sans text-sm text-[#0d1b2a]/50 animate-fade-up" style="animation-delay: 0.8s;">
				{attending === 'yes' ? t(locale, 'previewB.rsvp.successAccept') : t(locale, 'previewB.rsvp.successDecline')}
			</p>
		</div>
	</div>
{:else}
	<div class="relative flex h-full flex-col px-6 py-8">
		<div class="absolute inset-0 rounded-sm bg-gradient-to-b from-[#f5f0e8] to-[#efe8dc]">
			<div class="absolute inset-0 rounded-sm opacity-25 bg-[url('data:image/svg+xml,%3Csvg%20viewBox%3D%220%200%20256%20256%22%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%3E%3Cfilter%20id%3D%22p%22%3E%3CfeTurbulence%20type%3D%22fractalNoise%22%20baseFrequency%3D%220.8%22%20numOctaves%3D%224%22%20stitchTiles%3D%22stitch%22%2F%3E%3C%2Ffilter%3E%3Crect%20width%3D%22100%25%22%20height%3D%22100%25%22%20filter%3D%22url(%23p)%22%2F%3E%3C%2Fsvg%3E')]"></div>
		</div>
		<div class="relative z-10 flex flex-1 flex-col overflow-hidden">
			<h2 class="mb-1 text-center font-display text-2xl tracking-wide text-[#070f1a]">
				{t(locale, 'previewB.rsvp.title')}
			</h2>
			<p class="mb-6 text-center font-serif text-xs text-[#0d1b2a]/50">
				{t(locale, 'previewB.rsvp.subtitle')}
			</p>

			<div class="flex-1 overflow-y-auto hide-scrollbar">
				{#if step === 'attend'}
					<div class="flex flex-col items-center justify-center gap-6 h-full step-transition">
						<p class="font-serif text-sm text-[#0d1b2a]/70">
							{t(locale, 'previewB.rsvp.attending')}
						</p>

						<div class="relative flex w-full max-w-[280px] gap-2">
							<button
								type="button"
								onclick={() => handleAttendingSelect('yes')}
								class="relative flex-1 cursor-pointer overflow-hidden rounded-sm border border-transparent px-3 py-3 font-sans text-[12px] transition-colors duration-200 {attending === 'yes' ? 'text-[#070f1a]' : 'border-[#0d1b2a]/15 text-[#0d1b2a]/50 hover:border-[#0d1b2a]/30'}"
							>
								<span class="relative z-10">{t(locale, 'previewB.rsvp.accept')}</span>
								{#if attending === 'yes' && showCelebration}
									<span class="absolute left-1/2 top-1/2 -translate-x-1/2 pointer-events-none text-lg z-20 animate-celebration">🎉</span>
								{/if}
							</button>
							<button
								type="button"
								onclick={() => handleAttendingSelect('no')}
								class="relative flex-1 cursor-pointer overflow-hidden rounded-sm border border-transparent px-3 py-3 font-sans text-[12px] transition-colors duration-200 {attending === 'no' ? 'text-[#070f1a]' : 'border-[#0d1b2a]/15 text-[#0d1b2a]/50 hover:border-[#0d1b2a]/30'}"
							>
								<span class="relative z-10">{t(locale, 'previewB.rsvp.decline')}</span>
								{#if attending === 'no' && showDeclineReaction}
									<span class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none text-lg z-20 animate-decline">🥲</span>
								{/if}
							</button>
							<!-- Sliding highlight border -->
							{#if attending}
								<div
									class="absolute inset-y-0 rounded-sm border pointer-events-none attending-highlight"
									class:border-gold-500={attending === 'yes'}
									class:bg-gold-500-10={attending === 'yes'}
									class:border-navy={attending === 'no'}
									class:bg-navy-5={attending === 'no'}
									style="left: {attending === 'yes' ? '0' : 'calc(50% + 4px)'}; right: {attending === 'yes' ? 'calc(50% + 4px)' : '0'};"
								></div>
							{/if}
						</div>

						<!-- Name field for decline -->
						<div class="w-full max-w-[280px] space-y-4 transition-opacity duration-300 {attending === 'no' ? 'opacity-100' : 'opacity-0 pointer-events-none'}">
								<div>
								<label class="mb-1 flex items-center gap-2 font-sans text-[11px] tracking-wider text-[#0d1b2a]/60 uppercase">
									{t(locale, 'previewB.rsvp.name')} <span class="text-[#a67c2e]/70">*</span>
								</label>
								<input
									bind:this={declineNameInput}
									type="text"
									placeholder={t(locale, 'previewB.rsvp.namePlaceholder')}
									bind:value={name}
									tabindex={attending === 'no' ? 0 : -1}
									class="w-full border-b border-[#0d1b2a]/20 bg-transparent px-0 py-2 font-sans text-[16px] text-[#070f1a] placeholder:text-[#0d1b2a]/25 focus:border-[#a67c2e] focus:outline-none"
								/>
							</div>
							{#if error}
								<p class="text-center font-sans text-xs text-red-600/80">{error}</p>
							{/if}
						</div>
					</div>
				{:else if step === 'details'}
					<div class="space-y-4 step-transition">
						<div>
							<label class="mb-1 flex items-center gap-2 font-sans text-[11px] tracking-wider text-[#0d1b2a]/60 uppercase">
								{t(locale, 'previewB.rsvp.name')} <span class="text-[#a67c2e]/70">*</span>
							</label>
							<input
								bind:this={nameInput}
								type="text"
								placeholder={t(locale, 'previewB.rsvp.namePlaceholder')}
								bind:value={name}
								class="w-full border-b border-[#0d1b2a]/20 bg-transparent px-0 py-2 font-sans text-[16px] text-[#070f1a] placeholder:text-[#0d1b2a]/25 focus:border-[#a67c2e] focus:outline-none"
							/>
						</div>

						<div class="relative">
							<label class="mb-1 block font-sans text-[11px] tracking-wider text-[#0d1b2a]/60 uppercase">
								{t(locale, 'previewB.rsvp.email')}
							</label>
							<input
								type="email"
								placeholder={t(locale, 'previewB.rsvp.emailPlaceholder')}
								bind:value={email}
								onfocus={() => emailFocused = true}
								onblur={() => setTimeout(() => { emailFocused = false; }, 200)}
								class="w-full border-b border-[#0d1b2a]/20 bg-transparent px-0 py-2 font-sans text-[16px] text-[#070f1a] placeholder:text-[#0d1b2a]/25 focus:border-[#a67c2e] focus:outline-none"
							/>
							{#if emailSuggestions.length > 0}
								<div class="absolute z-10 w-full mt-1 bg-white border border-[#0d1b2a]/10 rounded-lg shadow-xl overflow-hidden" transition:slide>
									{#each emailSuggestions as suggestion}
										<button
											type="button"
											class="w-full text-left px-4 py-3 text-[15px] text-[#070f1a] hover:bg-[#a67c2e]/10 transition-colors"
											onmousedown={(e) => { e.preventDefault(); selectSuggestion(suggestion); }}
										>
											{suggestion.split('@')[0]}<span class="text-[#a67c2e]">@{suggestion.split('@')[1]}</span>
										</button>
									{/each}
								</div>
							{/if}
						</div>

						<div>
							<label class="mb-1 block font-sans text-[11px] tracking-wider text-[#0d1b2a]/60 uppercase">
								{t(locale, 'previewB.rsvp.phone')}
							</label>
							<div class="flex items-center gap-2">
								<select
									bind:value={phonePrefix}
									class="border-b border-[#0d1b2a]/20 bg-transparent py-2 font-sans text-[16px] text-[#070f1a] focus:border-[#a67c2e] focus:outline-none"
								>
									<option value="+65">+65</option>
									<option value="+60">+60</option>
								</select>
								<input
									type="tel"
									placeholder={t(locale, 'previewB.rsvp.phonePlaceholder')}
									bind:value={phone}
									oninput={(e) => { phone = e.currentTarget.value.replace(/[^\d]/g, ''); }}
									class="flex-1 border-b border-[#0d1b2a]/20 bg-transparent px-0 py-2 font-sans text-[16px] text-[#070f1a] placeholder:text-[#0d1b2a]/25 focus:border-[#a67c2e] focus:outline-none"
								/>
							</div>
						</div>
					</div>
				{:else if step === 'dietary'}
					<div class="space-y-4 pb-2 step-transition">
						<p class="text-center font-serif text-xs text-[#0d1b2a]/40">
							{t(locale, 'previewB.rsvp.moreDetails')} {name.split(' ')[0]}
						</p>

						<div>
							<label class="mb-2 block font-sans text-[11px] tracking-wider text-[#0d1b2a]/60 uppercase">
								{t(locale, 'previewB.rsvp.dietary')}
							</label>
							<div class="relative flex flex-wrap gap-2">
								{#each ['None', 'Vegetarian'] as opt, i}
									<button
										type="button"
										onclick={() => { dietary = opt; }}
										class="relative cursor-pointer rounded-sm border border-transparent px-3 py-1.5 font-sans text-[11px] transition-colors duration-200 {dietary === opt ? 'text-[#070f1a]' : 'border-[#0d1b2a]/15 text-[#0d1b2a]/50 hover:border-[#0d1b2a]/30'}"
									>
										<span class="relative z-10">{t(locale, `previewB.rsvp.dietaryOption.${opt}`)}</span>
										{#if dietary === opt}
											<span class="absolute inset-0 rounded-sm border border-[#a67c2e] bg-[#a67c2e]/10 dietary-highlight"></span>
										{/if}
									</button>
								{/each}
							</div>
						</div>

						<div>
							<div class="flex items-center justify-between py-1">
								<label class="font-sans text-[11px] tracking-wider text-[#0d1b2a]/60 uppercase">
									{t(locale, 'previewB.rsvp.plusOne')}
								</label>
								<button
									type="button"
									onclick={() => { guests = [...guests, { name: '', dietary: 'None' }]; }}
									class="cursor-pointer font-sans text-[11px] text-[#a67c2e] hover:text-[#8a6520] transition-colors"
								>
									+ {t(locale, 'previewB.rsvp.addGuest')}
								</button>
							</div>

							{#each guests as guest, index}
								<div class="mt-3 space-y-3 border-l-2 border-[#c9a84c]/20 pl-4" transition:slide>
									<div class="flex items-center justify-between">
										<label class="font-sans text-[11px] tracking-wider text-[#0d1b2a]/60 uppercase">
											{t(locale, 'previewB.rsvp.guestName')} <span class="text-[#a67c2e]/70">*</span>
										</label>
										<button
											type="button"
											onclick={() => { guests = guests.filter((_, i) => i !== index); }}
											class="cursor-pointer font-sans text-[11px] text-[#0d1b2a]/30 hover:text-[#0d1b2a]/60 transition-colors"
										>
											{t(locale, 'previewB.rsvp.remove')}
										</button>
									</div>
									<div class="relative">
										<input
											type="text"
											placeholder="{name.split(' ')[0]}'s guest {index + 1}"
											bind:value={guest.name}
											class="w-full border-b border-[#0d1b2a]/20 bg-transparent px-0 py-2 pr-8 font-sans text-[16px] text-[#070f1a] placeholder:text-[#0d1b2a]/25 focus:border-[#a67c2e] focus:outline-none"
										/>
										{#if !guest.name}
											<button
												type="button"
												onclick={() => { const updated = [...guests]; updated[index] = { ...updated[index], name: `${name.split(' ')[0]}'s guest ${index + 1}` }; guests = updated; }}
												class="absolute right-0 top-1/2 -translate-y-1/2 flex items-center gap-1 rounded-full border border-[#a67c2e] bg-[#a67c2e]/15 px-2.5 py-1 font-sans text-[10px] font-medium text-[#a67c2e] hover:bg-[#a67c2e]/25 active:scale-95 transition-all cursor-pointer"
												aria-label="Use suggested name"
											>
												<svg width="10" height="10" viewBox="0 0 16 16" fill="none">
													<path d="M3 8.5l3.5 3.5L13 5" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
												</svg>
												Use
											</button>
										{/if}
									</div>
									<div>
										<label class="mb-2 block font-sans text-[11px] tracking-wider text-[#0d1b2a]/60 uppercase">
											{t(locale, 'previewB.rsvp.guestDietary')}
										</label>
										<div class="relative flex flex-wrap gap-2">
											{#each ['None', 'Vegetarian'] as opt}
												<button
													type="button"
													onclick={() => { const updated = [...guests]; updated[index] = { ...updated[index], dietary: opt }; guests = updated; }}
													class="relative cursor-pointer rounded-sm border border-transparent px-3 py-1.5 font-sans text-[11px] transition-colors duration-200 {guest.dietary === opt ? 'text-[#070f1a]' : 'border-[#0d1b2a]/15 text-[#0d1b2a]/50 hover:border-[#0d1b2a]/30'}"
												>
													<span class="relative z-10">{t(locale, `previewB.rsvp.dietaryOption.${opt}`)}</span>
													{#if guest.dietary === opt}
														<span class="absolute inset-0 rounded-sm border border-[#a67c2e] bg-[#a67c2e]/10 dietary-highlight"></span>
													{/if}
												</button>
											{/each}
										</div>
									</div>
								</div>
							{/each}
						</div>

						<div>
							<label class="mb-1 block font-sans text-[11px] tracking-wider text-[#0d1b2a]/60 uppercase">
								{t(locale, 'previewB.rsvp.songRequest')}
							</label>
							<input
								type="text"
								placeholder={t(locale, 'previewB.rsvp.songRequestPlaceholder')}
								bind:value={songRequest}
								class="w-full border-b border-[#0d1b2a]/20 bg-transparent px-0 py-2 font-sans text-[16px] text-[#070f1a] placeholder:text-[#0d1b2a]/25 focus:border-[#a67c2e] focus:outline-none"
							/>
						</div>

						{#if error}
							<p class="text-center font-sans text-xs text-red-600/80">{error}</p>
						{/if}
					</div>
				{/if}
			</div>

			<!-- Fixed bottom buttons -->
			<div class="relative z-10 pt-3">
				<div class="flex gap-2">
					<!-- Back button — only visible on details/dietary -->
					{#if step === 'details' || step === 'dietary'}
						<button
							type="button"
							onclick={() => {
								direction = -1;
								if (step === 'details') step = 'attend';
								else step = 'details';
							}}
							class="flex-none cursor-pointer rounded-md border border-[#0d1b2a]/15 px-4 py-3 font-sans text-[11px] tracking-[0.1em] text-[#0d1b2a]/50 uppercase hover:border-[#0d1b2a]/30 hover:scale-[1.03] active:scale-95 transition-all animate-back-in"
						>
							{t(locale, 'previewB.rsvp.back')}
						</button>
					{/if}

					<!-- Primary CTA — persistent element, morphs between steps -->
					<button
						type="button"
						onclick={() => {
							if (step === 'attend') {
								if (!attending) return;
								if (attending === 'yes') {
									direction = 1;
									step = 'details';
								} else {
									if (!name.trim()) return;
									handleDeclineSubmit();
								}
							} else if (step === 'details') {
								if (!name.trim()) return;
								direction = 1;
								step = 'dietary';
							} else if (step === 'dietary') {
								handleFinalSubmit();
							}
						}}
						disabled={
							(step === 'attend' && (!attending || (attending === 'no' && (!name.trim() || isPending)))) ||
							(step === 'details' && !name.trim()) ||
							(step === 'dietary' && (isPending || guests.some(g => !g.name.trim())))
						}
						class="flex-1 rounded-md px-6 py-3 font-sans text-[11px] tracking-[0.2em] uppercase transition-all duration-200 {
							(step === 'attend' && attending && (attending === 'yes' || name.trim())) ||
							(step === 'details' && name.trim()) ||
							(step === 'dietary' && !isPending && !guests.some(g => !g.name.trim()))
								? 'cursor-pointer bg-[#070f1a] text-[#f5e6ce] hover:scale-[1.02] hover:shadow-[0_4px_20px_rgba(0,0,0,0.3)] active:scale-[0.97]'
								: 'bg-[#0d1b2a]/20 text-[#0d1b2a]/30 cursor-not-allowed'
						}"
					>
						<span class="relative inline-flex overflow-hidden h-[1.2em]">
							{#key ctaLabel}
								<span class="animate-label-in">{ctaLabel}</span>
							{/key}
						</span>
					</button>
				</div>
			</div>
		</div>
	</div>
{/if}

<style>
	.hide-scrollbar {
		-ms-overflow-style: none;
		scrollbar-width: none;
	}
	.hide-scrollbar::-webkit-scrollbar {
		display: none;
	}

	.attending-highlight {
		transition: left 0.35s cubic-bezier(0.4, 0, 0.2, 1), right 0.35s cubic-bezier(0.4, 0, 0.2, 1), border-color 0.2s, background-color 0.2s;
	}
	.border-gold-500 { border-color: #a67c2e; }
	.bg-gold-500-10 { background-color: rgba(166, 124, 46, 0.1); }
	.border-navy { border-color: rgba(13, 27, 42, 0.4); }
	.bg-navy-5 { background-color: rgba(13, 27, 42, 0.05); }

	.dietary-highlight {
		animation: dietary-pop 0.3s cubic-bezier(0.4, 0, 0.2, 1) both;
	}
	@keyframes dietary-pop {
		from { transform: scale(0.92); opacity: 0; }
		to { transform: scale(1); opacity: 1; }
	}

	.step-transition {
		animation: step-enter 0.15s cubic-bezier(0, 0, 0.2, 1) both;
	}
	@keyframes step-enter {
		from { opacity: 0; transform: translateX(20px); }
		to { opacity: 1; transform: translateX(0); }
	}

	@keyframes celebration {
		from { transform: translateX(-50%) scale(0); opacity: 0; }
		to { transform: translateX(-50%) scale(1.3) translateY(-180px); opacity: 1; }
	}
	.animate-celebration {
		animation: celebration 3.5s ease-out forwards;
	}

	@keyframes decline-reaction {
		0% { transform: translate(-50%, -50%) scale(0); opacity: 0; }
		40% { transform: translate(-50%, -50%) scale(1.3); opacity: 1; }
		100% { transform: translate(-50%, calc(-50% - 25px)) scale(1); opacity: 0; }
	}
	.animate-decline {
		animation: decline-reaction 1.2s cubic-bezier(0.23, 1, 0.32, 1) forwards;
	}

	@keyframes success-pop {
		from { transform: scale(0.6); opacity: 0; }
		to { transform: scale(1); opacity: 1; }
	}
	.animate-success-pop {
		animation: success-pop 0.7s cubic-bezier(0.34, 1.56, 0.64, 1) forwards;
	}

	@keyframes check-draw {
		from { stroke-dashoffset: 24; }
		to { stroke-dashoffset: 0; }
	}
	.animate-check-draw {
		stroke-dasharray: 24;
		stroke-dashoffset: 24;
		animation: check-draw 0.5s cubic-bezier(0.23, 1, 0.32, 1) 0.4s forwards;
	}

	@keyframes fade-up {
		from { opacity: 0; transform: translateY(6px); }
		to { opacity: 1; transform: translateY(0); }
	}
	.animate-fade-up {
		opacity: 0;
		animation: fade-up 0.5s ease-out forwards;
	}

	.success-particles {
		position: absolute;
		left: 50%;
		top: 50%;
		transform: translate(-50%, -50%);
	}
	.particle {
		position: absolute;
		width: 4px;
		height: 4px;
		border-radius: 50%;
		background-color: var(--color);
		animation: particle-burst 1.4s cubic-bezier(0.23, 1, 0.32, 1) var(--delay) forwards;
		opacity: 0;
	}
	@keyframes particle-burst {
		0% { transform: translate(0, 0) scale(0); opacity: 0; }
		30% { opacity: 1; transform: translate(calc(cos(var(--angle)) * var(--radius)), calc(sin(var(--angle)) * var(--radius))) scale(1.2); }
		70% { opacity: 1; }
		100% { transform: translate(calc(cos(var(--angle)) * var(--radius)), calc(sin(var(--angle)) * var(--radius))) scale(0); opacity: 0; }
	}

	@keyframes back-in {
		from { opacity: 0; transform: translateX(-8px); }
		to { opacity: 1; transform: translateX(0); }
	}
	.animate-back-in {
		animation: back-in 0.2s ease-out 0.25s both;
	}

	@keyframes label-in {
		from { opacity: 0; transform: translateY(8px); }
		to { opacity: 1; transform: translateY(0); }
	}
	.animate-label-in {
		animation: label-in 0.15s cubic-bezier(0, 0, 0.2, 1) both;
	}
</style>
