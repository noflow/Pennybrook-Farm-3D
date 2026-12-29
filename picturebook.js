'use strict';
// Original little landscapes for the four front doors of the farm.
// All illustrations are decorative. The button has its own readable name.
const pictureBook=(()=>{
 const outline='#563b2a';
 const eyes=(x,y)=>`<g transform="translate(${x} ${y})" fill="#573725" stroke="none">
  <ellipse cx="-11" rx="2.4" ry="3.8"/><ellipse cx="11" rx="2.4" ry="3.8"/>
  <path d="M-4 4Q0 10 4 4" fill="none" stroke="#573725" stroke-width="2.5"/>
  <g fill="#fc855e"><ellipse cx="-18" cy="5" rx="5" ry="3"/><ellipse cx="18" cy="5" rx="5" ry="3"/></g>
 </g>`;
 const cloud=(x,y,s=1)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M0 0a7 7 0 0 1 8-8 10 10 0 0 1 19-1Q41-9 37 0Z" fill="#fffefa" stroke="none"/>`;
 const flower=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})" stroke="none"><path d="M0 9Q1 0 0-2" stroke="#438654" stroke-width="2"/>
  <path d="M-1 6Q-8 6-8 1Q-2 1-1 6M1 4Q7 3 7 0Q2 0 1 4" fill="#438654"/>
  <path d="M0-4C4-11 8-5 4-2C12-2 9 6 3 3C6 10-5 10-3 3C-10 6-11-4-4-2C-8-7-1-10 0-4" fill="#fffbea"/><circle r="3" fill="#ffb326"/></g>`;
 const fir=(x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})" stroke="#265b49" stroke-width="2.5">
  <path d="M-3 1V-16H3V1Z" fill="#8f5931"/><path d="M0-51L-12-32H-7L-17-18H-11L-21-7Q0 0 20-7L10-19H16L6-33H12Z" fill="#269668"/><path d="M0-49V-6L-17-8L-7-20H-14L-3-34H-9Z" fill="#61bf63" stroke="none"/></g>`;
 const pictures={
  garden:`<path fill="#ace5eb" d="M0 0H180V120H0Z"/>${cloud(8,31,.86)}${cloud(132,23)}
   <path fill="#87be47" d="M0 66Q22 39 88 64Q140 35 180 49V120H0Z"/>
   <path fill="#579b47" d="M0 70Q49 52 84 76Q152 50 180 69V120H0Z"/>
   <path fill="#e8a15a" d="M0 92Q92 64 180 90V120H0Z"/>
   <path fill="#af6337" d="M0 105Q79 80 180 100V120H0Z"/>
   <g stroke="${outline}" stroke-width="3" transform="translate(93 66) rotate(12)">
    <path d="M-8-12Q-43-23-38-40Q-35-50-18-41L-8-33Q-17-60 0-59T9-32Q29-54 35-39Q40-26 9-12" fill="#63b941"/>
    <path d="M-4-16L-24-32M0-18V-43M6-16L23-33" fill="none" stroke="#397843"/>
    <path d="M-27 4Q-33-24 0-23Q36-24 26 6Q20 29 3 43Q-4 49-12 35Q-22 19-27 4" fill="#ff8926"/>
    <path d="M16-17Q39-7 3 41Q-1 45-6 40Q19 4 16-17" fill="#ed5d1e" stroke="none"/>
    <path d="M-19-8Q-17-14-9-15" fill="none" stroke="#ffd579" stroke-width="5"/>
    <path d="M-21 15H-9M15 17H21M-12 29H-3" stroke="#ab5029"/>
    ${eyes(0,-3)}
   </g>
   <g stroke="#436738" stroke-width="2.8" fill="#9bdd4e">
    <path d="M32 92Q5 88 9 73Q25 66 32 92Q34 60 55 67Q63 83 32 92M142 99Q112 93 121 78Q140 74 142 99Q147 68 168 73Q170 92 142 99"/>
   </g>
   <path stroke="#8e4a2b" stroke-width="5" d="M16 95Q29 88 45 94M122 102Q142 96 155 101M55 110L68 106"/>
   ${flower(19,59,.74)}${flower(158,56,.82)}`,
  explore:`<path fill="#8edbf6" d="M0 0H180V120H0Z"/><circle fill="#fff0a6" cx="135" cy="34" r="21"/>${cloud(11,27)}${cloud(132,48,.91)}
   <path d="M0 85L46 22L74 51L104 9L175 84Z" fill="#679bb5"/>
   <path d="M25 51L46 22L65 42L51 38L46 46L41 41ZM79 44L104 9L133 39L114 34L107 42L94 34Z" fill="#effbff"/>
   <path d="M0 64Q47 46 102 74Q142 46 180 58V120H0Z" fill="#5ea86c"/>
   <path d="M0 83Q74 56 118 78L180 66V120H0Z" fill="#b5d85c"/>
   <path d="M112 72Q75 77 114 81Q165 89 98 95Q34 98 66 120H116Q53 106 123 98Q166 89 122 81Q86 76 112 72" fill="#ffe296"/>
   ${fir(18,90,1.05)}${fir(43,79,.57)}${fir(161,94,1.06)}
   <g stroke="${outline}" stroke-width="3" transform="translate(68 58) rotate(-5)">
    <path fill="#aa6035" d="M-5 47V-34H5V47"/>
    <path d="M-21-26H30V-32L49-15L30 1V-5H-21Z" fill="#f59139"/>
    <path d="M24 2H-14V-3L-33 12L-14 28V23H24Z" fill="#1da79c"/>
    <path d="M4-15H29M22-21L30-15L22-9M7 12H-14M-8 6L-15 12L-8 18" stroke-width="4" stroke="#fff5c9" fill="none"/>
   </g>
   ${flower(28,103)}${flower(143,106,.87)}${flower(155,99,.63)}`,
  bag:`<path d="M0 0H180V120H0Z" fill="#f8cac5"/>
   <g stroke="#fff2d780" stroke-width="13"><path d="M25 0V120M62 0V120M100 0V120M137 0V120M174 0V120M0 21H180M0 60H180M0 99H180"/></g>
   <ellipse fill="#c66f654c" cx="90" cy="108" rx="62" ry="8"/>
   <g stroke="${outline}" stroke-width="3">
    <path d="M75 31Q72 7 90 7Q107 7 105 32H97Q98 15 90 15Q81 15 83 31Z" fill="#b3653a"/>
    <path fill="#8b4d2e" d="M46 44Q16 43 33 95L55 88M135 42Q167 42 148 91L123 88"/>
    <rect x="45" y="23" width="90" height="84" rx="20" fill="#27877e"/>
    <rect x="34" y="67" width="24" height="32" rx="7" fill="#ffbb43"/><rect x="125" y="67" width="22" height="32" rx="7" fill="#ffbb43"/>
    <path d="M44 49Q42 22 65 22H116Q139 23 136 51Q135 66 91 66Q45 66 44 49" fill="#3ec5af"/>
    <path d="M53 39Q57 30 69 30H85" stroke="#95e9cc" stroke-width="5" fill="none"/>
    <rect x="60" y="71" width="60" height="29" rx="9" fill="#ffbf48"/><path d="M68 79H112M76 79V85" stroke-width="2.5"/>
    <g fill="#db8045"><rect x="56" y="50" width="12" height="23" rx="5"/><rect x="112" y="50" width="12" height="23" rx="5"/></g>
    <path d="M90 30L95 39L106 41L98 49L100 59L90 54L80 59L82 49L74 41L85 39Z" fill="#ffde55" stroke-width="2.5"/>
   </g>
   <path d="M22 13L25 22L34 25L25 28L22 37L19 28L10 25L19 22ZM154 19L157 25L164 28L157 30L154 38L151 31L145 28L151 26Z" fill="#fffeee"/>`,
  day:`<path fill="#ffe1a3" d="M0 0H180V120H0Z"/>
   <g transform="translate(91 52)" stroke="#ad5f26" stroke-width="3">
    ${Array.from({length:12},(_,i)=>'<path transform="rotate('+i*30+')" fill="#ffac22" d="M-8-29L0-46L8-29Z"/>').join('')}
    <circle r="33" fill="#ffcb35"/><path d="M-25-9Q-22-20-10-24" stroke="#fff585" stroke-width="5" fill="none"/>${eyes(0,-2)}
   </g>
   ${cloud(4,42,1.21)}${cloud(130,53,1.45)}
   <path d="M0 78Q41 60 104 88Q162 62 180 71V120H0Z" fill="#acc951"/>
   <path d="M0 105Q80 79 180 101V120H0Z" fill="#76b950"/>
   <g stroke="#76431e" stroke-width="2.7" transform="translate(47 82)"><path d="M-19 20V-3L0-18L19-3V20Z" fill="#ed5442"/>
    <path d="M-24-2L-15-16L0-23L15-16L24-2" fill="none" stroke="#354958" stroke-width="7"/>
    <path d="M-8 20V4H8V20ZM-8 20L8 4M8 20L-8 4" fill="#9b4630" stroke="#ffedbb"/><circle cy="-8" r="4" fill="#ffedbb"/></g>
   ${flower(18,104,.83)}${flower(90,98,.86)}${flower(140,104)}${flower(154,92,.8)}`
 };
 function scene(id){
  return `<svg class="pbScene" aria-hidden="true" viewBox="0 0 180 120" preserveAspectRatio="xMidYMid slice" stroke-linejoin="round" stroke-linecap="round">${pictures[id]}</svg>`
 }
 return {scene}
})();
