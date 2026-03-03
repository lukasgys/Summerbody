import { motion } from "motion/react";
import { useTheme } from "../context/ThemeContext";
import { useTraining } from "../context/TrainingContext";
import { BottomNav } from "../components/BottomNav";
import { Moon, Sun, Palette, Calendar, Target, Check, X, Share2, Download, Shield, FileText, Trash2, User, Scale } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";

export function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { preferences, setPreferences, completedWorkouts, userProfile, setUserProfile } = useTraining();
  const [isEditingSchedule, setIsEditingSchedule] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [tempTotalWeeks, setTempTotalWeeks] = useState(preferences.totalWeeks);
  const [tempSelectedDays, setTempSelectedDays] = useState<string[]>(preferences.trainingDays);
  
  // Profile edit states
  const [tempWeight, setTempWeight] = useState(userProfile?.weight || 75);
  const [tempHeight, setTempHeight] = useState(userProfile?.height || 175);
  const [tempAge, setTempAge] = useState(userProfile?.age || 25);
  const [tempGender, setTempGender] = useState<'male' | 'female'>(userProfile?.gender || 'male');
  const [tempGoal, setTempGoal] = useState<'maintain' | 'cut' | 'bulk'>(userProfile?.goal || 'cut');
  const [tempActivityLevel, setTempActivityLevel] = useState<'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive'>(userProfile?.activityLevel || 'moderate');

  const bgClass = theme === 'dark' 
    ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900'
    : 'bg-gradient-to-br from-slate-50 via-white to-slate-100';
    
  const cardBg = theme === 'dark'
    ? 'bg-slate-800 border-slate-700'
    : 'bg-white border-slate-200 shadow-sm';
    
  const textPrimary = theme === 'dark' ? 'text-white' : 'text-slate-900';
  const textSecondary = theme === 'dark' ? 'text-slate-400' : 'text-slate-600';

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
    if (tempSelectedDays.includes(dayId)) {
      if (tempSelectedDays.length > 1) {
        setTempSelectedDays(tempSelectedDays.filter(d => d !== dayId));
      }
    } else {
      if (tempSelectedDays.length < 7) {
        setTempSelectedDays([...tempSelectedDays, dayId]);
      }
    }
  };

  const handleSaveSchedule = () => {
    setPreferences({
      ...preferences,
      daysPerWeek: tempSelectedDays.length,
      totalWeeks: tempTotalWeeks,
      trainingDays: tempSelectedDays
    });
    setIsEditingSchedule(false);
  };

  const handleCancelEdit = () => {
    setTempTotalWeeks(preferences.totalWeeks);
    setTempSelectedDays(preferences.trainingDays);
    setIsEditingSchedule(false);
  };

  // Export data function
  const handleExportData = () => {
    const allData = {
      preferences,
      completedWorkouts,
      measurements: localStorage.getItem('body_measurements'),
      water: Object.keys(localStorage)
        .filter(key => key.startsWith('water_'))
        .map(key => ({ date: key.replace('water_', ''), glasses: localStorage.getItem(key) })),
      exportDate: new Date().toISOString()
    };

    const dataStr = JSON.stringify(allData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `summer-body-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // Share progress function
  const handleShareProgress = async () => {
    const totalWorkouts = completedWorkouts.length;
    const shareText = `💪 Ik ben bezig met de Summer Body Challenge!\n\n✅ ${totalWorkouts} workouts voltooid\n🔥 Week ${preferences.startDate ? Math.floor((Date.now() - new Date(preferences.startDate).getTime()) / (7 * 24 * 60 * 60 * 1000)) + 1 : 1} van ${preferences.totalWeeks}\n🎯 ${preferences.daysPerWeek} dagen per week\n\nKlaar voor jouw summer body? 🌊☀️`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Summer Body Progress',
          text: shareText
        });
      } catch (err) {
        console.log('Share cancelled');
      }
    } else {
      // Fallback: copy to clipboard with error handling
      try {
        await navigator.clipboard.writeText(shareText);
        alert('Progress gekopieerd naar klembord!');
      } catch (err) {
        // Fallback to textarea method if clipboard API is blocked
        const textarea = document.createElement('textarea');
        textarea.value = shareText;
        textarea.style.position = 'fixed';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        try {
          document.execCommand('copy');
          alert('Progress gekopieerd naar klembord!');
        } catch (e) {
          alert('Kon niet kopiëren. Probeer het handmatig te delen.');
        }
        document.body.removeChild(textarea);
      }
    }
  };

  // Clear all data
  const handleClearData = () => {
    if (confirm('Weet je zeker dat je alle gegevens wilt verwijderen? Dit kan niet ongedaan worden gemaakt.')) {
      localStorage.clear();
      window.location.href = '/setup';
    }
  };

  // Save profile changes
  const handleSaveProfile = () => {
    setUserProfile({
      weight: tempWeight,
      height: tempHeight,
      age: tempAge,
      gender: tempGender,
      goal: tempGoal,
      activityLevel: tempActivityLevel
    });
    setIsEditingProfile(false);
  };

  return (
    <>
      <div className={`min-h-screen ${bgClass} pb-24 px-4 pt-8`}>
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-2">
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-3 rounded-2xl">
              <Palette className="w-6 h-6 text-white" />
            </div>
            <h1 className={`text-3xl ${textPrimary}`}>Instellingen</h1>
          </div>
          <p className={`${textSecondary} text-sm`}>Personaliseer je app ervaring</p>
        </motion.div>

        {/* Theme Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <h2 className={`text-lg ${textPrimary} mb-3`}>Weergave</h2>
          
          <div className={`${cardBg} border rounded-2xl p-5`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {theme === 'dark' ? (
                  <Moon className={`w-5 h-5 ${textSecondary}`} />
                ) : (
                  <Sun className={`w-5 h-5 ${textSecondary}`} />
                )}
                <div>
                  <div className={`font-medium ${textPrimary}`}>Thema</div>
                  <div className={`text-sm ${textSecondary}`}>
                    {theme === 'dark' ? 'Donker' : 'Licht'}
                  </div>
                </div>
              </div>
              
              <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={toggleTheme}
                className={`relative w-14 h-8 rounded-full transition-colors ${
                  theme === 'dark' 
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-500' 
                    : 'bg-gradient-to-r from-amber-400 to-orange-400'
                }`}
              >
                <motion.div
                  animate={{ x: theme === 'dark' ? 24 : 2 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  className="absolute top-1 w-6 h-6 bg-white rounded-full shadow-lg"
                />
              </motion.button>
            </div>
          </div>
        </motion.div>

        {/* Theme Preview Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-6"
        >
          <h2 className={`text-lg ${textPrimary} mb-3`}>Preview</h2>
          
          <div className="grid grid-cols-2 gap-3">
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => theme === 'light' && toggleTheme()}
              className={`p-4 rounded-2xl border-2 transition-all ${
                theme === 'dark'
                  ? 'bg-slate-800 border-indigo-500'
                  : 'bg-slate-800 border-slate-700'
              }`}
            >
              <div className="bg-gradient-to-br from-indigo-600 to-purple-600 p-3 rounded-xl mb-2">
                <Moon className="w-5 h-5 text-white" />
              </div>
              <div className="text-white text-sm font-medium mb-1">Donker</div>
              <div className="text-slate-400 text-xs">Voor 's avonds</div>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={() => theme === 'dark' && toggleTheme()}
              className={`p-4 rounded-2xl border-2 transition-all ${
                theme === 'light'
                  ? 'bg-white border-amber-500'
                  : 'bg-white border-slate-200'
              }`}
            >
              <div className="bg-gradient-to-br from-amber-400 to-orange-400 p-3 rounded-xl mb-2">
                <Sun className="w-5 h-5 text-white" />
              </div>
              <div className="text-slate-900 text-sm font-medium mb-1">Licht</div>
              <div className="text-slate-600 text-xs">Voor overdag</div>
            </motion.button>
          </div>
        </motion.div>

        {/* Training Schedule Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-6"
        >
          <h2 className={`text-lg ${textPrimary} mb-3`}>Trainingsschema</h2>
          
          <div className={`${cardBg} border rounded-2xl p-5`}>
            {!isEditingSchedule ? (
              <>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <Calendar className={`w-5 h-5 ${textSecondary}`} />
                    <div>
                      <div className={`font-medium ${textPrimary}`}>Jouw schema</div>
                      <div className={`text-sm ${textSecondary}`}>
                        {preferences.daysPerWeek} dagen per week • {preferences.totalWeeks} weken
                      </div>
                    </div>
                  </div>
                  
                  <motion.button
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setIsEditingSchedule(true)}
                    className="bg-gradient-to-r from-blue-500 to-indigo-500 text-white px-4 py-2 rounded-lg text-sm font-medium"
                  >
                    Bewerken
                  </motion.button>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className={`text-xs ${textSecondary} mb-2`}>Trainingsdagen</div>
                    <div className="flex flex-wrap gap-2">
                      {allDays.map(day => (
                        <div
                          key={day.id}
                          className={`px-3 py-1 rounded-lg text-sm ${
                            preferences.trainingDays.includes(day.id)
                              ? theme === 'dark' 
                                ? 'bg-blue-500/20 text-blue-400 border border-blue-500/50'
                                : 'bg-blue-500/10 text-blue-600 border border-blue-500/30'
                              : theme === 'dark'
                                ? 'bg-slate-700/30 text-slate-500 border border-slate-700'
                                : 'bg-slate-100 text-slate-400 border border-slate-200'
                          }`}
                        >
                          {day.short}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            ) : (
              <>
                <div className="mb-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className={`font-medium ${textPrimary}`}>Bewerk schema</h3>
                    <button
                      onClick={handleCancelEdit}
                      className={`${textSecondary} hover:${textPrimary}`}
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Days Selection */}
                  <div className="mb-4">
                    <label className={`text-sm ${textSecondary} mb-2 block`}>
                      Trainingsdagen ({tempSelectedDays.length} geselecteerd)
                    </label>
                    <div className="grid grid-cols-7 gap-2">
                      {allDays.map(day => {
                        const isSelected = tempSelectedDays.includes(day.id);
                        return (
                          <button
                            key={day.id}
                            onClick={() => toggleDay(day.id)}
                            className={`aspect-square rounded-xl flex flex-col items-center justify-center transition-all text-xs ${
                              isSelected
                                ? 'bg-gradient-to-br from-blue-500 to-indigo-600 text-white'
                                : theme === 'dark'
                                  ? 'bg-slate-700/50 text-slate-400 hover:bg-slate-700'
                                  : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                            }`}
                          >
                            <span className="font-medium mb-1">{day.short}</span>
                            {isSelected && <Check className="w-3 h-3" />}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Weeks Selection */}
                  <div className="mb-4">
                    <label className={`text-sm ${textSecondary} mb-2 block`}>
                      Totaal aantal weken
                    </label>
                    <div className="flex items-center justify-between mb-2">
                      <span className={`${textPrimary} text-2xl font-bold`}>{tempTotalWeeks}</span>
                      <span className={`text-sm ${textSecondary}`}>weken</span>
                    </div>
                    <input
                      type="range"
                      min="4"
                      max="24"
                      value={tempTotalWeeks}
                      onChange={(e) => setTempTotalWeeks(Number(e.target.value))}
                      className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                      style={{
                        background: `linear-gradient(to right, rgb(59, 130, 246) 0%, rgb(59, 130, 246) ${((tempTotalWeeks - 4) / 20) * 100}%, rgb(51, 65, 85) ${((tempTotalWeeks - 4) / 20) * 100}%, rgb(51, 65, 85) 100%)`
                      }}
                    />
                    <div className="flex justify-between text-xs text-slate-500 mt-1">
                      <span>4 weken</span>
                      <span>24 weken</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <motion.button
                      whileTap={{ scale: 0.98 }}
                      onClick={handleSaveSchedule}
                      className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 text-white py-3 rounded-xl font-medium"
                    >
                      Opslaan
                    </motion.button>
                    <motion.button
                      whileTap={{ scale: 0.98 }}
                      onClick={handleCancelEdit}
                      className={`flex-1 ${cardBg} border ${textPrimary} py-3 rounded-xl font-medium`}
                    >
                      Annuleren
                    </motion.button>
                  </div>
                </div>
              </>
            )}
          </div>
        </motion.div>

        {/* Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-6 bg-gradient-to-r from-blue-500 to-cyan-500 p-5 rounded-2xl"
        >
          <div className="text-white text-sm mb-2 font-medium">💡 Tip</div>
          <p className="text-white/90 text-sm leading-relaxed">
            Al je instellingen worden automatisch opgeslagen en blijven actief wanneer je de app opnieuw opent.
          </p>
        </motion.div>

        {/* Data Management Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mt-6"
        >
          <h2 className={`text-lg ${textPrimary} mb-3`}>Gegevensbeheer</h2>
          
          <div className={`${cardBg} border rounded-2xl p-4 space-y-3`}>
            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={handleExportData}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 p-2 rounded-lg">
                  <Download className="w-4 h-4 text-white" />
                </div>
                <div className="text-left">
                  <div className={`font-medium ${textPrimary} text-sm`}>Exporteer gegevens</div>
                  <div className={`text-xs ${textSecondary}`}>Download je progress als backup</div>
                </div>
              </div>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={handleShareProgress}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-green-500/10 hover:bg-green-500/20 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-green-500 to-emerald-600 p-2 rounded-lg">
                  <Share2 className="w-4 h-4 text-white" />
                </div>
                <div className="text-left">
                  <div className={`font-medium ${textPrimary} text-sm`}>Deel je progress</div>
                  <div className={`text-xs ${textSecondary}`}>Inspireer anderen met je resultaten</div>
                </div>
              </div>
            </motion.button>

            <motion.button
              whileTap={{ scale: 0.98 }}
              onClick={handleClearData}
              className="w-full flex items-center justify-between p-3 rounded-xl bg-red-500/10 hover:bg-red-500/20 transition-colors"
            >
              <div className="flex items-center gap-3">
                <div className="bg-gradient-to-br from-red-500 to-red-600 p-2 rounded-lg">
                  <Trash2 className="w-4 h-4 text-white" />
                </div>
                <div className="text-left">
                  <div className={`font-medium ${textPrimary} text-sm`}>Verwijder alle data</div>
                  <div className={`text-xs ${textSecondary}`}>Reset de app volledig</div>
                </div>
              </div>
            </motion.button>
          </div>
        </motion.div>

        {/* Legal & Info Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
          className="mt-6"
        >
          <h2 className={`text-lg ${textPrimary} mb-3`}>Juridisch & Info</h2>
          
          <div className={`${cardBg} border rounded-2xl p-4 space-y-3`}>
            <Link to="/privacy">
              <motion.div
                whileTap={{ scale: 0.98 }}
                className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-700/20 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <Shield className={`w-5 h-5 ${textSecondary}`} />
                  <div className="text-left">
                    <div className={`font-medium ${textPrimary} text-sm`}>Privacy Policy</div>
                    <div className={`text-xs ${textSecondary}`}>Hoe we met je data omgaan</div>
                  </div>
                </div>
                <div className={textSecondary}>›</div>
              </motion.div>
            </Link>

            <Link to="/terms">
              <motion.div
                whileTap={{ scale: 0.98 }}
                className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-slate-700/20 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <FileText className={`w-5 h-5 ${textSecondary}`} />
                  <div className="text-left">
                    <div className={`font-medium ${textPrimary} text-sm`}>Gebruiksvoorwaarden</div>
                    <div className={`text-xs ${textSecondary}`}>Terms of Service</div>
                  </div>
                </div>
                <div className={textSecondary}>›</div>
              </motion.div>
            </Link>

            <div className="pt-3 border-t border-slate-700">
              <div className={`text-center ${textSecondary} text-xs`}>
                <div>Summer Body App</div>
                <div className="mt-1">Versie 1.0.0</div>
                <div className="mt-1">© 2026 Alle rechten voorbehouden</div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <BottomNav />
    </>
  );
}