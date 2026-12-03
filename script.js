const datasets = {
  basic: [
    {id:"P1",task:"Water-quality monitoring",arrival:0,burst:5},
    {id:"P2",task:"Waste-collection scheduling",arrival:1,burst:3},
    {id:"P3",task:"Traffic-pollution analysis",arrival:2,burst:4},
    {id:"P4",task:"Public energy-use monitoring",arrival:3,burst:2}
  ],
  overhead: [
    {id:"P1",task:"Flood-warning analysis",arrival:0,burst:5},
    {id:"P2",task:"Air-quality alert generation",arrival:1,burst:4},
    {id:"P3",task:"Emergency evacuation-route update",arrival:2,burst:3},
    {id:"P4",task:"Renewable-grid status monitoring",arrival:3,burst:2}
  ]
};
let mode="basic", lastResult=null;
const $=id=>document.getElementById(id);
function renderInputs(){
  $("processRows").innerHTML=datasets[mode].map((p,i)=>`<tr>
    <td><b>${p.id}</b></td>
    <td><input class="task-input" data-i="${i}" data-k="task" value="${p.task}"></td>
    <td><input type="number" min="0" data-i="${i}" data-k="arrival" value="${p.arrival}"></td>
    <td><input type="number" min="1" data-i="${i}" data-k="burst" value="${p.burst}"></td>
  </tr>`).join("");
  $("quantum").value=2;
  $("overhead").value=mode==="overhead"?1:0;
  $("overhead").disabled=mode==="basic";
  $("compareQuantum").value=mode==="basic"?3:4;
  $("modeHint").textContent=mode==="basic"?
    "Activity 1: municipal sustainability services. Compare quantum 2 ms with 3 ms.":
    "Activity 2: climate emergency response services. Each process change adds 1 ms overhead. Compare quantum 2 ms with 4 ms.";
  $("gantt").innerHTML='<div class="empty-state">Run the simulation to generate the Gantt chart.</div>';
  $("timelineLabels").innerHTML="";
  $("resultRows").innerHTML='<tr><td colspan="5" class="muted">No results yet.</td></tr>';
  $("comparisonOutput").textContent="Select “Compare quantum” to compare both runs.";
  ["avgTat","avgWait","switchCount","efficiency"].forEach(id=>$(id).textContent="—");
  lastResult=null;
}
function readProcesses(){
  const rows=[...$("processRows").querySelectorAll("tr")];
  return rows.map((tr,i)=>{
    const obj={id:`P${i+1}`};
    tr.querySelectorAll("input").forEach(inp=>obj[inp.dataset.k]=inp.dataset.k==="task"?inp.value:Number(inp.value));
    return obj;
  });
}
function simulate(processes,q,cs){
  if(!Number.isInteger(q)||q<1) throw Error("Time quantum must be at least 1.");
  if(cs<0||!Number.isFinite(cs)) throw Error("Context switch overhead cannot be negative.");
  if(processes.some(p=>p.arrival<0||p.burst<1||!Number.isInteger(p.arrival)||!Number.isInteger(p.burst))) throw Error("Arrival must be 0 or more and burst must be a positive whole number.");
  const ps=processes.map(p=>({...p,remaining:p.burst,firstStart:null,completion:null}));
  const queue=[], segments=[]; let time=0, finished=0, next=0, previous=null, switches=0, overheadTotal=0;
  const sorted=[...ps].sort((a,b)=>a.arrival-b.arrival||a.id.localeCompare(b.id));
  function addArrivals(){while(next<sorted.length&&sorted[next].arrival<=time){if(sorted[next].remaining>0)queue.push(sorted[next]);next++;}}
  while(finished<ps.length){
    addArrivals();
    if(queue.length===0){
      if(next<sorted.length){time=sorted[next].arrival;addArrivals();}
      else break;
    }
    const p=queue.shift();
    if(previous!==null&&previous!==p.id){
      segments.push({id:"CS",start:time,end:time+cs});
      time+=cs; switches++; overheadTotal+=cs;
      addArrivals();
    }
    if(p.firstStart===null)p.firstStart=time;
    const start=time, run=Math.min(q,p.remaining);
    time+=run;p.remaining-=run;
    segments.push({id:p.id,start,end:time});
    addArrivals();
    if(p.remaining>0)queue.push(p); else {p.completion=time;finished++;}
    previous=p.id;
  }
  const rows=ps.map(p=>({
    id:p.id,completion:p.completion,turnaround:p.completion-p.arrival,
    waiting:p.completion-p.arrival-p.burst,response:p.firstStart-p.arrival,burst:p.burst
  }));
  const avg=k=>rows.reduce((s,r)=>s+r[k],0)/rows.length;
  const useful=ps.reduce((s,p)=>s+p.burst,0), total=segments.length?segments[segments.length-1].end:0;
  return {segments,rows,avgTat:avg("turnaround"),avgWait:avg("waiting"),avgResponse:avg("response"),switches,overheadTotal,efficiency:total?useful/total*100:0,total,useful};
}
function fmt(n){return Number(n).toFixed(2).replace(/\.00$/,"");}
function renderResult(r){
  lastResult=r;
  $("gantt").innerHTML=r.segments.map(s=>{
    const cls=s.id==="CS"?"switch":s.id.toLowerCase();
    const label=s.id==="CS"?"Context switch":s.id;
    return `<div class="gantt-block ${cls}" style="--duration:${Math.max(s.end-s.start,.3)}"><b>${label}</b><small>${s.start}–${s.end} ms</small></div>`;
  }).join("");
  $("timelineLabels").innerHTML=`<span>0 ms</span><span>${r.total} ms total</span>`;
  $("avgTat").textContent=fmt(r.avgTat);
  $("avgWait").textContent=fmt(r.avgWait);
  $("switchCount").textContent=r.switches;
  $("efficiency").textContent=fmt(r.efficiency)+"%";
  $("resultRows").innerHTML=r.rows.map(x=>`<tr><td><b>${x.id}</b></td><td>${x.completion}</td><td>${x.turnaround}</td><td>${x.waiting}</td><td>${x.response}</td></tr>`).join("");
}
function runCurrent(){
  try{
    const q=Number($("quantum").value),cs=mode==="overhead"?Number($("overhead").value):0;
    const result=simulate(readProcesses(),q,cs);renderResult(result);
    $("comparisonOutput").textContent="Run comparison to see how changing the time quantum affects performance.";
  }catch(e){alert(e.message);}
}
function compare(){
  try{
    const ps=readProcesses(),q1=Number($("quantum").value),q2=Number($("compareQuantum").value),cs=mode==="overhead"?Number($("overhead").value):0;
    if(q1===q2)throw Error("Choose two different time quantum values.");
    const a=simulate(ps,q1,cs),b=simulate(ps,q2,cs);
    renderResult(a);
    const rows=[
      ["Average turnaround",fmt(a.avgTat),fmt(b.avgTat),"Lower is better"],
      ["Average waiting",fmt(a.avgWait),fmt(b.avgWait),"Lower is better"],
      ["Average response",fmt(a.avgResponse),fmt(b.avgResponse),"Lower is better"],
      ["Context switches",a.switches,b.switches,"Lower is fewer switches"],
      ["Total overhead (ms)",a.overheadTotal,b.overheadTotal,"Lower is less overhead"],
      ["CPU efficiency",fmt(a.efficiency)+"%",fmt(b.efficiency)+"%","Higher is better"]
    ];
    $("comparisonOutput").innerHTML=`<div class="table-wrap comparison-table"><table><thead><tr><th>Metric</th><th>Quantum ${q1} ms</th><th>Quantum ${q2} ms</th><th>Meaning</th></tr></thead><tbody>${rows.map(r=>`<tr>${r.map(v=>`<td>${v}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    <div class="recommendation"><b>How to interpret:</b> A smaller quantum usually gives processes more frequent CPU turns but may increase switching. A larger quantum can reduce switching overhead, but may increase response or waiting time. Choose based on the displayed values and the workload priority.</div>`;
  }catch(e){alert(e.message);}
}
document.querySelectorAll(".mode-btn").forEach(btn=>btn.addEventListener("click",()=>{
  mode=btn.dataset.mode;document.querySelectorAll(".mode-btn").forEach(b=>b.classList.toggle("active",b===btn));renderInputs();
}));
$("runBtn").addEventListener("click",runCurrent);
$("compareBtn").addEventListener("click",compare);
$("resetBtn").addEventListener("click",renderInputs);
renderInputs();