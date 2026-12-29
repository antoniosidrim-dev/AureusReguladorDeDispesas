# Aureus — Meu Regulador de Despesas

Aplicativo financeiro PWA para acompanhar receitas, despesas, dívidas, metas, calendário, relatórios, exportações e armazenamento local.

## Executar localmente

```powershell
py -u .\servidor_aureus.py
```

Abra `http://127.0.0.1:4173`.

O `servidor_aureus.py` é apenas um servidor local de arquivos estáticos e health check. A área do assistente funciona em modo local temporário, sem conexão com serviços externos.

## Instalar como aplicativo

- Android: Chrome > menu > Instalar aplicativo.
- Windows: Chrome ou Edge > menu > Instalar Aureus.
- iPhone: Safari > Compartilhar > Adicionar à Tela de Início.

## Publicação do frontend

O frontend pode ser publicado no GitHub Pages pelo workflow em `.github/workflows/deploy-pages.yml`. O workflow publica o HTML, CSS, JavaScript, manifesto, Service Worker e ícones.

## Segurança e dados

- Os dados financeiros permanecem no dispositivo do usuário.
- Não existem chaves de API ou credenciais no projeto.
- O Service Worker armazena apenas recursos estáticos do aplicativo.
- O projeto está preparado para receber posteriormente o Aureus Intelligence, sem ativar uma integração externa agora.
