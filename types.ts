export interface Recipe {
  recipeName: string;
  drinkType: string;
  description: string;
  yield: string;
  glassware?: string;
  ingredients: string[];
  prep?: string[]; // Garnish Prep
  bulkPrep?: string[]; // Batching Prep
  instructions: string[]; // Build Instructions
  mixologistNotes?: string;
  socialMediaPost?: string;
}

export interface Idea {
  name: string;
  description: string;
}

export interface Flight {
  flightName: string;
  flightDescription: string;
  recipes: Recipe[];
}
