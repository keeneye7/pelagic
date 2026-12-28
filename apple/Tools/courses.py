"""Run local, offline smoke tests on the installed Pelagic simulator build."""
import argparse
import json
import subprocess
import time
from pathlib import Path

parser=argparse.ArgumentParser()
parser.add_argument("simulator")
parser.add_argument("output",type=Path)
parser.add_argument("courses",nargs="*")
parser.add_argument("--bundle",default="com.keeneye7.PelagicMini")
parser.add_argument("--duration",type=int,default=4)
parser.add_argument("--web",action="store_true")
args=parser.parse_args()
args.output.mkdir(exist_ok=True,parents=True)

def sim(action,*extra):
    return subprocess.check_output(["xcrun","simctl",action,args.simulator,*extra],text=True,stderr=subprocess.DEVNULL).strip()

folder=Path(sim("get_app_container",args.bundle,"data"))/"Documents"
failed=[]
routes=args.courses or "tour voyage coast surf sky trail bernard winter freeride snowpark powder nyc seoul tokyo zion yosemite".split()
for route in routes:
    started=int(time.time()*1000)
    mode=["--web","--fx","0"] if args.web else ["--native","--check"]
    subprocess.run(["xcrun","simctl","launch","--terminate-running-process",args.simulator,
                    args.bundle,"--benchmark","--duration",str(args.duration),"--course",route,*mode],
                   stdout=subprocess.DEVNULL,check=True)
    report={}
    captures=False
    for _ in range(115):
        time.sleep(.35)
        try:
            data=json.loads((folder/"browser.json").read_text())
        except (FileNotFoundError,ValueError):
            continue
        if data.get("run",0)<started-150 or data.get("course")!=route:
            continue
        report=data
        if data.get("stage")=="ride" and data.get("pad",{}).get("elapsed",0)>1 and not captures:
            sim("io","screenshot",str(args.output/(route+".png")))
            captures=True
        if data.get("finished") or data.get("fatal") or data.get("nativeError") or data.get("stage")=="error":
            break
    (args.output/(route+".json")).write_text(json.dumps(report,indent=2))
    pad=report.get("pad",{})
    valid=(report.get("valid") and (args.web or pad.get("backend")=="Metal")
           and not report.get("fatal") and not report.get("nativeError") and not report.get("errors")
           and report.get("stage")=="ride" and report.get("drawFPS",0)>0)
    if not valid:failed.append(route)
    reason=report.get("nativeError") or report.get("fatal") or report.get("errors") or ''
    print(route,"ok" if valid else "FAIL",report.get("stage"),
          round(report.get("drawFPS",0),1),report.get("secondsToMenu"),str(reason)[:220],flush=True)
print(len(routes)-len(failed),"/",len(routes),"passed",failed,flush=True)
raise SystemExit(int(bool(failed)))
