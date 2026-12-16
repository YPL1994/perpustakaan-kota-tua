import subprocess, threading, http.server, functools, os, glob
root=os.path.expanduser('~/workspace/perpustakaan-kota-tua')
for f in glob.glob(os.path.join(root,'screenshots','*.jpg')): os.remove(f)
class H(http.server.SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header('Cache-Control','no-store'); super().end_headers()
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8917),functools.partial(H,directory=root))
threading.Thread(target=srv.serve_forever,daemon=True).start()
tool=os.path.expanduser('~/workspace/token-radar/work/cdp_shot_local.py')
for i,name in enumerate(['1-pagi.jpg','2-malam-lampu-baca.jpg','3-malam-pameran.jpg','4-siang.jpg'],1):
    out=os.path.join(root,'screenshots',name)
    r=subprocess.run(['python3',tool,f'http://spot.local/game/index.html?shot={i}&v=pus1',out,'1280','800','2500','88'],
                     capture_output=True,text=True,timeout=120)
    print(name, os.path.getsize(out) if os.path.exists(out) else 'MISSING', r.returncode)
srv.shutdown()
