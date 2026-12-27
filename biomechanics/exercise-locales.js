/* Localized, reviewed movement cues. Index 0 is exercise 001. */
(() => {
  "use strict";
  const cues = {
    en: [
      ["Elbows bent, handles at chest height","Press the handles forward without snapping the elbows into lockout"], // 001
      ["Arms raised, firm grip, torso stable","Pull the bar toward the upper chest without turning your head"], // 002
      ["Knees bent, pelvis and lower back supported","Extend the knees while keeping the pelvis against the seat"], // 003
      ["Starting pose in the original approved GIF","Finishing pose in the original approved GIF"], // 004
      ["Knees bent, roller in front of the shins","Extend the knees smoothly without lifting the thighs"], // 005
      ["Knees extended within the machine's range","Bend the knees without lifting the pelvis"], // 006
      ["Handles level with the shoulders","Press upward without arching the back"], // 007
      ["Elbows close to sides, forearms bent","Extend the elbows without swinging the torso"], // 008
      ["Arms straight, elbows steady at sides","Bend the elbows while controlling wrists and shoulders"], // 009
      ["Arms open, elbows slightly bent","Bring the arms together in front of the chest"], // 010
      ["Handles in front of chest, neutral spine","Open the arms to the sides and backward"], // 011
      ["Thighs together, back supported","Separate the thighs smoothly without rotating the pelvis"], // 012
      ["Ankles dorsiflexed within a comfortable range","Raise the heels through ankle movement"], // 013
      ["Torso upright, shoulder blades free to move","Pull the handle toward the abdomen, elbows near the body"], // 014
      ["Dumbbells at sides with a neutral grip","Bend the elbows, raising the weights with neutral wrists"], // 015
      ["Dumbbells at sides, elbows slightly bent","Raise the arms sideways to shoulder height"], // 016
      ["Dumbbells by sides, palms facing forward","Bend the elbows, curling dumbbells toward the shoulders"], // 017
      ["Hold one dumbbell with both hands behind the head, elbows bent","Raise the dumbbell overhead, straightening the elbows"], // 018
      ["Stand holding one dumbbell at chest height","Deep squat with heels grounded and knees tracking toes"], // 019
      ["Stand with dumbbells by thighs and knees slightly bent","Hinge at hips with a neutral back and weights near legs"], // 020
      ["Stand with barbell on shoulders and feet planted","Controlled squat, bar on shoulders, neutral spine"], // 021
      ["Bar on floor above midfoot, back neutral","Stand with hips and knees extended, bar in front of thighs"], // 022
      ["Lie on flat bench, dumbbells by chest, elbows bent","Press dumbbells above chest with elbows almost extended"], // 023
      ["Lie on flat bench, bar above chest, elbows bent","Press bar above chest with elbows almost extended"], // 024
      ["Dumbbells at shoulders, elbows bent, feet stable","Press dumbbells overhead with torso steady"], // 025
      ["One hand and knee on bench, other arm extended","Row dumbbell elbow close to side, back neutral"], // 026
      ["Hinge forward, bar hanging below knees, arms extended","Pull bar toward lower abdomen without swinging torso"], // 027
      ["Stand upright with a dumbbell in each hand","Step forward into a lunge, dumbbells by sides"], // 028
      ["Kneel upright, rope handles near temples","Flex trunk smoothly, hands near head, pelvis stable"], // 029
      ["Hang with straight arms and knees on assistance platform","Bend elbows until chin clears the bar, staying supported"], // 030
      ["Elbows bent, knees supported, hands on parallel bars","Press until arms nearly straight, keeping knees on platform"], // 031
      ["Body aligned beneath low bar, arms straight, heels grounded","Bend elbows and pull chest to bar without losing alignment"], // 032
      ["Stand shoulder-width with arms forward","Controlled squat, heels grounded, arms forward"], // 033
      ["Stand with feet together and torso upright","Step back into a lunge, rear knee close to floor"], // 034
      ["Forearms and knees on floor, elbows under shoulders","Raise knees to create a straight line from shoulders to ankles"], // 035
      ["Lie on side, elbow below shoulder, legs straight","Lift hips, balancing on forearm and stacked feet"], // 036
      ["Lie on back, arms up, hips and knees at 90 degrees","Extend opposite arm and leg without arching the back"], // 037
      ["Hang from bar with arms straight and legs extended downward","Lift knees to chest without swinging"], // 038
      ["Lie on back with knees bent and pelvis on mat","Extend hips, lifting pelvis until trunk aligns with thighs"], // 039
      ["Inverted V shape, elbows bent, head near mat","Press until elbows extend while keeping hips high"], // 040
      ["Hands on wall, elbows bent, chest near wall","Push away, arms extended, body in one line"], // 041
      ["Hands on stable bench, elbows bent, chest near edge","Press up until elbows extend, body aligned"], // 042
      ["Knees on floor, elbows bent, chest near mat","Extend arms while keeping shoulders, hips and knees aligned"], // 043
      ["Wide hand position, plank body, elbows bent","Press up, keeping hands wide and body aligned"], // 044
      ["Hands close under chest, fingers making a diamond shape","Press until elbows extend with trunk aligned"], // 045
      ["Feet on bench, hands on floor, chest lowered","Press up with feet raised and trunk aligned"], // 046
      ["Wide-hand plank with straight elbows","Shift weight sideways onto bent arm, other arm extended"], // 047
      ["Rigid body on toes, shoulders ahead of hands, elbows bent","Extend elbows, shoulders forward, feet on floor"], // 048
      ["Feet on bench, hips raised in a V, elbows bent","Press until elbows extend while keeping hips high"], // 049
      ["Hands on bench behind torso, elbows bent, feet forward","Press arms straight, hands on bench and feet in front"], // 050
      ["Elbows bent, body suspended between two parallel bars","Extend the elbows above both bars, feet unsupported"], // 051
      ["Elbows bent, trunk leaning over one straight bar","Straighten elbows while staying above the same bar"], // 052
      ["Hang with straight elbows and raised shoulder blades","Depress shoulder blades to lift body slightly; elbows straight"], // 053
      ["Hands on bar, feet resting, elbows straight","Lift feet and support weight on straight arms"], // 054
      ["Chin above bar, elbows bent, feet hanging","Lower slowly to a dead hang with elbows extended"], // 055
      ["Hang with palms facing away, elbows straight","Pull toward bar until chin clears it"], // 056
      ["Hang with palms toward body, elbows extended","Lift body until chin clears bar and elbows bend"], // 057
      ["Hang from parallel handles with palms facing each other","Pull up, bending elbows and keeping hands on handles"], // 058
      ["Hang with a much wider-than-shoulder grip","Pull up until face nears bar, elbows bent"], // 059
      ["Body aligned, heels on box, arms straight below bar","Pull chest toward bar, elbows bent, heels on box"], // 060
      ["Body angled below bar with both elbows straight in wide grip","Shift chest to one side, bending one elbow"], // 061
      ["Stand before box, feet planted, arms ahead","Move hips back until glutes touch box; feet grounded"], // 062
      ["Bodyweight squat, feet grounded, arms forward","Jump upward explosively, both feet leave floor"], // 063
      ["Stand with feet together","Step forward into lunge, rear knee toward floor"], // 064
      ["Lunge with one leg forward, trunk upright","Step into next lunge with opposite leg forward"], // 065
      ["Staggered stance, feet stationary, knees nearly straight","Lower vertically, knees bending, feet fixed"], // 066
      ["Rear foot on bench, hips raised, front foot grounded","Lower with front knee bent, rear foot remains on bench"], // 067
      ["One foot on sturdy box, one foot on floor","Straighten support leg on box and raise free knee"], // 068
      ["Balance on one leg, free leg straight, hand holding fixed support","Lower into one-leg squat, holding the support throughout"], // 069
      ["Balance on one leg, other leg held straight ahead","Deep squat on supporting leg without external aid"], // 070
      ["Lie on back, one foot planted, free leg raised, hips low","Lift hips using planted foot, free leg stays straight"], // 071
      ["Stand with both feet and heels on floor","Rise onto balls of feet, lifting heels without jumping"], // 072
      ["Support on hands with knees grounded, arms straight","Hold a straight-arm plank with knees off floor"], // 073
      ["Lie on back, torso grounded, knees bent, feet on mat","Hold a tucked hollow with shoulders lifted, feet off floor"], // 074
      ["Lie on back with knees bent, feet on mat","Hold a hollow position with shoulders up and straight legs raised"], // 075
      ["On all fours with palms and knees on floor","Extend opposite arm and leg, torso and pelvis steady"], // 076
      ["High plank with one knee drawn beneath chest","Return to straight-leg plank before alternating knees"], // 077
      ["Lie on back, feet elevated, hips and knees bent","Posteriorly tilt and briefly lift pelvis toward chest"], // 078
      ["Hang with straight legs, feet off floor","Lift both straight legs to horizontal without swinging"], // 079
      ["Support on parallel bars with straight arms, feet lifted","Raise both bent knees in front of torso"], // 080
      ["Straight-arm support on bars, legs hanging","Hold L-sit with straight horizontal legs and stable pelvis"], // 081
      ["Prepare with hands on floor and feet against wall","Hold a straight-arm wall handstand with heels supported"], // 082
      ["Kick up under control, hands on floor, one foot still grounded","Balance in a free-standing handstand on two hands"], // 083
      ["Tucked preparation with hands and feet grounded","Balance on hands, knees supported on arms, feet lifted"], // 084
      ["Hang vertically from bar with straight elbows","Hold torso horizontal with knees tucked"], // 085
      ["Vertical hang with straight arms and legs","Hold body straight and horizontal with feet unsupported"], // 086
      ["Inverted hang with knees tucked to chest","Hold chest facing down, knees tucked, elbows extended"], // 087
      ["Fully extended inverted hang, hands on bar","Hold straight horizontal body, chest facing floor"], // 088
      ["Hands on floor, legs tucked, toes supported","Balance on straight arms, knees tucked, feet off floor"], // 089
      ["Forearms steady, fists in first wrist-rotation position","Keep forearms still, rotate wrists to next position"], // 090
      ["On all fours, palms flat, shoulders above wrists","Shift shoulders ahead of wrists with hands and elbows steady"], // 091
      ["Stand with shoulder blades raised, arms at sides","Lower and protract shoulder blades without bending elbows"], // 092
      ["Light stick before thighs, wide grip, straight arms","Bring stick behind pelvis, arms straight, no back hyperextension"], // 093
      ["Cat position on all fours, spine rounded, chin tucked","Cow position: gently extend spine and tilt pelvis forward"], // 094
      ["On all fours, knees and one palm planted, free elbow down","Rotate chest upward, elbow toward ceiling, pelvis stable"], // 095
      ["Half-kneeling at wall, front foot flat, knee behind toes","Bend front ankle toward wall without lifting heel"], // 096
      ["Balance on one leg, other knee raised in front","Turn raised knee outward without moving supporting foot"], // 097
      ["Stand holding stable support, both heels grounded","Hold deep squat, heels down, arms using support"], // 098
      ["Stand with wide stance, feet securely planted","Lunge sideways onto bent leg, other leg straight"], // 099
      ["Hang below bar, elbows extended, feet off floor","Transition to support above same bar with straight elbows"] // 100
    ],
    de: [
      ["Arme gebeugt, Griffe auf Brusthöhe","Griffe nach vorn drücken, ohne die Ellbogen ruckartig durchzustrecken"], // 001
      ["Arme angehoben, fester Griff, Rumpf stabil","Stange zur oberen Brust ziehen, ohne den Kopf zu verdrehen"], // 002
      ["Knie gebeugt, Becken und Lendenwirbelsäule angelehnt","Knie strecken, Becken bleibt an der Rückenlehne"], // 003
      ["Startposition in der freigegebenen Original-GIF","Endposition in der freigegebenen Original-GIF"], // 004
      ["Knie gebeugt, Polster vor den Schienbeinen","Knie kontrolliert strecken, ohne die Oberschenkel anzuheben"], // 005
      ["Knie im möglichen Gerätebereich gestreckt","Knie beugen, ohne das Becken anzuheben"], // 006
      ["Griffe auf Schulterhöhe","Nach oben drücken, ohne den Rücken ins Hohlkreuz zu bringen"], // 007
      ["Ellbogen eng am Körper, Unterarme gebeugt","Ellbogen strecken, ohne mit dem Rumpf zu schwingen"], // 008
      ["Arme gestreckt, Ellbogen an den Seiten ruhig","Ellbogen beugen, Handgelenke und Schultern kontrollieren"], // 009
      ["Arme geöffnet, Ellbogen leicht gebeugt","Arme vor der Brust zusammenführen"], // 010
      ["Griffe vor der Brust, Wirbelsäule neutral","Arme seitlich nach außen und hinten führen"], // 011
      ["Oberschenkel geschlossen, Rücken angelehnt","Oberschenkel kontrolliert spreizen, Becken nicht drehen"], // 012
      ["Sprunggelenke im angenehmen Bereich hochgezogen","Fersen durch Bewegung im Sprunggelenk anheben"], // 013
      ["Rumpf aufrecht, Schulterblätter beweglich","Griff zum Bauch ziehen, Ellbogen eng am Körper"], // 014
      ["Kurzhanteln seitlich, Neutralgriff","Ellbogen beugen, Hanteln mit neutralen Handgelenken anheben"], // 015
      ["Kurzhanteln seitlich, Ellbogen leicht gebeugt","Arme seitlich bis auf Schulterhöhe heben"], // 016
      ["Kurzhanteln seitlich, Handflächen nach vorn","Ellbogen beugen, Hanteln zu den Schultern führen"], // 017
      ["Eine Hantel mit beiden Händen hinter dem Kopf, Ellbogen gebeugt","Hantel über den Kopf heben, Ellbogen strecken"], // 018
      ["Stehend, eine Hantel vor der Brust halten","Tiefe Kniebeuge, Fersen am Boden, Knie folgen den Zehen"], // 019
      ["Stehend, Hanteln an Oberschenkeln, Knie leicht gebeugt","Hüfte nach hinten beugen, Rücken neutral, Hanteln nah am Bein"], // 020
      ["Stehend, Langhantel auf Schultern, Füße fest am Boden","Kontrollierte Kniebeuge mit neutralem Rücken"], // 021
      ["Stange über dem Mittelfuß am Boden, Rücken neutral","Aufrichten, Hüfte und Knie strecken, Stange vor den Oberschenkeln"], // 022
      ["Rückenlage auf Flachbank, Hanteln seitlich an Brust, Ellbogen gebeugt","Hanteln über Brust drücken, Ellbogen fast gestreckt"], // 023
      ["Rückenlage auf Flachbank, Hantelstange über Brust, Ellbogen gebeugt","Stange über Brust drücken, Ellbogen fast gestreckt"], // 024
      ["Kurzhanteln an Schultern, Ellbogen gebeugt, Füße stabil","Hanteln über Kopf drücken, Rumpf ruhig"], // 025
      ["Eine Hand und ein Knie auf Bank, anderer Arm gestreckt","Hantelrudern, Ellbogen nah an Seite, Rücken neutral"], // 026
      ["Oberkörper vorgebeugt, Stange unter Knien, Arme gestreckt","Stange zum Unterbauch ziehen, Rumpf ruhig halten"], // 027
      ["Aufrecht stehen, in jeder Hand eine Kurzhantel","Ausfallschritt vorwärts, Hanteln seitlich halten"], // 028
      ["Aufrecht knien, Seilenden nahe an Schläfen","Oberkörper kontrolliert beugen, Becken stabil"], // 029
      ["Mit gestreckten Armen hängen, Knie auf Hilfsplattform","Ellbogen beugen, Kinn über die Stange, Plattform weiter benutzen"], // 030
      ["Ellbogen gebeugt, Knie auf Hilfsplattform, Hände an Holmen","Arme fast durchstrecken, Knie auf der Plattform lassen"], // 031
      ["Körper unter niedriger Stange ausgerichtet, Arme gestreckt, Fersen am Boden","Ellbogen beugen, Brust zur Stange, Körper gerade halten"], // 032
      ["Schulterbreiter Stand, Arme nach vorn","Kontrollierte Kniebeuge, Fersen am Boden, Arme vorne"], // 033
      ["Füße nebeneinander, Oberkörper aufrecht","Rückwärtsschritt in Ausfallschritt, hinteres Knie nahe zum Boden"], // 034
      ["Unterarme und Knie am Boden, Ellbogen unter Schultern","Knie heben und Körper von Schultern bis Knöcheln gerade halten"], // 035
      ["Seitenlage, Ellbogen unter Schulter, Beine gestreckt","Hüfte anheben, auf Unterarm und übereinanderliegenden Füßen stützen"], // 036
      ["Rückenlage, Arme oben, Hüfte und Knie 90 Grad gebeugt","Gegengleichen Arm und Bein ausstrecken, Rücken neutral"], // 037
      ["Mit gestreckten Armen an Stange hängen, Beine unten","Knie ohne Schwung zur Brust anheben"], // 038
      ["Rückenlage, Knie gebeugt, Becken auf Matte","Hüfte strecken, Becken heben, Oberkörper und Oberschenkel in Linie"], // 039
      ["Umgekehrtes V, Ellbogen gebeugt, Kopf nah an Matte","Arme strecken und Hüfte hoch halten"], // 040
      ["Hände an Wand, Ellbogen gebeugt, Brust nahe Wand","Von Wand wegdrücken, Arme strecken, Körper gerade"], // 041
      ["Hände auf stabiler Bank, Ellbogen gebeugt, Brust an Kante","Hochdrücken, Arme strecken und Körper ausrichten"], // 042
      ["Knie am Boden, Ellbogen gebeugt, Brust nahe Matte","Arme strecken, Schultern, Hüfte und Knie in Linie"], // 043
      ["Breiter Handstand im Plank, Ellbogen gebeugt","Hochdrücken, Hände breit und Körper gerade halten"], // 044
      ["Hände eng unter Brust, Finger bilden eine Raute","Ellbogen strecken, Rumpf ausgerichtet"], // 045
      ["Füße auf Bank, Hände am Boden, Brust tief","Hochdrücken, Füße erhöht und Rumpf gerade"], // 046
      ["Breiter Plank auf Händen, Ellbogen gestreckt","Gewicht seitlich auf gebeugten Arm verlagern, anderer Arm gestreckt"], // 047
      ["Körper auf Zehenspitzen, Schultern vor Händen, Ellbogen gebeugt","Ellbogen strecken, Schultern vor Händen, Füße am Boden"], // 048
      ["Füße auf Bank, Hüfte hoch im V, Ellbogen gebeugt","Arme strecken, Hüfte hoch halten"], // 049
      ["Hände hinter Rumpf auf Bank, Ellbogen gebeugt, Füße vorne","Arme strecken, Hände auf Bank und Füße vorne lassen"], // 050
      ["Ellbogen gebeugt, Körper zwischen zwei Holmen frei hängend","Ellbogen über beiden Holmen strecken, Füße ohne Stütze"], // 051
      ["Ellbogen gebeugt, Oberkörper über einer geraden Stange","Ellbogen strecken, Oberkörper über derselben Stange"], // 052
      ["Mit gestreckten Ellbogen hängen, Schulterblätter angehoben","Schulterblätter senken, Körper wenig heben, Ellbogen gerade"], // 053
      ["Hände an Stange, Füße gestützt, Ellbogen gestreckt","Füße abheben, Gewicht auf gestreckten Armen tragen"], // 054
      ["Kinn über Stange, Ellbogen gebeugt, Füße frei","Langsam mit gestreckten Ellbogen in den Hang absenken"], // 055
      ["Im Obergriff hängen, Ellbogen gestreckt","Hochziehen, bis das Kinn die Stange überragt"], // 056
      ["Im Untergriff hängen, Ellbogen gerade","Körper hochziehen, Kinn über die Stange"], // 057
      ["An parallelen Griffen hängen, Handflächen zueinander","Mit gebeugten Ellbogen hochziehen, Griffe halten"], // 058
      ["Mit weit über Schulterbreite greifen und hängen","Mit breitem Griff hochziehen, Gesicht nahe der Stange"], // 059
      ["Körper gerade, Fersen auf Box, Ellbogen unter Stange gerade","Brust zur Stange ziehen, Fersen auf Box lassen"], // 060
      ["Unter Stange geneigt, breite Griffhaltung, Ellbogen gerade","Brust seitlich zu einer Hand ziehen, einen Ellbogen beugen"], // 061
      ["Vor Box stehen, Füße fest, Arme nach vorn","Hüfte nach hinten bis Gesäß die Box berührt; Füße fest"], // 062
      ["Kniebeuge ohne Gewicht, Füße fest, Arme nach vorn","Explosiv nach oben springen, beide Füße heben ab"], // 063
      ["Füße nebeneinander, aufrecht stehen","Schritt nach vorn in Ausfallschritt, hinteres Knie tief"], // 064
      ["Ausfallschritt mit einem Bein vorn, Oberkörper aufrecht","Nächster Ausfallschritt mit anderem Bein vorn"], // 065
      ["Versetzter Stand, Füße bleiben stehen, Knie fast gerade","Senkrechte Abwärtsbewegung, Knie beugen, Füße ruhig"], // 066
      ["Hinterer Fuß auf Bank, vorderer am Boden, Hüfte hoch","Tiefgehen, vorderes Knie beugen, hinterer Fuß bleibt auf Bank"], // 067
      ["Ein Fuß auf stabiler Box, einer auf Boden","Stützbein auf Box strecken und freies Knie heben"], // 068
      ["Einbeinstand, freies Bein gerade, Hand an festem Halt","Einbeinige Kniebeuge mit durchgehendem Festhalten"], // 069
      ["Einbeinstand, anderes Bein gerade nach vorn","Tiefe einbeinige Kniebeuge ohne externe Hilfe"], // 070
      ["Rückenlage, ein Fuß fest, freies Bein angehoben, Hüfte tief","Hüfte über Stützfuß heben, freies Bein gestreckt"], // 071
      ["Stehend, beide Fersen am Boden","Auf Zehenspitzen hochdrücken, Fersen heben, nicht springen"], // 072
      ["Handstütz mit Knien am Boden, Arme gerade","Geraden Plank mit angehobenen Knien halten"], // 073
      ["Rückenlage, Oberkörper am Boden, Knie gebeugt, Füße auf Matte","Hollow-Haltung mit angehobenen Schultern und Füßen halten"], // 074
      ["Rückenlage, Knie gebeugt, Füße am Boden","Hollow-Haltung mit angehobenen Schultern und gestreckten Beinen"], // 075
      ["Vierfüßlerstand, Hände und Knie am Boden","Gegengleichen Arm und Bein strecken, Rumpf und Becken ruhig"], // 076
      ["Hoher Plank, ein Knie unter Brust gezogen","Zur geraden Plank-Position zurück, dann Knie wechseln"], // 077
      ["Rückenlage, Füße angehoben, Hüfte und Knie gebeugt","Becken kippen und kurz zur Brust heben"], // 078
      ["Hängen mit gestreckten Beinen ohne Bodenkontakt","Beide Beine ohne Schwung waagerecht heben"], // 079
      ["Stütz auf geraden Armen am Barren, Füße angehoben","Beide Knie gebeugt vor den Rumpf heben"], // 080
      ["Stütz mit geraden Armen am Barren, Beine unten","L-Sit mit waagerecht gestreckten Beinen und ruhigem Becken"], // 081
      ["Vorbereitung mit Händen am Boden und Füßen an Wand","Handstand mit geraden Armen und Fersen an Wand halten"], // 082
      ["Kontrolliert aufschwingen, Hände am Boden, ein Fuß noch unten","Freien Handstand auf zwei Händen ausbalancieren"], // 083
      ["Kompakte Vorbereitung mit Händen und Füßen am Boden","Auf Händen balancieren, Knie auf Armen, Füße frei"], // 084
      ["Senkrecht an Stange hängen, Ellbogen gerade","Oberkörper waagerecht mit angewinkelten Knien halten"], // 085
      ["Senkrechter Hang mit geraden Armen und Beinen","Körper gestreckt waagerecht halten, Füße frei"], // 086
      ["Kopfüber hängen, Knie zur Brust gezogen","Brust zum Boden, Knie angezogen, Ellbogen gestreckt halten"], // 087
      ["Kopfüber mit gestrecktem Körper hängen, Hände an Stange","Geraden Körper waagerecht halten, Brust nach unten"], // 088
      ["Hände am Boden, Beine angezogen, Zehen gestützt","Auf geraden Armen balancieren, Knie gebeugt, Füße frei"], // 089
      ["Unterarme ruhig, Fäuste in erster Drehposition","Unterarme ruhig halten, Handgelenke weiterdrehen"], // 090
      ["Vierfüßlerstand, Handflächen flach, Schultern über Handgelenken","Schultern über Handgelenke nach vorn schieben, Hände fest"], // 091
      ["Stehend, Schulterblätter gehoben, Arme seitlich unten","Schulterblätter senken und nach vorn führen, Ellbogen gerade"], // 092
      ["Leichten Stab vor Oberschenkeln, breiter Griff, Arme gestreckt","Stab hinter Becken führen, ohne Rücken zu überstrecken"], // 093
      ["Katzenhaltung im Vierfüßlerstand, Rücken rund, Kinn gesenkt","Kuhhaltung: Rücken sanft strecken, Becken nach vorn kippen"], // 094
      ["Vierfüßlerstand, Knie und eine Hand fest, freier Ellbogen unten","Brust nach oben drehen, Ellbogen zur Decke, Becken stabil"], // 095
      ["Halbkniend vor Wand, vorderer Fuß flach, Knie hinter Zehen","Vorderes Knie zur Wand führen, Ferse unten lassen"], // 096
      ["Einbeinstand, anderes Knie vor Körper angehoben","Angehobenes Knie nach außen drehen, Stützfuß fest"], // 097
      ["Stehend an stabilem Halt, beide Fersen am Boden","Tiefe Kniebeuge halten, Fersen unten, Arme am Halt"], // 098
      ["Breitbeinig stehen, Füße fest am Boden","Seitlicher Ausfallschritt, ein Bein gebeugt, anderes gestreckt"], // 099
      ["Unter Stange mit gestreckten Ellbogen hängen, Füße frei","Über dieselbe Stange in Stütz mit geraden Ellbogen kommen"] // 100
    ]
  };
  const notes = {
    en: [
      "Pectoralis major · Anterior deltoid · Triceps", // 001
      "Latissimus dorsi · Biceps · Teres major", // 002
      "Quadriceps · Gluteus maximus · Adductor", // 003
      "Pectorals · Triceps · Deltoid", // 004
      "Quadriceps ↔ Hamstrings (antagonist groups)", // 005
      "Quadriceps ↔ Hamstrings (antagonist groups)", // 006
      "Biceps ↔ Deltoids/Triceps, illustrative scheme", // 006
      "Biceps ↔ Triceps (antagonist groups)", // 007
      "Triceps ↔ Biceps (antagonist groups)", // 008
      "Chest ↔ Rear deltoids. Verify the rear deltoid placement.", // 009
      "Rear deltoid · Rhomboids · Middle trapezius. Perspective changes between poses.", // 010
      "Gluteus medius ↔ Thigh adductors", // 011
      "Calves ↔ Tibialis anterior. Verify foot contact and heel movement.", // 012
      "Lats/Biceps ↔ Triceps. Check grip and handle path.", // 013
      "Biceps/Brachialis ↔ Triceps. Check elbow stability and neutral grip.", // 014
      "Deltoids ↔ Lats, illustrative diagram. Check arm and wrist height.", // 015
      "Biceps ↔ Triceps. Check supinated grip and stable elbows.", // 016
      "Triceps ↔ Biceps. Check dumbbell path and elbow position.", // 017
      "Quadriceps and adductors highlighted. Check depth, knee position, and color interpretation: normal co-contraction occurs.", // 018
      "Hamstrings and quadriceps highlighted. Check hip hinge, neutral spine, and color interpretation.", // 019
      "Quadriceps and adductors highlighted. Check bar position, foot contact, and correct color coding.", // 020
      "Quadriceps and glutes highlighted. Check neutral spine, bar path, and co-contractions.", // 021
      "Chest ↔ Rear deltoids (illustrative). Check elbow arc and foot contact.", // 022
      "Chest ↔ Rear deltoids (illustrative). Check bar path and elbow angle.", // 023
      "Deltoids/Triceps ↔ Biceps (illustrative). Check elbow alignment and lower-back posture.", // 024
      "Lats/Biceps ↔ Triceps (illustrative). Check bench support, neutral back, and elbow near side.", // 025
      "Lats/Biceps ↔ Triceps (illustrative). Check torso angle and stability, and bar path.", // 026
      "Quadriceps/Glutes ↔ Hamstrings (illustrative). Check stride, knee tracking, and leg co-contractions.", // 027
      "Abs ↔ Spinal erectors (illustrative). Check spinal flexion and pelvic stability.", // 028
      "Lats/Biceps ↔ Triceps (illustrative). Check bar hold and assistance-platform movement.", // 029
      "Chest/Triceps ↔ Biceps (illustrative). Check knees on platform and elbow height.", // 030
      "Lats/Biceps ↔ Triceps (illustrative). Check body alignment, heels on floor, and chest path.", // 031
      "Quadriceps ↔ Hamstrings (illustrative colors). Check squat depth, knee alignment, and co-contraction.", // 032
      "Quadriceps/Glutes ↔ Hamstrings (illustrative colors). Check rear step, front knee over ankle, and stability.", // 033
      "Abs ↔ Erectors (teaching diagram). End pose is an isometric hold, not fully relaxed muscles.", // 034
      "Obliques ↔ Lower back (illustrative). Check elbow support, shoulder–hip–foot alignment, and isometric hold.", // 035
      "Abs ↔ Hip flexors (illustrative). Check back support and extension of opposite limbs.", // 036
      "Rectus abdominis ↔ Obliques (illustrative). Check bar hang, feet off ground, no swing.", // 037
      "Gluteus maximus and hamstrings. Check hip extension, foot support, and illustrative color meaning.", // 038
      "Deltoids and triceps. Check high hip position, shoulder alignment, and head path.", // 039
      "Chest and triceps. Check wall distance, foot stability, and body alignment.", // 040
      "Chest and triceps. Check bench stability, elbows, and head-to-hip-to-foot alignment.", // 041
      "Chest and triceps. Check knees grounded and shoulder–hip–knee alignment.", // 042
      "Chest and triceps. Check hand width, elbow path, and body alignment.", // 043
      "Triceps and chest. Keep hands close; ensure wrist pressure is tolerable.", // 044
      "Chest and triceps. Check feet on bench, support stability, and torso alignment.", // 045
      "Chest and triceps. Check weight transfer and extended-arm position.", // 046
      "Deltoids and triceps. Check forward shoulder lean beyond wrists, feet on ground.", // 047
      "Deltoids and triceps. Check bench stability, V-shaped hips, and head alignment.", // 048
      "Triceps and biceps as antagonists. Check elbows and shoulders; limit depth if shoulder hurts.", // 049
      "Triceps, chest, and deltoids. Check two parallel bars, dip depth, and shoulder control.", // 050
      "Triceps, chest, and deltoids. Check a single bar and steady torso path.", // 051
      "Lats, lower trapezius, and rhomboids. Small controlled movement: elbows stay straight.", // 052
      "Forearms, lats, and shoulder stabilizers. Second pose is an isometric hold.", // 053
      "Lats and biceps under eccentric load. Check fixed bar and controlled descent.", // 054
      "Lats and biceps. Check overhand grip and no swinging.", // 055
      "Biceps and lats. Check palm direction and chin height.", // 056
      "Lats and brachialis. Check two parallel handles and secure grip.", // 057
      "Lats and biceps. Check very wide grip and chin relative to bar.", // 058
      "Lats and rhomboids. Keep heels on box and body aligned.", // 059
      "Lats and biceps. Final pose shows one arm bent and the other straight; verify.", // 060
      "Quadriceps and glutes. Check box contact, knee–ankle alignment, and muscle co-contraction.", // 061
      "Quadriceps and glutes. Check vertical drive and landing; the two poses omit full deceleration.", // 062
      "Quadriceps and glutes. Check forward step, trunk stability, and knee–ankle axis.", // 063
      "Quadriceps and glutes. Alternating legs shown from opposite views: verify actual step continuity.", // 064
      "Quadriceps and glutes. Feet remain fixed while pelvis lowers; check depth and front-knee stability.", // 065
      "Quadriceps and glutes. Bench and feet stay in place; check stability and depth.", // 066
      "Quadriceps and glutes. Check box support and free-leg control on ascent.", // 067
      "Quadriceps and glutes. Keep hand on upright support; free leg lifted and support knee controlled.", // 068
      "Quadriceps and glutes. Advanced unsupported move: check ankle mobility and support-leg stability.", // 069
      "Gluteus maximus and pelvic stabilizers. Keep planted foot still; lift pelvis without rotating.", // 070
      "Gastrocnemius and soleus. Check ball-of-foot contact and heel height; no pose should depict a jump.", // 071
      "Abs and stabilizers. The end pose is a straight-arm isometric hold, not a dynamic repetition.", // 072
      "Rectus abdominis and obliques. Isometric hold with controlled lower back, shoulders up, feet suspended.", // 073
      "Rectus abdominis and obliques. End pose is an isometric straight-leg hold: keep lower back on mat and check arm position.", // 074
      "Glutes and spinal stabilizers. Opposite hand and knee stay down; pelvis must not rotate.", // 075
      "Abs and hip flexors. Poses show one knee drive and return to plank; opposite leg is not shown.", // 076
      "Rectus abdominis and obliques. Check small pelvic lift without swinging; head and shoulders stay supported.", // 077
      "Rectus abdominis and hip flexors. Keep both knees straight, avoid swinging; feet start off floor.", // 078
      "Abs and hip flexors. Isometric tucked hold in front: both hands support body, feet off floor.", // 079
      "Abs and hip flexors. Advanced isometric hold: knees straight, legs clear of bars.", // 080
      "Deltoids and triceps with core stabilization. Isometric hold; full transition requires controlled progression not shown in GIF.", // 081
      "Deltoids and triceps. End pose is an unsupported handstand; two-pose GIF is not a complete safe progression.", // 082
      "Deltoids and abdominal stabilizers. Check both hands remain down and knees rest correctly on arms.", // 083
      "Lats and core. Check horizontal body and tucked knees; advanced isometric hold.", // 084
      "Lats and trunk. In final hold both legs remain straight and aligned with torso; verify before teaching.", // 085
      "Rear shoulders and stabilizers. Second phase should face chest to floor with tucked knees, unlike front lever; validate.", // 086
      "Rear shoulders, back, and core. Advanced straight-body hold with chest toward floor; verify joint path.", // 087
      "Deltoids and triceps, core stabilized. In tuck planche elbows straight, knees must not rest on arms as in crow pose.", // 088
      "Forearm flexors and extensors. Only two wrist orientations are shown; full circular motion is not depicted.", // 089
      "Wrist extension mobility with forearm flexors/extensors. Check elbows and palms stay put during torso shift.", // 090
      "Trapezius, rhomboids, and serratus anterior. Two poses show only part of full scapular circles.", // 091
      "Shoulder mobility with light stick and wide grip. Endpoints omit overhead stick path; avoid forced range.", // 092
      "Controlled spine and pelvic mobility. Hands and knees remain planted through both spinal curves.", // 093
      "Trunk rotators and interscapular muscles. Check three points of support and stable pelvis; range is individual.", // 094
      "Calf and tibialis anterior. Keep heel grounded as knee approaches wall.", // 095
      "Hip flexors and glute stabilizers. The poses show only part of the rotation, not a full circle.", // 096
      "Quadriceps and glutes. Check sturdy support, grounded heels, and knee control; final pose is isometric.", // 097
      "Adductors and quadriceps. Control weight over bent leg while opposite leg extends.", // 098
      "Lats, biceps, chest, and triceps. GIF alternates endpoints without technical transition; validation required." // 099: catalog #100?
    ],
    de: [
      "Großer Brustmuskel · Vorderer Deltamuskel · Trizeps", // 001
      "Latissimus · Bizeps · Großer Rundmuskel", // 002
      "Quadrizeps · Großer Gesäßmuskel · Adduktor", // 003
      "Brustmuskeln · Trizeps · Deltamuskel", // 004
      "Quadrizeps ↔ Ischiocrurale Muskulatur (Antagonisten)", // 005
      "Quadrizeps ↔ Ischiocrurale Muskulatur (Antagonisten)", // 006
      "Bizeps ↔ Deltamuskel/Trizeps, schematische Darstellung", // 006
      "Bizeps ↔ Trizeps (Antagonisten)", // 007
      "Trizeps ↔ Bizeps (Antagonisten)", // 008
      "Brust ↔ Hintere Deltamuskeln. Position des hinteren Deltamuskels prüfen.", // 009
      "Hinterer Deltamuskel · Rautenmuskeln · Mittlerer Trapezmuskel. Perspektive wechselt.", // 010
      "Mittlerer Gesäßmuskel ↔ Adduktoren des Oberschenkels", // 011
      "Waden ↔ Vorderer Schienbeinmuskel. Fußkontakt und Fersenbewegung prüfen.", // 012
      "Latissimus/Bizeps ↔ Trizeps. Griff und Zugweg überprüfen.", // 013
      "Bizeps/Brachialis ↔ Trizeps. Stabile Ellbogen und Neutralgriff prüfen.", // 014
      "Deltamuskeln ↔ Latissimus, schematisch. Arm- und Handgelenkhöhe prüfen.", // 015
      "Bizeps ↔ Trizeps. Untergriff und stabile Ellbogen prüfen.", // 016
      "Trizeps ↔ Bizeps. Hantelweg und Ellbogenposition prüfen.", // 017
      "Quadrizeps und Adduktoren markiert. Tiefe, Knie und Farben prüfen: Gleichzeitige Aktivierung ist normal.", // 018
      "Beinrückseite und Quadrizeps markiert. Hüftbeuge, neutrale Wirbelsäule und Farbschema prüfen.", // 019
      "Quadrizeps und Adduktoren markiert. Hantelposition, Fußkontakt und Farben prüfen.", // 020
      "Quadrizeps und Gesäßmuskeln markiert. Neutralen Rücken, Hantelweg und Ko-Kontraktionen prüfen.", // 021
      "Brust ↔ Hintere Deltamuskeln (schematisch). Ellbogenbahn und Fußkontakt prüfen.", // 022
      "Brust ↔ Hintere Deltamuskeln (schematisch). Hantelbahn und Ellbogenwinkel prüfen.", // 023
      "Deltamuskeln/Trizeps ↔ Bizeps (schematisch). Ellbogenachse und Lendenhaltung prüfen.", // 024
      "Latissimus/Bizeps ↔ Trizeps (schematisch). Bankstütz, neutralen Rücken und Ellbogen prüfen.", // 025
      "Latissimus/Bizeps ↔ Trizeps (schematisch). Rumpfwinkel, Stabilität und Hantelweg prüfen.", // 026
      "Quadrizeps/Gesäß ↔ Beinrückseite (schematisch). Schrittlänge, Knie und Bein-Ko-Kontraktionen prüfen.", // 027
      "Bauchmuskeln ↔ Rückenstrecker (schematisch). Rumpfbeugung und stabiles Becken prüfen.", // 028
      "Latissimus/Bizeps ↔ Trizeps (schematisch). Stangenhalt und Assistenzplattform prüfen.", // 029
      "Brust/Trizeps ↔ Bizeps (schematisch). Knieauflage und Ellbogenhöhe prüfen.", // 030
      "Latissimus/Bizeps ↔ Trizeps (schematisch). Körperlinie, Fersenkontakt und Brustweg prüfen.", // 031
      "Quadrizeps ↔ Beinrückseite (schematische Farben). Tiefe, Knieachse und Ko-Kontraktion prüfen.", // 032
      "Quadrizeps/Gesäß ↔ Beinrückseite (schematisch). Hinteren Schritt, vorderes Knie über Fuß und Stabilität prüfen.", // 033
      "Bauchmuskeln ↔ Rückenstrecker (Lernschema). Endposition ist isometrisch, Muskeln nicht vollständig entspannt.", // 034
      "Schräge Bauchmuskeln ↔ Lendenmuskeln (schematisch). Ellbogenstütz, Körperlinie und Halteposition prüfen.", // 035
      "Bauchmuskeln ↔ Hüftbeuger (schematisch). Rückenauflage und gegengleiche Gliedmaßen prüfen.", // 036
      "Gerader Bauchmuskel ↔ Schräge Bauchmuskeln (schematisch). Hang, freie Füße und Schwungverzicht prüfen.", // 037
      "Großer Gesäßmuskel und Beinrückseite. Hüftstreckung, Fußkontakt und Farbbedeutung prüfen.", // 038
      "Deltamuskeln und Trizeps. Hohe Hüfte, Schulterachse und Kopfbewegung prüfen.", // 039
      "Brust und Trizeps. Wandabstand, Fußstabilität und Körperlinie prüfen.", // 040
      "Brust und Trizeps. Bankstabilität, Ellbogen und Kopf-Hüfte-Fuß-Linie prüfen.", // 041
      "Brust und Trizeps. Knie am Boden und Schulter-Hüfte-Knie-Linie prüfen.", // 042
      "Brust und Trizeps. Handbreite, Ellbogenbahn und Körperlinie prüfen.", // 043
      "Trizeps und Brust. Hände eng halten; Handgelenke nicht überlasten.", // 044
      "Brust und Trizeps. Füße auf Bank, stabiles Auflager und geraden Rumpf prüfen.", // 045
      "Brust und Trizeps. Gewichtsverlagerung und gestreckten Arm prüfen.", // 046
      "Deltamuskeln und Trizeps. Schultern über die Handgelenke nach vorn, Füße am Boden.", // 047
      "Deltamuskeln und Trizeps. Stabile Bank, V-Hüfte und Kopfhaltung prüfen.", // 048
      "Trizeps und Bizeps als Antagonisten. Ellbogen und Schultern prüfen; bei Schulterschmerz Tiefe begrenzen.", // 049
      "Trizeps, Brust und Deltamuskeln. Zwei Barren, Tiefe und Schulterkontrolle prüfen.", // 050
      "Trizeps, Brust und Deltamuskeln. Eine gerade Stange und stabilen Rumpfweg prüfen.", // 051
      "Latissimus, unterer Trapezmuskel und Rautenmuskeln. Kleine kontrollierte Bewegung, Ellbogen bleiben gerade.", // 052
      "Unterarme, Latissimus und Schulterstabilisatoren. Zweite Pose ist isometrisch.", // 053
      "Latissimus und Bizeps exzentrisch. Feste Stange und kontrolliertes Absenken prüfen.", // 054
      "Latissimus und Bizeps. Obergriff und kein Schwung.", // 055
      "Bizeps und Latissimus. Handflächenrichtung und Kinnhöhe prüfen.", // 056
      "Latissimus und Brachialis. Zwei parallele Griffe und sicheren Halt prüfen.", // 057
      "Latissimus und Bizeps. Sehr breiten Griff und Kinnhöhe prüfen.", // 058
      "Latissimus und Rautenmuskeln. Fersen auf Box, Körper gerade halten.", // 059
      "Latissimus und Bizeps. Endpose mit einem gebeugten und einem geraden Arm: prüfen.", // 060
      "Quadrizeps und Gesäß. Boxkontakt, Knie-Sprunggelenk-Achse und Ko-Kontraktion prüfen.", // 061
      "Quadrizeps und Gesäß. Senkrechten Absprung und Landung prüfen; beide Posen zeigen nicht vollständiges Abbremsen.", // 062
      "Quadrizeps und Gesäß. Vorwärtsschritt, stabilen Rumpf und Knie-Sprunggelenk-Achse prüfen.", // 063
      "Quadrizeps und Gesäß. Beinwechsel aus Gegenperspektiven: tatsächlichen Schrittablauf prüfen.", // 064
      "Quadrizeps und Gesäß. Füße bleiben fest, Becken sinkt; Tiefe und vorderes Knie prüfen.", // 065
      "Quadrizeps und Gesäß. Bank und Füße bleiben fest; Stabilität und Tiefe prüfen.", // 066
      "Quadrizeps und Gesäß. Boxstütze und freies Bein beim Aufstieg kontrollieren.", // 067
      "Quadrizeps und Gesäß. Hand am festen Griff, freies Bein angehoben, Stützknie kontrolliert.", // 068
      "Quadrizeps und Gesäß. Fortgeschrittene Übung ohne Hilfe: Sprunggelenkbeweglichkeit und Standstabilität prüfen.", // 069
      "Großer Gesäßmuskel und Beckenstabilisatoren. Stützfuß bleibt fest; Becken ohne Drehung heben.", // 070
      "Zwillingswadenmuskel und Schollenmuskel. Vorfußkontakt und Fersenhöhe prüfen; kein Sprung.", // 071
      "Bauchmuskeln und Stabilisatoren. Endposition ist ein isometrischer Stütz, keine dynamische Wiederholung.", // 072
      "Gerader und schräger Bauchmuskel. Isometrische Haltung, Lendenkontrolle, Schultern angehoben, Füße frei.", // 073
      "Gerader und schräger Bauchmuskel. Endposition mit gestreckten Beinen; Lendenrücken an Matte und Armhaltung prüfen.", // 074
      "Gesäß und Rückenstabilisatoren. Gegenüberliegende Hand und Knie bleiben am Boden; Becken nicht drehen.", // 075
      "Bauch und Hüftbeuger. Ein Kniezug mit Rückkehr in Plank; anderes Bein nicht gezeigt.", // 076
      "Gerader und schräger Bauchmuskel. Becken leicht ohne Schwung heben; Kopf und Schultern gestützt.", // 077
      "Gerader Bauchmuskel und Hüftbeuger. Knie gerade, kein Schwung; Startfüße frei vom Boden.", // 078
      "Bauch und Hüftbeuger. Isometrischer Tuck-Halt: Hände tragen den Körper, Füße frei.", // 079
      "Bauch und Hüftbeuger. Fortgeschrittener isometrischer Halt: Knie gerade, Beine nicht auf Holmen.", // 080
      "Deltamuskeln, Trizeps und Rumpf. Isometrischer Halt; vollständiger Übergang erfordert kontrollierte Progression, nicht gezeigt.", // 081
      "Deltamuskeln und Trizeps. Endpose ist freier Handstand; Zwei-Posen-GIF zeigt keine vollständige sichere Progression.", // 082
      "Deltamuskeln und Bauchstabilisatoren. Beide Hände unten halten und Knie korrekt auf Armen platzieren.", // 083
      "Latissimus und Rumpf. Körper waagerecht, Knie angezogen: fortgeschrittener isometrischer Halt.", // 084
      "Latissimus und Rumpfmuskeln. Beide Beine am Ende gerade in Körperlinie; vor dem Unterricht prüfen.", // 085
      "Hintere Schultern und Stabilisatoren. Zweite Phase Brust nach unten, Knie angezogen – nicht Front Lever. Prüfen.", // 086
      "Hintere Schultern, Rücken und Rumpf. Fortgeschrittener gestreckter Halt mit Brust nach unten; Gelenkweg prüfen.", // 087
      "Deltamuskeln, Trizeps und Rumpf. Beim Tuck Planche Ellbogen gerade; Knie liegen nicht wie beim Crow auf Armen.", // 088
      "Unterarmbeuger und -strecker. Nur zwei Handgelenkstellungen gezeigt, nicht der ganze Kreis.", // 089
      "Handgelenkstreckung mit Unterarmbeugern/-streckern. Ellbogen und Handflächen bleiben beim Vorlehnen ruhig.", // 090
      "Trapezmuskel, Rautenmuskeln, vorderer Sägemuskel. Zwei Posen zeigen nur Teil der Schulterblattkreise.", // 091
      "Schultermobilität mit leichtem Stab und breitem Griff. Durchgang über Kopf nicht gezeigt; nicht erzwingen.", // 092
      "Kontrollierte Wirbelsäulen- und Beckenbewegung. Hände und Knie bleiben bei beiden Krümmungen am Boden.", // 093
      "Rumpfrotatoren und Muskeln zwischen Schulterblättern. Drei Stützpunkte, ruhiges Becken; Beweglichkeit individuell.", // 094
      "Wade und vorderer Schienbeinmuskel. Ferse unten halten, während Knie zur Wand geht.", // 095
      "Hüftbeuger und Gesäßstabilisatoren. Beide Posen zeigen nur Teil einer Rotation, keinen vollen Kreis.", // 096
      "Quadrizeps und Gesäß. Fester Halt, Fersen unten und Kniekontrolle; Endposition isometrisch.", // 097
      "Adduktoren und Quadrizeps. Gewicht auf gebeugtem Bein kontrollieren, anderes Bein strecken.", // 098
      "Latissimus, Bizeps, Brust und Trizeps. GIF wechselt Endpunkte ohne technischen Übergang; Prüfung erforderlich." // 099
    ]
  };
  window.CoachExerciseLocales = {cues, notes};
})();
