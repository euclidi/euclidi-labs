"""Register the Asset Arcade profile without forking the synchronized runner."""
import sys, json, importlib.util
from pathlib import Path
root=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location("shared_playtest",root/"shared/playtest/run.py")
runner=importlib.util.module_from_spec(spec)
spec.loader.exec_module(runner)
runner.PROFILES["asset-arcade"]=json.loads((root/"asset-arcade/playtest-profile.json").read_text())
if "--project" not in sys.argv: sys.argv.extend(["--project","asset-arcade"])
runner.main()
