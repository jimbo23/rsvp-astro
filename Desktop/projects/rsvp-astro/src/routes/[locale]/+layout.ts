import type { LayoutLoad } from './$types';

export const load: LayoutLoad = ({ params }) => {
	const locale = params.locale === 'zh' ? 'zh' : 'en';
	return { locale };
};
