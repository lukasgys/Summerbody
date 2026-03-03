import { motion } from "motion/react";
import { Link } from "react-router";
import { ArrowLeft, FileText } from "lucide-react";
import { useTheme } from "../context/ThemeContext";

export function TermsOfService() {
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
            <FileText className="w-6 h-6 text-white" />
            <h1 className="text-xl text-white font-medium">Gebruiksvoorwaarden</h1>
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
              Welkom bij Summer Body. Door deze app te gebruiken, gaat u akkoord met de volgende voorwaarden.
            </p>
          </div>

          <div>
            <h2 className={`text-lg font-medium ${textPrimary} mb-3`}>1. Acceptatie van voorwaarden</h2>
            <p className={textSecondary}>
              Door Summer Body te gebruiken, bevestigt u dat u deze gebruiksvoorwaarden heeft gelezen, begrepen en ermee akkoord gaat. Als u niet akkoord gaat, gebruik de app dan niet.
            </p>
          </div>

          <div>
            <h2 className={`text-lg font-medium ${textPrimary} mb-3`}>2. Beschrijving van de service</h2>
            <p className={`${textSecondary} mb-2`}>
              Summer Body is een fitness tracking app die het volgende biedt:
            </p>
            <ul className={`${textSecondary} list-disc list-inside space-y-1 ml-2`}>
              <li>Bodyweight trainingsschema's (zonder materiaal)</li>
              <li>Voedingsplan met dagelijkse maaltijdsuggesties</li>
              <li>Progress tracking (metingen, badges, streaks)</li>
              <li>Water inname tracking</li>
              <li>Personaliseerbare trainingsvoorkeuren</li>
            </ul>
          </div>

          <div>
            <h2 className={`text-lg font-medium ${textPrimary} mb-3`}>3. Medische disclaimer</h2>
            <div className={`${cardBg} border-2 border-orange-500/30 rounded-xl p-4 bg-orange-500/10`}>
              <p className={`${textPrimary} font-medium mb-2`}>⚠️ Belangrijke medische informatie</p>
              <p className={textSecondary}>
                Summer Body is uitsluitend bedoeld voor informatie- en educatieve doeleinden. Het is <strong>geen vervanging voor professioneel medisch advies</strong>, diagnose of behandeling. 
              </p>
              <ul className={`${textSecondary} list-disc list-inside space-y-1 ml-2 mt-2`}>
                <li>Raadpleeg altijd een arts voordat u met een trainings- of voedingsprogramma begint</li>
                <li>Stop met trainen als u pijn of ongemak ervaart</li>
                <li>Wij zijn niet aansprakelijk voor blessures of gezondheidsproblemen</li>
              </ul>
            </div>
          </div>

          <div>
            <h2 className={`text-lg font-medium ${textPrimary} mb-3`}>4. Gebruikersverantwoordelijkheden</h2>
            <p className={`${textSecondary} mb-2`}>
              Als gebruiker bent u verantwoordelijk voor:
            </p>
            <ul className={`${textSecondary} list-disc list-inside space-y-1 ml-2`}>
              <li>Het correct uitvoeren van oefeningen</li>
              <li>Het luisteren naar uw lichaam</li>
              <li>Het zorgen voor voldoende rust en herstel</li>
              <li>Het aanpassen van oefeningen aan uw eigen niveau</li>
              <li>Het back-uppen van uw gegevens (lokaal opgeslagen)</li>
            </ul>
          </div>

          <div>
            <h2 className={`text-lg font-medium ${textPrimary} mb-3`}>5. Intellectueel eigendom</h2>
            <p className={textSecondary}>
              Alle content in Summer Body, inclusief trainingsschema's, oefeningen, voedingsplannen en design, is eigendom van Summer Body en beschermd door auteursrecht. U mag de content niet kopiëren, distribueren of hergebruiken zonder toestemming.
            </p>
          </div>

          <div>
            <h2 className={`text-lg font-medium ${textPrimary} mb-3`}>6. Aansprakelijkheid</h2>
            <p className={textSecondary}>
              Summer Body wordt aangeboden "as is" zonder garanties van welke aard dan ook. Wij zijn niet aansprakelijk voor:
            </p>
            <ul className={`${textSecondary} list-disc list-inside space-y-1 ml-2`}>
              <li>Blessures of gezondheidsproblemen als gevolg van het gebruik van de app</li>
              <li>Verlies van gegevens (opgeslagen in uw browser)</li>
              <li>Technische problemen of app uitval</li>
              <li>Resultaten die niet overeenkomen met uw verwachtingen</li>
            </ul>
          </div>

          <div>
            <h2 className={`text-lg font-medium ${textPrimary} mb-3`}>7. Wijzigingen in de service</h2>
            <p className={textSecondary}>
              Wij behouden ons het recht voor om:
            </p>
            <ul className={`${textSecondary} list-disc list-inside space-y-1 ml-2`}>
              <li>De app functionaliteit te wijzigen of bij te werken</li>
              <li>Features toe te voegen of te verwijderen</li>
              <li>Deze voorwaarden op elk moment aan te passen</li>
            </ul>
          </div>

          <div>
            <h2 className={`text-lg font-medium ${textPrimary} mb-3`}>8. Beëindiging</h2>
            <p className={textSecondary}>
              U kunt uw gebruik van Summer Body op elk moment stopzetten door de app te verwijderen en uw browsergegevens te wissen.
            </p>
          </div>

          <div>
            <h2 className={`text-lg font-medium ${textPrimary} mb-3`}>9. Toepasselijk recht</h2>
            <p className={textSecondary}>
              Deze voorwaarden worden beheerst door en geïnterpreteerd in overeenstemming met de wetten van Nederland.
            </p>
          </div>

          <div>
            <h2 className={`text-lg font-medium ${textPrimary} mb-3`}>10. Contact</h2>
            <p className={textSecondary}>
              Voor vragen over deze gebruiksvoorwaarden kunt u contact met ons opnemen via de Settings pagina.
            </p>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-700">
            <p className={`${textSecondary} text-sm`}>
              Door Summer Body te blijven gebruiken, gaat u akkoord met deze voorwaarden en eventuele toekomstige wijzigingen.
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
