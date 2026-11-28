import assert from 'node:assert/strict';import {catalog,engines,styles} from './catalog.mjs';assert.equal(catalog.length,72);assert.equal(new Set(catalog.map(x=>x.id)).size,72);assert.equal(styles.length,15);for(const x of catalog)for(const v of x.variants)assert(engines.some(e=>e[0]===v.engine));assert.equal(catalog.filter(x=>x.variants.length).length,53);assert.equal(catalog.find(x=>x.title==='Material gallery').variants.length,3);console.log('PASS registry integrity');
assert.equal(catalog.flatMap(x=>x.variants).filter(v=>v.adapter==='experiments').length,12);

assert.equal(catalog.flatMap(x=>x.variants).filter(v=>v.adapter==='audio-lab').length,8);

assert.equal(catalog.flatMap(x=>x.variants).filter(v=>v.adapter==='gameplay').length,10);
assert.equal(catalog.flatMap(x=>x.variants).filter(v=>v.adapter==='autonomy').length,10);

assert.equal(catalog.flatMap(x=>x.variants).filter(v=>v.adapter==='playcanvas').length,2);
