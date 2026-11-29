# Đổi .docx sang PDF bằng LibreOffice (cập nhật mục lục). Chạy: python3 tools/docx-to-pdf-libreoffice.py <in.docx> <out.pdf> [...]
import sys, time, subprocess, uno
from com.sun.star.beans import PropertyValue
def pv(n,v):
    p=PropertyValue(); p.Name=n; p.Value=v; return p
proc=subprocess.Popen(["soffice","--headless","--invisible","--norestore","--accept=socket,host=localhost,port=2002;urp;"])
ctx=None
for _ in range(60):
    try:
        local=uno.getComponentContext()
        r=local.ServiceManager.createInstanceWithContext("com.sun.star.bridge.UnoUrlResolver",local)
        ctx=r.resolve("uno:socket,host=localhost,port=2002;urp;StarOffice.ComponentContext"); break
    except Exception: time.sleep(1)
desk=ctx.ServiceManager.createInstanceWithContext("com.sun.star.frame.Desktop",ctx)
for src,dst in zip(sys.argv[1::2],sys.argv[2::2]):
    d=desk.loadComponentFromURL(uno.systemPathToFileUrl(src),"_blank",0,(pv("Hidden",True),))
    d.getTextFields().refresh()
    for _ in range(2):
        idx=d.getDocumentIndexes()
        for i in range(idx.getCount()): idx.getByIndex(i).update()
        d.refresh()
    d.storeToURL(uno.systemPathToFileUrl(dst),(pv("FilterName","writer_pdf_Export"),))
    d.close(True)
try: desk.terminate()
except Exception: pass
proc.wait(timeout=30)
