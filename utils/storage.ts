import { Recipe, Idea, Flight } from '../types';

interface SerializableFile {
  name: string;
  type: string;
  data: string; // base64
}

interface UserProfile {
  equipment: string[];
  menuFiles: SerializableFile[];
  savedRecipes: Recipe[];
  savedIdeas: Idea[];
  stapleIngredients?: string;
  savedFlights?: Flight[];
}

// Helper to convert a single file to a base64 string
const fileToBase64 = (file: File): Promise<SerializableFile> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      resolve({
        name: file.name,
        type: file.type,
        data: (reader.result as string).split(',')[1]
      });
    };
    reader.onerror = error => reject(error);
  });
};

// Helper to convert an array of files to an array of base64 objects
export const filesToBase64 = (files: File[]): Promise<SerializableFile[]> => {
    return Promise.all(files.map(file => fileToBase64(file)));
}

// Helper to convert a single base64 object back to a File object
const base64ToFile = (serializableFile: SerializableFile): File => {
    const byteCharacters = atob(serializableFile.data);
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
    }
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: serializableFile.type });
    return new File([blob], serializableFile.name, { type: serializableFile.type });
};

// Helper to convert an array of base64 objects back to an array of File objects
export const base64ToFiles = async (serializableFiles: SerializableFile[]): Promise<File[]> => {
    return serializableFiles.map(sf => base64ToFile(sf));
}


// --- Profile Management ---

const getProfileKey = (barName: string) => `thepourplan_profile_${barName.toLowerCase().replace(/\s+/g, '_')}`;

export const saveProfile = (barName: string, profile: UserProfile) => {
  try {
    const key = getProfileKey(barName);
    const data = JSON.stringify(profile);
    localStorage.setItem(key, data);
  } catch (error) {
    console.error("Error saving profile to localStorage:", error);
    // Could also handle storage quota errors here
  }
};

export const loadProfile = (barName: string): UserProfile | null => {
  try {
    const key = getProfileKey(barName);
    const data = localStorage.getItem(key);
    if (data) {
      const parsed = JSON.parse(data);
      // Ensure backward compatibility with profiles that don't have the new fields
      return {
        ...parsed,
        savedRecipes: parsed.savedRecipes || [],
        savedIdeas: parsed.savedIdeas || [],
        stapleIngredients: parsed.stapleIngredients || '',
        savedFlights: parsed.savedFlights || [],
      };
    }
    return null;
  } catch (error) {
    console.error("Error loading profile from localStorage:", error);
    return null;
  }
};
