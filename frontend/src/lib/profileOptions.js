/** Choices shared by onboarding and the profile editor. Values match the backend enums. */
export const GENDERS = [['MALE', 'Male'], ['FEMALE', 'Female'], ['OTHER', 'Other']]
export const GOALS = [
  ['WEIGHT_LOSS', 'Weight loss', 'Burn fat and improve body composition'],
  ['MUSCLE_GAIN', 'Muscle gain', 'Build strength and size'],
  ['ENDURANCE', 'Endurance', 'Go farther and last longer'],
  ['FLEXIBILITY', 'Flexibility', 'Move better and feel less stiff'],
  ['STAY_ACTIVE', 'Stay active', 'General fitness'],
]
export const ACTIVITY = [
  ['SEDENTARY', 'Sedentary', 'Little or no exercise'],
  ['LIGHTLY_ACTIVE', 'Lightly active', '1 to 3 days a week'],
  ['MODERATELY_ACTIVE', 'Moderately active', '3 to 5 days a week'],
  ['VERY_ACTIVE', 'Very active', '6 or 7 days a week, or a physical job'],
]
export const DIETS = [
  ['NO_PREFERENCE', 'No preference'], ['VEGETARIAN', 'Vegetarian'], ['VEGAN', 'Vegan'],
  ['NON_VEG', 'Non-vegetarian'], ['KETO', 'Keto'],
]
export const EQUIPMENT = [
  ['NONE', 'No equipment', 'Bodyweight only'],
  ['RESISTANCE_BANDS', 'Resistance bands', 'Bands and bodyweight'],
  ['DUMBBELLS', 'Dumbbells', 'Free weights at home'],
  ['FULL_GYM', 'Full gym', 'Machines and free weights'],
]
export const MEASUREMENTS = [
  { key: 'age', label: 'Age', min: 13, max: 120 },
  { key: 'heightCm', label: 'Height in cm', min: 50, max: 300 },
  { key: 'weightKg', label: 'Weight in kg', min: 20, max: 500 },
]
export const labelFor = (options, value) => options.find(([v]) => v === value)?.[1]
