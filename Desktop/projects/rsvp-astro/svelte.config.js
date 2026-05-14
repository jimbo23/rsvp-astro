import adapter from '@sveltejs/adapter-auto';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
	preprocess: vitePreprocess(),
	compilerOptions: {
		warningFilter: (warning) => {
			if (warning.code === 'a11y_label_has_associated_control') return false;
			if (warning.code === 'a11y_no_noninteractive_element_interactions') return false;
			if (warning.code === 'a11y_click_events_have_key_events') return false;
			if (warning.code === 'a11y_interactive_supports_focus') return false;
			if (warning.code === 'non_reactive_update') return false;
			if (warning.code === 'state_referenced_locally') return false;
			return true;
		}
	},
	kit: {
		adapter: adapter()
	}
};

export default config;
