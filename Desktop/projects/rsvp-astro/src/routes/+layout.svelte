<script lang="ts">
	import '../app.css';

	let { children } = $props();
</script>

<svelte:head>
	<title>Kiefer & Caryin — Wedding</title>
	<meta name="description" content="Wedding RSVP for Kiefer & Caryin — January 2, 2027" />
</svelte:head>

{@render children()}
