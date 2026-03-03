import { motion } from "motion/react";
import { Link } from "react-router";
import { ArrowLeft, Shield } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export function PrivacyPolicy() {
  const { theme } = useTheme();

  const bgClass = theme === 'dark'
    ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900'
    : 'bg-gradient-to-br from-slate-50 via-white to-slate-100';
    
  const textPrimary = theme === 'dark' ? 'text-white' : 'text-slate-900';
  const textSecondary = theme === 'dark' ? 'text-slate-400' : 'text-slate-600';
  const cardBg = theme === 'dark'
    ? 'bg-gradient-to-br from-slate-800 to-slate-900 border-slate-700'
    : 'bg-white border-slate-200 shadow-sm';

  return (
    <div className={`min-h-screen ${bgClass} pb-8`}>
      {/* Header */}
      <div className="sticky top-0 z-10 bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 px-4 py-4">
        <div className="flex items-center gap-3">
          <Link to="/settings">
            <motion.button
              whileTap={{ scale: 0.95 }}
              className="p-2 rounded-xl bg-white/20 backdrop-blur-sm"
            >
              <ArrowLeft className="w-5 h-5 text-white" />
            </motion.button>
          </Link>
          <div className="flex items-center gap-2">
            <Shield className="w-6 h-6 text-white" />
            <h1 className="text-xl text-white font-medium">Privacy Policy</h1>
          </div>
        </div>
      </div>

      <div className="px-4 mt-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className={`${cardBg} border rounded-3xl p-6 space-y-6`}
        >
          <div>
            <p className={`${textSecondary} text-sm mb-4`}>
              Laatst bijgewerkt: 3 maart 2026
            </p>
            <p className={textSecondary}>
              Summer Body ("wij", "ons" of "onze") respecteert uw privacy en zet zich in voor de bescherming van uw persoonlijke gegevens.
            </p>
          </div>

          <div>
            <h2 className={`text-lg font-medium ${textPrimary} mb-3`}>1. Gegevens die we verzamelen</h2>
            <p className={`${textSecondary} mb-2`}>
              Summer Body verzamelt en verwerkt de volgende gegevens lokaal op uw apparaat:
            </p>
            <ul className={`${textSecondary} list-disc list-inside space-y-1 ml-2`}>
              <li>Trainingsvoorkeuren (aantal weken, dagen per week)</li>
              <li>Voltooide workouts en data</li>
              <li>Lichaamsmetingen (gewicht, BMI, vetpercentage)</li>
              <li>Water inname tracking</li>
              <li>App instellingen (thema voorkeur)</li>
            </ul>
          </div>

          <div>
            <h2 className={`text-lg font-medium ${textPrimary} mb-3`}>2. Hoe we uw gegevens gebruiken</h2>
            <p className={`${textSecondary} mb-2`}>
              Al uw gegevens worden <strong>lokaal opgeslagen in uw browser</strong> via localStorage. Wij hebben geen toegang tot deze gegevens en ze worden niet naar externe servers verstuurd.
            </p>
            <ul className={`${textSecondary} list-disc list-inside space-y-1 ml-2`}>
              <li>Uw gegevens blijven op uw apparaat</li>
              <li>Er vindt geen cloudopslag plaats</li>
              <li>Geen tracking of analytics</li>
              <li>Geen gegevens delen met derden</li>
            </ul>
          </div>

          <div>
            <h2 className={`text-lg font-medium ${textPrimary} mb-3`}>3. Gegevensbehoud</h2>
            <p className={textSecondary}>
              Uw gegevens blijven opgeslagen in uw browser totdat u ze handmatig verwijdert via de browserinstellingen of de app data wist. Als u de browsercache leegt, gaan alle gegevens verloren.
            </p>
          </div>

          <div>
            <h2 className={`text-lg font-medium ${textPrimary} mb-3`}>4. Uw rechten</h2>
            <p className={`${textSecondary} mb-2`}>
              Omdat alle gegevens lokaal op uw apparaat worden opgeslagen, heeft u volledige controle:
            </p>
            <ul className={`${textSecondary} list-disc list-inside space-y-1 ml-2`}>
              <li>U kunt uw gegevens op elk moment bekijken</li>
              <li>U kunt uw gegevens exporteren via de Progress pagina</li>
              <li>U kunt alle gegevens verwijderen via uw browserinstellingen</li>
            </ul>
          </div>

          <div>
            <h2 className={`text-lg font-medium ${textPrimary} mb-3`}>5. Cookies</h2>
            <p className={textSecondary}>
              Deze app gebruikt geen tracking cookies. We gebruiken alleen localStorage voor het opslaan van uw app-gegevens en voorkeuren.
            </p>
          </div>

          <div>
            <h2 className={`text-lg font-medium ${textPrimary} mb-3`}>6. Wijzigingen in dit beleid</h2>
            <p className={textSecondary}>
              We kunnen dit privacybeleid van tijd tot tijd bijwerken. De laatste wijzigingsdatum staat bovenaan deze pagina vermeld.
            </p>
          </div>

          <div>
            <h2 className={`text-lg font-medium ${textPrimary} mb-3`}>7. Contact</h2>
            <p className={textSecondary}>
              Voor vragen over dit privacybeleid kunt u contact met ons opnemen via de Settings pagina.
            </p>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
            <p className={`${textSecondary} text-sm italic`}>
              Let op: Summer Body is een fitness tracking app en is niet bedoeld voor medisch advies. Raadpleeg altijd een arts voordat u begint met een nieuw trainings- of voedingsprogramma.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
