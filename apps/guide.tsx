import React,{useRef,useState} from 'react'
const lessons:Record<string,string[]>={
 train:['Izaberi nivo i dnevnu misiju ili trening.|Choose a level, then daily play or practice.','Četiri zadatka daju podatke za sef. Zapiši ih redom.|Four tasks provide clues for the vault. Keep them in order.','Pomoć košta 50 bodova, a greška 10. Sat kreće na start.|Hints cost 50 points and mistakes cost 10. The clock starts when you play.'],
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
 duel:['Prijavite se i izaberite nivo na početnoj.|Sign in and select a level on the home page.','Kreiraj duel i pošalji link protivniku.|Create a duel and send the link to your opponent.','Isti zadaci, odvojeni satovi. Viši rezultat pobjeđuje, zatim kraće vrijeme.|Same puzzles, separate clocks. Highest score wins, then fastest time.']
}
export function Guide({page,en}:{page:string,en:boolean}){
 const sheet=useRef<HTMLDialogElement>(null),[step,S]=useState(0)
 const data=lessons[page]
 if(!data)return null
 return <><button className="guideKey" aria-haspopup="dialog" onClick={()=>{S(0);sheet.current?.showModal()}}>ⓘ　{en?'How to play':'Kako se igra?'}</button>
 <dialog ref={sheet} className="guideSheet" aria-label={en?'How to play':'Kako se igra?'}>
 <button className="dismissHelp" aria-label={en?'Close':'Zatvori'} onClick={()=>sheet.current?.close()}>×</button>
 <small>ENIGMA　/　{step+1} · 3</small><progress max={3} value={step+1}/>
 <p aria-live="polite">{data[step].split('|')[+en]}</p>
 <footer>{step>0&&<button onClick={()=>S(step-1)}>← {en?'Back':'Nazad'}</button>}
 <button onClick={()=>step<2?S(step+1):sheet.current?.close()}>{step===2?(en?'Got it':'Razumijem'):(en?'Next →':'Dalje →')}</button></footer>
 </dialog></>
}
