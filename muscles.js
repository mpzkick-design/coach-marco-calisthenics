/* Atlas numbering, shared by workout cards and both exercise viewers. */
const workoutAtlasOrder=[...Array.from({length:40},(_,i)=>i+1),43,42,46,44,41,51,52,50,45,47,48,49,53,55,56,57,59,58,60,54,61,62,64,65,71,74,67,76,66,72,68,73,79,70,75,69,80,63,77,78,81,82,83,84,85,86,87,88,89,90,91,92,93,95,94,96,97,98,99,100];
const muscleNames = {
 pec:['Pettorale maggiore','Pectoralis major','Großer Brustmuskel'],
 tri:['Tricipite','Triceps','Trizeps'], ant:['Deltoide anteriore','Anterior deltoid','Vorderer Deltamuskel'],
 latDel:['Deltoide laterale','Lateral deltoid','Seitlicher Deltamuskel'], rear:['Deltoide posteriore','Posterior deltoid','Hinterer Deltamuskel'],
 lat:['Gran dorsale','Latissimus dorsi','Breiter Rückenmuskel'], bi:['Bicipite','Biceps','Bizeps'],
 bra:['Brachiale','Brachialis','Armbeuger'], brad:['Brachioradiale','Brachioradialis','Oberarmspeichenmuskel'],
 rhom:['Romboidi','Rhomboids','Rautenmuskeln'], trap:['Trapezio','Trapezius','Trapezmuskel'],
 quad:['Quadricipiti','Quadriceps','Quadrizeps'], glut:['Grande gluteo','Gluteus maximus','Großer Gesäßmuskel'],
 med:['Medio gluteo','Gluteus medius','Mittlerer Gesäßmuskel'], ham:['Ischiocrurali','Hamstrings','Hintere Oberschenkelmuskeln'],
 add:['Adduttori','Adductors','Adduktoren'], calf:['Gastrocnemio','Gastrocnemius','Zwillingswadenmuskel'], sol:['Soleo','Soleus','Schollenmuskel'],
 tfl:['Tensore della fascia lata','Tensor fasciae latae','Schenkelbindenspanner'],
 core:['Core','Core','Rumpfmuskulatur'], ere:['Erettori spinali','Spinal erectors','Rückenstrecker'],
 abs:['Retto addominale','Rectus abdominis','Gerader Bauchmuskel'], obl:['Obliqui','Obliques','Schräge Bauchmuskeln'],
 hip:['Flessori dell’anca','Hip flexors','Hüftbeuger'], cuff:['Cuffia dei rotatori','Rotator cuff','Rotatorenmanschette'],
 serr:['Dentato anteriore','Serratus anterior','Vorderer Sägemuskel'], grip:['Flessori dell’avambraccio','Forearm flexors','Unterarmbeuger'],
 wrist:['Flessori ed estensori del polso','Wrist flexors and extensors','Handgelenksbeuger und -strecker'],
 tib:['Tibiale anteriore','Tibialis anterior','Vorderer Schienbeinmuskel'],
 supr:['Sovraspinato','Supraspinatus','Obergrätenmuskel']
};
// First group contains prime movers or the main muscle target of a mobility drill.
const muscleRows = [
 'pec/tri ant', 'lat/bi bra trap', 'quad glut/add ham', 'pec/tri ant serr core',
 'quad/', 'ham/calf', 'ant latDel/tri trap serr', 'tri/core', 'bi/bra brad', 'pec/ant',
 'rear/rhom trap', 'med/tfl', 'calf sol/', 'lat rhom/trap bi rear', 'bra brad/bi grip',
 'latDel/supr trap', 'bi/bra brad', 'tri/core', 'quad glut/add core ere', 'ham glut/add core ere grip',
 'quad glut/add core ere', 'glut quad/ham add ere core lat grip', 'pec/tri ant cuff trap core', 'pec/tri ant cuff rhom trap core',
 'ant latDel/tri trap serr core', 'lat rhom/trap rear bi core', 'lat rhom/trap rear bi ere core ham grip', 'quad glut/ham med add core',
 'abs/obl', 'lat/bi bra trap', 'tri pec/ant core', 'lat rhom/trap rear bi core',
 'quad glut/add core ere', 'quad glut/ham med core', 'abs obl/serr glut quad', 'obl/med serr core',
 'abs obl/hip', 'hip abs/obl grip lat', 'glut/ham core', 'ant/tri serr trap core',
 'pec/tri ant core', 'pec/tri ant core', 'pec/tri ant serr core', 'pec/tri ant serr core',
 'pec/tri ant core', 'tri pec/ant core', 'tri pec/ant core', 'tri/ant pec',
 'tri pec/ant core', 'pec/tri ant serr core', 'ant pec/tri serr core', 'ant/tri serr trap core',
 'trap lat/rhom grip', 'lat/bi bra trap grip core', 'lat/bi bra trap grip core', 'lat bi/bra trap grip core',
 'lat/bi bra trap grip core', 'lat/bi bra trap grip core', 'lat rhom/trap rear bi core', 'grip/lat trap cuff',
 'lat rhom/trap rear bi core', 'quad glut/add core ere', 'quad glut/ham med core', 'quad glut/ham med core',
 'glut/ham med core', 'abs/obl hip', 'quad glut/ham med add core', 'ere glut/core med serr',
 'quad glut/ham med core', 'calf sol/', 'quad glut/med ham core', 'abs obl/serr ant glut quad',
 'hip abs/obl grip lat', 'quad glut/add med core', 'abs/obl hip quad', 'quad glut/add med core',
 'hip abs/tri lat quad', 'quad glut/calf sol ham core', 'hip abs/ant serr tri core', 'abs/obl hip',
 'hip abs/tri lat quad', 'ant/tri serr trap core wrist', 'ant/tri serr trap core wrist', 'ant/tri serr core wrist',
 'lat/abs obl rear grip', 'lat/abs obl rear grip', 'ant pec/lat core grip', 'ant pec/lat core grip',
 'ant pec/tri serr core wrist', 'wrist/', 'wrist/serr tri', 'trap/serr rhom', 'ant pec/cuff serr trap',
 'obl/ere serr', 'ere abs/obl', 'sol/tib', 'hip med/glut add core', 'quad glut/add sol ere core',
 'quad glut/add med core', 'lat pec/bi tri ant core grip'
];
const muscleCopy = {
 it:['Muscoli coinvolti','Principali','Secondari e stabilizzatori','Rosso: muscoli principali','Verde: muscoli secondari','Colori indicativi'],
 en:['Muscles involved','Primary','Secondary and stabilizers','Red: primary muscles','Green: secondary muscles','Illustrative colors'],
 de:['Beteiligte Muskeln','Primär','Sekundär und stabilisierend','Rot: primäre Muskeln','Grün: sekundäre Muskeln','Schematische Farben']
};
function musclesFor(number,lang) {
 const index = {it:0,en:1,de:2}[lang] ?? 1;
 return (muscleRows[Number(number)-1]||'/').split('/').map(group=>group.split(' ').filter(Boolean).map(key=>muscleNames[key][index]).join(', '));
}
function primaryMuscle(number) {
 return muscleRows[Number(number)-1]?.split(/[ /]/)[0];
}
function muscleDetails(id,lang) {
 const w=muscleCopy[lang];
 const [primary,secondary]=musclesFor(workoutAtlasOrder.indexOf(Number(window.COACH_TRAINING_ATLAS[id]?.number))+1,lang);
 return primary?`<div class="muscle-details"><strong>${w[0]}</strong><p>${w[1]} · ${primary}</p>${secondary?`<p>${w[2]} · ${secondary}</p>`:''}</div>`:'';
}
function muscleLegend(lang) {
 const w=muscleCopy[lang];
 return `<p class="muscle-legend"><span>${w[3]}</span> <span>${w[4]}</span> <small>${w[5]}</small></p>`;
}
