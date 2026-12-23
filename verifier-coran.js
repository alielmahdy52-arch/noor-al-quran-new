
const sourates=[
"Al-Fatiha","Al-Baqara","Al-Imran","An-Nisa","Al-Maida",
"Al-Anam","Al-Araf","Al-Anfal","At-Tawba","Yunus","Hud",
"Yusuf","Ar-Rad","Ibrahim","Al-Hijr","An-Nahl","Al-Isra",
"Al-Kahf","Maryam","Ta-Ha","Al-Anbiya","Al-Hajj",
"Al-Muminun","An-Nur","Al-Furqan","Ash-Shuara","An-Naml",
"Al-Qasas","Al-Ankabut","Ar-Rum","Luqman","As-Sajda",
"Al-Ahzab","Saba","Fatir","Ya-Sin","As-Saffat","Sad",
"Az-Zumar","Ghafir","Fussilat","Ash-Shura","Az-Zukhruf",
"Ad-Dukhan","Al-Jathiya","Al-Ahqaf","Muhammad","Al-Fath",
"Al-Hujurat","Qaf","Adh-Dhariyat","At-Tur","An-Najm",
"Al-Qamar","Ar-Rahman","Al-Waqia","Al-Hadid","Al-Mujadila",
"Al-Hashr","Al-Mumtahana","As-Saff","Al-Jumua",
"Al-Munafiqun","At-Taghabun","At-Talaq","At-Tahrim",
"Al-Mulk","Al-Qalam","Al-Haqqa","Al-Maarij","Nuh",
"Al-Jinn","Al-Muzzammil","Al-Muddaththir","Al-Qiyama",
"Al-Insan","Al-Mursalat","An-Naba","An-Naziat","Abasa",
"At-Takwir","Al-Infitar","Al-Mutaffifin","Al-Inshiqaq",
"Al-Buruj","At-Tariq","Al-Ala","Al-Ghashiya","Al-Fajr",
"Al-Balad","Ash-Shams","Al-Layl","Ad-Duha","Ash-Sharh",
"At-Tin","Al-Alaq","Al-Qadr","Al-Bayyina","Az-Zalzala",
"Al-Adiyat","Al-Qaria","At-Takathur","Al-Asr","Al-Humaza",
"Al-Fil","Quraysh","Al-Maun","Al-Kawthar","Al-Kafirun",
"An-Nasr","Al-Masad","Al-Ikhlas","Al-Falaq","An-Nas"
];

const reciteurs=[
{name:"Ali Jaber",aliases:["ali jaber","ali jabir"]},
{name:"Mahmoud Khalil Al-Husary",aliases:["abdullah husary","abdullah al husary","mahmoud khalil al husary","mahmoud al husary"]},
{name:"Abdul Rahman Al-Matroud",aliases:["abdul rahman al matroud","abdulrahman al matrood","al matroud"]},
{name:"Muhammad Al-Luhaidan",aliases:["muhammad al luhaidan","mohamed al luhaidan","mohammed al luhaidan","luhaidan"]},
{name:"Yasser Al-Dossari",aliases:["yasser al dosari","yasser al dossari","yasser al dossary"]},
{name:"Abdul Rahman Al-Sudais",aliases:["abdul rahman al sudais","abdurrahman sudais","sudais"]},
{name:"Mishary Rashid Alafasy",aliases:["mishary rashid alafasy","mishari alafasy","mishary alafasy"]},
{name:"Maher Al-Muaiqly",aliases:["maher al muaiqly","maher al muaiqli","maher al muayqili"]},
{name:"Abdul Basit Abdus Samad",aliases:["abdul basit abdus samad","abdulbasit abdussamad","abdul basit"]},
{name:"Saad Al-Ghamdi",aliases:["saad al ghamdi","saad alghamdi"]}
];

const select=document.getElementById("sourate");
const audio=document.getElementById("audio");
let catalogue=[];

sourates.forEach((nom,i)=>{
 const option=document.createElement("option");
 option.value=i+1;
 option.textContent=(i+1)+" - "+nom;
 select.appendChild(option);
});

function normaliser(s){
 return (s||"").toLowerCase().normalize("NFD")
 .replace(/[\u0300-\u036f]/g,"")
 .replace(/[^a-z0-9]/g,"");
}

function correspond(nom,aliases){
 const n=normaliser(nom);
 return aliases.some(a=>{
  const x=normaliser(a);
  return n===x || (x.length>5 && n.includes(x));
 });
}

function afficherListe(){
 const zone=document.getElementById("listeReciteurs");
 zone.innerHTML="";
 reciteurs.forEach((r,i)=>{
  const ligne=document.createElement("div");
  ligne.className="reciter";
  const avatar=document.createElement("div");
  avatar.className="avatar";
  avatar.textContent=r.name.split(" ").map(x=>x[0]).slice(0,2).join("");
  const img=document.createElement("img");
  img.alt=r.name;
  img.hidden=true;
  const nom=document.createElement("span");
  nom.className="nom";
  nom.textContent=r.name;
  const bouton=document.createElement("button");
  bouton.textContent="Chargement";
  bouton.disabled=true;
  bouton.id="reciteur"+i;
  ligne.append(img,avatar,nom,bouton);
  zone.appendChild(ligne);
  photo(r.name,img,avatar);
 });
}

async function photo(nom,img,avatar){
 try{
  const url="https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch="+encodeURIComponent(nom+" Quran reciter")+"&gsrlimit=1&prop=pageimages&piprop=thumbnail&pithumbsize=150&format=json&origin=*";
  const r=await fetch(url);
  const d=await r.json();
  const p=Object.values(d.query?.pages||{})[0];
  if(p?.thumbnail?.source){
   img.src=p.thumbnail.source;
   img.onload=()=>{img.hidden=false;avatar.hidden=true};
  }
 }catch(e){}
}


async function chercherRecitant(requetes){
 for(const q of requetes){
  try{
   const url="https://api.mp3quran.net/v4/reciters?q="+encodeURIComponent(q);
   const response=await fetch(url);
   if(!response.ok)continue;
   const data=await response.json();
   const liste=data.data||[];
   if(liste.length)return liste[0];
  }catch(e){}
 }
 return null;
}

async function chargerReciteurs(){
 afficherListe();
 let nombre=0;

 const recherches=[
  ["Ali Jaber","Ali Jaber"],
  ["Mahmoud Khalil Al-Husary","Husary","Hussary","Mahmoud Husary"],
  ["Abdul Rahman Al-Matroud","Al Matroud","Matrood","Abdulrahman Matroud"],
  ["Muhammad Al-Luhaidan","Luhaidan","Al Luhaidan","Mohamed Luhaidan"],
  ["Yasser Al-Dossari","Yasser Al Dossari","Yasser Al Dosari","Yasser"],
  ["Abdul Rahman Al-Sudais","Sudais","Alsudaes"],
  ["Mishary Rashid Alafasy","Alafasy","Mishary","Al Afasy"],
  ["Maher Al-Muaiqly","Muaiqly","Muaiqli","Al Muaiqly"],
  ["Abdul Basit Abdus Samad","Abdul Basit","Abdulbasit","Abdus Samad"],
  ["Saad Al-Ghamdi","Saad Al Ghamdi","Saad Ghamdi"]
 ];

 await Promise.all(reciteurs.map(async(r,i)=>{
  const bouton=document.getElementById("reciteur"+i);
  bouton.textContent="Recherche...";
  bouton.disabled=true;

  try{
   const rec=await chercherRecitant(recherches[i]);
   if(!rec?.code)throw new Error("Récitant introuvable");

   const url="https://api.mp3quran.net/v4/recitations?reciter="+
    encodeURIComponent(rec.code)+"&all=true";

   const response=await fetch(url);
   if(!response.ok)throw new Error("Récitations indisponibles");

   const data=await response.json();
   const lectures=data.data||[];

   const lecture=lectures.find(x=>
    x.coverage?.surahs?.length &&
    x.audio?.base &&
    x.audio?.files?.original
   );

   if(!lecture)throw new Error("Audio introuvable");

   bouton.textContent="Choisir";
   bouton.disabled=false;
   bouton.onclick=()=>selectionner(r.name,lecture);
   nombre++;

  }catch(e){
   console.error("Erreur récitant "+r.name,e);
   bouton.textContent="Non disponible";
   bouton.disabled=true;
  }
 }));

 document.getElementById("etat").textContent=
  nombre+" récitateurs sur 10 trouvés.";
}

let choixAudio=null;
let numeroRequeteAudio=0;
let repetitionVerset=null;
let requeteHorairesVerset=0;

async function selectionner(nom,lecture){
 choixAudio={
  nom:nom,
  code:lecture.code,
  hasAyahTimings:lecture.has_ayah_timings,
  base:lecture.audio.base,
  fichier:lecture.audio.files.original,
  sourates:lecture.coverage.surahs
 };

 document.getElementById("nomReciteur").textContent=
  "Récitant : "+nom;

 await preparerAudio();
}

async function preparerAudio(){
 const requete=++numeroRequeteAudio;
 repetitionVerset=null;
 requeteHorairesVerset++;

 audio.pause();
 audio.removeAttribute("src");
 audio.load();

 if(!choixAudio)return;

 const numero=Number(select.value);

 if(!choixAudio.sourates.includes(numero)){
  document.getElementById("etatAudio").textContent=
   "Cette sourate n'est pas disponible avec ce récitant.";
  return;
 }

 try{
  document.getElementById("etatAudio").textContent=
   "Préparation de l'audio...";

  const nomFichier=choixAudio.fichier.replace(
   "{surah:03d}",
   String(numero).padStart(3,"0")
  );

  const lien=choixAudio.base+nomFichier;

  if(requete!==numeroRequeteAudio)return;

  audio.src=lien;
  audio.load();

  document.getElementById("etatAudio").textContent=
   "Audio prêt. Appuie sur Lecture.";

 }catch(e){
  if(requete!==numeroRequeteAudio)return;

  document.getElementById("etatAudio").textContent=
   "Erreur de préparation audio.";
 }
}


// Stockage local des traductions du Coran
function ouvrirBaseCoran(){
 return new Promise((resolve,reject)=>{
  const demande=indexedDB.open("noorAlQuranDB",1);
  demande.onupgradeneeded=()=>{
   const db=demande.result;
   if(!db.objectStoreNames.contains("traductions")){
    db.createObjectStore("traductions",{keyPath:"id"});
   }
  };
  demande.onsuccess=()=>resolve(demande.result);
  demande.onerror=()=>reject(demande.error);
 });
}

async function lireSourateEnCache(langue,numero){
 try{
  const db=await ouvrirBaseCoran();
  return await new Promise((resolve,reject)=>{
   const tx=db.transaction("traductions","readonly");
   const demande=tx.objectStore("traductions").get(langue+"-"+numero);
   demande.onsuccess=()=>resolve(demande.result||null);
   demande.onerror=()=>reject(demande.error);
  });
 }catch(e){
  console.warn("Lecture hors ligne indisponible :",e);
  return null;
 }
}

async function enregistrerSourateEnCache(langue,numero,versets,phonVersets){
 try{
  const db=await ouvrirBaseCoran();
  await new Promise((resolve,reject)=>{
   const tx=db.transaction("traductions","readwrite");
   tx.objectStore("traductions").put({
    id:langue+"-"+numero,
    langue,
    numero,
    versets,
    phonVersets:phonVersets||[]
   });
   tx.oncomplete=resolve;
   tx.onerror=()=>reject(tx.error);
  });
  db.close();
 }catch(e){
  console.warn("Enregistrement hors ligne impossible :",e);
 }
}


// Gestion des versets favoris
function lireFavoris(){
 try{
  return JSON.parse(localStorage.getItem("noorFavorisCoran")||"[]");
 }catch(e){
  return [];
 }
}

function basculerFavori(favori){
 const favoris=lireFavoris();
 const index=favoris.findIndex(x=>
  x.sourate===favori.sourate && x.verset===favori.verset
 );

 if(index>=0){
  favoris.splice(index,1);
 }else{
  favoris.push(favori);
 }

 localStorage.setItem("noorFavorisCoran",JSON.stringify(favoris));
 return index<0;
}

async function chargerSourate(){
 const numero=Number(select.value);
 const langue=document.getElementById("langue").value;
 const contenu=document.getElementById("contenu");
 contenu.innerHTML="<p>Chargement de la sourate...</p>";

 try{
  let versets=[];
  let phonVersets=[];
  let sourceHorsLigne=false;

  const cache=await lireSourateEnCache(langue,numero);

  if(cache && cache.versets && cache.versets.length){
   versets=cache.versets;
   phonVersets=cache.phonVersets||[];
   sourceHorsLigne=true;
  }else{
   const listeResponse=await fetch(
    "https://quranenc.com/api/v1/translations/list/"+langue+"?localization=fr"
   );
   if(!listeResponse.ok)throw new Error("Liste de traductions indisponible.");

   const listeData=await listeResponse.json();
   const traductions=listeData.translations||[];
   if(!traductions.length)throw new Error("Aucune traduction disponible.");

   const traduction=traductions.find(x=>
    (x.key||"").includes("simple") || (x.key||"").includes("sahih")
   )||traductions[0];

   const response=await fetch(
    "https://quranenc.com/api/v1/translation/sura/"+
    encodeURIComponent(traduction.key)+"/"+numero
   );
   if(!response.ok)throw new Error("Sourate introuvable.");

   const data=await response.json();
   versets=data.result||[];
   if(!versets.length)throw new Error("Aucun verset reçu.");

   try{
    const phonResponse=await fetch(
     "https://api.alquran.cloud/v1/surah/"+numero+"/en.transliteration"
    );
    if(phonResponse.ok){
     const phonData=await phonResponse.json();
     phonVersets=phonData.data?.ayahs||[];
    }
   }catch(e){
    console.warn("Phonétique indisponible :",e);
   }

   await enregistrerSourateEnCache(langue,numero,versets,phonVersets);
  }

  contenu.innerHTML="";
  const titre=document.createElement("h2");
  titre.textContent=numero+". "+sourates[numero-1];
  contenu.appendChild(titre);

  if(sourceHorsLigne){
   const info=document.createElement("p");
   info.className="info";
   info.textContent="Sourate chargée depuis le stockage hors ligne.";
   contenu.appendChild(info);
  }

  versets.forEach((v,i)=>{
   const bloc=document.createElement("div");
   bloc.className="ayah";
   const ar=document.createElement("div");
   ar.className="arabic";
   ar.textContent=v.arabic_text||"";
   const ph=document.createElement("p");
   ph.className="phonetic";
   ph.textContent=phonVersets[i]?.text||"Phonétique indisponible";

   const tr=document.createElement("p");
   tr.className="translation";
   tr.textContent=v.translation||"";
   const n=document.createElement("small");
   n.textContent="Verset "+v.aya;
   const commandes=document.createElement("div");
   commandes.className="commandes-repetition";

   const boutonFavori=document.createElement("button");
   boutonFavori.type="button";
   const sourateFavori=numero;
   const numeroVerset=Number(v.aya);
   const favoriExiste=()=>{
    return lireFavoris().some(x=>
     x.sourate===sourateFavori && x.verset===numeroVerset
    );
   };
   boutonFavori.textContent=favoriExiste()?"⭐ Retirer des favoris":"☆ Ajouter aux favoris";
   boutonFavori.addEventListener("click",()=>{
    const ajoute=basculerFavori({
     sourate:sourateFavori,
     nom:sourates[sourateFavori-1],
     verset:numeroVerset,
     arabe:v.arabic_text||"",
     traduction:v.translation||"",
     langue:langue
    });
    boutonFavori.textContent=ajoute?"⭐ Retirer des favoris":"☆ Ajouter aux favoris";
   });

   const repetitions=document.createElement("select");
   [2,3,5,10].forEach(nombre=>{
    const option=document.createElement("option");
    option.value=nombre;
    option.textContent=nombre+" répétitions";
    repetitions.appendChild(option);
   });

   const boutonRepeter=document.createElement("button");
   boutonRepeter.type="button";
   boutonRepeter.textContent="🔁 Répéter";

   boutonRepeter.addEventListener("click",async()=>{
    const nombre=Number(repetitions.value);
    const etat=document.getElementById("etatAudio");

    if(!choixAudio){
     etat.textContent="Choisis d'abord un récitant.";
     return;
    }

    const requete=++requeteHorairesVerset;
    repetitionVerset=null;

    try{
     const numero=Number(select.value);
     const codeUrl=choixAudio.code.split("/").map(encodeURIComponent).join("/");
     const url="https://api.mp3quran.net/v4/recitations/"+
      codeUrl+"/surahs/"+numero+"/ayah-timings";

     etat.textContent="Recherche des horaires du verset...";
     const reponse=await fetch(url);
     if(!reponse.ok)throw new Error("Horaires indisponibles.");

     const resultat=await reponse.json();
     if(requete!==requeteHorairesVerset)return;

     const horaires=resultat.data?.ayahs?.find(
      x=>Number(x[0])===Number(v.aya)
     );

     if(!horaires)throw new Error("Horaires de ce verset introuvables.");

     if(audio.readyState<1){
      await new Promise((resolve,reject)=>{
       audio.addEventListener("loadedmetadata",resolve,{once:true});
       audio.addEventListener("error",reject,{once:true});
      });
     }

     if(requete!==requeteHorairesVerset)return;

     repetitionVerset={
      debut:horaires[1]/1000,
      fin:horaires[2]/1000,
      restantes:nombre,
      aya:Number(v.aya)
     };

     audio.currentTime=repetitionVerset.debut;
     await audio.play();

     etat.textContent="Lecture du verset "+v.aya+" : "+nombre+" répétitions.";
    }catch(e){
     if(requete!==requeteHorairesVerset)return;
     repetitionVerset=null;
     etat.textContent="Répétition indisponible pour cette récitation ou cette sourate.";
    }
   });

   commandes.append(boutonFavori,repetitions,boutonRepeter);
   bloc.append(ar,ph,tr,n,commandes);
   contenu.appendChild(bloc);
  });

  const historique=JSON.parse(
   localStorage.getItem("noorHistoriqueLectures")||"[]"
  );
  const dateLecture=new Date().toLocaleDateString("fr-CA");
  const nomSourate=numero+" - "+sourates[numero-1];

  if(!historique.some(x=>
   x.sourate===nomSourate && x.date===dateLecture
  )){
   historique.push({sourate:nomSourate,date:dateLecture});
   localStorage.setItem("noorHistoriqueLectures",JSON.stringify(historique));
  }

 }catch(e){
  contenu.innerHTML="<p class='info'>Traduction indisponible. Connecte-toi à Internet pour télécharger cette sourate une première fois.</p>";
  console.error(e);
 }
}

audio.addEventListener("ended", async () => {
 const numero = Number(select.value);

 if (numero >= 114) {
  document.getElementById("etatAudio").textContent =
   "Fin du Coran.";
  return;
 }

 select.value = String(numero + 1);

 await preparerAudio();

 try {
  await audio.play();
 } catch (e) {
  document.getElementById("etatAudio").textContent =
   "Sourate suivante prête. Appuie sur Lecture.";
 }
});


const barreAudio=document.getElementById("barreAudio");
const tempsEcoule=document.getElementById("tempsEcoule");
const tempsTotal=document.getElementById("tempsTotal");
const lectureAudio=document.getElementById("lectureAudio");

function formatTemps(t){
 if(!Number.isFinite(t))return "0:00";
 const m=Math.floor(t/60);
 const sec=Math.floor(t%60);
 return m+":"+String(sec).padStart(2,"0");
}

audio.addEventListener("loadedmetadata",()=>{
 tempsTotal.textContent=formatTemps(audio.duration);
 barreAudio.value=0;
});

audio.addEventListener("timeupdate",()=>{
 if(!Number.isFinite(audio.duration))return;
 tempsEcoule.textContent=formatTemps(audio.currentTime);
 tempsTotal.textContent=formatTemps(audio.duration);
 barreAudio.value=(audio.currentTime/audio.duration)*100;
});

audio.addEventListener("timeupdate",()=>{
 const repetition=repetitionVerset;
 if(!repetition || audio.paused)return;

 if(audio.currentTime>=repetition.fin){
  repetition.restantes--;

  if(repetition.restantes>0){
   audio.currentTime=repetition.debut;
  }else{
   repetitionVerset=null;
   document.getElementById("etatAudio").textContent=
    "Répétition du verset "+repetition.aya+" terminée.";
  }
 }
});

barreAudio.addEventListener("input",()=>{
 if(Number.isFinite(audio.duration)){
  audio.currentTime=Number(barreAudio.value)*audio.duration/100;
 }
});

lectureAudio.addEventListener("click",async()=>{
 if(audio.paused){
  try{
   await audio.play();
  }catch(e){
   document.getElementById("etatAudio").textContent=
    "Lecture impossible. Vérifie la connexion.";
  }
 }else{
  audio.pause();
 }
});

audio.addEventListener("play",()=>{
 lectureAudio.textContent="⏸";
});

audio.addEventListener("pause",()=>{
 lectureAudio.textContent="▶";
});

document.getElementById("precedentAudio").addEventListener("click",async()=>{
 const numero=Number(select.value);
 if(numero<=1)return;
 select.value=String(numero-1);
 await preparerAudio();
 try{
  await audio.play();
 }catch(e){
  document.getElementById("etatAudio").textContent=
   "Sourate précédente prête. Appuie sur Lecture.";
 }
});

document.getElementById("suivantAudio").addEventListener("click",async()=>{
 const numero=Number(select.value);
 if(numero>=114)return;
 select.value=String(numero+1);
 await preparerAudio();
 try{
  await audio.play();
 }catch(e){
  document.getElementById("etatAudio").textContent=
   "Sourate suivante prête. Appuie sur Lecture.";
 }
});

select.addEventListener("change",preparerAudio);
document.getElementById("afficher").addEventListener("click",chargerSourate);

document.getElementById("telechargerSourate").addEventListener("click",async()=>{
 const etat=document.getElementById("etatTelechargement");
 const numero=Number(select.value);
 const langue=document.getElementById("langue").value;
 etat.textContent="Vérification du téléchargement...";

 const cache=await lireSourateEnCache(langue,numero);
 if(cache && cache.versets && cache.versets.length){
  etat.textContent="✅ Cette sourate est déjà enregistrée pour une lecture hors ligne.";
  return;
 }

 etat.textContent="Téléchargement en cours...";
 await chargerSourate();

 const resultat=await lireSourateEnCache(langue,numero);
 etat.textContent=resultat && resultat.versets?.length
  ?"✅ Sourate enregistrée pour une lecture hors ligne."
  :"❌ Téléchargement impossible. Vérifie ta connexion Internet.";
});

document.getElementById("langue").addEventListener("change",chargerSourate);

audio.addEventListener("error",()=>{
 document.getElementById("etatAudio").textContent=
 "Impossible de lire cet audio. Vérifie la connexion ou choisis un autre récitant.";
});

chargerReciteurs();
chargerSourate();
