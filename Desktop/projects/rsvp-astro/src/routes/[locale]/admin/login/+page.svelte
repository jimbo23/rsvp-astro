<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { supabase } from '$lib/supabase';

	let locale = $derived(page.params.locale || 'en');
	let email = $state('');
	let password = $state('');
	let error = $state('');
	let loading = $state(false);

	async function handleLogin(e: Event) {
		e.preventDefault();
		loading = true;
		error = '';

		const { error: authError } = await supabase.auth.signInWithPassword({
			email,
			password
		});

		if (authError) {
			error = authError.message;
			loading = false;
		} else {
			goto(`/${locale}/admin`);
		}
	}
</script>

<div class="min-h-screen flex items-center justify-center px-6">
	<div class="w-full max-w-sm space-y-8">
		<div class="text-center">
			<h1 class="font-serif text-3xl text-champagne">Admin</h1>
			<p class="text-champagne/50 text-sm mt-2">Sign in to manage RSVPs</p>
		</div>

		<form onsubmit={handleLogin} class="space-y-4">
			<div>
				<input
					type="email"
					bind:value={email}
					placeholder="Email"
					class="w-full px-4 py-3 bg-navy-light border border-gold/20 rounded-lg text-champagne text-sm focus:outline-none focus:border-gold transition-colors placeholder:text-champagne/30"
				/>
			</div>
			<div>
				<input
					type="password"
					bind:value={password}
					placeholder="Password"
					class="w-full px-4 py-3 bg-navy-light border border-gold/20 rounded-lg text-champagne text-sm focus:outline-none focus:border-gold transition-colors placeholder:text-champagne/30"
				/>
			</div>

			{#if error}
				<p class="text-rose text-xs">{error}</p>
			{/if}

			<button
				type="submit"
				disabled={loading}
				class="w-full py-3 bg-gold text-navy font-medium rounded-lg hover:bg-gold-light transition-colors disabled:opacity-50 text-sm"
			>
				{loading ? 'Signing in...' : 'Sign In'}
			</button>
		</form>
	</div>
</div>
