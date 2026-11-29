"""Exercise the real room, glass controls, controller, and physics through the shared runner."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"shared"/"playtest"))
import run
run.PROFILES.clear()
run.PROFILES["sandbox-template"]={"route":"sandbox-template/","ready":"typeof window.sandboxAudit==='function'","steps":[
{"op":"expect","js":"window.sandboxAudit().mode==='first' && window.sandboxAudit().walkCollider && window.sandboxAudit().visibleFaces===6 && window.sandboxAudit().objects.length===0 && window.sandboxAudit().roomMaterials===1 && !window.sandboxAudit().roomTextured && window.sandboxAudit().pointLights===0 && !window.sandboxAudit().gridVisible && window.sandboxAudit().roomVertexShading && window.sandboxAudit().room[0]===10 && window.sandboxAudit().room[2]===4"},
{"op":"checkpoint","name":"comfort-room","sample":"window.sandboxAudit()"},
{"op":"click","target":"#viewMode"},
{"op":"expect","js":"window.sandboxAudit().mode==='free' && !window.sandboxAudit().walkCollider"},
{"op":"click","target":"#viewMode"},
{"op":"expect","js":"window.sandboxAudit().mode==='first'"},
{"op":"pad","axes":[0.5,0,0,0]},
{"op":"expect","js":"window.sandboxAudit().controller.includes('standard') && Math.abs(window.sandboxAudit().camera[0])>.1"},
{"op":"pad","axes":None},
{"op":"click","target":"#panel"},
{"op":"expect","js":"window.sandboxAudit().panelOpen"},
{"op":"fill","target":"#width","value":"12"},
{"op":"click","target":"#room"},
{"op":"expect","js":"window.sandboxAudit().room[0]===12 && window.sandboxAudit().visibleFaces===6"},
{"op":"checkpoint","name":"glass-tools","sample":"window.sandboxAudit()"},
{"op":"click","target":"#tab-objects"},
{"op":"expect","js":"window.sandboxAudit().tab==='objects'"},
{"op":"click","target":"#spawn"},
{"op":"expect","js":"window.sandboxAudit().objects.length===1"},
{"op":"expect","js":"window.sandboxAudit().objects[0].y<1.1"},
{"op":"click","target":"#delete"},
{"op":"click","target":"#tab-input"},
{"op":"fill","target":"#buttonMap","value":"2,4,6,8,10"},
{"op":"expect","js":"window.sandboxAudit().buttonMap[0]===2"},
{"op":"click","target":"#defaults"},
{"op":"expect","js":"window.sandboxAudit().buttonMap[0]===0"},
{"op":"click","target":"#closePanel"},
{"op":"click","target":"#dock"},
{"op":"click","target":"#pause"},
{"op":"expect","js":"window.sandboxAudit().paused"},
{"op":"click","target":"#reset"},
{"op":"expect","js":"window.sandboxAudit().objects.length===0 && window.sandboxAudit().ticks===0"},
{"op":"click","target":"#step"},
{"op":"expect","js":"window.sandboxAudit().ticks===1"},
{"op":"click","target":"#dock"},
{"op":"expect","js":"!window.sandboxAudit().dockOpen"},
{"op":"expect","js":"document.documentElement.scrollWidth <= innerWidth + 1"},
{"op":"checkpoint","name":"comfort-retracted","sample":"window.sandboxAudit()"}
]}
run.main()
