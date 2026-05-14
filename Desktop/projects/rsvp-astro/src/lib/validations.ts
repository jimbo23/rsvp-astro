import { z } from 'zod';

export const dietaryOptions = [
	'No restrictions',
	'Vegetarian',
	'Vegan',
	'Halal',
	'Gluten-free',
	'Nut allergy',
	'Shellfish allergy',
	'Other'
] as const;

export const rsvpSchema = z.object({
	name: z.string().min(2, 'Name must be at least 2 characters'),
	email: z.string().email('Please enter a valid email'),
	attendance: z.enum(['attending', 'not_attending']),
	dietary: z.string().optional(),
	plusOne: z.boolean().default(false),
	plusOneName: z.string().optional(),
	plusOneDietary: z.string().optional(),
	songRequest: z.string().optional(),
	message: z.string().optional()
}).refine(
	(data) => {
		if (data.plusOne && (!data.plusOneName || data.plusOneName.length < 2)) {
			return false;
		}
		return true;
	},
	{ message: 'Plus one name is required', path: ['plusOneName'] }
);

export type RsvpFormData = z.infer<typeof rsvpSchema>;
