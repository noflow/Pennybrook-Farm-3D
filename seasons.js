'use strict';
const seasons=['Spring','Summer','Autumn','Winter'],skies=['Sunny','Rain','Thunderstorm','Snow'];
const seasonIndex=(day=farm.day)=>Math.floor((day-1)/7)%4;
const dateOf=day=>seasons[seasonIndex(day)]+' '+((day-1)%7+1);
const forecast=day=>[
 [0,0,1,0,0,2,0],[0,0,0,2,0,0,0],[0,1,0,1,2,0,0],[3,0,3,0,3,3,0]
][seasonIndex(day)][(day-1)%7];
const rains=day=>[1,2].includes(forecast(day));
const wetDay=day=>farm.level===2||rains(day);
const weatherIcon=day=>['sun','rain','storm','snow'][forecast(day)];
const seasonCrop=()=>3+seasonIndex();
const sellsOn=(i,day)=>i<3||i===seasonIndex(day)+3||i===7||seeds[i].season===seasonIndex(day);
const seedForSale=i=>sellsOn(i,farm.day);
const availableSeed=i=>farm.stock[i]>0||seedForSale(i);
