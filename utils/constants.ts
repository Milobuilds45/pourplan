export const categorizedDrinkTypes = {
  'Core Drink Types': [
    'Cocktail (General)',
    'Mocktail (Non-Alcoholic)',
    'Shot / Shooter',
    'Highball / Long Drink',
  ],
  'Brunch & Aperitif': [
    'Brunch Cocktail (e.g., Mimosa, Bloody Mary)',
    'Spritz (e.g., Aperol Spritz)',
    'Aperitif / Pre-Dinner',
  ],
  'Classic Cocktail Styles': [
    'Sour (e.g., Whiskey Sour, Daiquiri)',
    'Martini-style (Stirred, Spirit-Forward)',
    'Old Fashioned-style (Muddled, Spirit-Forward)',
    'Collins / Fizz (Tall, Sparkling)',
    'Tiki Drink',
    'Punch (Batchable)',
  ],
  'Modern & Preparation Styles': [
    'Frozen / Blended Drink',
    'Low-ABV / Session Drink',
    'Hot Drink',
    'Beer Cocktail',
    'Wine Cocktail',
    'Clarified Cocktail',
  ],
  'Other': [
    'Digestif / After-Dinner',
  ],
};

// Create a flattened array for components that need a simple list (like ExcludeCategorySelector)
export const drinkTypes = Object.values(categorizedDrinkTypes).flat();