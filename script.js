const sheetURL =
"https://docs.google.com/spreadsheets/d/1qfxwHW1qLGgaz3o-1JCygs0d4ZpPVy_eifrzt08tQi4/export?format=csv";

let timetable=[];

async function load(){

const res=await fetch(sheetURL);
const text=await res.text();

const rows=text.split("\n").slice(1);

timetable=rows.map(r=>{

const [time,dest,type]=r.split(",").map(v=>v.trim());

return {time,dest,type};

});

setInterval(update,1000);

}

function update(){

const now=new Date();

document.getElementById("clock").innerText=

"現在時刻 "+now.toLocaleTimeString();

const current=now.getHours()*60+now.getMinutes();

const day=now.getDay();

const type=(day===0||day===6)
? "holiday"
: "weekday";

let next=timetable.filter(t=>{

if(t.type!==type) return false;

let [h,m]=t.time.split(":").map(Number);
let trainMin = h*60 + m;

if(trainMin < current){
  trainMin += 1440;
}

return trainMin >= current;

});

next = next.sort((a,b)=>{

let [ah,am] = a.time.split(":").map(Number);
let [bh,bm] = b.time.split(":").map(Number);

let aMin = ah*60+am;
let bMin = bh*60+bm;

if(aMin < current) aMin += 1440;
if(bMin < current) bMin += 1440;

return aMin - bMin;

});

document.getElementById("trains").innerHTML=

next.slice(0,10).map(t=>{

let [h,m] = t.time.split(":");
m = parseInt(m);

let trainTime=new Date();

trainTime.setHours(h);
trainTime.setMinutes(m);
trainTime.setSeconds(0);

if(trainTime < now){
  trainTime.setDate(trainTime.getDate()+1);
}

let diff=Math.floor((trainTime-now)/60000);

return `
<div class="train">
<span>${t.time}</span>
<span>${t.dest}</span>
<span>${diff}分</span>
</div>
`;

}).join("");

}

load();

