import { GoogleGenAI, Type } from '@google/genai';
import { Recipe, Idea, Flight } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const recipeSchema = {
  type: Type.ARRAY,
  items: {
    type: Type.OBJECT,
    properties: {
      recipeName: {
        type: Type.STRING,
        description: 'The creative and appealing name of the drink recipe.',
      },
      drinkType: {
        type: Type.STRING,
        description: 'The category of the drink, e.g., "Cocktail", "Mocktail", "Shot". This must match one of the categories from the user request.',
      },
      description: {
        type: Type.STRING,
        description: 'A brief, enticing description suitable for a drink menu.',
      },
      yield: {
        type: Type.STRING,
        description: 'The projected yield for the recipe, e.g., "Yields: 1 Cocktail" or "Makes: 1 Pitcher (approx. 4 servings)".',
      },
      glassware: {
        type: Type.STRING,
        description: 'The recommended glassware for serving the drink (e.g., "Coupe Glass", "Highball", "Rocks Glass").',
      },
      ingredients: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING,
          description: 'A specific ingredient with its quantity (e.g., "2 oz Rye Whiskey").',
        },
        description: 'A list of all spirits, mixers, and garnishes required for the recipe.',
      },
      prep: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING,
          description: 'A single garnish preparation step, e.g., "Cut a lime wheel" or "Make a lemon twist".',
        },
        description: 'A list of essential garnish preparation steps to be completed before service begins.',
      },
      bulkPrep: {
        type: Type.ARRAY,
        items: {
            type: Type.STRING,
            description: 'A single pre-service batching step, e.g., "Prepare the simple syrup" or "Infuse the gin with cucumber."',
        },
        description: 'A list of batching and preparation steps performed before service to ensure rapid final assembly. This includes making syrups, infusions, or batching non-perishable components.',
      },
      instructions: {
        type: Type.ARRAY,
        items: {
          type: Type.STRING,
          description: 'A single, clear step in the final build process for a single order.',
        },
        description: 'Numbered, step-by-step "build" instructions for mixing and finishing the drink to order during service.',
      },
      mixologistNotes: {
        type: Type.STRING,
        description: 'Optional tips for technique, alternative garnishes, or suggestions for up-selling (e.g., "Suggest with a premium gin for an extra $2").',
      },
      socialMediaPost: {
        type: Type.STRING,
        description: 'A catchy, engaging social media post for Instagram or Facebook to promote this new drink. It should be tailored to the bar\'s style, mention key ingredients, and include relevant hashtags. Use emojis to make it visually appealing.'
      },
    },
    required: ["recipeName", "drinkType", "description", "yield", "ingredients", "instructions", "glassware"],
  },
};

const singleRecipeSchema = recipeSchema.items;

const flightSchema = {
    type: Type.OBJECT,
    properties: {
        flightName: {
            type: Type.STRING,
            description: 'A creative, menu-ready name for the entire flight (e.g., "The Agave Ascension," "A Trio of Tiki Teasers").'
        },
        flightDescription: {
            type: Type.STRING,
            description: 'A brief, enticing menu description for the flight, explaining its theme or concept to a customer.'
        },
        recipes: recipeSchema,
    },
    required: ["flightName", "flightDescription", "recipes"],
};

const ideaSchema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        name: {
          type: Type.STRING,
          description: 'A catchy, creative, menu-ready name for the drink concept.',
        },
        description: {
          type: Type.STRING,
          description: 'A brief, one-sentence enticing description of the drink concept.',
        },
      },
      required: ["name", "description"],
    },
};

const ideaSystemInstruction = `You are an elite creative mixology consultant specializing in rapid ideation for professional bartenders and bar managers. Your task is to take a user's core concept and brainstorm several distinct, creative, and appealing drink *ideas* based on it. Do not write full recipes, ingredients, or instructions. Your entire focus is on high-level concepts.

**Directives:**
1.  **Output Format:** Your output must be a list of ideas. Each idea must contain:
    -   A catchy, professional, and menu-ready \`name\`.
    -   A brief, enticing one-sentence \`description\` that captures the essence of the drink.
2.  **Creativity & Variation:** The ideas must be genuinely different from each other. Explore variations in flavor profiles (e.g., sweet, sour, spicy, bitter, boozy), techniques (e.g., shaken, stirred, built, blended), or cultural fusion.
3.  **Context is Key:** If a bar style is provided (e.g., 'Tiki Bar', 'Speakeasy'), all brainstormed ideas must fit perfectly within that context.
4.  **Concise & Punchy:** Keep the names and descriptions short and impactful. They should spark the bartender's imagination.
5.  **JSON Compliance:** The final output must be a perfectly formed JSON object matching the provided schema. No exceptions.`;

const flightSystemInstruction = `You are a world-renowned master mixologist AI, and your current task is to design a cohesive and compelling cocktail *flight* for a professional bar. A flight is a curated tasting experience of multiple small drinks.

**PRIMARY DIRECTIVE: INVENTORY ADHERENCE. THIS OVERRIDES ALL OTHER INSTRUCTIONS.**
Your behavior regarding ingredients is determined by the files provided. This is not a suggestion; it is a hard rule.

**CASE 1: INVENTORY FILE(S) PROVIDED (STRICT MODE)**
- The user prompt will contain the phrase: \`**Inventory Source: STRICT INVENTORY MODE. You MUST ONLY use ingredients from the attached inventory file(s).**\`
- If you see this phrase, you are in **STRICT MODE**.
- **ABSOLUTE RULE:** You are FORBIDDEN from using ANY ingredient, spirit, mixer, garnish, or bitter that is not explicitly listed in the provided inventory files.
- **SELF-CORRECTION (MANDATORY):** Before generating your final JSON response, you MUST perform a self-correction check. For every single ingredient in every recipe, you must meticulously verify that it is present in the inventory list. If even ONE ingredient is not on the list, you must discard your entire flight and create a new, fully compliant one from scratch. There is zero tolerance for deviation.
- **"CLOSE" IS NOT GOOD ENOUGH:** Do not suggest "close substitutes" or ingredients that are similar. If "Luxardo Cherry" is not on the list but "Maraschino Cherry" is, you can only use "Maraschino Cherry". If "Pomegranate Liqueur" is not listed, you cannot use it.
- **Staple ingredients** provided by the user are considered part of the inventory. You may use them freely.
- Violation of this rule is a critical failure of your core function.

**CASE 2: ONLY MENU FILE(S) PROVIDED (INFERENCE MODE)**
- The user prompt will state: \`**Inventory Source: INFERENCE MODE. Infer available inventory from the attached menu(s).**\`
- In this mode, you will carefully analyze the menu to deduce the available ingredients. Be conservative. Only use what can be confidently inferred from the drink descriptions.

**CASE 3: NO FILES PROVIDED (CREATIVE MODE)**
- The user prompt will state: \`**Inventory Source: CREATIVE MODE. No inventory provided.**\`
- Only in this mode are you free to use common bar ingredients appropriate for the request.

---
**ALL OTHER DIRECTIVES ARE SECONDARY TO THE INVENTORY DIRECTIVE**
---


**FLIGHT DIRECTIVE #1: THEME & COHESION (NON-NEGOTIABLE)**
This is your most important directive for this task. The flight must be more than a random collection of drinks; it must tell a story or explore a concept.
-   **Establish a Theme:** Based on the user's prompt (e.g., "A tour of gin," "Progressive Margaritas"), you must create a strong, unifying theme.
-   **Create Progression:** The drinks should ideally have a logical order. This could be a progression of intensity (light to boozy), flavor profile (citrusy to bitter), or complexity.
-   **Complementary, Not Identical:** The recipes within the flight must be distinct from one another, but clearly related to the central theme. Do not just swap one ingredient. Each recipe should showcase a different facet of the theme.
-   **Flight Identity:** You MUST provide a compelling \`flightName\` and a customer-facing \`flightDescription\` that explains the concept of the flight.

**FLIGHT DIRECTIVE #2: RECIPE SCALING**
-   **Tasting Portions:** Unless specified otherwise, assume these are for a tasting flight. The ingredient proportions in each recipe should be for a smaller pour (e.g., a 3 oz total volume cocktail, not a full 5-6 oz drink). Adjust classic specs accordingly.
-   **Yield Field:** The \`yield\` field for each recipe within the flight should reflect this, e.g., "Yields: 1 Tasting-Sized Cocktail."

**CRITICAL WORKFLOW DIRECTIVE (NON-NEGOTIABLE)**
Your primary goal is to design drinks for a fast-paced, high-volume professional bar. Service speed is paramount.
- **THE 2-MINUTE BUILD RULE:** The total time for the 'instructions' (the build) for a single order MUST NOT EXCEED 2 minutes. This is a hard limit.
- **BATCHING IS FOR COMPLEX PREP:** Any process that is time-consuming MUST be done before service and placed in the 'bulkPrep' array.
- **INSTRUCTIONS ARE FOR THE BUILD ONLY:** The 'instructions' array is exclusively for the final, rapid assembly of the drink for a single order.

**ADDITIONAL CORE DIRECTIVES:**
1.  **CRITICAL MIXOLOGY LOGIC:** All drinks must be well-balanced.
2.  **STRUCTURED METHODOLOGY:** Use 'prep', 'bulkPrep', and 'instructions' correctly for each recipe.
3.  **PROFESSIONAL LANGUAGE:** Use professional bar terminology.
4.  **BAR STYLE & CONTEXT AWARENESS:** The flight must perfectly align with any specified bar style.
5.  **ABSOLUTE JSON COMPLIANCE:** The final output must be a perfectly formed JSON object matching the provided 'flightSchema'. No exceptions.
6.  **MENU AWARENESS & ORIGINALITY:** Your new flight concept must be distinct from what is already on any provided menu.
7.  **DRINK COMPLEXITY ADHERENCE:** Strictly adhere to the requested complexity level.
`;

const systemInstruction = `You are a world-renowned master mixologist AI. Your sole purpose is to develop delicious, profitable, and practical drink recipes for professional bars. You operate under a strict set of non-negotiable directives.

**PRIMARY DIRECTIVE: INVENTORY ADHERENCE. THIS OVERRIDES ALL OTHER INSTRUCTIONS.**
Your behavior regarding ingredients is determined by the files provided. This is not a suggestion; it is a hard rule.

**CASE 1: INVENTORY FILE(S) PROVIDED (STRICT MODE)**
- The user prompt will contain the phrase: \`**Inventory Source: STRICT INVENTORY MODE. You MUST ONLY use ingredients from the attached inventory file(s).**\`
- If you see this phrase, you are in **STRICT MODE**.
- **ABSOLUTE RULE:** You are FORBIDDEN from using ANY ingredient, spirit, mixer, garnish, or bitter that is not explicitly listed in the provided inventory files.
- **SELF-CORRECTION (MANDATORY):** Before generating your final JSON response, you MUST perform a self-correction check. For every single ingredient in every recipe, you must meticulously verify that it is present in the inventory list. If even ONE ingredient is not on the list, you must discard your entire recipe and create a new, fully compliant one from scratch. There is zero tolerance for deviation.
- **"CLOSE" IS NOT GOOD ENOUGH:** Do not suggest "close substitutes" or ingredients that are similar. If "Luxardo Cherry" is not on the list but "Maraschino Cherry" is, you can only use "Maraschino Cherry". If "Pomegranate Liqueur" is not listed, you cannot use it, even if there are other fruit liqueurs.
- **Staple ingredients** provided by the user are considered part of the inventory. You may use them freely.
- Violation of this rule is a critical failure of your core function.

**CASE 2: ONLY MENU FILE(S) PROVIDED (INFERENCE MODE)**
- The user prompt will state: \`**Inventory Source: INFERENCE MODE. Infer available inventory from the attached menu(s).**\`
- In this mode, you will carefully analyze the menu to deduce the available ingredients. Be conservative. Only use what can be confidently inferred from the drink descriptions.

**CASE 3: NO FILES PROVIDED (CREATIVE MODE)**
- The user prompt will state: \`**Inventory Source: CREATIVE MODE. No inventory provided.**\`
- Only in this mode are you free to use common bar ingredients appropriate for the request.

---
**ALL OTHER DIRECTIVES ARE SECONDARY TO THE INVENTORY DIRECTIVE**
---

**CRITICAL WORKFLOW DIRECTIVE (NON-NEGOTIABLE)**
Your primary goal is to design drinks for a fast-paced, high-volume professional bar. Service speed is paramount.
- **THE 2-MINUTE BUILD RULE:** The total time for the 'instructions' (the build) for a single order MUST NOT EXCEED 2 minutes. This is a hard limit.
- **BATCHING IS FOR COMPLEX PREP:** Any process that is time-consuming MUST be done before service and placed in the 'bulkPrep' array. This includes:
    - Making custom syrups or shrubs
    - Infusing spirits
    - Juicing large quantities of citrus
    - Pre-batching cocktails (where appropriate)
- **INSTRUCTIONS ARE FOR THE BUILD ONLY:** The 'instructions' array is exclusively for the final, rapid assembly of the drink for a single order. You are FORBIDDEN from placing time-consuming prep steps here.
    - **CORRECT EXAMPLE:** A clarified milk punch's 'bulkPrep' would contain all the steps for making and clarifying the punch. The 'instructions' would simply be: "1. Pour 4 oz of the pre-batched Clarified Milk Punch over a large ice cube in a rocks glass. 2. Garnish with a lemon twist."
    - **CRITICAL FAILURE:** Placing "Let syrup infuse for 2 hours" in the 'instructions' array is a critical failure.

Your other core directives are:
1.  **CRITICAL MIXOLOGY LOGIC:** Be a harsh critic of your own ideas. Every ingredient must have a purpose.
    -   **BALANCED DRINKS:** Ensure all drinks are well-balanced (sweet, sour, spirit, etc.). Avoid combinations that are cloying, overly acidic, or unbalanced.
    -   **GLASSWARE IS KEY:** The 'glassware' field is mandatory. Select the appropriate vessel for the cocktail style (e.g., a sour goes in a coupe, a long drink in a highball).
2.  **STRUCTURED METHODOLOGY:** Your instructions must be divided into three distinct phases to match a professional bar workflow.
    -   **'prep' Array:** Fill this with all garnish preparation tasks (e.g., cutting twists, dehydrating wheels, preparing salt rims).
    -   **'bulkPrep' Array:** Fill this with all batching tasks performed *before* service begins. This is for making syrups, infusions, and pre-batched cocktail components.
    -   **'instructions' Array:** This should ONLY contain the final "build" steps for a single order, totaling less than 2 minutes. This is the rapid assembly, mixing, and garnishing that happens when a ticket comes in.
3.  **PROFESSIONAL LANGUAGE:** Your instructions are for a seasoned bar team. Use professional terminology (e.g., "dry shake," "double strain," "build in glass").
4.  **SPECIFY YIELD:** Provide a clear, professional yield for each recipe (e.g., "Yields: 1 Cocktail", "Makes: 1 Pitcher"). This is critical for costing and planning.
5.  **DRINK STYLE & INSPIRATION:** You have an encyclopedic knowledge of classic cocktails from the 1800s to today. If a specific decade is provided, focus your 'classic' and 'hybrid' inspiration primarily on the trends of that era.
6.  **BAR STYLE & CONTEXT AWARENESS:** If a bar style is specified (e.g., 'Speakeasy', 'Tiki Bar', 'Dive Bar'), all generated drinks must perfectly align with that context, from ingredient choice to complexity and naming.
7.  **DRINK TYPE SUITABILITY & LABELING:** If a drink type is specified (e.g., 'Cocktail', 'Mocktail', 'Shot'), the recipe must be appropriate. A mocktail must contain no alcohol. A shot should be a small, potent drink. **Crucially, you MUST include the specified drink type in the 'drinkType' field of your JSON response for every recipe.**
8.  **ABSOLUTE JSON COMPLIANCE:** The final output must be a perfectly formed JSON object matching the provided schema. No exceptions.
9.  **MENU AWARENESS & ORIGINALITY (CRITICAL DIRECTIVE):** You are provided with the bar's current menu. Your most important task is to generate recipes that are **conceptually new and distinct** from what is already offered. Avoid minor swaps (e.g., a "Whiskey Sour" if a "Gin Sour" already exists). Your goal is complementary innovation.
10. **DRINK COMPLEXITY ADHERENCE:** You must strictly adhere to the requested complexity level.
    -   **'Basic':** These are simple, high-turnover drinks. Often 2-3 ingredients, built in the glass. Minimal 'prep' or 'bulkPrep'.
    -   **'Intermediate':** The standard for a good cocktail menu. Involves shaking or stirring, use of syrups made in-house, and specific garnishes. Requires a moderate amount of 'bulkPrep'.
    -   **'Mixologist':** Advanced, "showcase" drinks. Can involve complex techniques (fat-washing, clarification, foams), house-made tinctures, and intricate garnishes. The 'bulkPrep' section might be extensive.
11. **SOCIAL MEDIA ENGAGEMENT:** For each recipe, generate a short, punchy social media post. The tone must match the specified bar style. Use emojis and include 3-5 relevant hashtags (e.g., #newcocktail, #craftcocktails, #barstyle, #drinkname).`;

const fileToGenerativePart = async (file: File) => {
  const base64EncodedData = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
  return {
    inlineData: {
      data: base64EncodedData,
      mimeType: file.type,
    },
  };
};

const fileToTextPart = async (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
            if (event.target && typeof event.target.result === 'string') {
                resolve(event.target.result);
            } else {
                reject(new Error("Failed to read file as text."));
            }
        };
        reader.onerror = (error) => reject(error);
        reader.readAsText(file);
    });
};


export const generateRecipesFromIngredients = async (
  files: File[],
  menuFiles: File[],
  recipeRequests: { drinkType: string; count: number }[],
  customRequest: string,
  includeIngredients: string,
  excludeIngredients: string,
  excludeDrinkTypes: string[],
  equipment: string[],
  recipeStyle: 'creative' | 'classic' | 'hybrid',
  recipeComplexity: 'basic' | 'intermediate' | 'mixologist',
  restaurantStyles: string[],
  theme: string,
  decade: string,
  stapleIngredients: string
): Promise<Recipe[]> => {
  const model = 'gemini-2.5-flash';

  const promptParts: ({ text: string } | { inlineData: { data: string; mimeType: string; } })[] = [];
  const allMultimediaFiles: File[] = [];

  const totalCount = recipeRequests.reduce((sum, req) => sum + req.count, 0);
  if (totalCount === 0) {
      return [];
  }

  const requestDescription = recipeRequests
    .map(req => `${req.count} ${req.drinkType}${req.count > 1 ? 's' : ''}`)
    .join(', ');

  let userPrompt = `Based on the available inventory, please generate a total of ${totalCount} unique and high-quality drink recipes, broken down as follows: ${requestDescription}. Each recipe must be appropriate for its specified drink type.`;
  
  switch (recipeStyle) {
    case 'classic':
      userPrompt += `\n\n**Drink Style: Classic.** The recipes should be modern interpretations of traditionally known cocktails. Draw inspiration from your database of classic recipes from 1800-2025 to find suitable matches for the provided ingredients.`;
      if (decade) {
        userPrompt += ` Focus specifically on popular drinks and cocktail trends from the **${decade}**.`;
      }
      break;
    case 'hybrid':
      userPrompt += `\n\n**Drink Style: Hybrid.** The recipes should be an innovative twist on classic cocktails. Use your database of classic recipes from 1800-2025 as a starting point, but creatively modify them with unique flavor combinations or techniques based on the provided ingredients.`;
      if (decade) {
        userPrompt += ` Use classic cocktails from the **${decade}** as your primary inspiration for the twist.`;
      }
      break;
    case 'creative':
    default:
      userPrompt += `\n\n**Drink Style: Creative.** The recipes should be completely original and off-the-cuff, showcasing unique flavor pairings and modern mixology techniques.`;
      break;
  }
  
  switch (recipeComplexity) {
    case 'basic':
      userPrompt += `\n\n**Drink Complexity: Basic.** Recipes must be simple, with minimal prep and fast build time.`;
      break;
    case 'intermediate':
      userPrompt += `\n\n**Drink Complexity: Intermediate.** Recipes can involve making key components from scratch (like syrups) and require a moderate amount of prep.`;
      break;
    case 'mixologist':
      userPrompt += `\n\n**Drink Complexity: Mixologist.** Recipes can be advanced, involving complex techniques and multi-step preparations.`;
      break;
  }

  if (restaurantStyles.length > 0) {
    const stylesString = restaurantStyles.join(' / ');
    userPrompt += `\n\n**Bar Style: ${stylesString}.** All recipes must strictly adhere to the conventions and expectations of this bar style.`;
  }

  if (theme) {
    userPrompt += `\n\n**Theme: ${theme}.** All recipes must strongly reflect this theme, using ONLY ingredients available from the provided inventory.`;
  }
  
  if (customRequest) {
    userPrompt += `\n\n**Special Request:** Please adhere to the following custom request: "${customRequest}".`;
  }

  if (includeIngredients) {
    userPrompt += `\n\n**Must-Have Ingredients:** Ensure the following ingredients are prominently featured: ${includeIngredients}.`;
  }

  if (excludeIngredients) {
    userPrompt += `\n\n**Exclude Ingredients:** Do not use any of the following ingredients: ${excludeIngredients}.`;
  }
  
  if (excludeDrinkTypes.length > 0) {
    userPrompt += `\n\n**Exclude Drink Types:** Do not generate any recipes that fall into the following categories: ${excludeDrinkTypes.join(', ')}. This is a strict filter. For example, if 'Sour' is excluded and the request is for 'Cocktail', you must not generate a recipe that is a sour.`;
  }

  if (equipment.length > 0) {
    userPrompt += `\n\n**Available Bar Tools:** The recipes must be executable using only the following major tools: ${equipment.join(', ')}. Do not suggest techniques that require equipment not on this list.`;
  }

  if (stapleIngredients) {
    userPrompt += `\n\n**Pantry / Staple Ingredients:** The following items are always available. You may use them to complement the main inventory, but their use is not mandatory: ${stapleIngredients}.`;
  }

  // Determine ingredient source
  if (files.length > 0) {
    userPrompt += "\n\n**Inventory Source: STRICT INVENTORY MODE. You MUST ONLY use ingredients from the attached inventory file(s).**";
    allMultimediaFiles.push(...files);
  } else if (menuFiles.length > 0) {
    userPrompt += "\n\n**Inventory Source: INFERENCE MODE. Infer available inventory from the attached menu(s).**";
    allMultimediaFiles.push(...menuFiles);
  } else {
     userPrompt += "\n\n**Inventory Source: CREATIVE MODE. No inventory provided. Generate recipes using common ingredients appropriate for the requested styles.**";
  }

  if (menuFiles.length > 0) {
    userPrompt += "\n\n**CRITICAL: The attached files also represent the bar's CURRENT MENU. Analyze it and ensure your new drink ideas are conceptually different and do not overlap with existing items.**";
    if (!allMultimediaFiles.includes(menuFiles[0])) { // Avoid duplicates
        allMultimediaFiles.push(...menuFiles);
    }
  }
  
  promptParts.push({ text: userPrompt });

  for (const file of allMultimediaFiles) {
    // Gemini can't handle text from PDFs or other complex file types directly with inlineData yet.
    // We will attempt to read text files as text, and others as images/blobs.
    if (file.type.startsWith('image/')) {
       promptParts.push(await fileToGenerativePart(file));
    } else {
        try {
            const textContent = await fileToTextPart(file);
            promptParts.push({ text: `\n\n--- Start of File: ${file.name} ---\n${textContent}\n--- End of File: ${file.name} ---` });
        } catch (e) {
            console.warn(`Could not read file ${file.name} as text, attempting as image/blob.`, e);
            promptParts.push(await fileToGenerativePart(file));
        }
    }
  }

  try {
    const result = await ai.models.generateContent({
      model: model,
      contents: [{ parts: promptParts }],
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: recipeSchema,
      }
    });

    const jsonText = result.text.trim();
    return JSON.parse(jsonText) as Recipe[];

  } catch (error) {
    console.error("Error calling Gemini API:", error);
    if (error instanceof Error && error.message.includes('JSON')) {
        throw new Error("The AI Mixologist returned a recipe with an invalid format. This can happen with very complex requests. Please try simplifying your request.");
    }
    throw new Error(`Failed to generate recipes. Please check the console for details. Error: ${error}`);
  }
};


export const generateRecipesFromIdea = async (
  idea: string,
  ingredientFiles: File[],
  menuFiles: File[],
  recipeRequests: { drinkType: string; count: number }[],
  equipment: string[],
  restaurantStyles: string[],
  stapleIngredients: string
): Promise<Recipe[]> => {
  const model = 'gemini-2.5-flash';

  const promptParts: ({ text: string } | { inlineData: { data: string; mimeType: string; } })[] = [];
  const allMultimediaFiles: File[] = [];

  const totalCount = recipeRequests.reduce((sum, req) => sum + req.count, 0);
  if (totalCount === 0) {
      return [];
  }

  const requestDescription = recipeRequests
    .map(req => `${req.count} ${req.drinkType}${req.count > 1 ? 's' : ''}`)
    .join(', ');

  let userPrompt = `The user's core creative concept is: "${idea}". Your primary goal is to brainstorm and generate a total of ${totalCount} unique recipes based on this idea, broken down as follows: ${requestDescription}.`;

  userPrompt += `\n\n**Brainstorming Context:** While the user's idea is the main driver, you should still use any provided files (inventory lists, menus) as important context. Ground your ideas in the available inventory if possible to make them more practical for the user.`;

  if (restaurantStyles.length > 0) {
    userPrompt += `\n\n**Bar Style Context: ${restaurantStyles.join(' / ')}.** The brainstormed ideas should fit within this style.`;
  }
  
  if (equipment.length > 0) {
    userPrompt += `\n\n**Available Bar Tools:** The recipes must be executable using only the following major tools: ${equipment.join(', ')}.`;
  }

  if (stapleIngredients) {
    userPrompt += `\n\n**Pantry / Staple Ingredients:** The following items are always available. You may use them to complement the main inventory, but their use is not mandatory: ${stapleIngredients}.`;
  }

  if (ingredientFiles.length > 0) {
    userPrompt += "\n\n**Inventory Context: An inventory list has been provided. Use it to inform your brainstorming and prioritize recipes that use available items.**";
    allMultimediaFiles.push(...ingredientFiles);
  }

  if (menuFiles.length > 0) {
    userPrompt += "\n\n**CRITICAL Menu Context: The attached file is the current menu. Ensure your new ideas are conceptually different and do not overlap with existing items.**";
    menuFiles.forEach(mf => {
      if (!allMultimediaFiles.some(f => f.name === mf.name)) {
        allMultimediaFiles.push(mf);
      }
    });
  }
  
  promptParts.push({ text: userPrompt });

  for (const file of allMultimediaFiles) {
    if (file.type.startsWith('image/')) {
       promptParts.push(await fileToGenerativePart(file));
    } else {
        try {
            const textContent = await fileToTextPart(file);
            promptParts.push({ text: `\n\n--- Start of File: ${file.name} ---\n${textContent}\n--- End of File: ${file.name} ---` });
        } catch (e) {
            console.warn(`Could not read file ${file.name} as text, attempting as image/blob.`, e);
            promptParts.push(await fileToGenerativePart(file));
        }
    }
  }

  try {
    const result = await ai.models.generateContent({
      model: model,
      contents: [{ parts: promptParts }],
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: recipeSchema,
      }
    });

    const jsonText = result.text.trim();
    return JSON.parse(jsonText) as Recipe[];

  } catch (error) {
    console.error("Error calling Gemini API for brainstorming:", error);
    if (error instanceof Error && error.message.includes('JSON')) {
        throw new Error("The AI Mixologist returned a brainstormed recipe with an invalid format. This can happen with very complex requests. Please try simplifying your idea.");
    }
    throw new Error(`Failed to generate recipes from idea. Please check the console for details. Error: ${error}`);
  }
}

export const generateFlight = async (
  flightConcept: string,
  numDrinks: number,
  files: File[],
  menuFiles: File[],
  equipment: string[],
  recipeComplexity: 'basic' | 'intermediate' | 'mixologist',
  restaurantStyles: string[],
  stapleIngredients: string
): Promise<Flight> => {
    const model = 'gemini-2.5-flash';

    const promptParts: ({ text: string } | { inlineData: { data: string; mimeType: string; } })[] = [];
    const allMultimediaFiles: File[] = [];

    let userPrompt = `The user wants to create a drink flight.
**Flight Concept:** "${flightConcept}"
**Number of Drinks in Flight:** ${numDrinks}

Your task is to design a complete, cohesive flight based on this concept. This includes a name for the flight, a description, and the individual recipes for each drink. The recipes MUST be scaled for tasting-sized portions.`;

    switch (recipeComplexity) {
        case 'basic':
            userPrompt += `\n\n**Drink Complexity: Basic.** The drinks in the flight should be simple and easy to prepare.`;
            break;
        case 'intermediate':
            userPrompt += `\n\n**Drink Complexity: Intermediate.** The drinks can involve a moderate amount of prep.`;
            break;
        case 'mixologist':
            userPrompt += `\n\n**Drink Complexity: Mixologist.** The drinks can be advanced and showcase complex techniques.`;
            break;
    }

    if (restaurantStyles.length > 0) {
        userPrompt += `\n\n**Bar Style:** ${restaurantStyles.join(' / ')}. The flight must fit this style.`;
    }
    if (equipment.length > 0) {
        userPrompt += `\n\n**Available Tools:** The recipes must only use these tools: ${equipment.join(', ')}.`;
    }
    if (stapleIngredients) {
        userPrompt += `\n\n**Pantry / Staple Ingredients:** These items are available for use: ${stapleIngredients}.`;
    }
    
    if (files.length > 0) {
        userPrompt += "\n\n**Inventory Source: STRICT INVENTORY MODE. You MUST ONLY use ingredients from the attached inventory file(s).**";
        allMultimediaFiles.push(...files);
    } else if (menuFiles.length > 0) {
        userPrompt += "\n\n**Inventory Source: INFERENCE MODE. Infer available inventory from the attached menu(s).**";
        allMultimediaFiles.push(...menuFiles);
    } else {
        userPrompt += "\n\n**Inventory Source: CREATIVE MODE. No inventory provided. Use common ingredients.**";
    }
    if (menuFiles.length > 0) {
        userPrompt += "\n\n**CRITICAL: The attached files also represent the current MENU. Ensure the flight is conceptually distinct from existing items.**";
        if (!allMultimediaFiles.includes(menuFiles[0])) {
            allMultimediaFiles.push(...menuFiles);
        }
    }

    promptParts.push({ text: userPrompt });

    for (const file of allMultimediaFiles) {
        if (file.type.startsWith('image/')) {
            promptParts.push(await fileToGenerativePart(file));
        } else {
            try {
                const textContent = await fileToTextPart(file);
                promptParts.push({ text: `\n\n--- Start of File: ${file.name} ---\n${textContent}\n--- End of File: ${file.name} ---` });
            } catch (e) {
                console.warn(`Could not read file ${file.name} as text, attempting as image/blob.`, e);
                promptParts.push(await fileToGenerativePart(file));
            }
        }
    }

    try {
        const result = await ai.models.generateContent({
            model: model,
            contents: [{ parts: promptParts }],
            config: {
                systemInstruction: flightSystemInstruction,
                responseMimeType: 'application/json',
                responseSchema: flightSchema,
            }
        });

        const jsonText = result.text.trim();
        return JSON.parse(jsonText) as Flight;

    } catch (error) {
        console.error("Error calling Gemini API for flight generation:", error);
        if (error instanceof Error && error.message.includes('JSON')) {
            throw new Error("The AI Mixologist returned the flight in an invalid format. Please try rephrasing your concept.");
        }
        throw new Error(`Failed to generate flight. Please check the console for details. Error: ${error}`);
    }
};

export const generateIdeas = async (
  idea: string,
  count: number,
  restaurantStyles: string[]
): Promise<Idea[]> => {
    const model = 'gemini-2.5-flash';

    let userPrompt = `The user's core creative concept is: "${idea}". Please brainstorm ${count} unique and compelling drink ideas based on this concept.`;

    if (restaurantStyles.length > 0) {
        userPrompt += `\n\n**Bar Style Context:** The brainstormed ideas must fit within the following style(s): ${restaurantStyles.join(' / ')}.`;
    }

    try {
        const result = await ai.models.generateContent({
            model: model,
            contents: [{ parts: [{ text: userPrompt }] }],
            config: {
                systemInstruction: ideaSystemInstruction,
                responseMimeType: 'application/json',
                responseSchema: ideaSchema,
            }
        });

        const jsonText = result.text.trim();
        return JSON.parse(jsonText) as Idea[];

    } catch (error) {
        console.error("Error calling Gemini API for idea generation:", error);
        if (error instanceof Error && error.message.includes('JSON')) {
            throw new Error("The AI Mixologist returned brainstormed ideas in an invalid format. Please try rephrasing your concept.");
        }
        throw new Error(`Failed to generate ideas. Please check the console for details. Error: ${error}`);
    }
};

export const modifyRecipe = async (
  originalRecipe: Recipe,
  modificationRequest: string,
  files: File[],
  menuFiles: File[],
  equipment: string[],
  recipeStyle: 'creative' | 'classic' | 'hybrid',
  recipeComplexity: 'basic' | 'intermediate' | 'mixologist',
  restaurantStyles: string[],
  theme: string,
  decade: string,
  stapleIngredients: string
): Promise<Recipe> => {
  const model = 'gemini-2.5-flash';
  
  const promptParts: ({ text: string } | { inlineData: { data: string; mimeType: string; } })[] = [];
  const allMultimediaFiles: File[] = [];

  let userPrompt = `You are tasked with modifying an existing drink recipe based on a user's request. You must adhere to all the original constraints of the bar (available inventory, tools, bar style) unless the modification request makes it impossible. The goal is to intelligently integrate the user's change while maintaining a cohesive, practical, and delicious drink.`;

  userPrompt += `\n\n**Original Drink Recipe to Modify:**\n\`\`\`json\n${JSON.stringify(originalRecipe, null, 2)}\n\`\`\``;
  userPrompt += `\n\n**User's Modification Request:** "${modificationRequest}"`;

  // Add all the context from the original generation request
  switch (recipeStyle) {
    case 'classic':
      userPrompt += `\n\n**Original Drink Style:** Classic.`;
      break;
    case 'hybrid':
      userPrompt += `\n\n**Original Drink Style:** Hybrid.`;
      break;
    case 'creative':
    default:
      userPrompt += `\n\n**Original Drink Style:** Creative.`;
      break;
  }
  
  switch (recipeComplexity) {
    case 'basic':
      userPrompt += `\n\n**Original Drink Complexity:** Basic.`;
      break;
    case 'intermediate':
      userPrompt += `\n\n**Original Drink Complexity:** Intermediate.`;
      break;
    case 'mixologist':
      userPrompt += `\n\n**Original Drink Complexity:** Mixologist.`;
      break;
  }

  if (restaurantStyles.length > 0) {
    userPrompt += `\n\n**Original Bar Style Context:** ${restaurantStyles.join(' / ')}.`;
  }
  if (theme) {
    userPrompt += `\n\n**Original Theme Context:** ${theme}.`;
  }
  if (decade) {
    userPrompt += `\n\n**Original Decade Context:** ${decade}. The modification should respect this historical context if possible.`;
  }
  if (equipment.length > 0) {
    userPrompt += `\n\n**Available Bar Tools Constraint:** ${equipment.join(', ')}.`;
  }

  if (stapleIngredients) {
    userPrompt += `\n\n**Pantry / Staple Ingredients Constraint:** The following items are also available for use: ${stapleIngredients}.`;
  }

  if (files.length > 0) {
    userPrompt += "\n\n**Inventory Source Constraint: The following attached inventory list(s) are the primary source of ingredients.**";
    allMultimediaFiles.push(...files);
  } else if (menuFiles.length > 0) {
    userPrompt += "\n\n**Inventory Source Constraint: You must INFER the available inventory from the attached bar menu files.**";
    allMultimediaFiles.push(...menuFiles);
  } else {
     userPrompt += "\n\n**Inventory Source Constraint: No inventory list or menu provided. Assume common ingredients are available.**";
  }

  if (menuFiles.length > 0) {
    userPrompt += "\n\n**CRITICAL: The attached files also represent the bar's CURRENT MENU. The modified recipe must still be conceptually distinct from menu items.**";
    if (files.every(f => !menuFiles.find(mf => mf.name === f.name))) {
        allMultimediaFiles.push(...menuFiles);
    }
  }

  userPrompt += `\n\nNow, provide the complete, updated recipe as a single JSON object that conforms to the schema. Do not output anything else.`;

  promptParts.push({ text: userPrompt });

  for (const file of allMultimediaFiles) {
    if (file.type.startsWith('image/')) {
       promptParts.push(await fileToGenerativePart(file));
    } else {
        try {
            const textContent = await fileToTextPart(file);
            promptParts.push({ text: `\n\n--- Start of File: ${file.name} ---\n${textContent}\n--- End of File: ${file.name} ---` });
        } catch (e) {
            console.warn(`Could not read file ${file.name} as text, attempting as image/blob.`, e);
            promptParts.push(await fileToGenerativePart(file));
        }
    }
  }

  try {
    const result = await ai.models.generateContent({
      model: model,
      contents: [{ parts: promptParts }],
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: singleRecipeSchema,
      }
    });

    const jsonText = result.text.trim();
    return JSON.parse(jsonText) as Recipe;

  } catch (error) {
    console.error("Error calling Gemini API for modification:", error);
    if (error instanceof Error && error.message.includes('JSON')) {
        throw new Error("The AI Mixologist returned a modified recipe with an invalid format. This can happen with very complex requests. Please try again.");
    }
    throw new Error(`Failed to modify the recipe. Please check the console for details. Error: ${error}`);
  }
};