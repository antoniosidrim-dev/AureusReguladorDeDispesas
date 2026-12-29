import json
import os
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


PASTA_SITE = Path(__file__).resolve().parent
PORTA_PADRAO = 4173


class ServidorAureus(BaseHTTPRequestHandler):
    def do_GET(self):
        caminho = self.path.split('?', 1)[0]

        if caminho == '/health':
            self.enviar_json(200, {'status': 'ok', 'servidor': 'Aureus'})
            return

        partes_sensiveis = ('.git', '.env', '__pycache__', 'servidor_aureus.py')
        if any(parte in caminho.lower() for parte in partes_sensiveis):
            self.enviar_erro_json(403, 'Acesso nao permitido')
            return

        if caminho in ('', '/'):
            caminho = '/index.html'

        arquivo = (PASTA_SITE / caminho.lstrip('/')).resolve()
        if PASTA_SITE not in arquivo.parents and arquivo != PASTA_SITE:
            self.enviar_erro_json(403, 'Acesso nao permitido')
            return

        if not arquivo.is_file():
            self.enviar_erro_json(404, 'Arquivo nao encontrado')
            return

        tipos = {
            '.html': 'text/html; charset=utf-8',
            '.webmanifest': 'application/manifest+json; charset=utf-8',
            '.css': 'text/css; charset=utf-8',
            '.js': 'application/javascript; charset=utf-8',
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.jpeg': 'image/jpeg',
            '.webp': 'image/webp',
            '.svg': 'image/svg+xml',
        }
        dados = arquivo.read_bytes()
        self.send_response(200)
        self.send_header('Content-Type', tipos.get(arquivo.suffix.lower(), 'application/octet-stream'))
        self.send_header('Content-Length', str(len(dados)))
        self.enviar_cabecalhos_seguranca()
        self.end_headers()
        self.wfile.write(dados)

    def do_POST(self):
        self.enviar_erro_json(404, 'Nenhuma API esta ativa neste servidor.')

    def enviar_json(self, status, dados):
        corpo = json.dumps(dados, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(corpo)))
        self.enviar_cabecalhos_seguranca()
        self.end_headers()
        self.wfile.write(corpo)

    def enviar_erro_json(self, status, mensagem):
        self.enviar_json(status, {'erro': mensagem})

    def enviar_cabecalhos_seguranca(self):
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-Frame-Options', 'DENY')
        self.send_header('Referrer-Policy', 'strict-origin-when-cross-origin')
        self.send_header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
        self.send_header('Content-Security-Policy', "default-src 'self'; script-src 'self' https://unpkg.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; connect-src 'self' https:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'")

    def log_message(self, formato, *argumentos):
        print('%s - %s' % (self.address_string(), formato % argumentos))


porta = int(os.getenv('PORTA_AUREUS', os.getenv('PORT', str(PORTA_PADRAO))))
servidor = ThreadingHTTPServer(('0.0.0.0', porta), ServidorAureus)
print(f'Aureus disponivel em http://127.0.0.1:{porta}', flush=True)
servidor.serve_forever()
