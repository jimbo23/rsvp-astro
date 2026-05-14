<script lang="ts">
	let { children } = $props();
</script>

<svelte:head>
	<title>Kiefer & Caryin — You're Invited</title>
	<meta name="description" content="We're getting married and would love you to be there. Open your invitation and RSVP." />
	<meta name="robots" content="noindex" />
</svelte:head>

{@render children()}
