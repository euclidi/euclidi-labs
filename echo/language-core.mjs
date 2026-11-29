function rankLanguages(logits,map){
 const scores=Object.entries(map).map(([token,id])=>({code:token.replace(/^<\||\|>$/g,''),score:Number(logits[id])})).filter(x=>Number.isFinite(x.score)).sort((a,b)=>b.score-a.score);
 if(!scores.length)throw Error('No language logits');
 const best=scores[0];const sum=scores.reduce((n,x)=>n+Math.exp(x.score-best.score),0);
 return {language:best.code,confidence:1/sum,margin:best.score-(scores[1]?.score??-Infinity)};
}
function segmentDecision(age,voiced,silence){
 if(silence>=6720)return 'end';
 if(voiced>=11200&&age>=22400&&silence>=1920)return 'boundary';
 if(age>=51200)return 'limit';
 return null;
}

export {rankLanguages,segmentDecision};
