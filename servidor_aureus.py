import json
import os
import sys
import time
from collections import defaultdict
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

PASTA_SITE = Path(__file__).resolve().parent
PORTA_PADRAO = 4173
REGISTRO_TAXA = defaultdict(list)


def origem_autorizada():
    valor = os.getenv('AUREUS_ORIGEM_PERMITIDA', '').strip()
    return valor or 'http://127.0.0.1:4173'


def origem_da_requisicao(origem):
    if not origem:
        return True
    autorizada = origem_autorizada()
    if autorizada == '*':
        return True
    return origem.rstrip('/') == autorizada.rstrip('/')


def limite_de_requisicoes(ip):
    agora = time.time()
    janela = 60
    limite = 20
    chamadas = [momento for momento in REGISTRO_TAXA[ip] if agora - momento < janela]
    if len(chamadas) >= limite:
        REGISTRO_TAXA[ip] = chamadas
        return False
    chamadas.append(agora)
    REGISTRO_TAXA[ip] = chamadas
    return True


class ServidorAureus(BaseHTTPRequestHandler):
    def do_GET(self):
        caminho = self.path.split('?', 1)[0]
        if caminho == '/health':
            self.enviar_json(200, {
                'status': 'ok',
                'geminiConfigurado': bool(os.getenv('GEMINI_API_KEY', '').strip()),
                'modelo': os.getenv('GEMINI_MODEL', 'gemini-2.5-flash').strip()
            })
            return
        partes_sensiveis = ('.git', '.env', '__pycache__', 'servidor_aureus.py')
        if any(parte in caminho.lower() for parte in partes_sensiveis):
            self.enviar_erro_json(403, 'Acesso não permitido')
            return
        if caminho == '/' or caminho == '':
            caminho = '/index.html'

        arquivo = (PASTA_SITE / caminho.lstrip('/')).resolve()
        if PASTA_SITE not in arquivo.parents and arquivo != PASTA_SITE:
            self.enviar_erro_json(403, 'Acesso não permitido')
            return

        if not arquivo.is_file():
            self.enviar_erro_json(404, 'Arquivo não encontrado')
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
        tipo = tipos.get(arquivo.suffix.lower(), 'application/octet-stream')
        dados = arquivo.read_bytes()
        self.send_response(200)
        self.send_header('Content-Type', tipo)
        self.send_header('Content-Length', str(len(dados)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('X-Frame-Options', 'DENY')
        self.send_header('Referrer-Policy', 'strict-origin-when-cross-origin')
        self.send_header('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
        self.send_header('Content-Security-Policy', "default-src 'self'; script-src 'self' https://unpkg.com https://cdn.jsdelivr.net https://cdnjs.cloudflare.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com data:; img-src 'self' data: blob: https:; connect-src 'self' https:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'")
        self.end_headers()
        self.wfile.write(dados)

    def do_OPTIONS(self):
        origem = self.headers.get('Origin')
        if not origem_da_requisicao(origem):
            self.enviar_erro_json(403, 'Origem nao autorizada')
            return
        self.send_response(204)
        origem_permitida = origem or origem_autorizada()
        self.send_header('Access-Control-Allow-Origin', origem_permitida)
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.send_header('Content-Length', '0')
        self.end_headers()

    def do_POST(self):
        origem = self.headers.get('Origin')
        if not origem_da_requisicao(origem):
            self.enviar_erro_json(403, 'Origem não autorizada')
            return
        ip = self.client_address[0]
        if not limite_de_requisicoes(ip):
            self.enviar_erro_json(429, 'Muitas requisições. Aguarde um minuto.')
            return
        if self.path != '/api/assistente':
            self.enviar_erro_json(404, 'Endpoint não encontrado')
            return

        chave = os.getenv('GEMINI_API_KEY', '').strip()
        if not chave:
            self.enviar_erro_json(503, 'GEMINI_API_KEY não configurada no servidor.')
            return

        try:
            tamanho = int(self.headers.get('Content-Length', '0'))
            if tamanho <= 0 or tamanho > 100000:
                self.enviar_erro_json(413, 'Pergunta ou contexto muito grande.')
                return

            corpo = json.loads(self.rfile.read(tamanho).decode('utf-8'))
            pergunta = str(corpo.get('pergunta', '')).strip()[:1200]
            resumo = str(corpo.get('resumo', '')).strip()[:6000]
            historico = corpo.get('historico', [])
            if not isinstance(historico, list):
                historico = []

            if not pergunta:
                self.enviar_erro_json(400, 'Pergunta vazia.')
                return

            mensagens = []
            for item in historico[-8:]:
                if not isinstance(item, str):
                    continue
                mensagens.append(item[:500])

            instrucao = (
                'Você é Aure, assistente conversacional do Aureus, um aplicativo brasileiro de controle financeiro. '
                'Responda em português do Brasil, de forma clara, direta e acolhedora. '
                'Responda também perguntas gerais sobre produtos, compras, animais, comida, lazer, livros, carros e outros assuntos do dia a dia. '
                'Quando a pergunta envolver uma compra ou preço, avalie o impacto financeiro usando os dados fornecidos, mas também explique o item de forma útil. '
                'Conheça o funcionamento do app: Painel resume saldo e indicadores; Despesas registram gastos; Receitas registram entradas; Dívidas acompanham credor, parcelas, valor pago e restante; Metas acompanham objetivo, prazo, progresso e aporte mensal; Livro-Caixa mostra movimentos confirmados e permite CSV; Saúde Financeira mostra pontuação, diagnóstico e simulador; Calculadora faz contas. '
                'Quando perguntarem quem criou o app ou a IA, responda: Antonio Sidrim, desenvolvedor da equipe Aureus Software. '
                'Explique o uso em passos numerados quando a pessoa perguntar como fazer algo no app. '
                'Não invente dados financeiros do usuário nem trate uma estimativa como fato. '
                'Não ofereça uma recomendação específica de investimento ou produto sem explicar riscos, liquidez e prazo. '
                'Para assuntos financeiros incertos, use linguagem educativa e sugira apoio profissional.\n\n'
                f'Dados financeiros reais do usuário:\n{resumo}\n\n'
                f'Histórico recente: {" | ".join(mensagens)}'
            )

            modelo = os.getenv('GEMINI_MODEL', 'gemini-2.5-flash').strip()
            url = f'https://generativelanguage.googleapis.com/v1beta/models/{modelo}:generateContent'
            payload = {
                'system_instruction': {
                    'parts': [{'text': instrucao}]
                },
                'contents': [{
                    'role': 'user',
                    'parts': [{'text': pergunta}]
                }],
                'generationConfig': {
                    'temperature': 0.6,
                    'maxOutputTokens': 900
                }
            }

            requisicao = Request(
                url,
                data=json.dumps(payload).encode('utf-8'),
                headers={
                    'Content-Type': 'application/json',
                    'x-goog-api-key': chave
                },
                method='POST'
            )

            with urlopen(requisicao, timeout=45) as resposta:
                resposta_json = json.loads(resposta.read().decode('utf-8'))

            candidatos = resposta_json.get('candidates') or []
            texto_resposta = ''
            if candidatos:
                partes = candidatos[0].get('content', {}).get('parts', [])
                texto_resposta = ''.join(parte.get('text', '') for parte in partes).strip()

            if not texto_resposta:
                self.enviar_erro_json(502, 'Gemini não retornou uma resposta válida.')
                return

            self.enviar_json(200, {'resposta': texto_resposta})
        except HTTPError as erro:
            detalhes = erro.read().decode('utf-8', 'replace')[:500]
            print(f'Erro Gemini HTTP {erro.code}: {detalhes}', file=sys.stderr)
            self.enviar_erro_json(502, 'Não foi possível consultar o Gemini.')
        except URLError as erro:
            print(f'Erro Gemini de rede: {erro}', file=sys.stderr)
            self.enviar_erro_json(502, 'Falha de conexão ao consultar o Gemini.')
        except json.JSONDecodeError:
            self.enviar_erro_json(400, 'Corpo da requisição inválido.')
        except Exception as erro:
            print(f'Erro servidor Aureus: {erro}', file=sys.stderr)
            self.enviar_erro_json(500, 'Erro interno ao gerar resposta.')

    def enviar_json(self, status, dados):
        corpo = json.dumps(dados, ensure_ascii=False).encode('utf-8')
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(corpo)))
        self.send_header('Cache-Control', 'no-store')
        self.send_header('X-Content-Type-Options', 'nosniff')
        self.send_header('Cross-Origin-Resource-Policy', 'same-origin')
        self.send_header('Cross-Origin-Opener-Policy', 'same-origin')
        origem_permitida = origem_autorizada()
        self.send_header('Access-Control-Allow-Origin', origem_permitida)
        self.end_headers()
        self.wfile.write(corpo)

    def enviar_erro_json(self, status, mensagem):
        self.enviar_json(status, {'erro': mensagem})

    def log_message(self, formato, *argumentos):
        print('%s - %s' % (self.address_string(), formato % argumentos))


porta = int(os.getenv('PORTA_AUREUS', os.getenv('PORT', str(PORTA_PADRAO))))
servidor = ThreadingHTTPServer(('0.0.0.0', porta), ServidorAureus)
print(f'Aureus disponível em http://127.0.0.1:{porta}', flush=True)
print('Configure GEMINI_API_KEY antes de iniciar para ativar o Gemini.', flush=True)
servidor.serve_forever()
