# Revisão de segurança Aureus

## Controles implementados

- Senhas novas possuem hash PBKDF2 com sal aleatório.
- Senhas recém-cadastradas exigem pelo menos 10 caracteres.
- Existe bloqueio temporário após cinco tentativas incorretas.
- Sessões locais expiram após oito horas.
- Dados locais são isolados por identificador de usuário.
- Dados JSON inválidos no navegador são tratados como vazios.
- URLs de API aceitam somente HTTPS ou localhost HTTP.
- URLs informadas precisam apontar para o endpoint `/api/assistente`.
- Conteúdo retornado pela IA é convertido com escape HTML antes da apresentação.
- Campos vindos do armazenamento são escapados ao abrir formulários de edição.
- O servidor limita o tamanho do corpo da requisição.
- O servidor aplica limite de vinte requisições por minuto por IP.
- O servidor bloqueia origens não configuradas.
- Acesso a arquivos ocultos, `.git`, `.env` e arquivos sensíveis é bloqueado.
- O servidor envia nosniff, X-Frame-Options, Referrer-Policy e Permissions-Policy.
- O frontend envia uma política CSP compatível com bibliotecas externas usadas.
- Arquivos financeiros e credenciais não são registrados em logs.

## Riscos residuais importantes

- Não existe banco de dados nem servidor de autenticação independente nesta versão.
- Usuários e dados podem ser alterados por alguém com acesso ao navegador ou ao dispositivo.
- `localStorage` não oferece proteção contra malware ou acesso físico ao navegador.
- O sistema atual não substitui revisão profissional de segurança e financeira.
- A conexão ao backend deve ser feita por HTTPS em produção.
- Antes de produção, adicione banco PostgreSQL, sessões criptografadas no servidor, MFA e recuperação segura de conta.

## Antes de publicar

1. Configure `AUREUS_ORIGEM_PERMITIDA` com o domínio HTTPS real.
2. Configure `GEMINI_API_KEY` somente no provedor de backend.
3. Não faça commit de arquivos `.env` ou `localStorage`.
4. Adicione autenticação real no servidor antes de aceitar dados financeiros públicos.
5. Realize testes de invasão com XSS, acesso cruzado e tentativa de excesso de requisições.
