"""Use the unchanged cross-repo shared runner with an isolated sandbox profile."""
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"shared"/"playtest"))
import run
run.PROFILES.clear()
run.PROFILES["sandbox-template"]={"route":"sandbox-template/","ready":"typeof window.sandboxAudit==='function'","steps":[
{"op":"checkpoint","name":"blank","sample":"window.sandboxAudit()"},
{"op":"expect","js":"window.sandboxAudit().objects.length===0"},
{"op":"click","target":"#pause"},
{"op":"expect","js":"window.sandboxAudit().paused"},
{"op":"click","target":"#step"},
{"op":"expect","js":"window.sandboxAudit().ticks>0"},
{"op":"pad","axes":[0.5,0,0,0]},
{"op":"expect","js":"window.sandboxAudit().controller.includes('standard')"},
{"op":"pad","axes":None},
{"op":"adaptive","choices":[{"when":"document.querySelector('#inspector').hidden","action":{"op":"click","target":"#panel"}},{"when":"!document.querySelector('#inspector').hidden","action":{"op":"click","target":"#room"}}]},
{"op":"click","target":"#spawn"},
{"op":"expect","js":"window.sandboxAudit().objects.length===1 && window.sandboxAudit().objects[0].y===4"},
{"op":"click","target":"#pause"},
{"op":"expect","js":"window.sandboxAudit().objects[0].y<1.1"},
{"op":"click","target":"#pause"},
{"op":"checkpoint","name":"body-settled","sample":"window.sandboxAudit()"},
{"op":"click","target":"#delete"},
{"op":"expect","js":"window.sandboxAudit().objects.length===0"},
{"op":"click","target":"#reset"},
{"op":"expect","js":"window.sandboxAudit().objects.length===0 && window.sandboxAudit().ticks===0"},
{"op":"checkpoint","name":"reset","sample":"window.sandboxAudit()"}
]}
# Inspector is closed on narrow viewports; keyboard / touch-independent controls above are always visible.
run.main()
