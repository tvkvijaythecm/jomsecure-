"""Local Secure+ integration preview. Python 3.10+, no extra dependencies."""
import os, re, json, csv, urllib.parse, urllib.request, xml.etree.ElementTree as ET
from pathlib import Path
from http.server import BaseHTTPRequestHandler, HTTPServer
from decimal import Decimal

USER = os.getenv("REGCHECK_USERNAME")
BIKE = os.getenv("REGCHECK_MOTORCYCLE_CONFIRMED") == "yes"
SOURCE = os.getenv("VALUATIONS_CSV")
API = 'https://www.regcheck.org.uk/api/reg.asmx/CheckMalaysia'
HTML = Path(__file__).with_name('SecurePlus-Premium.html').read_bytes()
if USER:
    HTML = HTML.replace(b',live=false;',b',live=true;',1)

def identification(plate):
    fields = urllib.parse.urlencode(dict(RegistrationNumber=plate, username=USER)).encode()
    with urllib.request.urlopen(API, data=fields, timeout=10) as response:
        root = ET.fromstring(response.read(1000000))
    return json.loads(root.findtext('.//{*}vehicleJson') or '{}')

def match(kind, data):
    make = (data.get('CarMake') or {}).get('CurrentTextValue')
    model = (data.get('CarModel') or {}).get('CurrentTextValue')
    year = str(data.get('RegistrationYear',''))
    if not (make and model and re.fullmatch('[0-9]{4}',year)):
        return {}
    out = dict(model=f'{make} {model}',year=int(year),value=None)
    code = data.get('NVIC')
    if SOURCE and code:
        with open(SOURCE, encoding='utf-8-sig', newline='') as f:
            matches = [row for row in csv.DictReader(f) if (row['kind'],row['nvic'],row['registration_year'])==(kind,code,year)]
        if len(matches)==1:
            amount=Decimal(matches[0]['market_value_rm'])
            if amount.is_finite() and 0<amount<=10000000:
                out['value']=float(amount)
    return out

class App(BaseHTTPRequestHandler):
    def reply(self,code,body=b'{}',mime='application/json'):
        self.send_response(code)
        self.send_header('Content-Type',mime)
        self.send_header('Cache-Control','no-store')
        self.send_header('X-Frame-Options','DENY')
        self.end_headers()
        self.wfile.write(body)
    def do_GET(self):
        if self.path=='/':return self.reply(200,HTML,'text/html; charset=utf-8')
        self.reply(404)
    def do_POST(self):
        if self.path!='/api/vehicle' or not USER:return self.reply(404)
        if self.headers.get('Origin')!='http://127.0.0.1:4190' or self.headers.get('Content-Type')!='application/json':
            return self.reply(403)
        try:
            n=int(self.headers['Content-Length'])
            if not 0<n<=256:return self.reply(400)
            req=json.loads(self.rfile.read(n))
            plate,kind=req['plate'],req['kind']
            if kind not in ('car','motorcycle') or len(plate)>12 or not re.fullmatch('[A-Z]+[0-9]+[A-Z]*',plate):
                return self.reply(400)
        except (KeyError,ValueError,TypeError):return self.reply(400)
        if kind=='motorcycle' and not BIKE:return self.reply(501)
        try:
            result=match(kind,identification(plate))
        except Exception:return self.reply(502)
        self.reply(200,json.dumps(result).encode())

if __name__=='__main__':
    print('Open http://127.0.0.1:4190/')
    HTTPServer(('127.0.0.1',4190),App).serve_forever()
