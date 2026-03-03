import { useState, useEffect } from "react";
import { useNavigate } from "react-router";
import { motion, AnimatePresence } from "motion/react";
import { Calendar, Target, Zap, ChevronRight, Check, User, Scale, Ruler, Cake, Activity } from "lucide-react";
import { useTraining } from "../context/TrainingContext";
import { useTheme } from "../context/ThemeContext";

export function SetupPage() {
  const navigate = useNavigate();
  const { setPreferences, setHasSetupComplete, setUserProfile } = useTraining();
  const { theme } = useTheme();
  
  const [step, setStep] = useState(1); // 1 = Profile, 2 = Schedule
  
  // Profile data
  const [weight, setWeight] = useState(75);
  const [height, setHeight] = useState(175);
  const [age, setAge] = useState(25);
  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [goal, setGoal] = useState<'maintain' | 'cut' | 'bulk'>('cut');
  const [activityLevel, setActivityLevel] = useState<'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive'>('moderate');
  
  // Training schedule data
  const [totalWeeks, setTotalWeeks] = useState(12);
  const [selectedDays, setSelectedDays] = useState<string[]>([
    'tuesday', 'wednesday', 'thursday', 'friday'
  ]);

  // Scroll to top when step changes
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step]);

  const allDays = [
    { id: 'monday', label: 'Maandag', short: 'Ma' },
    { id: 'tuesday', label: 'Dinsdag', short: 'Di' },
    { id: 'wednesday', label: 'Woensdag', short: 'Wo' },
    { id: 'thursday', label: 'Donderdag', short: 'Do' },
    { id: 'friday', label: 'Vrijdag', short: 'Vr' },
    { id: 'saturday', label: 'Zaterdag', short: 'Za' },
    { id: 'sunday', label: 'Zondag', short: 'Zo' }
  ];

  const toggleDay = (dayId: string) => {
    if (selectedDays.includes(dayId)) {
      if (selectedDays.length > 1) {
        setSelectedDays(selectedDays.filter(d => d !== dayId));
      }
    } else {
      if (selectedDays.length < 7) {
        setSelectedDays([...selectedDays, dayId]);
      }
    }
  };

  const handleProfileComplete = () => {
    setStep(2);
  };

  const handleComplete = () => {
    // Save user profile
    setUserProfile({
      weight,
      height,
      age,
      gender,
      goal,
      activityLevel
    });

    // Save training preferences
    setPreferences({
      daysPerWeek: selectedDays.length,
      totalWeeks,
      startDate: new Date().toISOString(),
      trainingDays: selectedDays
    });
    
    setHasSetupComplete(true);
    navigate('/');
  };

  // Theme-dependent styles
  const bgClass = theme === 'dark'
    ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900'
    : 'bg-gradient-to-br from-slate-50 via-white to-slate-100';
  const textPrimary = theme === 'dark' ? 'text-white' : 'text-slate-900';
  const textSecondary = theme === 'dark' ? 'text-slate-400' : 'text-slate-600';
  const cardBg = theme === 'dark'
    ? 'bg-slate-800/50 border-slate-700'
    : 'bg-white border-slate-200 shadow-sm';
  const inputBg = theme === 'dark'
    ? 'bg-slate-800/30 border-slate-700'
    : 'bg-slate-50 border-slate-300';
  const progressBarInactive = theme === 'dark' ? 'bg-slate-700' : 'bg-slate-300';
  const buttonInactive = theme === 'dark'
    ? 'border-slate-700 bg-slate-800/30'
    : 'border-slate-300 bg-slate-100';

  return (
    <div className={`min-h-screen ${bgClass}`}>
      <div className="max-w-lg mx-auto px-4 py-12">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-6">
            <Zap className="w-10 h-10 text-white" />
          </div>
          <h1 className={`text-4xl ${textPrimary} mb-3`}>Summer Body</h1>
          <p className={`${textSecondary} text-lg`}>
            {step === 1 ? 'Vertel ons over jezelf' : 'Personaliseer je trainingsschema'}
          </p>
        </motion.div>

        {/* Progress Indicator */}
        <div className="flex items-center justify-center gap-3 mb-8">
          <div className={`w-12 h-12 rounded-full flex items-center justify-center font-medium ${
            step === 1 ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white' : 'bg-green-500 text-white'
          }`}>
            {step === 1 ? '1' : <Check className="w-6 h-6" />}
          </div>
          <div className={`h-1 w-16 rounded-full ${step === 2 ? 'bg-blue-500' : progressBarInactive}`} />
          <div className={`w-12 h-12 rounded-full flex items-center justify-center font-medium ${
            step === 2 ? 'bg-gradient-to-r from-blue-500 to-indigo-500 text-white' : `${progressBarInactive} ${textSecondary}`
          }`}>
            2
          </div>
        </div>

        <AnimatePresence mode="wait">
          {step === 1 ? (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              {/* Gender Selection */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className={`${cardBg} border rounded-2xl p-6 mb-6`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-gradient-to-br from-purple-500 to-pink-500 p-2 rounded-lg">
                    <User className="w-5 h-5 text-white" />
                  </div>
                  <h3 className={`${textPrimary} text-lg font-medium`}>Geslacht</h3>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <button
                    onClick={() => setGender('male')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      gender === 'male'
                        ? 'border-blue-500 bg-blue-500/20'
                        : `${buttonInactive}`
                    }`}
                  >
                    <div className="text-4xl mb-2">♂</div>
                    <div className={`${textPrimary} font-medium`}>Man</div>
                  </button>
                  <button
                    onClick={() => setGender('female')}
                    className={`p-4 rounded-xl border-2 transition-all ${
                      gender === 'female'
                        ? 'border-pink-500 bg-pink-500/20'
                        : `${buttonInactive}`
                    }`}
                  >
                    <div className="text-4xl mb-2">♀</div>
                    <div className={`${textPrimary} font-medium`}>Vrouw</div>
                  </button>
                </div>
              </motion.div>

              {/* Weight */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className={`${cardBg} border rounded-2xl p-6 mb-6`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-2 rounded-lg">
                    <Scale className="w-5 h-5 text-white" />
                  </div>
                  <h3 className={`${textPrimary} text-lg font-medium`}>Gewicht</h3>
                </div>
                
                <div className="flex items-center justify-between mb-2">
                  <span className={`${textPrimary} text-3xl font-bold`}>{weight} kg</span>
                </div>
                <input
                  type="range"
                  min="40"
                  max="150"
                  value={weight}
                  onChange={(e) => setWeight(Number(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, rgb(59, 130, 246) 0%, rgb(59, 130, 246) ${((weight - 40) / 110) * 100}%, rgb(51, 65, 85) ${((weight - 40) / 110) * 100}%, rgb(51, 65, 85) 100%)`
                  }}
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>40 kg</span>
                  <span>150 kg</span>
                </div>
              </motion.div>

              {/* Height */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className={`${cardBg} border rounded-2xl p-6 mb-6`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-gradient-to-br from-green-500 to-emerald-500 p-2 rounded-lg">
                    <Ruler className="w-5 h-5 text-white" />
                  </div>
                  <h3 className={`${textPrimary} text-lg font-medium`}>Lengte</h3>
                </div>
                
                <div className="flex items-center justify-between mb-2">
                  <span className={`${textPrimary} text-3xl font-bold`}>{height} cm</span>
                </div>
                <input
                  type="range"
                  min="140"
                  max="220"
                  value={height}
                  onChange={(e) => setHeight(Number(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, rgb(34, 197, 94) 0%, rgb(34, 197, 94) ${((height - 140) / 80) * 100}%, rgb(51, 65, 85) ${((height - 140) / 80) * 100}%, rgb(51, 65, 85) 100%)`
                  }}
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>140 cm</span>
                  <span>220 cm</span>
                </div>
              </motion.div>

              {/* Age */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className={`${cardBg} border rounded-2xl p-6 mb-6`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-gradient-to-br from-orange-500 to-rose-500 p-2 rounded-lg">
                    <Cake className="w-5 h-5 text-white" />
                  </div>
                  <h3 className={`${textPrimary} text-lg font-medium`}>Leeftijd</h3>
                </div>
                
                <div className="flex items-center justify-between mb-2">
                  <span className={`${textPrimary} text-3xl font-bold`}>{age} jaar</span>
                </div>
                <input
                  type="range"
                  min="16"
                  max="80"
                  value={age}
                  onChange={(e) => setAge(Number(e.target.value))}
                  className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, rgb(249, 115, 22) 0%, rgb(249, 115, 22) ${((age - 16) / 64) * 100}%, rgb(51, 65, 85) ${((age - 16) / 64) * 100}%, rgb(51, 65, 85) 100%)`
                  }}
                />
                <div className="flex justify-between text-xs text-slate-500 mt-1">
                  <span>16 jaar</span>
                  <span>80 jaar</span>
                </div>
              </motion.div>

              {/* Goal */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className={`${cardBg} border rounded-2xl p-6 mb-6`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-gradient-to-br from-amber-500 to-yellow-500 p-2 rounded-lg">
                    <Target className="w-5 h-5 text-white" />
                  </div>
                  <h3 className={`${textPrimary} text-lg font-medium`}>Doel</h3>
                </div>
                
                <div className="space-y-3">
                  <button
                    onClick={() => setGoal('cut')}
                    className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                      goal === 'cut'
                        ? 'border-rose-500 bg-rose-500/20'
                        : `${buttonInactive}`
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className={`${textPrimary} font-medium mb-1`}>🔥 Afvallen (Cut)</div>
                        <div className={`${textSecondary} text-sm`}>Verlies vet, behoud spiermassa</div>
                      </div>
                      {goal === 'cut' && <Check className="w-5 h-5 text-rose-400" />}
                    </div>
                  </button>
                  
                  <button
                    onClick={() => setGoal('maintain')}
                    className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                      goal === 'maintain'
                        ? 'border-blue-500 bg-blue-500/20'
                        : `${buttonInactive}`
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className={`${textPrimary} font-medium mb-1`}>⚖️ Behouden (Maintain)</div>
                        <div className={`${textSecondary} text-sm`}>Gewicht stabiel houden</div>
                      </div>
                      {goal === 'maintain' && <Check className="w-5 h-5 text-blue-400" />}
                    </div>
                  </button>
                  
                  <button
                    onClick={() => setGoal('bulk')}
                    className={`w-full p-4 rounded-xl border-2 transition-all text-left ${
                      goal === 'bulk'
                        ? 'border-green-500 bg-green-500/20'
                        : `${buttonInactive}`
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className={`${textPrimary} font-medium mb-1`}>💪 Spieren opbouwen (Bulk)</div>
                        <div className={`${textSecondary} text-sm`}>Verhoog spiermassa</div>
                      </div>
                      {goal === 'bulk' && <Check className="w-5 h-5 text-green-400" />}
                    </div>
                  </button>
                </div>
              </motion.div>

              {/* Activity Level */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className={`${cardBg} border rounded-2xl p-6 mb-6`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-gradient-to-br from-cyan-500 to-blue-500 p-2 rounded-lg">
                    <Activity className="w-5 h-5 text-white" />
                  </div>
                  <h3 className={`${textPrimary} text-lg font-medium`}>Activiteitsniveau</h3>
                </div>
                
                <div className="space-y-2">
                  {[
                    { value: 'sedentary', label: 'Inactief', desc: 'Weinig tot geen beweging' },
                    { value: 'light', label: 'Licht actief', desc: '1-3 dagen training per week' },
                    { value: 'moderate', label: 'Matig actief', desc: '3-5 dagen training per week' },
                    { value: 'active', label: 'Zeer actief', desc: '6-7 dagen training per week' },
                    { value: 'veryActive', label: 'Extra actief', desc: 'Dagelijks intensief trainen' }
                  ].map((level) => (
                    <button
                      key={level.value}
                      onClick={() => setActivityLevel(level.value as any)}
                      className={`w-full p-3 rounded-xl border transition-all text-left ${
                        activityLevel === level.value
                          ? 'border-cyan-500 bg-cyan-500/20'
                          : `${buttonInactive}`
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className={`${textPrimary} font-medium text-sm`}>{level.label}</div>
                          <div className={`${textSecondary} text-xs`}>{level.desc}</div>
                        </div>
                        {activityLevel === level.value && <Check className="w-4 h-4 text-cyan-400" />}
                      </div>
                    </button>
                  ))}
                </div>
              </motion.div>

              <motion.button
                whileTap={{ scale: 0.98 }}
                onClick={handleProfileComplete}
                className="w-full bg-gradient-to-r from-blue-500 to-indigo-600 text-white py-4 rounded-xl font-medium text-lg flex items-center justify-center gap-2 shadow-lg"
              >
                Volgende stap
                <ChevronRight className="w-5 h-5" />
              </motion.button>
            </motion.div>
          ) : (
            <motion.div
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
            >
              {/* Weeks Selection */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className={`${cardBg} border rounded-2xl p-6 mb-6`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-gradient-to-br from-orange-500 to-rose-500 p-2 rounded-lg">
                    <Target className="w-5 h-5 text-white" />
                  </div>
                  <h3 className={`${textPrimary} text-lg font-medium`}>Programma duur</h3>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className={textSecondary}>Totaal aantal weken</span>
                    <span className={`${textPrimary} font-medium text-xl`}>{totalWeeks}</span>
                  </div>
                  
                  <input
                    type="range"
                    min="4"
                    max="24"
                    value={totalWeeks}
                    onChange={(e) => setTotalWeeks(Number(e.target.value))}
                    className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer slider"
                    style={{
                      background: `linear-gradient(to right, rgb(249, 115, 22) 0%, rgb(249, 115, 22) ${((totalWeeks - 4) / 20) * 100}%, rgb(51, 65, 85) ${((totalWeeks - 4) / 20) * 100}%, rgb(51, 65, 85) 100%)`
                    }}
                  />
                  
                  <div className={`flex justify-between text-xs ${textSecondary}`}>
                    <span>4 weken</span>
                    <span>24 weken</span>
                  </div>
                </div>
              </motion.div>

              {/* Days Selection */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className={`${cardBg} border rounded-2xl p-6 mb-6`}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="bg-gradient-to-br from-blue-500 to-cyan-500 p-2 rounded-lg">
                    <Calendar className="w-5 h-5 text-white" />
                  </div>
                  <h3 className={`${textPrimary} text-lg font-medium`}>Trainingsdagen</h3>
                </div>
                
                <div className={`${textSecondary} text-sm mb-4`}>
                  Selecteer de dagen waarop je wilt trainen ({selectedDays.length} geselecteerd)
                </div>
                
                <div className="grid grid-cols-7 gap-2">
                  {allDays.map(day => {
                    const isSelected = selectedDays.includes(day.id);
                    return (
                      <button
                        key={day.id}
                        onClick={() => toggleDay(day.id)}
                        className={`aspect-square rounded-xl flex flex-col items-center justify-center transition-all ${
                          isSelected
                            ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg'
                            : `${buttonInactive} ${textSecondary}`
                        }`}
                      >
                        <span className="text-xs font-medium mb-1">{day.short}</span>
                        {isSelected && <Check className="w-3 h-3" />}
                      </button>
                    );
                  })}
                </div>
              </motion.div>

              {/* Info Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-gradient-to-r from-emerald-600 to-green-600 rounded-2xl p-5 mb-6"
              >
                <div className="flex items-start gap-3">
                  <Zap className="w-6 h-6 text-white flex-shrink-0 mt-1" />
                  <div>
                    <h3 className="text-white font-medium mb-1">Je voedingsplan is gepersonaliseerd! 🎯</h3>
                    <p className="text-white/90 text-sm">
                      Op basis van jouw gewicht, lengte en doel hebben we je calorieën en macro's berekend voor optimale resultaten.
                    </p>
                  </div>
                </div>
              </motion.div>

              <div className="flex gap-3">
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setStep(1)}
                  className="flex-1 bg-slate-700 text-white py-4 rounded-xl font-medium text-lg"
                >
                  Terug
                </motion.button>
                <motion.button
                  whileTap={{ scale: 0.98 }}
                  onClick={handleComplete}
                  className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-4 rounded-xl font-medium text-lg flex items-center justify-center gap-2 shadow-lg"
                >
                  Start!
                  <Check className="w-5 h-5" />
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}