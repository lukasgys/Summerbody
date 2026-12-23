import type { PoseId } from './poses';

/** Een tekening met uitleg in het Nederlands, Engels en Frans. */
export type Frame = [pose: PoseId, nl: string, en: string, fr: string];

const plankStart: Frame = ['plank', 'Steun op je handen, armen gestrekt onder je schouders.', 'Support yourself on your hands, arms straight under your shoulders.', 'Appuie-toi sur les mains, bras tendus sous les épaules.'];
const standing: Frame = ['stand', 'Sta rechtop, voeten op schouderbreedte.', 'Stand tall, feet shoulder-width apart.', 'Tiens-toi droit, pieds écartés à la largeur des épaules.'];
const lunge = 'Zak recht naar beneden tot je achterste knie bijna de grond raakt.';
const widePush: Frame[] = [
  ['wideUp', 'Zet je handen breder dan je schouders. Strek je armen.', 'Place your hands wider than your shoulders. Straighten your arms.', 'Place les mains plus écartées que les épaules. Tends les bras.'],
  ['wideDown', 'Zak tot je borst net boven de grond hangt en duw jezelf weer op.', 'Lower until your chest is just above the floor, then push back up.', 'Descends la poitrine juste au-dessus du sol, puis repousse.'],
];
const pike: Frame[] = [
  ['pikeUp', 'Duw je billen omhoog, zodat je lichaam een omgekeerde V vormt.', 'Push your hips up so your body forms an upside-down V.', 'Pousse les fesses vers le haut pour former un V inversé.'],
  ['pikeDown', 'Buig je armen tot je hoofd bijna de grond raakt en duw terug.', 'Bend your arms until your head almost touches the floor, then push back.', 'Plie les bras jusqu’à ce que la tête frôle le sol, puis repousse.'],
];

/** Hoe je elke oefening uitvoert. De sleutel is de naam in het schema. */
export const HOWTO: Record<string, Frame[]> = {
  'Push-Ups': [
    ['pushUp', 'Handen onder je schouders, lichaam in één rechte lijn.', 'Hands under your shoulders, body in one straight line.', 'Mains sous les épaules, corps bien aligné.'],
    ['pushDown', 'Zak tot je borst net boven de grond hangt en duw jezelf weer op.', 'Lower until your chest is just above the floor, then push back up.', 'Descends la poitrine juste au-dessus du sol, puis repousse.'],
  ],
  'Push-Ups (Wide Grip)': widePush,
  'Wide Push-Ups': widePush,
  'Pike Push-Ups': pike,
  'Diamond Push-Ups': [
    ['diamondUp', 'Zet je handen onder je borst. Duimen en wijsvingers raken elkaar.', 'Place your hands under your chest, thumbs and index fingers touching.', 'Place les mains sous la poitrine, pouces et index en contact.'],
    ['diamondDown', 'Zak naar je handen en duw jezelf weer op.', 'Lower towards your hands, then push back up.', 'Descends vers tes mains, puis repousse.'],
  ],
  Plank: [
    ['plankKnees', 'Steun op je onderarmen en je knieën. Ellebogen onder je schouders.', 'Rest on your forearms and knees. Elbows under your shoulders.', 'Appuie-toi sur les avant-bras et les genoux. Coudes sous les épaules.'],
    ['plankHold', 'Til je knieën op. Hou je lichaam recht en adem door.', 'Lift your knees. Keep your body straight and keep breathing.', 'Décolle les genoux. Garde le corps droit et continue à respirer.'],
  ],
  'Push-Ups op je knieën': [
    ['kneeUp', 'Steun op je handen en je knieën. Je lichaam is recht van knieën tot hoofd.', 'Support yourself on your hands and knees, straight from knees to head.', 'En appui sur les mains et les genoux, corps droit des genoux à la tête.'],
    ['kneeDown', 'Zak tot je borst net boven de grond hangt en duw jezelf weer op.', 'Lower until your chest is just above the floor, then push back up.', 'Descends la poitrine juste au-dessus du sol, puis repousse.'],
  ],
  'Push-Ups met voeten hoog': [
    ['declineUp', 'Zet je voeten op een stevige stoel tegen de muur, handen onder je schouders.', 'Place your feet on a sturdy chair against the wall, hands under your shoulders.', 'Pose les pieds sur une chaise stable contre le mur, mains sous les épaules.'],
    ['declineDown', 'Zak traag tot je hoofd bijna de grond raakt en duw jezelf weer op.', 'Lower slowly until your head almost touches the floor, then push back up.', 'Descends lentement jusqu’à frôler le sol de la tête, puis repousse.'],
  ],
  'Archer Push-Ups': [
    ['archerUp', 'Zet je handen veel breder dan je schouders en strek je armen.', 'Place your hands much wider than your shoulders and straighten your arms.', 'Place les mains bien plus écartées que les épaules et tends les bras.'],
    ['archerNear', 'Zak naar één hand, je andere arm blijft bijna gestrekt. Wissel van kant.', 'Lower towards one hand, keeping the other arm almost straight. Switch sides.', 'Descends vers une main, l’autre bras presque tendu. Change de côté.'],
  ],
  'Push-Ups met één arm': [
    ['oneArmUp', 'Zet één hand onder je borst en leg de andere op je heup. Voeten ver uit elkaar.', 'Place one hand under your chest and the other on your hip. Feet wide apart.', 'Une main sous la poitrine, l’autre sur la hanche. Pieds bien écartés.'],
    ['oneArmDown', 'Zak traag zonder te draaien en duw jezelf weer op.', 'Lower slowly without twisting, then push back up.', 'Descends lentement sans pivoter, puis repousse.'],
  ],
  'Rows met gebogen knieën': [
    ['rowBentDown', 'Lig onder een stevige tafel, pak de rand vast en zet je voeten plat.', 'Lie under a sturdy table, grab the edge and put your feet flat.', 'Allonge-toi sous une table solide, saisis le bord et pose les pieds à plat.'],
    ['rowBentUp', 'Trek je borst naar de rand en duw mee met je voeten. Zak rustig terug.', 'Pull your chest to the edge, helping with your feet. Lower slowly.', 'Tire la poitrine vers le bord en t’aidant des pieds. Redescends doucement.'],
  ],
  'Rows met voeten hoog': [
    ['rowHighDown', 'Pak de rand van een stevige tafel vast en leg je hielen op een stoel.', 'Grab the edge of a sturdy table and rest your heels on a chair.', 'Saisis le bord d’une table solide et pose les talons sur une chaise.'],
    ['rowHighUp', 'Trek je borst naar de rand met een recht lichaam. Zak rustig terug.', 'Pull your chest to the edge with a straight body. Lower slowly.', 'Tire la poitrine vers le bord, corps droit. Redescends doucement.'],
  ],
  'Rows met pauze': [
    ['rowDown', 'Lig onder een stevige tafel en pak de rand vast. Hou je lichaam recht.', 'Lie under a sturdy table and grab the edge. Keep your body straight.', 'Allonge-toi sous une table solide et saisis le bord. Garde le corps droit.'],
    ['rowUp', 'Trek je borst naar de rand, hou 2 tellen vast en zak traag.', 'Pull your chest to the edge, hold for 2 counts and lower slowly.', 'Tire la poitrine vers le bord, tiens 2 temps et redescends lentement.'],
  ],
  'Rows met één arm': [
    ['rowOneDown', 'Pak de rand met één hand vast en leg je andere hand op je borst.', 'Grab the edge with one hand and rest the other on your chest.', 'Saisis le bord d’une main et pose l’autre sur la poitrine.'],
    ['rowOneUp', 'Trek jezelf op zonder te draaien en zak traag terug.', 'Pull yourself up without twisting and lower slowly.', 'Tire-toi vers le haut sans pivoter et redescends lentement.'],
  ],
  'Squats naar een stoel': [
    ['stoolStand', 'Sta voor een stevige stoel, voeten op schouderbreedte.', 'Stand in front of a sturdy chair, feet shoulder-width apart.', 'Tiens-toi devant une chaise stable, pieds écartés à la largeur des épaules.'],
    ['stoolSit', 'Zak tot je de zitting raakt en sta meteen weer op.', 'Lower until you touch the seat and stand straight back up.', 'Descends jusqu’à toucher l’assise et relève-toi aussitôt.'],
  ],
  'Cossack Squats': [
    ['cossackStand', 'Zet je voeten heel breed, tenen licht naar buiten.', 'Stand with your feet very wide, toes slightly out.', 'Écarte largement les pieds, orteils légèrement vers l’extérieur.'],
    ['cossackDown', 'Zak naar één kant terwijl je andere been gestrekt blijft. Kom terug omhoog.', 'Lower to one side while the other leg stays straight. Come back up.', 'Descends d’un côté, l’autre jambe tendue. Remonte.'],
  ],
  'Squats op één been naar een stoel': [
    ['pistolStoolStand', 'Sta op één been voor een stevige stoel, je andere been naar voren.', 'Stand on one leg in front of a sturdy chair, other leg forward.', 'Tiens-toi sur une jambe devant une chaise stable, l’autre devant toi.'],
    ['pistolStoolSit', 'Zak traag tot je de zitting raakt en duw jezelf op met dat ene been.', 'Lower slowly until you touch the seat and push up with that one leg.', 'Descends lentement jusqu’à l’assise et remonte avec cette seule jambe.'],
  ],
  'Pistol Squats': [
    ['pistolStand', 'Sta op één been en strek je armen en je andere been naar voren.', 'Stand on one leg with your arms and other leg stretched forward.', 'Tiens-toi sur une jambe, bras et autre jambe tendus devant toi.'],
    ['pistolDown', 'Zak zo diep je kunt met je hiel op de grond en kom weer omhoog.', 'Lower as deep as you can with your heel on the floor and come back up.', 'Descends aussi bas que possible, talon au sol, puis remonte.'],
  ],
  'Plank op je knieën': [
    ['kneeUp', 'Begin op je handen en je knieën.', 'Start on your hands and knees.', 'Commence sur les mains et les genoux.'],
    ['plankKnees', 'Steun op je onderarmen en je knieën, recht van knieën tot hoofd. Adem door.', 'Rest on your forearms and knees, straight from knees to head. Keep breathing.', 'En appui sur les avant-bras et les genoux, bien droit. Continue à respirer.'],
  ],
  'Plank op één been': [
    ['plankHold', 'Steun op je onderarmen en je tenen, lichaam recht.', 'Rest on your forearms and toes, body straight.', 'En appui sur les avant-bras et les orteils, corps droit.'],
    ['plankLeg', 'Til één voet op en hou je heupen recht. Wissel halverwege van been.', 'Lift one foot and keep your hips level. Switch legs halfway.', 'Lève un pied et garde les hanches droites. Change de jambe à mi-temps.'],
  ],
  'Lange Plank': [
    ['plankHold', 'Begin in een gewone plank op je onderarmen.', 'Start in a normal forearm plank.', 'Commence en planche sur les avant-bras.'],
    ['plankLong', 'Schuif je ellebogen een stuk naar voren en span je buik hard aan.', 'Slide your elbows well forward and brace your abs hard.', 'Avance bien les coudes et contracte fort les abdominaux.'],
  ],
  'L-Sit (tussen 2 stoelen)': [
    ['dipUp', 'Steun met je handen op twee stevige stoelen en strek je armen.', 'Support yourself with your hands on two sturdy chairs, arms straight.', 'En appui sur deux chaises stables, bras tendus.'],
    ['lSit', 'Til je benen gestrekt op tot ze recht vooruit wijzen en hou vast.', 'Lift your straight legs until they point forward, then hold.', 'Lève les jambes tendues jusqu’à l’horizontale et tiens.'],
  ],
  'Mountain Climbers': [
    ['climbNear', 'Steun op je handen en breng één knie naar je borst.', 'Support yourself on your hands and bring one knee to your chest.', 'En appui sur les mains, ramène un genou vers la poitrine.'],
    ['climbFar', 'Wissel met een kleine sprong van been, alsof je loopt.', 'Switch legs with a small hop, as if you were running.', 'Change de jambe avec un petit saut, comme en courant.'],
  ],
  'Trage Mountain Climbers': [
    ['climbNear', 'Steun op je handen en breng één knie rustig naar je borst.', 'Support yourself on your hands and slowly bring one knee to your chest.', 'En appui sur les mains, ramène doucement un genou vers la poitrine.'],
    ['climbFar', 'Zet je voet terug en doe daarna het andere been.', 'Put your foot back, then do the other leg.', 'Repose le pied, puis fais l’autre jambe.'],
  ],
  'Leg Raises': [
    ['legsLow', 'Lig op je rug, armen naast je. Hou je benen net boven de grond.', 'Lie on your back, arms by your sides. Keep your legs just above the floor.', 'Allonge-toi sur le dos, bras le long du corps. Garde les jambes juste au-dessus du sol.'],
    ['legsHigh', 'Til je benen op tot ze recht omhoog wijzen en laat ze traag zakken.', 'Raise your legs until they point straight up, then lower them slowly.', 'Lève les jambes à la verticale, puis redescends lentement.'],
  ],
  Squats: [
    standing,
    ['squat', 'Duw je billen naar achter en zak alsof je gaat zitten. Kom weer omhoog.', 'Push your hips back and lower as if sitting down. Stand back up.', 'Pousse les fesses en arrière et descends comme pour t’asseoir. Remonte.'],
  ],
  'Squats met pauze': [
    standing,
    ['squat', 'Zak alsof je gaat zitten, wacht 2 tellen en kom rustig omhoog.', 'Lower as if sitting down, wait for 2 counts and come up slowly.', 'Descends comme pour t’asseoir, attends 2 temps et remonte doucement.'],
  ],
  Lunges: [
    ['lungeStart', 'Sta rechtop, voeten naast elkaar.', 'Stand tall, feet together.', 'Tiens-toi droit, pieds joints.'],
    ['lunge', `Stap naar voren. ${lunge}`, 'Step forward. Lower straight down until your back knee almost touches the floor.', 'Fais un pas en avant. Descends jusqu’à ce que le genou arrière frôle le sol.'],
  ],
  'Lunges naar achter': [
    ['lungeBackStart', 'Sta rechtop, voeten naast elkaar.', 'Stand tall, feet together.', 'Tiens-toi droit, pieds joints.'],
    ['lungeBack', `Stap naar achter. ${lunge}`, 'Step back. Lower straight down until your back knee almost touches the floor.', 'Fais un pas en arrière. Descends jusqu’à ce que le genou arrière frôle le sol.'],
  ],
  'Jump Squats': [
    ['squatArmsBack', 'Zak in een squat en breng je armen naar achter.', 'Lower into a squat and swing your arms back.', 'Descends en squat et amène les bras en arrière.'],
    ['jump', 'Spring omhoog en land zacht met gebogen knieën.', 'Jump up and land softly with bent knees.', 'Saute et atterris en douceur, genoux fléchis.'],
  ],
  'Bulgarian Split Squats': [
    ['bulgarianUp', 'Leg je achterste voet op een stevige stoel. Zet je andere voet ver naar voren.', 'Rest your back foot on a sturdy chair. Place your other foot well forward.', 'Pose le pied arrière sur une chaise stable. Avance bien l’autre pied.'],
    ['bulgarianDown', 'Zak recht naar beneden en duw jezelf op met je voorste been.', 'Lower straight down and push back up with your front leg.', 'Descends à la verticale et remonte avec la jambe avant.'],
  ],
  'Glute Bridges': [
    ['bridgeDown', 'Lig op je rug met gebogen knieën, voeten plat op de grond.', 'Lie on your back with bent knees, feet flat on the floor.', 'Allonge-toi sur le dos, genoux pliés, pieds à plat.'],
    ['bridgeUp', 'Duw je heupen omhoog tot een rechte lijn van knieën tot schouders.', 'Push your hips up into a straight line from knees to shoulders.', 'Pousse les hanches vers le haut, en ligne droite des genoux aux épaules.'],
  ],
  'Calf Raises': [
    standing,
    ['calfUp', 'Kom op je tenen, hou even vast en zak langzaam.', 'Rise onto your toes, hold briefly and lower slowly.', 'Monte sur la pointe des pieds, tiens un instant et redescends lentement.'],
  ],
  'Jumping Jacks': [
    ['jackIn', 'Sta rechtop met je armen langs je lichaam.', 'Stand tall with your arms by your sides.', 'Tiens-toi droit, bras le long du corps.'],
    ['jackOut', 'Spring je voeten uit elkaar, armen boven je hoofd. Spring terug.', 'Jump your feet apart, arms overhead. Jump back.', 'Écarte les pieds en sautant, bras au-dessus de la tête. Reviens.'],
  ],
  'Step Jacks': [
    ['jackIn', 'Sta rechtop met je armen langs je lichaam.', 'Stand tall with your arms by your sides.', 'Tiens-toi droit, bras le long du corps.'],
    ['stepOut', 'Stap met één voet opzij en breng je armen omhoog. Wissel van kant.', 'Step one foot to the side and raise your arms. Switch sides.', 'Fais un pas de côté et lève les bras. Change de côté.'],
  ],
  'High Knees': [
    ['kneeNear', 'Loop op de plaats en breng je knie tot heuphoogte.', 'Run on the spot and bring your knee to hip height.', 'Cours sur place et monte le genou à hauteur de hanche.'],
    ['kneeFar', 'Wissel snel van been. Je armen bewegen mee.', 'Switch legs quickly. Let your arms move along.', 'Change vite de jambe. Les bras accompagnent.'],
  ],
  'Marcheren op de plaats': [
    ['marchNear', 'Stap op de plaats en til je knie op.', 'March on the spot and lift your knee.', 'Marche sur place et lève le genou.'],
    ['marchFar', 'Zet je voet neer en til de andere knie op. Eén voet blijft op de grond.', 'Put your foot down and lift the other knee. One foot stays on the floor.', 'Repose le pied et lève l’autre genou. Un pied reste au sol.'],
  ],
  Burpees: [
    standing,
    ['crouch', 'Hurk en zet je handen op de grond.', 'Crouch and place your hands on the floor.', 'Accroupis-toi et pose les mains au sol.'],
    ['plank', 'Spring met je voeten naar achter. Spring daarna terug.', 'Jump your feet back. Then jump them in again.', 'Saute les pieds en arrière. Puis ramène-les.'],
    ['jumpReach', 'Spring omhoog met je armen boven je hoofd.', 'Jump up with your arms overhead.', 'Saute, bras au-dessus de la tête.'],
  ],
  'Burpees zonder sprong': [
    standing,
    ['crouch', 'Hurk en zet je handen op de grond.', 'Crouch and place your hands on the floor.', 'Accroupis-toi et pose les mains au sol.'],
    ['plank', 'Stap één voor één met je voeten naar achter en weer terug.', 'Step your feet back one at a time, then step in again.', 'Recule un pied après l’autre, puis reviens.'],
    ['reach', 'Kom recht en strek je armen omhoog.', 'Stand up and stretch your arms overhead.', 'Redresse-toi et tends les bras vers le haut.'],
  ],
  'Jump Lunges': [
    ['lungeBack', lunge, 'Lower straight down until your back knee almost touches the floor.', 'Descends jusqu’à ce que le genou arrière frôle le sol.'],
    ['lungeAir', 'Spring op en wissel van been in de lucht. Land zacht.', 'Jump up and switch legs in the air. Land softly.', 'Saute et change de jambe en l’air. Atterris en douceur.'],
  ],
  'Plank Jacks': [
    ['plankIn', 'Van bovenaf: steun op je handen, voeten naast elkaar.', 'Seen from above: support yourself on your hands, feet together.', 'Vu d’en haut : en appui sur les mains, pieds joints.'],
    ['plankOut', 'Spring je voeten uit elkaar en weer terug. Hou je heupen stil.', 'Jump your feet apart and back again. Keep your hips still.', 'Écarte les pieds en sautant, puis reviens. Garde les hanches stables.'],
  ],
  'Plank met zijstap': [
    ['plankIn', 'Van bovenaf: steun op je handen, voeten naast elkaar.', 'Seen from above: support yourself on your hands, feet together.', 'Vu d’en haut : en appui sur les mains, pieds joints.'],
    ['plankStep', 'Tik met één voet opzij en breng hem terug. Wissel van kant.', 'Tap one foot out to the side and bring it back. Switch sides.', 'Pose un pied sur le côté et ramène-le. Change de côté.'],
  ],
  'Inverted Rows (onder tafel)': [
    ['rowDown', 'Lig onder een stevige tafel en pak de rand vast. Hou je lichaam recht.', 'Lie under a sturdy table and grab the edge. Keep your body straight.', 'Allonge-toi sous une table solide et saisis le bord. Garde le corps droit.'],
    ['rowUp', 'Trek je borst naar de rand en zak rustig terug.', 'Pull your chest to the edge and lower slowly.', 'Tire la poitrine vers le bord et redescends doucement.'],
  ],
  'Superman Raises': [
    ['proneFlat', 'Lig op je buik met je armen voor je uit.', 'Lie on your stomach with your arms stretched out in front.', 'Allonge-toi sur le ventre, bras tendus devant toi.'],
    ['superman', 'Til je armen, borst en benen samen op. Kijk naar de grond.', 'Lift your arms, chest and legs together. Look at the floor.', 'Lève ensemble les bras, la poitrine et les jambes. Regarde le sol.'],
  ],
  'Reverse Plank': [
    ['sit', 'Zit met gestrekte benen, handen achter je op de grond.', 'Sit with straight legs, hands on the floor behind you.', 'Assieds-toi jambes tendues, mains au sol derrière toi.'],
    ['reversePlank', 'Duw je heupen omhoog tot je lichaam recht is en hou vast.', 'Push your hips up until your body is straight, then hold.', 'Pousse les hanches vers le haut jusqu’à être bien droit et tiens.'],
  ],
  'Doorway Rows': [
    ['doorBack', 'Pak de deurpost vast en leun achterover met gestrekte armen.', 'Hold the door frame and lean back with straight arms.', 'Tiens le montant de la porte et penche-toi en arrière, bras tendus.'],
    ['doorIn', 'Trek je borst naar de deurpost, ellebogen langs je lichaam.', 'Pull your chest to the frame, elbows close to your body.', 'Tire la poitrine vers le montant, coudes près du corps.'],
  ],
  'Prone Y-Raises': [
    ['yAbove', 'Van bovenaf: lig op je buik met je armen schuin naar voren, als een Y.', 'Seen from above: lie on your stomach with your arms forming a Y.', 'Vu d’en haut : allonge-toi sur le ventre, bras en forme de Y.'],
    ['yLift', 'Til je armen op met je duimen omhoog en laat ze traag zakken.', 'Lift your arms with your thumbs up, then lower them slowly.', 'Lève les bras, pouces vers le haut, puis redescends lentement.'],
  ],
  'Dips (tussen 2 stoelen)': [
    ['dipUp', 'Ga tussen twee stevige stoelen staan, één hand op elke zitting. Strek je armen.', 'Stand between two sturdy chairs, one hand on each seat. Straighten your arms.', 'Place-toi entre deux chaises stables, une main sur chaque assise. Tends les bras.'],
    ['dipDown', 'Zak tot je ellebogen een rechte hoek maken en duw jezelf weer op.', 'Lower until your elbows form a right angle, then push back up.', 'Descends jusqu’à avoir les coudes à angle droit, puis repousse.'],
  ],
  'Tricep Dips': [
    ['chairDipUp', 'Zet je handen achter je op de rand van een stevige stoel.', 'Place your hands behind you on the edge of a sturdy chair.', 'Pose les mains derrière toi sur le bord d’une chaise stable.'],
    ['chairDipDown', 'Zak dicht langs de stoel, ellebogen naar achter, en duw jezelf op.', 'Lower close to the chair, elbows pointing back, then push up.', 'Descends près de la chaise, coudes vers l’arrière, puis repousse.'],
  ],
  'Bicycle Crunches': [
    ['bikeNear', 'Lig op je rug, handen naast je hoofd. Draai één elleboog naar de andere knie.', 'Lie on your back, hands beside your head. Turn one elbow to the opposite knee.', 'Sur le dos, mains près de la tête. Tourne un coude vers le genou opposé.'],
    ['bikeFar', 'Strek dat been en wissel van kant, alsof je fietst.', 'Straighten that leg and switch sides, as if cycling.', 'Tends cette jambe et change de côté, comme à vélo.'],
  ],
  'Plank to Downward Dog': [
    plankStart,
    ['dog', 'Duw je heupen omhoog en naar achter. Kom rustig terug in plank.', 'Push your hips up and back. Return slowly to plank.', 'Pousse les hanches vers le haut et l’arrière. Reviens doucement en planche.'],
  ],
  'Arm Circles': [
    ['armsOut', 'Strek je armen opzij op schouderhoogte.', 'Stretch your arms out to the sides at shoulder height.', 'Tends les bras sur les côtés, à hauteur d’épaules.'],
    ['armsCircle', 'Maak kleine cirkels en wissel na 30 seconden van richting.', 'Make small circles and change direction after 30 seconds.', 'Fais de petits cercles et change de sens après 30 secondes.'],
  ],
  'Yoga Flow': [
    ['reach', 'Adem in en strek je armen omhoog.', 'Breathe in and stretch your arms overhead.', 'Inspire et tends les bras vers le haut.'],
    ['fold', 'Adem uit en buig naar voren. Je knieën mogen licht gebogen zijn.', 'Breathe out and fold forward. Your knees can be slightly bent.', 'Expire et penche-toi en avant. Les genoux peuvent être légèrement pliés.'],
    ['plank', 'Stap naar achter tot in plank.', 'Step back into a plank.', 'Recule les pieds jusqu’en planche.'],
    ['dogStill', 'Duw je heupen omhoog en adem 5 keer rustig. Stap terug en begin opnieuw.', 'Push your hips up and take 5 slow breaths. Step in and start again.', 'Pousse les hanches vers le haut et respire 5 fois calmement. Reviens et recommence.'],
  ],
  'Light Stretching': [
    ['sitReach', 'Achterkant van je benen: buig vanuit je heupen naar voren.', 'Back of your legs: bend forward from your hips.', 'Arrière des jambes : penche-toi en avant depuis les hanches.'],
    ['quad', 'Voorkant van je bovenbeen: trek je hiel naar je bil.', 'Front of your thigh: pull your heel towards your bottom.', 'Avant de la cuisse : ramène le talon vers la fesse.'],
    ['calfWall', 'Kuiten: leun tegen de muur en hou je achterste hiel op de grond.', 'Calves: lean against the wall and keep your back heel on the floor.', 'Mollets : appuie-toi contre le mur et garde le talon arrière au sol.'],
    ['sideBend', 'Zij: strek één arm over je hoofd en buig opzij.', 'Side: stretch one arm overhead and bend sideways.', 'Côté : tends un bras au-dessus de la tête et penche-toi.'],
  ],
  Walking: [
    ['walkA', 'Loop rechtop en kijk vooruit.', 'Walk tall and look ahead.', 'Marche bien droit et regarde devant toi.'],
    ['walkB', 'Rol je voet af van hiel tot teen. Je armen zwaaien los mee.', 'Roll your foot from heel to toe. Let your arms swing loosely.', 'Déroule le pied du talon aux orteils. Laisse les bras se balancer.'],
  ],
  'Foam Rolling': [
    ['rollCalf', 'Kuiten: leg de roller onder je kuiten en rol traag heen en weer.', 'Calves: put the roller under your calves and roll slowly back and forth.', 'Mollets : place le rouleau sous les mollets et roule lentement.'],
    ['rollBack', 'Bovenrug: leg de roller onder je schouderbladen. Rol niet over je onderrug.', 'Upper back: put the roller under your shoulder blades. Do not roll your lower back.', 'Haut du dos : place le rouleau sous les omoplates. Ne roule pas sur le bas du dos.'],
  ],
};
