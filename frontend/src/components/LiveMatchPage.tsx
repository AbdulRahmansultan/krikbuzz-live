
// import { useState } from "react";

// type Tab = "Commentary" | "Scorecard" | "Info";
// type Filter = "All" | "Wickets" | "Boundaries";

// const batters = [
//   {
//     name: "Arjun Mehta",
//     runs: 68,
//     balls: 42,
//     fours: 5,
//     sixes: 3,
//     strikeRate: 161.9,
//     active: true,
//   },
//   {
//     name: "Rohan Patel",
//     runs: 31,
//     balls: 19,
//     fours: 2,
//     sixes: 1,
//     strikeRate: 163.2,
//     active: false,
//   },
// ];

// const commentary = [
//   {
//     over: "16.2",
//     player: "Arjun Mehta",
//     text: "Beautifully timed! Arjun finds the gap and collects four runs.",
//     type: "boundary",
//     runs: "4",
//   },
//   {
//     over: "16.1",
//     player: "Arjun Mehta",
//     text: "A quick single to start the over.",
//     type: "normal",
//     runs: "1",
//   },
//   {
//     over: "15.6",
//     player: "Rohan Patel",
//     text: "SIX! Rohan launches it over long-on. Massive hit!",
//     type: "boundary",
//     runs: "6",
//   },
//   {
//     over: "15.5",
//     player: "Rohan Patel",
//     text: "The batter is beaten! Excellent delivery.",
//     type: "normal",
//     runs: "0",
//   },
//   {
//     over: "15.4",
//     player: "Arjun Mehta",
//     text: "OUT! A sharp catch in the deep. The partnership ends.",
//     type: "wicket",
//     runs: "W",
//   },
// ];

// const overBalls = ["1", "4", "0", "W", "2", "6"];

// const otherMatches = [
//   {
//     team1: "ENG",
//     team2: "SA",
//     score: "142/3",
//     overs: "15.4",
//     status: "LIVE",
//   },
//   {
//     team1: "PAK",
//     team2: "NZ",
//     score: "98/2",
//     overs: "11.2",
//     status: "LIVE",
//   },
// ];

// function InitialAvatar({ name }: { name: string }) {
//   const initials = name
//     .split(" ")
//     .map((part) => part[0])
//     .join("")
//     .slice(0, 2);

//   return (
//     <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[#c6f432]/20 bg-[#c6f432]/10 text-sm font-extrabold text-[#c6f432]">
//       {initials}
//     </div>
//   );
// }

// function SectionCard({
//   title,
//   children,
//   className = "",
// }: {
//   title?: string;
//   children: React.ReactNode;
//   className?: string;
// }) {
//   return (
//     <section
//       className={`rounded-[20px] border border-white/5 bg-[#171a2b] p-4 md:p-5 ${className}`}
//     >
//       {title && (
//         <h2 className="mb-4 text-base font-bold text-white">
//           {title}
//         </h2>
//       )}
//       {children}
//     </section>
//   );
// }

// function ScoreHeader() {
//   return (
//     <section className="overflow-hidden rounded-[20px] border border-white/5 bg-[#171a2b] p-5 md:p-7">
//       <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
//         <div>
//           <p className="text-xs font-semibold tracking-widest text-[#a8b3c5]">
//             T20 INTERNATIONAL · 2ND INNINGS
//           </p>
//           <p className="mt-1 text-sm text-[#a8b3c5]">
//             Narendra Modi Stadium, Ahmedabad
//           </p>
//         </div>

//         <span className="inline-flex items-center gap-2 rounded-full bg-red-400/10 px-3 py-1.5 text-xs font-bold text-[#ff8f8f]">
//           <span className="h-2 w-2 animate-pulse rounded-full bg-[#ff8f8f]" />
//           LIVE
//         </span>
//       </div>

//       <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3">
//         <div>
//           <div className="mb-2 flex items-center gap-2">
//             <span className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-500/15 text-xs font-black text-blue-300">
//               IND
//             </span>
//             <span className="font-bold text-white">India</span>
//           </div>
//           <p className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
//             156<span className="text-[#a8b3c5]">/4</span>
//           </p>
//           <p className="mt-1 text-sm text-[#a8b3c5]">16.2 overs</p>
//         </div>

//         <span className="text-sm font-bold text-[#a8b3c5]">VS</span>

//         <div className="text-right">
//           <div className="mb-2 flex items-center justify-end gap-2">
//             <span className="font-bold text-white">Australia</span>
//             <span className="flex h-9 w-9 items-center justify-center rounded-full bg-yellow-500/15 text-xs font-black text-yellow-300">
//               AUS
//             </span>
//           </div>
//           <p className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
//             192<span className="text-[#a8b3c5]">/6</span>
//           </p>
//           <p className="mt-1 text-sm text-[#a8b3c5]">20 overs</p>
//         </div>
//       </div>

//       <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/10 pt-5 sm:grid-cols-3">
//         <div>
//           <p className="text-xs text-[#a8b3c5]">Current run rate</p>
//           <p className="mt-1 text-xl font-bold text-white">9.55</p>
//         </div>
//         <div>
//           <p className="text-xs text-[#a8b3c5]">Required run rate</p>
//           <p className="mt-1 text-xl font-bold text-white">10.09</p>
//         </div>
//         <div className="col-span-2 sm:col-span-1">
//           <p className="text-xs text-[#a8b3c5]">Target</p>
//           <p className="mt-1 text-xl font-bold text-[#c6f432]">
//             Need 37 from 22
//           </p>
//         </div>
//       </div>
//     </section>
//   );
// }

// function PlayerCard({
//   name,
//   runs,
//   balls,
//   fours,
//   sixes,
//   strikeRate,
//   active,
// }: (typeof batters)[number]) {
//   return (
//     <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-white/5 bg-[#0b0d17] p-3">
//       <InitialAvatar name={name} />

//       <div className="min-w-0 flex-1">
//         <div className="flex flex-wrap items-center gap-2">
//           <p className="truncate text-sm font-bold text-white">{name}</p>
//           {active && (
//             <span className="rounded-full bg-[#c6f432]/10 px-2 py-0.5 text-[10px] font-bold text-[#c6f432]">
//               STRIKING
//             </span>
//           )}
//         </div>
//         <p className="mt-1 text-xs text-[#a8b3c5]">
//           {balls} balls · {fours} fours · {sixes} sixes
//         </p>
//       </div>

//       <div className="shrink-0 text-right">
//         <p className="text-xl font-extrabold text-white">
//           {runs}{active ? "*" : ""}
//         </p>
//         <p className="text-[11px] text-[#a8b3c5]">SR {strikeRate}</p>
//       </div>
//     </div>
//   );
// }

// function CurrentOver() {
//   return (
//     <SectionCard title="This over">
//       <div className="flex flex-wrap items-center gap-2">
//         {overBalls.map((ball, index) => {
//           const highlight = ball === "4" || ball === "6";
//           const wicket = ball === "W";

//           return (
//             <div
//               key={`${ball}-${index}`}
//               aria-label={`Ball ${index + 1}: ${ball}`}
//               className={`flex h-10 w-10 items-center justify-center rounded-full text-sm font-extrabold ${
//                 wicket
//                   ? "bg-red-400 text-[#0b0d17]"
//                   : highlight
//                     ? "bg-[#c6f432] text-[#0b0d17]"
//                     : "bg-[#292e43] text-white"
//               }`}
//             >
//               {ball}
//             </div>
//           );
//         })}
//         <span className="ml-1 text-xs text-[#a8b3c5]">13 runs</span>
//       </div>
//     </SectionCard>
//   );
// }

// function CommentaryList({
//   filter,
// }: {
//   filter: Filter;
// }) {
//   const filtered = commentary.filter((item) => {
//     if (filter === "Wickets") return item.type === "wicket";
//     if (filter === "Boundaries") return item.type === "boundary";
//     return true;
//   });

//   return (
//     <div className="space-y-4">
//       {filtered.map((item) => (
//         <article
//           key={item.over}
//           className="flex gap-3 border-b border-white/5 pb-4 last:border-0 last:pb-0"
//         >
//           <div className="flex w-12 shrink-0 flex-col items-center gap-1">
//             <span className="text-xs font-bold text-[#a8b3c5]">
//               {item.over}
//             </span>
//             <span
//               className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold ${
//                 item.type === "wicket"
//                   ? "bg-red-400/15 text-red-400"
//                   : item.type === "boundary"
//                     ? "bg-[#c6f432]/15 text-[#c6f432]"
//                     : "bg-white/5 text-white"
//               }`}
//             >
//               {item.runs}
//             </span>
//           </div>

//           <div>
//             <p className="text-sm font-semibold text-white">{item.player}</p>
//             <p className="mt-1 text-sm leading-6 text-[#a8b3c5]">
//               {item.text}
//             </p>
//           </div>
//         </article>
//       ))}

//       {filtered.length === 0 && (
//         <p className="py-6 text-center text-sm text-[#a8b3c5]">
//           No events in this category yet.
//         </p>
//       )}
//     </div>
//   );
// }

// function RunRateChart() {
//   const points = "0,95 42,84 84,88 126,62 168,68 210,48 252,53 294,26 336,34";

//   return (
//     <SectionCard title="Run rate">
//       <div className="mb-4 flex items-center justify-between">
//         <div>
//           <p className="text-xs text-[#a8b3c5]">Current</p>
//           <p className="text-2xl font-extrabold text-white">9.55</p>
//         </div>
//         <div className="text-right">
//           <p className="text-xs text-[#a8b3c5]">Required</p>
//           <p className="text-2xl font-extrabold text-[#c6f432]">10.09</p>
//         </div>
//       </div>

//       <svg
//         viewBox="0 0 336 115"
//         role="img"
//         aria-label="Illustrative run rate trend chart"
//         className="h-32 w-full overflow-visible"
//       >
//         {[25, 55, 85].map((y) => (
//           <line
//             key={y}
//             x1="0"
//             x2="336"
//             y1={y}
//             y2={y}
//             stroke="#34384c"
//             strokeDasharray="4 5"
//           />
//         ))}
//         <polyline
//           points={points}
//           fill="none"
//           stroke="#c6f432"
//           strokeWidth="3"
//           strokeLinecap="round"
//           strokeLinejoin="round"
//         />
//         <circle cx="336" cy="34" r="4" fill="#c6f432" />
//       </svg>

//       <div className="flex justify-between text-[10px] text-[#a8b3c5]">
//         <span>11 overs</span>
//         <span>14 overs</span>
//         <span>16 overs</span>
//       </div>
//     </SectionCard>
//   );
// }

// function PartnershipCard() {
//   return (
//     <SectionCard title="Current partnership">
//       <div className="mb-4 flex items-end justify-between">
//         <div>
//           <p className="text-3xl font-extrabold text-[#c6f432]">64</p>
//           <p className="mt-1 text-xs text-[#a8b3c5]">Runs together</p>
//         </div>
//         <div className="text-right">
//           <p className="text-xl font-bold text-white">38</p>
//           <p className="text-xs text-[#a8b3c5]">Balls faced</p>
//         </div>
//       </div>

//       <div className="h-2 overflow-hidden rounded-full bg-[#292e43]">
//         <div className="h-full w-[68%] rounded-full bg-[#c6f432]" />
//       </div>

//       <div className="mt-3 flex justify-between text-xs text-[#a8b3c5]">
//         <span>Arjun 39</span>
//         <span>Rohan 25</span>
//       </div>
//     </SectionCard>
//   );
// }

// function OtherMatches() {
//   return (
//     <SectionCard title="Other live matches">
//       <div className="space-y-3">
//         {otherMatches.map((match) => (
//           <div
//             key={`${match.team1}-${match.team2}`}
//             className="rounded-xl border border-white/5 bg-[#0b0d17] p-3"
//           >
//             <div className="mb-2 flex items-center justify-between">
//               <span className="text-xs font-semibold text-[#a8b3c5]">
//                 T20 MATCH
//               </span>
//               <span className="text-[10px] font-bold text-red-400">
//                 ● {match.status}
//               </span>
//             </div>

//             <div className="flex items-center justify-between">
//               <p className="text-sm font-bold text-white">
//                 {match.team1} vs {match.team2}
//               </p>
//               <p className="text-sm font-bold text-[#c6f432]">
//                 {match.score}
//               </p>
//             </div>

//             <p className="mt-1 text-xs text-[#a8b3c5]">
//               {match.overs} overs
//             </p>
//           </div>
//         ))}
//       </div>
//     </SectionCard>
//   );
// }

// function LiveMatchPage() {
//   const [activeTab, setActiveTab] = useState<Tab>("Commentary");
//   const [filter, setFilter] = useState<Filter>("All");

//   const tabs: Tab[] = ["Commentary", "Scorecard", "Info"];
//   const filters: Filter[] = ["All", "Wickets", "Boundaries"];

//   return (
//     <main className="min-h-screen bg-[#0b0d17] px-4 py-5 font-sans text-white md:px-6">
//       <div className="mx-auto max-w-[1200px]">

//         {/* NAVBAR */}
//         <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
//           <a
//             href="#match"
//             className="text-xl font-extrabold tracking-tight text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#c6f432]"
//           >
//             krikbuzz/<span className="text-[#c6f432]">live</span>
//           </a>

//           <nav aria-label="Main navigation" className="flex gap-2">
//             <a
//               href="#match"
//               className="rounded-full bg-[#c6f432] px-4 py-2 text-xs font-bold text-[#0b0d17] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
//             >
//               Live match
//             </a>
//             <a
//               href="#other-matches"
//               className="rounded-full border border-white/10 px-4 py-2 text-xs font-semibold text-[#a8b3c5] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6f432]"
//             >
//               Matches
//             </a>
//           </nav>
//         </header>

//         {/* SCORE */}
//         <div id="match">
//           <ScoreHeader />
//         </div>

//         {/* MAIN GRID */}
//         <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-3">

//           {/* MAIN COLUMN */}
//           <div className="min-w-0 space-y-6 lg:col-span-2">

//             {/* TABS */}
//             <div
//               role="tablist"
//               aria-label="Match information"
//               className="flex gap-2 overflow-x-auto rounded-2xl border border-white/5 bg-[#171a2b] p-2"
//             >
//               {tabs.map((tab) => (
//                 <button
//                   key={tab}
//                   id={`tab-${tab.toLowerCase()}`}
//                   type="button"
//                   role="tab"
//                   aria-selected={activeTab === tab}
//                   aria-controls="match-tab-panel"
//                   onClick={() => setActiveTab(tab)}
//                   className={`min-w-0 flex-1 rounded-xl px-4 py-3 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6f432] ${
//                     activeTab === tab
//                       ? "bg-[#c6f432] text-[#0b0d17]"
//                       : "text-[#a8b3c5] hover:bg-white/5 hover:text-white"
//                   }`}
//                 >
//                   {tab}
//                 </button>
//               ))}
//             </div>

//             <div
//               id="match-tab-panel"
//               role="tabpanel"
//               aria-labelledby={`tab-${activeTab.toLowerCase()}`}
//               className="space-y-6"
//             >
//               {activeTab === "Commentary" && (
//                 <>
//                   {/* BATTERS */}
//                   <SectionCard title="At the crease">
//                     <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
//                       {batters.map((batter) => (
//                         <PlayerCard key={batter.name} {...batter} />
//                       ))}
//                     </div>
//                   </SectionCard>

//                   {/* BOWLER */}
//                   <SectionCard title="Current bowler">
//                     <div className="flex items-center gap-3">
//                       <InitialAvatar name="Daniel Cooper" />
//                       <div className="min-w-0 flex-1">
//                         <p className="font-bold text-white">Daniel Cooper</p>
//                         <p className="mt-1 text-xs text-[#a8b3c5]">
//                           Right arm fast
//                         </p>
//                       </div>
//                       <div className="text-right">
//                         <p className="text-lg font-bold text-white">2/28</p>
//                         <p className="text-xs text-[#a8b3c5]">3.2 overs</p>
//                       </div>
//                     </div>
//                   </SectionCard>

//                   <CurrentOver />

//                   {/* COMMENTARY */}
//                   <SectionCard title="Ball-by-ball commentary">
//                     <div className="mb-5 flex flex-wrap gap-2">
//                       {filters.map((item) => (
//                         <button
//                           key={item}
//                           type="button"
//                           onClick={() => setFilter(item)}
//                           aria-pressed={filter === item}
//                           className={`rounded-full px-4 py-2 text-xs font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#c6f432] ${
//                             filter === item
//                               ? "bg-[#c6f432] text-[#0b0d17]"
//                               : "bg-[#0b0d17] text-[#a8b3c5] hover:text-white"
//                           }`}
//                         >
//                           {item}
//                         </button>
//                       ))}
//                     </div>

//                     <CommentaryList filter={filter} />
//                   </SectionCard>
//                 </>
//               )}

//               {activeTab === "Scorecard" && (
//                 <SectionCard title="Batting scorecard">
//                   <div className="overflow-x-auto">
//                     <table className="w-full min-w-[460px] text-left text-sm">
//                       <thead className="text-xs text-[#a8b3c5]">
//                         <tr className="border-b border-white/10">
//                           <th className="py-3">Batter</th>
//                           <th className="py-3">R</th>
//                           <th className="py-3">B</th>
//                           <th className="py-3">4s</th>
//                           <th className="py-3">6s</th>
//                           <th className="py-3">SR</th>
//                         </tr>
//                       </thead>
//                       <tbody>
//                         {batters.map((batter) => (
//                           <tr key={batter.name} className="border-b border-white/5">
//                             <td className="py-4 font-semibold text-white">
//                               {batter.name}
//                             </td>
//                             <td className="py-4 text-[#c6f432]">{batter.runs}</td>
//                             <td className="py-4 text-white">{batter.balls}</td>
//                             <td className="py-4 text-white">{batter.fours}</td>
//                             <td className="py-4 text-white">{batter.sixes}</td>
//                             <td className="py-4 text-[#a8b3c5]">
//                               {batter.strikeRate}
//                             </td>
//                           </tr>
//                         ))}
//                       </tbody>
//                     </table>
//                   </div>
//                 </SectionCard>
//               )}

//               {activeTab === "Info" && (
//                 <SectionCard title="Match information">
//                   <dl className="grid grid-cols-1 gap-5 sm:grid-cols-2">
//                     {[
//                       ["Match", "India vs Australia"],
//                       ["Format", "T20 International"],
//                       ["Venue", "Narendra Modi Stadium"],
//                       ["City", "Ahmedabad, India"],
//                       ["Toss", "Australia won and elected to bat"],
//                       ["Umpires", "Sample officials"],
//                     ].map(([label, value]) => (
//                       <div key={label}>
//                         <dt className="text-xs text-[#a8b3c5]">{label}</dt>
//                         <dd className="mt-1 text-sm font-semibold text-white">
//                           {value}
//                         </dd>
//                       </div>
//                     ))}
//                   </dl>
//                 </SectionCard>
//               )}
//             </div>
//           </div>

//           {/* SIDE COLUMN */}
//           <aside className="min-w-0 space-y-6">
//             <PartnershipCard />
//             <RunRateChart />
//             <div id="other-matches">
//               <OtherMatches />
//             </div>
//           </aside>
//         </div>

//         {/* FOOTER */}
//         <footer className="mt-10 border-t border-white/5 py-6 text-center text-xs text-[#a8b3c5]">
//           Krikbuzz Live · Cricket, updated ball by ball.
//         </footer>
//       </div>
//     </main>
//   );
// }

// export default LiveMatchPage;

