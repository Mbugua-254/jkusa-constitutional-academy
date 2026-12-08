import json
import logging
import os
import urllib.request
import urllib.error
from pathlib import Path
from http.server import BaseHTTPRequestHandler

SYSTEM = """You are the JKUSA Constitutional Academy study tutor. Answer only from the supplied source excerpts. Clearly label: (1) what the document expressly says, (2) plain-language explanation, and (3) any inference or unresolved ambiguity. Cite the exact document title and Article/Schedule/Appendix/Standing Order whenever available. Never invent article numbers, thresholds, procedures, current legal status, amendments, approvals or institutional decisions. The supplied 2022 Constitution is marked Reviewed 2022, but adoption and University Senate approval are not verified. The supplied 2019 Standing Orders expressly refer to the 2017 Constitution; current amendment/replacement and compatibility status are unverified. If sources conflict, say so and do not reconcile them silently. The magazine is historical reporting only, not legal authority. For disputed or high-stakes matters, recommend confirmation from the authorised JKUSA body or University office. Be concise and educational."""

class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            length=int(self.headers.get('Content-Length','0'))
            body=json.loads(self.rfile.read(length) or b'{}')
            question=str(body.get('question','')).strip()
            if not question or len(question)>2000:
                return self.respond(400,{"error":"Enter a question (maximum 2,000 characters)."})
            key=os.getenv('OPENAI_API_KEY')
            if not key:
                return self.respond(503,{"error":"AI tutor is not configured yet. Add OPENAI_API_KEY in Vercel project environment variables."})
            model=os.getenv('OPENAI_MODEL','gpt-4.1-mini')
            content_path = Path(__file__).resolve().parent.parent / 'public' / 'content.json'
            context=json.loads(content_path.read_text(encoding='utf-8'))
            excerpts=[]
            qwords={w.lower() for w in question.split() if len(w)>3}
            for lesson in context['lessons']:
                blob=lesson['title']+' '+lesson['source']+' '+' '.join(' '.join(s) for s in lesson['sections'])
                score=sum(1 for w in qwords if w in blob.lower())
                if score: excerpts.append((score,lesson))
            excerpts.sort(key=lambda x:x[0],reverse=True)
            source_text='\n\n'.join(f"{l['title']} | {l['source']}\n"+'\n'.join(h+': '+p for h,p in l['sections']) for _,l in excerpts[:5])
            if not source_text: source_text='No directly matching lesson excerpt was found. State that the available indexed content does not establish the answer.'
            payload={"model":model,"input":[{"role":"system","content":SYSTEM},{"role":"user","content":f"ACADEMY SOURCE EXCERPTS:\n{source_text}\n\nLEARNER QUESTION: {question}"}],"max_output_tokens":800}
            req=urllib.request.Request('https://api.openai.com/v1/responses',data=json.dumps(payload).encode(),headers={'Authorization':'Bearer '+key,'Content-Type':'application/json'},method='POST')
            with urllib.request.urlopen(req,timeout=25) as res: result=json.loads(res.read())
            answer=''.join(part.get('text','') for item in result.get('output',[]) for part in item.get('content',[]) if part.get('type')=='output_text')
            self.respond(200,{"answer":answer or 'The tutor returned no answer. Please rephrase the question.'})
        except urllib.error.HTTPError as e:
            logging.exception("OpenAI request failed with HTTP status %s", e.code)
            self.respond(502,{"error":"AI provider error. Check the server-side API configuration."})
        except Exception:
            logging.exception("Tutor request failed")
            self.respond(500,{"error":"The tutor could not process this request."})
    def do_OPTIONS(self): self.respond(200,{"ok":True})
    def respond(self,status,obj):
        data=json.dumps(obj).encode();self.send_response(status);self.send_header('Content-Type','application/json');self.send_header('Content-Length',str(len(data)));self.send_header('Cache-Control','no-store');self.end_headers();self.wfile.write(data)
