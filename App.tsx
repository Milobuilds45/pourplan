
import React, { useState, useCallback, useEffect, useRef } from 'react';

// Components
import { Header } from './components/Header';
import { FileUpload } from './components/FileUpload';
import { RecipeCard } from './components/RecipeCard';
import { FlightCard } from './components/FlightCard';
import { LoadingSpinner } from './components/LoadingSpinner';
import { LoginModal } from './components/LoginModal';
import { ModifyRecipeModal } from './components/ModifyRecipeModal';
import { ViewRecipeModal } from './components/ViewRecipeModal';
import { ViewFlightModal } from './components/ViewFlightModal';
import { RecipeCountSelector } from './components/RecipeCountSelector';
import { EquipmentSelector } from './components/EquipmentSelector';
import { RestaurantStyleSelector } from './components/RestaurantStyleSelector';
import { DecadeSelector } from './components/DecadeSelector';
import { Tabs, Tab } from './components/Tabs';

// Services and Types
import { generateRecipesFromIngredients, modifyRecipe, generateFlight } from './services/geminiService';
import { Recipe, Idea, Flight } from './types';
import * as storage from './utils/storage';

// Icons
import { AlertTriangle, Sparkles, Bookmark, Trash2, BookOpen, Zap } from 'lucide-react';

// Main App Component
const App: React.FC = () => {
    // User & Profile State
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const [restaurantName, setRestaurantName] = useState('');
    const [isLoginModalOpen, setIsLoginModalOpen] = useState(true);

    // Form & Request State
    const [inventoryFiles, setInventoryFiles] = useState<File[]>([]);
    const [menuFiles, setMenuFiles] = useState<File[]>([]);
    const [recipeRequests, setRecipeRequests] = useState<{ drinkType: string; count: number }[]>([{ drinkType: 'Cocktail (General)', count: 2 }]);
    const [customRequest, setCustomRequest] = useState('');
    const [includeIngredients, setIncludeIngredients] = useState('');
    const [excludeIngredients, setExcludeIngredients] = useState('');
    const [excludeDrinkTypes, setExcludeDrinkTypes] = useState<string[]>([]);
    const [equipment, setEquipment] = useState<string[]>([]);
    const [recipeStyle, setRecipeStyle] = useState<'creative' | 'classic' | 'hybrid'>('hybrid');
    const [recipeComplexity, setRecipeComplexity] = useState<'basic' | 'intermediate' | 'mixologist'>('intermediate');
    const [restaurantStyles, setRestaurantStyles] = useState<string[]>([]);
    const [theme, setTheme] = useState('');
    const [decade, setDecade] = useState('');
    const [stapleIngredients, setStapleIngredients] = useState('');
    const [flightConcept, setFlightConcept] = useState('');
    const [flightNumDrinks, setFlightNumDrinks] = useState(3);

    // API & Response State
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [generatedRecipes, setGeneratedRecipes] = useState<Recipe[]>([]);
    const [generatedFlight, setGeneratedFlight] = useState<Flight | null>(null);
    const [generatedIdeas, setGeneratedIdeas] = useState<Idea[]>([]);
    
    // Saved Items State
    const [savedRecipes, setSavedRecipes] = useState<Recipe[]>([]);
    const [savedFlights, setSavedFlights] = useState<Flight[]>([]);
    const [savedIdeas, setSavedIdeas] = useState<Idea[]>([]);

    // Modal State
    const [recipeToModify, setRecipeToModify] = useState<Recipe | null>(null);
    const [recipeToView, setRecipeToView] = useState<Recipe | null>(null);
    const [flightToView, setFlightToView] = useState<Flight | null>(null);

    // UI State
    const [activeTab, setActiveTab] = useState(0);
    const [savedItemsTab, setSavedItemsTab] = useState(0);

    const resultsRef = useRef<HTMLDivElement>(null);

    // Effects
    useEffect(() => {
        const storedName = localStorage.getItem('thepourplan_barname');
        if (storedName) {
            handleLogin(storedName);
        } else {
            setIsLoginModalOpen(true);
        }
    }, []);

    useEffect(() => {
        if (resultsRef.current && (generatedRecipes.length > 0 || generatedFlight || generatedIdeas.length > 0 || error || isLoading)) {
            resultsRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [generatedRecipes, generatedFlight, generatedIdeas, error, isLoading]);

    // Handlers
    const handleLogin = useCallback(async (barName: string) => {
        setRestaurantName(barName);
        setIsLoggedIn(true);
        setIsLoginModalOpen(false);
        localStorage.setItem('thepourplan_barname', barName);
        const profile = storage.loadProfile(barName);
        if (profile) {
            setEquipment(profile.equipment || []);
            setSavedRecipes(profile.savedRecipes || []);
            setSavedFlights(profile.savedFlights || []);
            setSavedIdeas(profile.savedIdeas || []);
            setStapleIngredients(profile.stapleIngredients || '');
            if (profile.menuFiles && profile.menuFiles.length > 0) {
                const loadedFiles = await storage.base64ToFiles(profile.menuFiles);
                setMenuFiles(loadedFiles);
            }
        }
    }, []);
    
    const handleLogout = () => {
        setIsLoggedIn(false);
        setRestaurantName('');
        localStorage.removeItem('thepourplan_barname');
        // Reset state
        setInventoryFiles([]);
        setMenuFiles([]);
        setGeneratedRecipes([]);
        setGeneratedFlight(null);
        setSavedRecipes([]);
        setSavedFlights([]);
        setIsLoginModalOpen(true);
    };

    const saveProfileData = useCallback(async () => {
        if (!restaurantName) return;
        const serializableMenuFiles = await storage.filesToBase64(menuFiles);
        const profile = {
            equipment,
            menuFiles: serializableMenuFiles,
            savedRecipes,
            savedFlights,
            savedIdeas,
            stapleIngredients,
        };
        storage.saveProfile(restaurantName, profile);
    }, [restaurantName, equipment, menuFiles, savedRecipes, savedFlights, savedIdeas, stapleIngredients]);

    // Save profile whenever saved items change
    useEffect(() => {
        if (isLoggedIn) {
            saveProfileData();
        }
    }, [savedRecipes, savedFlights, savedIdeas, equipment, stapleIngredients, menuFiles, isLoggedIn, saveProfileData]);

    const isRecipeSaved = (recipe: Recipe) => savedRecipes.some(r => r.recipeName === recipe.recipeName);
    const isFlightSaved = (flight: Flight) => savedFlights.some(f => f.flightName === flight.flightName);

    const handleSaveRecipe = (recipe: Recipe) => {
        if (!isRecipeSaved(recipe)) {
            setSavedRecipes(prev => [...prev, recipe]);
        }
    };

    const handleUnsaveRecipe = (recipeName: string) => {
        setSavedRecipes(prev => prev.filter(r => r.recipeName !== recipeName));
    };

    const handleSaveFlight = (flight: Flight) => {
        if (!isFlightSaved(flight)) {
            setSavedFlights(prev => [...prev, flight]);
        }
    };
    
    const handleUnsaveFlight = (flightName: string) => {
        setSavedFlights(prev => prev.filter(f => f.flightName !== flightName));
    };

    const clearResults = () => {
        setError(null);
        setGeneratedRecipes([]);
        setGeneratedFlight(null);
        setGeneratedIdeas([]);
    };
    
    const handleSubmitGenerateRecipes = async (e: React.FormEvent) => {
        e.preventDefault();
        clearResults();
        setIsLoading(true);

        try {
            const recipes = await generateRecipesFromIngredients(
                inventoryFiles, menuFiles, recipeRequests, customRequest, includeIngredients,
                excludeIngredients, excludeDrinkTypes, equipment, recipeStyle, recipeComplexity,
                restaurantStyles, theme, decade, stapleIngredients
            );
            setGeneratedRecipes(recipes);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleSubmitGenerateFlight = async (e: React.FormEvent) => {
        e.preventDefault();
        clearResults();
        setIsLoading(true);
        try {
            const flight = await generateFlight(
                flightConcept, flightNumDrinks, inventoryFiles, menuFiles, equipment,
                recipeComplexity, restaurantStyles, stapleIngredients
            );
            setGeneratedFlight(flight);
        } catch (err) {
             setError(err instanceof Error ? err.message : 'An unknown error occurred.');
        } finally {
            setIsLoading(false);
        }
    }
    
    const handleModifySubmit = async (modificationRequest: string) => {
        if (!recipeToModify) return;
        setIsLoading(true);
        setError(null);

        try {
            const modified = await modifyRecipe(
                recipeToModify, modificationRequest, inventoryFiles, menuFiles, equipment,
                recipeStyle, recipeComplexity, restaurantStyles, theme, decade, stapleIngredients
            );
            setGeneratedRecipes(prev => prev.map(r => r.recipeName === recipeToModify.recipeName ? modified : r));
            setRecipeToModify(null);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred during modification.');
        } finally {
            setIsLoading(false);
        }
    };
    
    const commonInputClasses = "w-full bg-black/50 border border-neon-border rounded-lg px-3 py-2 text-neon-text focus:ring-2 focus:ring-neon-cyan focus:border-neon-cyan transition";
    const commonLabelClasses = "block text-sm font-bold text-neon-muted mb-2";

    const renderResults = () => (
        <div ref={resultsRef} className="mt-8 space-y-6">
            {isLoading && (
                 <div className="flex flex-col items-center justify-center gap-4 p-8 bg-neon-panel border border-neon-border rounded-lg text-center">
                    <LoadingSpinner />
                    <p className="text-neon-cyan font-semibold">The AI Mixologist is thinking...</p>
                    <p className="text-sm text-neon-muted">Crafting the perfect pour just for you.</p>
                </div>
            )}
            {error && (
                <div className="bg-red-900/50 border border-red-500 text-red-300 p-4 rounded-lg flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                    <div>
                        <h4 className="font-bold">Generation Failed</h4>
                        <p className="text-sm">{error}</p>
                    </div>
                </div>
            )}
            {generatedRecipes.length > 0 && generatedRecipes.map((recipe, index) => (
                <RecipeCard
                    key={`${recipe.recipeName}-${index}`}
                    recipe={recipe}
                    onModify={() => setRecipeToModify(recipe)}
                    onSave={() => handleSaveRecipe(recipe)}
                    isSaved={isRecipeSaved(recipe)}
                    disabled={isLoading}
                />
            ))}
             {generatedFlight && (
                <FlightCard
                    flight={generatedFlight}
                    onSave={() => handleSaveFlight(generatedFlight)}
                    isSaved={isFlightSaved(generatedFlight)}
                    disabled={isLoading}
                />
            )}
        </div>
    );

    return (
        <div className="min-h-screen bg-neon-bg text-neon-text font-sans">
            <Header
                isLoggedIn={isLoggedIn}
                restaurantName={restaurantName}
                onLoginClick={() => setIsLoginModalOpen(true)}
                onLogoutClick={handleLogout}
            />

            <main className="container mx-auto p-4 sm:p-6 lg:p-8">
                {isLoggedIn ? (
                    <div className="max-w-4xl mx-auto">
                        <div className="bg-neon-panel border border-neon-border rounded-xl p-6 sm:p-8 shadow-lg">
                             <Tabs activeTab={activeTab} onTabChange={(i) => { clearResults(); setActiveTab(i);}}>
                                <Tab title="Generate Recipes">
                                    <form onSubmit={handleSubmitGenerateRecipes} className="space-y-6">
                                        <div>
                                            <label className={commonLabelClasses}>1. Inventory & Menu Files</label>
                                            <p className="text-xs text-neon-muted/70 mb-3">Upload your current inventory lists (txt, pdf, etc.) and optionally, your current menu for the AI to analyze.</p>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div>
                                                   <h3 className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-2">Inventory Files</h3>
                                                   <FileUpload files={inventoryFiles} onFileChange={setInventoryFiles} />
                                                </div>
                                                <div>
                                                    <h3 className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-2">Menu Files (Optional)</h3>
                                                    <FileUpload files={menuFiles} onFileChange={setMenuFiles} />
                                                </div>
                                            </div>
                                        </div>
                                         <div>
                                            <label className={commonLabelClasses}>2. Recipe Request</label>
                                            <p className="text-xs text-neon-muted/70 mb-3">Specify how many of each drink type you want.</p>
                                            <RecipeCountSelector requests={recipeRequests} onChange={setRecipeRequests} />
                                        </div>

                                        <div>
                                            <label className={commonLabelClasses}>3. Style & Constraints</label>
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-4">
                                                <div>
                                                    <label htmlFor="recipeStyle" className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-2 block">Recipe Style</label>
                                                    <select id="recipeStyle" value={recipeStyle} onChange={e => setRecipeStyle(e.target.value as any)} className={commonInputClasses}>
                                                        <option value="creative">Creative (Original)</option>
                                                        <option value="classic">Classic (Inspired)</option>
                                                        <option value="hybrid">Hybrid (Twist on Classic)</option>
                                                    </select>
                                                </div>
                                                <div>
                                                    <label htmlFor="recipeComplexity" className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-2 block">Recipe Complexity</label>
                                                    <select id="recipeComplexity" value={recipeComplexity} onChange={e => setRecipeComplexity(e.target.value as any)} className={commonInputClasses}>
                                                        <option value="basic">Basic</option>
                                                        <option value="intermediate">Intermediate</option>
                                                        <option value="mixologist">Mixologist</option>
                                                    </select>
                                                </div>
                                                 <div>
                                                    <label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-2 block">Bar Style(s)</label>
                                                    <RestaurantStyleSelector selectedStyles={restaurantStyles} onChange={setRestaurantStyles} />
                                                </div>
                                                <div>
                                                     <label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-2 block">Classic Decade (for Classic/Hybrid)</label>
                                                    <DecadeSelector value={decade} onChange={setDecade} disabled={recipeStyle === 'creative'} />
                                                </div>
                                                <div className="md:col-span-2">
                                                    <label className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-2 block">Available Equipment</label>
                                                    <EquipmentSelector selectedEquipment={equipment} onChange={setEquipment} />
                                                </div>
                                                 <div className="md:col-span-2">
                                                    <label htmlFor="stapleIngredients" className="text-xs font-semibold text-neon-cyan uppercase tracking-wider mb-2 block">Pantry / Staple Ingredients</label>
                                                    <textarea id="stapleIngredients" value={stapleIngredients} onChange={e => setStapleIngredients(e.target.value)} placeholder="e.g., Simple syrup, salt, pepper, common spices..." rows={2} className={commonInputClasses} />
                                                </div>
                                            </div>
                                        </div>

                                        <button type="submit" disabled={isLoading || recipeRequests.reduce((sum, r) => sum + r.count, 0) === 0} className="w-full flex justify-center items-center gap-2 bg-neon-cyan text-black font-bold py-3 px-4 rounded-lg transition-all duration-300 hover:shadow-glow-cyan-lg disabled:bg-neon-border/50 disabled:text-neon-muted disabled:cursor-not-allowed disabled:shadow-none">
                                            {isLoading ? <><LoadingSpinner /> Generating...</> : <><Sparkles size={18} /> Generate Recipes</>}
                                        </button>
                                    </form>
                                </Tab>
                                <Tab title="Create Flight">
                                    <form onSubmit={handleSubmitGenerateFlight} className="space-y-6">
                                       <p className="text-sm text-neon-muted/80">Design a themed flight of drinks. The AI will use the inventory files from the "Generate Recipes" tab.</p>
                                       <div>
                                            <label htmlFor="flightConcept" className={commonLabelClasses}>Flight Concept</label>
                                            <input id="flightConcept" type="text" value={flightConcept} onChange={e => setFlightConcept(e.target.value)} placeholder="e.g., A Tour of Tequila, Progressive Gin Sours" className={commonInputClasses} required />
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                           <div>
                                                <label htmlFor="flightNumDrinks" className={commonLabelClasses}>Number of Drinks</label>
                                                <input id="flightNumDrinks" type="number" min="2" max="5" value={flightNumDrinks} onChange={e => setFlightNumDrinks(parseInt(e.target.value))} className={commonInputClasses} required />
                                            </div>
                                            <div>
                                                <label htmlFor="flightComplexity" className={commonLabelClasses}>Recipe Complexity</label>
                                                <select id="flightComplexity" value={recipeComplexity} onChange={e => setRecipeComplexity(e.target.value as any)} className={commonInputClasses}>
                                                    <option value="basic">Basic</option>
                                                    <option value="intermediate">Intermediate</option>
                                                    <option value="mixologist">Mixologist</option>
                                                </select>
                                            </div>
                                        </div>
                                        <button type="submit" disabled={isLoading} className="w-full flex justify-center items-center gap-2 bg-neon-cyan text-black font-bold py-3 px-4 rounded-lg transition-all duration-300 hover:shadow-glow-cyan-lg disabled:bg-neon-border/50 disabled:text-neon-muted disabled:cursor-not-allowed disabled:shadow-none">
                                            {isLoading ? <><LoadingSpinner /> Generating...</> : <><Zap size={18} /> Generate Flight</>}
                                        </button>
                                    </form>
                                </Tab>
                                 <Tab title="Saved Items">
                                    {savedRecipes.length === 0 && savedFlights.length === 0 ? (
                                        <div className="text-center py-8 text-neon-muted">
                                            <Bookmark className="mx-auto h-12 w-12 text-neon-border" />
                                            <h3 className="mt-2 text-sm font-medium text-white">No Saved Items</h3>
                                            <p className="mt-1 text-sm">Your saved recipes and flights will appear here.</p>
                                        </div>
                                    ) : (
                                        <div className="space-y-6">
                                            <Tabs activeTab={savedItemsTab} onTabChange={setSavedItemsTab}>
                                                <Tab title={`Recipes (${savedRecipes.length})`}>
                                                    <div className="space-y-4">
                                                    {savedRecipes.map((recipe, i) => (
                                                        <div key={i} className="bg-neon-bg/50 p-4 rounded-lg border border-neon-border/50 flex items-center justify-between">
                                                            <div>
                                                                <p className="font-bold text-neon-text">{recipe.recipeName}</p>
                                                                <p className="text-sm text-neon-muted">{recipe.drinkType}</p>
                                                            </div>
                                                            <div className="flex gap-2">
                                                                <button onClick={() => setRecipeToView(recipe)} className="p-2 text-neon-muted hover:text-neon-cyan transition-colors" aria-label={`View ${recipe.recipeName}`}><BookOpen size={18} /></button>
                                                                <button onClick={() => handleUnsaveRecipe(recipe.recipeName)} className="p-2 text-neon-muted hover:text-red-400 transition-colors" aria-label={`Delete ${recipe.recipeName}`}><Trash2 size={18} /></button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                    </div>
                                                </Tab>
                                                <Tab title={`Flights (${savedFlights.length})`}>
                                                    <div className="space-y-4">
                                                    {savedFlights.map((flight, i) => (
                                                        <div key={i} className="bg-neon-bg/50 p-4 rounded-lg border border-neon-border/50 flex items-center justify-between">
                                                            <div>
                                                                <p className="font-bold text-neon-text">{flight.flightName}</p>
                                                                <p className="text-sm text-neon-muted">{flight.recipes.length} drinks</p>
                                                            </div>
                                                            <div className="flex gap-2">
                                                                 <button onClick={() => setFlightToView(flight)} className="p-2 text-neon-muted hover:text-neon-cyan transition-colors" aria-label={`View ${flight.flightName}`}><BookOpen size={18} /></button>
                                                                <button onClick={() => handleUnsaveFlight(flight.flightName)} className="p-2 text-neon-muted hover:text-red-400 transition-colors" aria-label={`Delete ${flight.flightName}`}><Trash2 size={18} /></button>
                                                            </div>
                                                        </div>
                                                    ))}
                                                    </div>
                                                </Tab>
                                            </Tabs>
                                        </div>
                                    )}
                                </Tab>
                             </Tabs>
                        </div>
                        {renderResults()}
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <h1 className="text-3xl font-bold text-neon-cyan">Welcome to The Pour Plan</h1>
                        <p className="text-neon-muted mt-2">Please log in to begin generating drink recipes.</p>
                    </div>
                )}
            </main>

            {/* Modals */}
            {isLoginModalOpen && <LoginModal onLogin={handleLogin} onClose={() => { if(isLoggedIn) setIsLoginModalOpen(false) }} />}
            {recipeToModify && <ModifyRecipeModal recipe={recipeToModify} onClose={() => setRecipeToModify(null)} onSubmit={handleModifySubmit} isLoading={isLoading} />}
            {recipeToView && <ViewRecipeModal recipe={recipeToView} onClose={() => setRecipeToView(null)} />}
            {flightToView && <ViewFlightModal flight={flightToView} onClose={() => setFlightToView(null)} />}
        </div>
    );
};

export default App;
