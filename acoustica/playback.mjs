export const intervals=[10,20,30,60,120,300,600];
export function chooseNext(ids,current,random=Math.random){const unique=[...new Set(ids)].filter(i=>i!==current);return unique.length?unique[Math.min(unique.length-1,Math.floor(random()*unique.length))]:current;}
export class ShuffleClock{
 constructor(now=()=>performance.now()){this.now=now;this.enabled=false;this.interval=30;this.deadline=Infinity;}
 configure(enabled,interval){this.enabled=!!enabled;this.interval=intervals.includes(interval)?interval:30;this.restart();}
 restart(){this.deadline=this.enabled?this.now()+this.interval*1000:Infinity;}
 due(){if(!this.enabled||this.now()<this.deadline)return false;this.restart();return true;}
 remaining(){return this.enabled?Math.max(0,Math.ceil((this.deadline-this.now())/1000)):0;}
}
