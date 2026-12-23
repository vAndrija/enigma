import {Effects,feedback} from './feedback'
import React,{useRef,useState} from 'react'
const lessons:Record<string,string[]>={
 arcade:['Odaberi jednu od pet zbirki i otvori igru.|Pick one of five collections and a game.','Na mreži dodirni polja, a na karticama obrati pažnju na redoslijed. Ponovi dodir da poništiš izbor.|Tap squares or cards. Watch the order. Tap again to deselect.','Provjeri odgovor za sljedeći nivo. Pomoć je besplatna.|Check your answer to advance. Hints are free.'],
 train:['Izaberi nivo i dnevnu misiju ili trening.|Choose a level, then daily play or practice.','Četiri zadatka daju podatke za sef. Zapiši ih redom.|Four tasks provide clues for the vault. Keep them in order.','Pomoć košta 50 bodova, a greška 10. Brzina donosi do 500 dodatnih bodova.|Hints cost 50 points and mistakes cost 10. Speed earns up to 500 extra points.'],
 studio:['Izaberi fasciklu i otvori dokumente.|Choose a folder and inspect the documents.','Zakači važne dokaze na tablu. Uporedi vrijeme i iskaze.|Pin useful evidence. Cross-check times and testimonies.','Popuni izvještaj ili namjesti cifre na sefu.|File your report or set the safe dials.'],
 month:['Otvori današnji datum ili raniji neriješen dan.|Open today or any earlier unsolved day.','Riješi zadatak da sačuvaš dio priče u dosijeu.|Solve the puzzle to save the story fragment.','Posljednjeg dana poveži sve dokaze i predaj izvještaj.|On the last day combine all the evidence and file the report.'],
 night:['Počni na broju 1. Prevlači vodoravno ili uspravno.|Start at 1. Drag horizontally or vertically.','Prođi kroz brojeve po redu i koristi svako polje jednom.|Visit numbered stops in order and use every cell once.','Dodirni ranije polje da se vratiš. Završetak mora biti na 25. potezu.|Tap a visited cell to rewind. Reach the terminal on cell 25.'],
 sprint:['Tek na start počinje odbrojavanje od 60 sekundi.|Start the clock for a 60-second round.','Jedna karta ima drugačiju cifru. Dodirni je.|Tap the ticket with a different digit.','Pogodak donosi bod, greška ga oduzima. Podijeli rezultat.|Gain one point for each hit and lose one per error. Share your score.'],
 escape:['Pregledaj predmete u prostoriji.|Inspect objects in the room.','Uporedi parove simbola i njihove zbirove.|Compare symbol pairs and their totals.','Poredaj cifre prema prikazanom redoslijedu.|Arrange the digits in the indicated order.'],
 duo:['Pošalji poziv drugom igraču na drugi uređaj.|Invite a second player on another device.','Za svaki kanal pomnožite impuls i brzinu pa dodajte pomak.|For each channel multiply pulse by speed and add the offset.','Zadržite zadnju cifru po kanalu i oboje unesite rezultat.|Keep each last digit and both enter the result.'],
 party:['Prijavite se i okupite 4 do 8 igrača.|Sign in and gather 4–8 players.','Pogledaj svoju ulogu nasamo. Razgovarajte o lokaciji bez otkrivanja imena mjesta.|Check your role privately. Discuss the location without naming it.','Glasajte jednom. Stroga većina mora pronaći sabotera.|Vote once. A strict majority must find the saboteur.'],
 relay:['Prijavi se i priključi zajedničkoj istrazi.|Sign in and join the shared case.','Riješi do tri zadatka po krugu.|Solve up to three puzzles per round.','Zajedno otkrijte devet fragmenata u 72 sata.|Recover nine fragments together within 72 hours.'],
 lab:['Izaberi jednu od šest vježbi.|Choose one of six drills.','Pročitaj pravila odabrane vježbe i pokreni nivo.|Read the drill instructions and start a level.','Svaki prolaz otključava teži nivo. Rekord ostaje na uređaju.|Win to unlock a harder level. Records stay on this device.'],
 cup:['Prijavi se prije početka. Imaš jedan pokušaj sedmično.|Sign in first. You have one entry per week.','Od starta vrijeme teče i tokom pauze.|Once started, time includes breaks.','Pobjednika određuju bodovi pa vrijeme. Novi krug je u ponedjeljak.|Score wins, then time. A new round starts on Monday.'],
 news:['Otvori slučaj i pročitaj pitanje.|Open a case and read the question.','Uporedi četiri traga sa svakim osumnjičenim.|Check all four clues against each suspect.','Odaberi odgovor da vidiš obrazloženje.|Choose the correct answer to see the explanation.'],
 duel:['Prijavite se i izaberite nivo prije duela.|Sign in and choose a level before starting.','Kreiraj duel i pošalji link protivniku.|Create a duel and send the link to your opponent.','Isti zadaci, odvojeni satovi. Viši rezultat pobjeđuje, zatim kraće vrijeme.|Same puzzles, separate clocks. Highest score wins, then fastest time.']
}
const examples:Record<string,[string,string[],number,string]>={
 arcade:['Legenda: ★ = A, ● = B. Šta piše ★ ● ★?|Legend: ★ = A, ● = B. Read ★ ● ★.',['BAA','ABA','ABB'],1,'Zvijezda na oba kraja označava A.|The stars at both ends mean A.'],
 train:['Nastavi niz 3, 6, 12, …|Complete 3, 6, 12, …',['15','18','24'],2,'Svaki broj je dvostruko veći.|Each number doubles.'],
 studio:['Kamera žuri 7 minuta i prikazuje 22:15. Stvarno vrijeme?|A camera runs 7 minutes fast and shows 22:15. Real time?',['22:08','22:15','22:22'],0,'Oduzmi sedam minuta sa snimka.|Subtract seven minutes from the footage.'],
 month:['Primalac je Iva, Teo ili Luka. Iva i Luka su isključeni. Ko ostaje?|The recipient is Iva, Teo or Luka. Iva and Luka are ruled out. Who remains?',['Iva','Teo','Luka'],1,'Uporedi zapise i isključi nemoguće opcije.|Compare the records and eliminate impossible options.'],
 night:['Na mreži 3 × 3 kreni iz gornjeg lijevog ugla. Koji je dozvoljen prvi korak?|From the top left corner of a 3 × 3 grid, which first move is legal?',['↘','→','↖'],1,'Bez dijagonala i bez izlaska sa table.|No diagonals or leaving the board.'],
 sprint:['Koja karta se razlikuje?|Which ticket is different?',['6348','6384','6348'],1,'Pogledaj posljednje dvije cifre.|Check the last two digits.'],
 escape:['Ako je ● + ● = 8, a ● + ▲ = 11, koliko je ▲?|If ● + ● = 8 and ● + ▲ = 11, what is ▲?',['4','6','7'],2,'Krug vrijedi 4, pa je trougao 11 − 4.|The circle is 4, so the triangle is 11 − 4.'],
 duo:['Impuls 4, brzina 3, pomak 5. Koja je cifra kanala?|Pulse 4, speed 3, offset 5. Which digit?',['7','5','2'],0,'4 × 3 + 5 = 17. Zadrži 7.|4 × 3 + 5 = 17. Keep 7.'],
 party:['Koliko je glasova najmanje potrebno za strogu većinu od 6 igrača?|How many votes form a strict majority of 6?',['2','3','4'],2,'Treba više od polovine glasova.|You need more than half the votes.'],
 relay:['Imamo 7 od 9 fragmenata. Koliko nedostaje?|We have 7 of 9 fragments. How many are missing?',['1','2','3'],1,'Zbir doprinosa svih igrača otključava poruku.|Everyone’s contributions unlock the message.'],
 lab:['Svici su sletjeli na četiri lista i nestali. Šta je važno zapamtiti?|Fireflies landed on four leaves and vanished. What matters?',['Boju neba|Sky colour','Položaj listova sa svicima|Which leaves had fireflies','Redoslijed slijetanja|Landing order'],1,'Dodirni iste listove bilo kojim redom.|Tap the same leaves in any order.'],
 cup:['Isti broj bodova. Koje vrijeme pobjeđuje?|Same score. Which time wins?',['02:10','02:03','02:08'],1,'Kod jednakih bodova pobjeđuje kraće vrijeme.|With equal points, the fastest wins.'],
 news:['Samo jedna osoba je ušla u 19:00. Iva je ušla u 18:55, Vuk poslije 19:00. Ko ostaje?|Only one entered at 19:00. Iva came at 18:55, Vuk after 19:00. Who remains?',['Iva','Vuk','Ana'],2,'Oba druga vremena isključuju se.|Both other times are excluded.'],
 duel:['Prije bonusa za brzinu imaš 1.000 bodova, jedan trag i dvije greške. Koliko ostaje?|Before the time bonus, 1,000 points, one hint and two mistakes. How many remain?',['930','940','980'],0,'1.000 − 50 − 10 − 10 = 930.|1,000 − 50 − 10 − 10 = 930.']
}
function Demo({en,page}:{en:boolean,page:string}){
 const [question,choices,answer,why]=examples[page]
 const [choice,C]=useState(-1)
 return <div className="demo"><small>{en?'TRY IT · NO POINTS':'PROBA · BEZ BODOVA'}</small><p>{question.split('|')[+en]}</p>
 <div>{choices.map((v,i)=><button key={i} aria-pressed={choice===i} onClick={()=>{C(i);feedback(i===answer?'good':'bad')}}>{v.split('|')[+en]||v}</button>)}</div>
 <output aria-live="polite">{choice<0?'':choice===answer?'✓ '+why.split('|')[+en]:en?'Try again.':'Pokušaj ponovo.'}</output></div>
}
export function Guide({page,en}:{page:string,en:boolean}){
 const sheet=useRef<HTMLDialogElement>(null),[step,S]=useState(0)
 const data=lessons[page]
 if(!data)return null
 return <><div className="playTools"><Effects en={en}/><button className="guideKey" aria-haspopup="dialog" onClick={()=>{S(0);sheet.current?.showModal()}}>ⓘ　{en?'How to play':'Kako se igra?'}</button></div>
 <dialog ref={sheet} className="guideSheet" onClose={()=>S(0)} aria-label={en?'How to play':'Kako se igra?'}>
 <button className="dismissHelp" aria-label={en?'Close':'Zatvori'} onClick={()=>sheet.current?.close()}>×</button>
 <small>ENIGMA　/　{step+1} · 3</small><progress max={3} value={step+1}/>
 <p aria-live="polite">{data[step].split('|')[+en]}</p>
 {step===2&&<Demo page={page} en={en}/>}
 <footer>{step>0&&<button onClick={()=>S(step-1)}>← {en?'Back':'Nazad'}</button>}
 <button onClick={()=>step<2?S(step+1):sheet.current?.close()}>{step===2?(en?'Got it':'Razumijem'):(en?'Next →':'Dalje →')}</button></footer>
 </dialog></>
}
