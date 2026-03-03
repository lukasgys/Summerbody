import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface TrainingPreferences {
  daysPerWeek: number;
  totalWeeks: number;
  startDate: string;
  trainingDays: string[];
}

interface UserProfile {
  weight: number; // in kg
  height: number; // in cm
  age: number;
  gender: 'male' | 'female';
  goal: 'maintain' | 'cut' | 'bulk'; // maintain weight, lose weight, gain muscle
  activityLevel: 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive';
}

interface NutritionTarget {
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
}

interface WorkoutCompletion {
  weekNumber: number;
  dayIndex: number;
  completed: boolean;
  date: string;
}

interface TrainingContextType {
  preferences: TrainingPreferences;
  setPreferences: (prefs: TrainingPreferences) => void;
  userProfile: UserProfile | null;
  setUserProfile: (profile: UserProfile) => void;
  nutritionTarget: NutritionTarget;
  calculateNutrition: (profile: UserProfile) => NutritionTarget;
  completedWorkouts: WorkoutCompletion[];
  toggleWorkoutCompletion: (weekNumber: number, dayIndex: number) => void;
  getCurrentWeek: () => number;
  getCurrentDayIndex: () => number;
  isWorkoutCompleted: (weekNumber: number, dayIndex: number) => boolean;
  getWeekProgress: (weekNumber: number) => number;
  hasSetupComplete: boolean;
  setHasSetupComplete: (value: boolean) => void;
}

const TrainingContext = createContext<TrainingContextType | undefined>(undefined);

const DEFAULT_PREFERENCES: TrainingPreferences = {
  daysPerWeek: 4,
  totalWeeks: 12,
  startDate: new Date().toISOString(),
  trainingDays: ['tuesday', 'wednesday', 'thursday', 'friday']
};

const DEFAULT_NUTRITION: NutritionTarget = {
  calories: 2500,
  protein: 150,
  carbs: 280,
  fats: 70
};

function getStoredValue<T>(key: string, defaultValue: T): T {
  if (typeof window === 'undefined') return defaultValue;
  
  try {
    const item = window.localStorage.getItem(key);
    return item ? JSON.parse(item) : defaultValue;
  } catch (error) {
    console.warn(`Error reading localStorage key "${key}":`, error);
    return defaultValue;
  }
}

function setStoredValue<T>(key: string, value: T): void {
  if (typeof window === 'undefined') return;
  
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`Error setting localStorage key "${key}":`, error);
  }
}

export function TrainingProvider({ children }: { children: ReactNode }) {
  const [preferences, setPreferencesState] = useState<TrainingPreferences>(DEFAULT_PREFERENCES);
  const [completedWorkouts, setCompletedWorkouts] = useState<WorkoutCompletion[]>([]);
  const [hasSetupComplete, setHasSetupCompleteState] = useState<boolean>(false);
  const [isInitialized, setIsInitialized] = useState(false);
  const [userProfile, setUserProfileState] = useState<UserProfile | null>(null);
  const [nutritionTarget, setNutritionTarget] = useState<NutritionTarget>(DEFAULT_NUTRITION);

  // Define calculateNutrition before using it in useEffect
  const calculateNutrition = (profile: UserProfile): NutritionTarget => {
    const { weight, height, age, gender, goal, activityLevel } = profile;
    
    // Mifflin-St Jeor BMR calculation
    const bmr = gender === 'male'
      ? 10 * weight + 6.25 * height - 5 * age + 5
      : 10 * weight + 6.25 * height - 5 * age - 161;

    // Activity level multipliers
    const activityFactors: { [key: string]: number } = {
      'sedentary': 1.2,
      'light': 1.375,
      'moderate': 1.55,
      'active': 1.725,
      'veryActive': 1.9
    };

    // Calculate TDEE (Total Daily Energy Expenditure)
    const tdee = bmr * activityFactors[activityLevel];

    // Adjust calories based on goal
    let calories = tdee;
    if (goal === 'cut') {
      calories -= 500; // Caloric deficit for fat loss
    } else if (goal === 'bulk') {
      calories += 500; // Caloric surplus for muscle gain
    }

    // Calculate macros
    const protein = weight * 1.6; // 1.6g per kg bodyweight for muscle maintenance/growth
    const proteinCalories = protein * 4;
    const fats = weight * 0.8; // 0.8g per kg bodyweight for hormonal health
    const fatCalories = fats * 9;
    const carbCalories = calories - proteinCalories - fatCalories;
    const carbs = carbCalories / 4;

    return {
      calories: Math.round(calories),
      protein: Math.round(protein),
      carbs: Math.round(Math.max(0, carbs)), // Ensure non-negative
      fats: Math.round(fats)
    };
  };

  // Initialize from localStorage after mount
  useEffect(() => {
    try {
      const storedPrefs = getStoredValue('trainingPreferences', DEFAULT_PREFERENCES);
      const storedWorkouts = getStoredValue<WorkoutCompletion[]>('completedWorkouts', []);
      const storedProfile = getStoredValue<UserProfile | null>('userProfile', null);
      const storedSetup = typeof window !== 'undefined' 
        ? window.localStorage.getItem('hasSetupComplete') === 'true'
        : false;

      setPreferencesState(storedPrefs);
      setCompletedWorkouts(storedWorkouts);
      setUserProfileState(storedProfile);
      setHasSetupCompleteState(storedSetup);
      
      // Calculate nutrition if profile exists
      if (storedProfile) {
        setNutritionTarget(calculateNutrition(storedProfile));
      }
      
      setIsInitialized(true);
    } catch (error) {
      console.warn('Error initializing training context:', error);
      setIsInitialized(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Save to localStorage when values change
  useEffect(() => {
    if (isInitialized) {
      setStoredValue('trainingPreferences', preferences);
    }
  }, [preferences, isInitialized]);

  useEffect(() => {
    if (isInitialized) {
      setStoredValue('completedWorkouts', completedWorkouts);
    }
  }, [completedWorkouts, isInitialized]);

  useEffect(() => {
    if (isInitialized && userProfile) {
      setStoredValue('userProfile', userProfile);
    }
  }, [userProfile, isInitialized]);

  useEffect(() => {
    if (isInitialized && typeof window !== 'undefined') {
      try {
        window.localStorage.setItem('hasSetupComplete', String(hasSetupComplete));
      } catch (error) {
        console.warn('Error saving hasSetupComplete:', error);
      }
    }
  }, [hasSetupComplete, isInitialized]);

  const setPreferences = (prefs: TrainingPreferences) => {
    setPreferencesState(prefs);
  };

  const setHasSetupComplete = (value: boolean) => {
    setHasSetupCompleteState(value);
  };

  const getCurrentWeek = (): number => {
    const start = new Date(preferences.startDate);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    const weekNumber = Math.ceil(diffDays / 7);
    return Math.min(Math.max(1, weekNumber), preferences.totalWeeks);
  };

  const getCurrentDayIndex = (): number => {
    const today = new Date().getDay();
    const dayMap: { [key: number]: string } = {
      0: 'sunday',
      1: 'monday',
      2: 'tuesday',
      3: 'wednesday',
      4: 'thursday',
      5: 'friday',
      6: 'saturday'
    };
    
    const todayName = dayMap[today];
    const index = preferences.trainingDays.indexOf(todayName);
    return index >= 0 ? index : 0;
  };

  const toggleWorkoutCompletion = (weekNumber: number, dayIndex: number) => {
    const existing = completedWorkouts.find(
      w => w.weekNumber === weekNumber && w.dayIndex === dayIndex
    );

    if (existing) {
      setCompletedWorkouts(
        completedWorkouts.filter(
          w => !(w.weekNumber === weekNumber && w.dayIndex === dayIndex)
        )
      );
    } else {
      setCompletedWorkouts([
        ...completedWorkouts,
        {
          weekNumber,
          dayIndex,
          completed: true,
          date: new Date().toISOString()
        }
      ]);
    }
  };

  const isWorkoutCompleted = (weekNumber: number, dayIndex: number): boolean => {
    return completedWorkouts.some(
      w => w.weekNumber === weekNumber && w.dayIndex === dayIndex && w.completed
    );
  };

  const getWeekProgress = (weekNumber: number): number => {
    const weekWorkouts = completedWorkouts.filter(w => w.weekNumber === weekNumber);
    return weekWorkouts.length;
  };

  const setUserProfile = (profile: UserProfile) => {
    setUserProfileState(profile);
    setNutritionTarget(calculateNutrition(profile));
  };

  return (
    <TrainingContext.Provider
      value={{
        preferences,
        setPreferences,
        userProfile,
        setUserProfile,
        nutritionTarget,
        calculateNutrition,
        completedWorkouts,
        toggleWorkoutCompletion,
        getCurrentWeek,
        getCurrentDayIndex,
        isWorkoutCompleted,
        getWeekProgress,
        hasSetupComplete,
        setHasSetupComplete
      }}
    >
      {children}
    </TrainingContext.Provider>
  );
}

export function useTraining() {
  const context = useContext(TrainingContext);
  if (context === undefined) {
    throw new Error('useTraining must be used within a TrainingProvider');
  }
  return context;
}