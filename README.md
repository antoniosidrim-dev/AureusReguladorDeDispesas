# Aureus

Aureus é um sistema financeiro PWA com despesas, receitas, dívidas, metas, calendário, relatórios, Excel, PDF e assistente financeiro.

## Executar localmente

```powershell
py -u .\servidor_aureus.py
```

Abra `http://127.0.0.1:4173`.

## Configurar Gemini

A chave nunca deve ser colocada no HTML, CSS ou JavaScript.

No terminal:

```powershell
$env:GEMINI_API_KEY="SUA_CHAVE_AQUI"
py -u .\servidor_aureus.py
```

A variável de ambiente aceita estes nomes adicionais:

- `GEMINI_MODEL`: modelo usado, padrão `gemini-2.5-flash`.
- `AUREUS_ORIGEM_PERMITIDA`: origem autorizada pelo CORS.
- `PORT`: porta usada pelo serviço em produção.

## Publicar frontend no GitHub Pages

1. Crie um repositório no GitHub chamado, por exemplo, `aureus`.
2. Inicialize e envie o projeto:

```powershell
git init
git add .
git commit -m "Publicar Aureus"
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/aureus.git
git push -u origin main
```

3. No GitHub, abra **Settings > Pages**.
4. Selecione **GitHub Actions** como fonte.
5. Aguarde o workflow `Publicar Aureus no GitHub Pages`.

O workflow publica `index.html`, CSS, JavaScript, manifesto e service worker.

## Publicar backend no Render

1. Abra https://render.com e crie uma conta.
2. Selecione **New > Blueprint**.
3. Conecte o repositório GitHub.
4. Render encontrará `render.yaml`.
5. Informe `GEMINI_API_KEY` no painel secreto do serviço.
6. Informe `AUREUS_ORIGEM_PERMITIDA` com a URL do GitHub Pages, por exemplo:

```text
https://SEU_USUARIO.github.io/aureus
```

7. Copie a URL pública gerada pelo Render, por exemplo:

```text
https://aureus-api.onrender.com
```

No Aureus, abra Configurações e informe:

```text
https://aureus-api.onrender.com/api/assistente
```

A configuração fica salva neste navegador.

## Instalar como app

- Android: Chrome > menu > Instalar aplicativo.
- Windows: Chrome/Edge > menu > Instalar Aureus.
- iPhone: Safari > Compartilhar > Adicionar à Tela de Início.

A PWA não gera APK. Para Play Store, será necessário empacotar o frontend com Capacitor ou Trusted Web Activity.
