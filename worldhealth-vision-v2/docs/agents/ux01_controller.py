"""UX-01A orchestration only. All product changes must be authored by Hermes/DeepSeek."""
import base64, hashlib, http.server, json, os, re, shutil, stat, subprocess, threading, time, urllib.error, urllib.request
from pathlib import Path

KEY = os.environ.pop("WV_ENV01_DEEPSEEK_KEY", "")
if not KEY:
    raise SystemExit("Missing qualification secret")
TEMP = Path(os.environ["RUNNER_TEMP"])
WORK = Path(os.environ["GITHUB_WORKSPACE"])
BASE = TEMP / "ux01-baseline"
OUT = TEMP / "ux01-result"
HOME = Path("/home/wvtest")
MISSION = HOME / "mission"
RESEARCH = HOME / "research"
BRIEF = WORK / "orchestration/worldhealth-vision-v2/docs/agents/UX01_METHOD_A_EXECUTION.md"
MODEL = "deepseek-flash"
MAX_CHAT, MAX_VISION, MAX_BYTES = 32, 2, 2621440
usage = {"chat_attempts":0,"vision_attempts":0,"successes":0,"prompt_tokens":0,"completion_tokens":0,"forwarded_chat_bytes":0}
phase = "research"
tool_names = set()
result = {"mission":"UX-01A","base_commit":"f9e541a8c64a0f4f633062bc13250f5861a0d3be","model":MODEL,"thinking":"high","status":"partial","checks":{}}
OUT.mkdir(exist_ok=True)
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,*args,**kwargs): return None
opener = urllib.request.build_opener(urllib.request.ProxyHandler({}),NoRedirect())
def api(path,data=None):
    req=urllib.request.Request("https://api.deepseek.com"+path,data=data,headers={"Authorization":"Bearer "+KEY,"Content-Type":"application/json","Accept-Encoding":"identity"})
    return opener.open(req,timeout=100)
def record(obj):
    u=obj.get("usage")
    if isinstance(u,dict):
        for k in ("prompt_tokens","completion_tokens"):
            if isinstance(u.get(k),int): usage[k]+=u[k]
    for choice in obj.get("choices",[]):
        for field in ("message","delta"):
            for call in (choice.get(field,{}).get("tool_calls") or []):
                name=call.get("function",{}).get("name")
                if name: tool_names.add(name)
class Handler(http.server.BaseHTTPRequestHandler):
    def log_message(self,*args): pass
    def reply(self,status,obj):
        body=json.dumps(obj,ensure_ascii=False).encode()
        self.send_response(status);self.send_header("Content-Type","application/json")
        self.send_header("Content-Length",str(len(body)));self.send_header("Connection","close")
        self.end_headers();self.wfile.write(body)
    def reject(self,status,msg): self.reply(status,{"error":{"message":msg,"type":"mission_limit"}})
    def do_GET(self):
        if self.path not in ("/models","/v1/models"): return self.reject(404,"Unknown path")
        self.reply(200,{"object":"list","data":[{"id":MODEL,"object":"model","owned_by":"deepseek"}]})
    def do_POST(self):
        try:
            n=int(self.headers.get("Content-Length","0"))
            if self.path=="/vision":
                if phase!="code" or usage["vision_attempts"]>=MAX_VISION or not 0<n<=2200000:
                    return self.reject(429,"Vision unavailable or limit reached")
                obj=json.loads(self.rfile.read(n))
                q=obj.get("question",""); images=obj.get("images",[])
                if not isinstance(q,str) or not 1<=len(q)<=1200 or not isinstance(images,list) or not 1<=len(images)<=2:
                    return self.reject(400,"Invalid vision request")
                content=[{"type":"text","text":q}]
                for item in images:
                    if not isinstance(item,str) or not item.startswith("data:image/png;base64,"):
                        return self.reject(400,"PNG screenshots only")
                    raw=base64.b64decode(item.split(",",1)[1],validate=True)
                    if len(raw)>1024*1024 or not raw.startswith(b"\x89PNG\r\n\x1a\n"): return self.reject(400,"Image rejected")
                    content.append({"type":"image_url","image_url":{"url":item}})
                data=json.dumps({"model":MODEL,"messages":[{"role":"user","content":content}],"thinking":{"type":"disabled"},"max_tokens":768,"stream":False}).encode()
                usage["vision_attempts"]+=1
                with api("/chat/completions",data) as resp: ans=json.load(resp)
                record(ans);usage["successes"]+=1
                return self.reply(200,{"observation":ans["choices"][0]["message"]["content"]})
            if self.path not in ("/chat/completions","/v1/chat/completions"): return self.reject(404,"Unknown path")
            if usage["chat_attempts"]>=MAX_CHAT or (phase=="research" and usage["chat_attempts"]>=7): return self.reject(429,"Phase request cap reached")
            if not 0<n<=524288: return self.reject(413,"Request too large")
            obj=json.loads(self.rfile.read(n))
            if obj.get("model")!=MODEL or not isinstance(obj.get("messages"),list): return self.reject(400,"Model or messages rejected")
            if any(t.get("type")!="function" for t in obj.get("tools",[])): return self.reject(400,"Only local function tools supported")
            for m in obj["messages"]:
                if isinstance(m.get("content"),list) and any(p.get("type")!="text" for p in m["content"]):
                    return self.reject(400,"Use dedicated vision command for screenshots")
            allowed={"model","messages","tools","tool_choice","parallel_tool_calls","stream","stream_options","temperature","top_p","stop","response_format","frequency_penalty","presence_penalty","seed"}
            obj={k:v for k,v in obj.items() if k in allowed}
            obj.update(max_tokens=4096,thinking={"type":"enabled"},reasoning_effort="high",n=1)
            obj["stream"]=bool(obj.get("stream"))
            if obj["stream"]: obj["stream_options"]={"include_usage":True}
            else: obj.pop("stream_options",None)
            data=json.dumps(obj).encode()
            if len(data)>524288 or usage["forwarded_chat_bytes"]+len(data)>MAX_BYTES: return self.reject(429,"Cumulative input byte limit reached")
            usage["forwarded_chat_bytes"]+=len(data);usage["chat_attempts"]+=1
            with api("/chat/completions",data) as resp:
                usage["successes"]+=1
                if obj["stream"]:
                    self.send_response(200);self.send_header("Content-Type","text/event-stream")
                    self.send_header("Connection","close");self.end_headers()
                    for line in resp:
                        if line.startswith(b"data: "):
                            try: record(json.loads(line[6:]))
                            except (ValueError,TypeError): pass
                        self.wfile.write(line);self.wfile.flush()
                else:
                    ans=json.load(resp);record(ans);self.reply(200,ans)
        except urllib.error.HTTPError as e:
            print("DeepSeek upstream HTTP",e.code,"phase",phase,flush=True)
            self.reject(e.code,"Upstream request failed; response not logged")
        except Exception as e:
            print("Relay error class",type(e).__name__,flush=True)
            try:self.reject(502,"Relay error")
            except Exception:pass

node_dir=str(Path(shutil.which("node") or "/usr/bin/node").parent)
clean=["sudo","-u","wvtest","-H","env","-i","HOME="+str(HOME),"USER=wvtest","LOGNAME=wvtest","PATH="+str(HOME/".local/bin")+":"+node_dir+":/usr/local/bin:/usr/bin:/bin","DEEPSEEK_API_KEY=sk-wv-local-dummy","DEEPSEEK_BASE_URL=http://127.0.0.1:18765","HERMES_HOME="+str(HOME/".hermes"),"PLAYWRIGHT_BROWSERS_PATH=/opt/wv-qa/browsers"]
def user(args,timeout=120,capture=False):
    return subprocess.run(clean+args,cwd="/tmp",text=True,capture_output=capture,timeout=timeout,check=False)
def checked(args,timeout=120):
    p=user(args,timeout)
    if p.returncode: raise RuntimeError("Isolated command failed: "+str(p.returncode))
def kill_agent(): subprocess.run(["sudo","pkill","-KILL","-u","wvtest"],check=False,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
def bounded_read(path,limit):
    p=user(["head","-c",str(limit),str(path)],10,True)
    return p.stdout if p.returncode==0 else ""
def hermes(directory,prompt,tools,seconds):
    args=[str(HOME/".local/bin/hermes"),"--provider","deepseek","--model",MODEL,"--reasoning","high","--toolsets",tools,"--in",str(directory),"--oneshot",prompt]
    try:
        p=user(args,seconds,True)
        print("Hermes phase",phase,"exit",p.returncode,flush=True)
        return p.returncode
    except subprocess.TimeoutExpired:
        print("Hermes phase",phase,"timed out",flush=True);return 124
def firewall():
    uid=subprocess.check_output(["id","-u","wvtest"],text=True).strip()
    for binary in ("iptables","ip6tables"):
        # Restrict the model's account, not the runner or the upstream relay.
        subprocess.run(["sudo",binary,"-I","OUTPUT","1","-m","owner","--uid-owner",uid,"!","-o","lo","-j","REJECT"],check=True)
    p=user(["curl","-fsS","--connect-timeout","3","--max-time","5","https://api.deepseek.com/models"],10,True)
    assert p.returncode!=0,"External egress check failed"
    p=user(["curl","-fsS","--max-time","3","http://127.0.0.1:18765/models"],10,True)
    assert p.returncode==0,"Local relay unavailable"
    print("Agent egress restriction checked; loopback relay available.",flush=True)
    result["checks"]["external_egress_blocked"]=True

# Exclude secret-like files before the agent sees the source. This is a
# narrow product snapshot, not an unrestricted private checkout.
SECRET_NAME=re.compile(r"(^\.env($|\.)|^\.npmrc$|^\.git($|/)|^auth\.json$|^credentials\.json$|\.(pem|key|p12|pfx)$)",re.I)
SECRET_VALUE=re.compile(rb"(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----|sk-[A-Za-z0-9]{32,}|AKIA[A-Z0-9]{16})")
ROOT_FILES={"package.json","package-lock.json","index.html","vite.config.ts","vite.config.js","eslint.config.js","eslint.config.mjs","tsconfig.json","tsconfig.app.json","tsconfig.node.json","README.md"}
DIRS={"src","public","scripts"}
def allowed(rel):
    return bool(rel.parts) and (rel.parts[0] in DIRS or (len(rel.parts)==1 and rel.name in ROOT_FILES)) and not any(SECRET_NAME.search(x) or x in ("node_modules","dist",".git") for x in rel.parts)
def snapshot(src,dst,scan=False,limit=100*1024*1024):
    total=0;dst.mkdir(parents=True,exist_ok=True)
    for root,dirs,files in os.walk(src,followlinks=False):
        root=Path(root)
        dirs[:]=[d for d in dirs if not (root/d).is_symlink() and (root/d).relative_to(src).parts[0] in DIRS and not SECRET_NAME.search(d) and d not in ("node_modules","dist",".git")]
        for name in files:
            p=root/name;rel=p.relative_to(src)
            if not allowed(rel) or p.is_symlink(): continue
            if not stat.S_ISREG(p.stat().st_mode): continue
            if not p.resolve().is_relative_to(src.resolve()): raise RuntimeError("Path escaped snapshot")
            size=p.stat().st_size;total+=size
            if size>30*1024*1024 or total>limit: raise RuntimeError("Snapshot size limit reached")
            data=p.read_bytes()
            if scan and SECRET_VALUE.search(data): raise RuntimeError("Possible secret in selected source; blocked before model access")
            target=dst/rel;target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(data)
    if not (dst/"package.json").is_file() or not (dst/"src").is_dir(): raise RuntimeError("Incomplete frontend snapshot")
def patch_from(baseline, candidate):
    stage=TEMP/"ux01-patch-stage"
    shutil.copytree(baseline,stage)
    def git(*args):
        return subprocess.run(["git","-c","core.hooksPath=/dev/null","-C",str(stage),*args],check=True,capture_output=True)
    git("init","-q")
    git("config","user.name","World-Vision verification")
    git("config","user.email","qualification@invalid")
    git("add","-A");git("commit","-qm","baseline")
    for p in stage.iterdir():
        if p.name==".git":continue
        if p.is_dir():shutil.rmtree(p)
        else:p.unlink()
    shutil.copytree(candidate,stage,dirs_exist_ok=True)
    git("add","-A")
    patch=git("diff","--cached","--binary","HEAD").stdout
    (OUT/"candidate.patch").write_bytes(patch)
    result["checks"]["patch_nonempty"]=bool(patch)
    (OUT/"changed-files.txt").write_bytes(git("diff","--cached","--name-status","HEAD").stdout)
    result["patch_bytes"]=len(patch)

def copy_regular(src,dst,limit):
    if not src.is_file() or src.is_symlink() or src.stat().st_size>limit: return False
    dst.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(src,dst);return True
def preserve():
    # All model-controlled files are read only after killing its processes.
    try:
        if MISSION.is_symlink() or MISSION.resolve()!=MISSION: raise RuntimeError("Invalid mission root")
        candidate=TEMP/"ux01-candidate"
        snapshot(MISSION,candidate,scan=True)
        patch_from(TEMP/"ux01-sanitized",candidate)
    except Exception as e:
        print("Patch export blocked:",type(e).__name__,flush=True)
    if MISSION.is_symlink() or MISSION.resolve()!=MISSION:
        result["usage"]=usage
        (OUT/"verification.json").write_text(json.dumps(result,indent=2))
        return
    if (MISSION/"MISSION_CHECKPOINT.md").is_file():
        s=bounded_read(MISSION/"MISSION_CHECKPOINT.md",50000)
        if s and not SECRET_VALUE.search(s.encode()): (OUT/"MISSION_CHECKPOINT.md").write_text(s)
    ev=MISSION/"evidence"
    if ev.is_dir() and not ev.is_symlink():
        for p in ev.iterdir():
            if p.suffix in (".png",".json") and re.fullmatch(r"[A-Za-z0-9_.-]{1,120}",p.name):
                copy_regular(p,OUT/"evidence"/p.name,3*1024*1024)
    dist=MISSION/"dist"
    if result["checks"].get("build") and dist.is_dir() and not dist.is_symlink():
        total=0
        for p in dist.rglob("*"):
            if not p.is_file() or p.is_symlink() or not p.resolve().is_relative_to(dist.resolve()):continue
            total+=p.stat().st_size
            if total>40*1024*1024:break
            copy_regular(p,OUT/"preview"/p.relative_to(dist),20*1024*1024)
    result["usage"]=usage
    result["tool_names_observed"]=sorted(tool_names)
    (OUT/"verification.json").write_text(json.dumps(result,indent=2,ensure_ascii=False))
    print("MISSION VERIFIED STATUS:",json.dumps(result,ensure_ascii=False),flush=True)

server=None
try:
    with api("/user/balance") as resp: balance=json.load(resp)
    if balance.get("is_available") is not True:raise RuntimeError("DeepSeek balance not available")
    print("DeepSeek credential and available balance verified.",flush=True)
    assert user(["test","!","-r",f"/proc/{os.getpid()}/environ"],10).returncode==0
    assert user(["test","!","-r",str(WORK/"launch/.git/config")],10).returncode==0
    # Public research occurs BEFORE copying selected product source.
    checked(["mkdir","-p",str(RESEARCH)])
    server=http.server.HTTPServer(("127.0.0.1",18765),Handler)
    threading.Thread(target=server.serve_forever,daemon=True).start()
    checked([str(HOME/".local/bin/hermes"),"config","set","agent.max_turns","6"])
    research_prompt="""Public-only research for a global map homepage. No private source or credentials. Read relevant installed skills (grounded-citations, spike, browser/web research as useful). Find current official documentation of MapLibre GL JS globe and atmosphere, labels, Safari/WebGL, comparison to a custom orthographic Canvas/WebGL globe, and accessibility/mobile performance. Use web_search and browser_exec where useful, not invented facts. Research public design references for elegant globe interaction, not proprietary assets. Write RESEARCH.md in the current workspace with source URLs, dates if known, concrete tradeoffs, licensing and a recommendation framework. Do not execute code from websites or install unreviewed dependencies. Save the file early and update it as findings improve. This is preparation for a real implementation, not a final mission."""
    result["research_exit"]=hermes(RESEARCH,research_prompt,"file,terminal,web,browser,skills",300)
    notes=bounded_read(RESEARCH/"RESEARCH.md",30000)
    if notes and not SECRET_VALUE.search(notes.encode()): (OUT/"RESEARCH.md").write_text(notes)
    kill_agent()
    phase="code"
    firewall()
    sanitized=TEMP/"ux01-sanitized"
    snapshot(BASE,sanitized,scan=True)
    # Copy a fresh frontend snapshot only, no Git credentials or unrelated history.
    subprocess.run(["sudo","rm","-rf","--",str(MISSION)],check=True)
    subprocess.run(["sudo","cp","-a",str(sanitized),str(MISSION)],check=True)
    subprocess.run(["sudo","chown","-R","wvtest:wvtest",str(MISSION)],check=True)
    subprocess.run(["sudo","install","-o","wvtest","-g","wvtest","-m","600",str(BRIEF),str(MISSION/"MISSION.md")],check=True)
    for name in ("chromium-1440x900-home.png","chromium-390x844-home.png"):
        target=MISSION/("before-desktop.png" if "1440" in name else "before-mobile.png")
        subprocess.run(["sudo","install","-o","wvtest","-g","wvtest","-m","600",str(TEMP/"wv-prior-evidence"/name),str(target)],check=True)
    note=TEMP/"ux01-research.md";note.write_text(notes or "Research incomplete. Do not invent sources.")
    subprocess.run(["sudo","install","-o","wvtest","-g","wvtest","-m","600",str(note),str(MISSION/"RESEARCH.md")],check=True)
    # Dependencies were installed from the verified lockfile in a separate no-key step.
    subprocess.run(["sudo","cp","-a",str(BASE/"node_modules"),str(MISSION/"node_modules")],check=True)
    subprocess.run(["sudo","chown","-R","wvtest:wvtest",str(MISSION/"node_modules")],check=True)
    checked(["bash","-c","cd /home/wvtest/mission && if [ ! -e node_modules/playwright ]; then ln -s /opt/wv-qa/node_modules/playwright node_modules/playwright; fi"])
    # The vision bridge reads screenshots as the unprivileged user, not as the runner.
    vision=TEMP/"wv-vision.py"
    vision.write_text("""import base64,json,sys,urllib.request
from pathlib import Path
if len(sys.argv) not in (3,4): raise SystemExit('usage: python3 /opt/wv-qa/vision.py image.png [image2.png] question')
images=[]
for n in sys.argv[1:-1]:
    p=Path(n).resolve()
    if not p.is_relative_to(Path('/home/wvtest/mission')):raise SystemExit('Outside mission')
    raw=p.read_bytes()
    if len(raw)>1024*1024 or not raw.startswith(b'\\x89PNG\\r\\n\\x1a\\n'):raise SystemExit('Invalid or large PNG')
    images.append('data:image/png;base64,'+base64.b64encode(raw).decode())
body=json.dumps({'images':images,'question':sys.argv[-1]}).encode()
req=urllib.request.Request('http://127.0.0.1:18765/vision',data=body,headers={'Content-Type':'application/json'})
with urllib.request.urlopen(req,timeout=105) as r:print(json.load(r)['observation'])
""")
    subprocess.run(["sudo","install","-m","755",str(vision),"/opt/wv-qa/vision.py"],check=True)
    checked([str(HOME/".local/bin/hermes"),"config","set","agent.max_turns","24"])
    checked([str(HOME/".local/bin/hermes"),"config","set","agent.budget_warning_ratio","0.75"])
    prompt="""Tu es le développeur DeepSeek chargé de la mission UX-01, méthode A. Lis MISSION.md intégralement, puis RESEARCH.md, les sources et les tests existants. Respecte toutes les exigences du cahier initial. Lis les skills installés pertinents et applique-les; ne te contente pas de les nommer. Le code est un snapshot autorisé du frontend de lancement, sans dépôt distant. Analyse les captures avant modification avec python3 /opt/wv-qa/vision.py before-desktop.png before-mobile.png 'analyse la composition et les cinq modes'. Utilise les résultats de la recherche publique, examine le code et réalise une vraie amélioration. Tu as accès au terminal, aux fichiers et à Playwright local; pas de réseau externe à cette étape, pas de nouvelle dépendance à télécharger. Si un moteur alternatif demande une dépendance non installée, documente la décision et travaille sur les améliorations compatibles plutôt que bloquer. Utilise npm run build, le script existant et des captures de ta version; commande de vision disponible une seconde fois pour deux PNG après modification. Le contrôleur effectuera aussi des tests indépendants. Sauvegarde MISSION_CHECKPOINT.md tôt puis mets-le à jour: décisions, skills réellement utilisés, sources, fichiers, tests, mesures, défauts et prochaines étapes. Ne termine pas par un plan seul: modifie réellement le frontend et vérifie. Ne fabrique rien. Pas de déploiement. Si limite de temps/appels, laisse un candidat compilable et une reprise précise. La qualité et la preuve priment sur la prétention d'avoir tout terminé."""
    result["agent_exit"]=hermes(MISSION,prompt,"file,terminal,skills,todo",960)
    kill_agent()
    # Independent build from the modified files, not self-reported success.
    build=user(["bash","-c","cd /home/wvtest/mission && npm run build"],180,True)
    result["checks"]["build"]=build.returncode==0
    log=(build.stdout+"\n"+build.stderr)[-30000:]
    if not SECRET_VALUE.search(log.encode()): (OUT/"build.log").write_text(log)
    if build.returncode==0:
        preview=subprocess.Popen(clean+["bash","-c","cd /home/wvtest/mission && npm run preview -- --host 127.0.0.1 --port 5399 --strictPort"],cwd="/tmp",stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        try:
            ready=False
            for _ in range(25):
                try:
                    with urllib.request.urlopen("http://127.0.0.1:5399/",timeout=1) as r:ready=r.status==200
                except Exception:pass
                if ready:break
                time.sleep(1)
            if ready:
                # Remove any model-authored evidence before trusted baseline.
                checked(["bash","-c","cd /home/wvtest/mission && rm -rf evidence && mkdir evidence"])
                qa=user(["bash","-c","cd /home/wvtest/mission && node /opt/wv-qa/baseline.mjs"],240,True)
                result["checks"]["browser_run"]=qa.returncode==0
                measured=bounded_read(MISSION/"evidence/baseline.json",30000)
                if measured:
                    rows=json.loads(measured)
                    result["checks"]["three_home_country_routes"]=len(rows)==3 and all(r.get("home") and r.get("country") for r in rows)
                    result["checks"]["modes_below_all"]=len(rows)==3 and all(r.get("layout",{}).get("modesBelowGlobe") for r in rows)
                    result["checks"]["no_detected_overflow_or_pageerror"]=len(rows)==3 and all(r.get("pageErrors")==0 and r.get("layout",{}).get("scrollWidth",10**6)<=r.get("layout",{}).get("viewport",0)+2 for r in rows)
                    result["measurements"]=rows
        finally:
            preview.terminate();kill_agent()
    result["status"]="candidate-built" if result["checks"].get("build") else "partial"
except Exception as e:
    result["blocker"]=type(e).__name__+": "+str(e)[:300]
    print("Mission controller stopped:",type(e).__name__,flush=True)
finally:
    kill_agent()
    if server:server.shutdown()
    preserve()
    # A compiled candidate is not the same as a fully accepted mission.
    if not result["checks"].get("patch_nonempty") or not result["checks"].get("build"): raise SystemExit(1)
