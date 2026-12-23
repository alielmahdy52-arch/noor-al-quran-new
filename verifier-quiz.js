
const questionsQuiz=[
{q:"Quelle lettre se prononce Ba ?",r:["ب","ت","ث"],c:0,n:"La lettre ب est Ba."},
{q:"Quelle voyelle donne le son I ?",r:["Fatha","Kasra","Damma"],c:1,n:"La Kasra donne le son I."},
{q:"Quelle lettre se prononce Mim ?",r:["ن","م","ل"],c:1,n:"La lettre م est Mim."},
{q:"Que signifie le Soukoun ?",r:["Une voyelle","Une absence de voyelle courte","Une lettre doublée"],c:1,n:"Le Soukoun indique l'absence de voyelle courte."},
{q:"Quelle voyelle donne le son OU ?",r:["Damma","Kasra","Fatha"],c:0,n:"La Damma donne le son OU."},
{q:"Que signifie la Shadda ?",r:["Une lettre doublée","Une voyelle longue","Une pause"],c:0,n:"La Shadda indique le doublement de la consonne."},
{q:"Quelle lettre se prononce Qaf ?",r:["ف","ق","ك"],c:1,n:"La lettre ق est Qaf."},
{q:"Combien y a-t-il de lettres dans l'alphabet arabe ?",r:["26","28","30"],c:1,n:"L'alphabet arabe comporte 28 lettres."}
];
let questionsActuelles=[],positionQuiz=0,scoreQuiz=0;
function demarrerQuiz(niveau){
 let liste=questionsQuiz.filter((q,i)=>niveau==="facile"?i<4:niveau==="difficile"?i>=4: true);
 questionsActuelles=liste.sort(()=>Math.random()-.5);
 positionQuiz=0;scoreQuiz=0;
 document.getElementById("resultatQuiz").textContent="";
 afficherQuestionQuiz();
}
function afficherQuestionQuiz(){
 const zone=document.getElementById("questionQuiz");
 const reponses=document.getElementById("reponsesQuiz");
 reponses.innerHTML="";
 if(positionQuiz>=questionsActuelles.length){
 zone.textContent="Quiz terminé !";
 document.getElementById("resultatQuiz").textContent="Ton score : "+scoreQuiz+"/"+questionsActuelles.length;
 return;
 }
 const q=questionsActuelles[positionQuiz];
 zone.textContent=(positionQuiz+1)+"/"+questionsActuelles.length+" — "+q.q;
 q.r.forEach((rep,i)=>{
  const b=document.createElement("button");
  b.textContent=rep;
  b.onclick=()=>{
   if(b.disabled)return;
   [...reponses.children].forEach(x=>x.disabled=true);
   if(i===q.c)scoreQuiz++;
   document.getElementById("resultatQuiz").textContent=(i===q.c?"✅ Bonne réponse. ":"❌ Pas tout à fait. ")+q.n;
   const suite=document.createElement("button");
   suite.textContent="Question suivante →";
   suite.onclick=()=>{positionQuiz++;afficherQuestionQuiz()};
   reponses.appendChild(suite);
  };
  reponses.appendChild(b);
 });
}


function ecouterArabe(texte){
 if(!("speechSynthesis" in window)){
  alert("La lecture audio n'est pas disponible sur ce navigateur.");
  return;
 }
 speechSynthesis.cancel();
 const parole = new SpeechSynthesisUtterance(texte);
 parole.lang = "ar-SA";
 parole.rate = 0.75;
 speechSynthesis.speak(parole);
}
document.querySelectorAll(".arabe, .exemple").forEach(element => {
 const texte = element.innerText.split("—")[0].trim();
 const bouton = document.createElement("button");
 bouton.className = "bouton-audio";
 bouton.textContent = "🔊 Écouter";
 bouton.type = "button";
 bouton.onclick = () => ecouterArabe(texte);
 element.insertAdjacentElement("afterend", bouton);
});
