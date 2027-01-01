const chaveUsuarios = 'aureusUsuarios';
const chaveSessao = 'aureusSessaoAtiva';
const chaveDados = 'aureusDados';
const chaveSessaoSegura = 'aureusSessaoExpiraEm';
const chaveTentativasLogin = 'aureusTentativasLogin';
const prefixoHistoricoAssistente = 'aureusAssistenteHistorico:';

const categoriasPadrao = ['Alimentação','Moradia','Transporte','Saúde','Educação','Lazer','Compras','Assinaturas','Contas básicas','Outros'];
let usuarioAtual = null;
let dadosUsuario = null;
let periodoAtual = 'mes';
let dataCalendario = new Date();
let modoCalendario = 'mes';
let graficoPainel = null;
let graficoMensal = null;
let graficoCategorias = null;

const formatadorDinheiro = new Intl.NumberFormat('pt-BR',{style:'currency',currency:'BRL'});
const formatadorData = new Intl.DateTimeFormat('pt-BR',{day:'2-digit',month:'2-digit',year:'numeric'});

function obterUsuarios(){try{const usuarios=JSON.parse(localStorage.getItem(chaveUsuarios)||'{}');return usuarios&&typeof usuarios==='object'&&!Array.isArray(usuarios)?usuarios:{}}catch(erro){console.error('Usuários locais inválidos:',erro);return{}}}
function salvarUsuarios(usuarios){localStorage.setItem(chaveUsuarios,JSON.stringify(usuarios))}
function obterDados(){try{const dados=JSON.parse(localStorage.getItem(chaveDados)||'{}');return dados&&typeof dados==='object'&&!Array.isArray(dados)?dados:{}}catch(erro){console.error('Dados locais inválidos:',erro);return{}}}
function salvarDados(){const todos=obterDados();todos[usuarioAtual.id]=dadosUsuario;localStorage.setItem(chaveDados,JSON.stringify(todos))}
function novoIdentificador(){return `${Date.now()}-${Math.random().toString(36).slice(2,9)}`}
function agoraIso(){return new Date().toISOString()}
function formatoDataLocal(data){const ano=data.getFullYear();const mes=String(data.getMonth()+1).padStart(2,'0');const dia=String(data.getDate()).padStart(2,'0');return `${ano}-${mes}-${dia}`}
function analisarData(valor){if(!valor)return null;const partes=valor.slice(0,10).split('-');return new Date(Number(partes[0]),Number(partes[1])-1,Number(partes[2]))}
function formatarDinheiro(valor){return formatadorDinheiro.format(Number(valor)||0)}
function formatarData(valor){const data=typeof valor==='string'?analisarData(valor):valor;return data?formatadorData.format(data):'-'}
function converterDecimal(valor){const numero=typeof valor==='string'?Number(valor.replace(',','.')):Number(valor);return Number.isFinite(numero)?Math.round(numero*100)/100:0}

function chaveHistoricoAssistente(){return usuarioAtual?.id?`${prefixoHistoricoAssistente}${usuarioAtual.id}`:null}
function contemDadoSensivelAssistente(texto){return /\b(senha|password|token|chave secreta|codigo de seguranca|cpf|rg|cartao de credito|numero do cartao|sou gay|sou lesbica|sou trans|estou triste|estou deprimido|estou ansioso|minha doenca|meu diagnostico)\b/i.test(String(texto||'').normalize('NFD').replace(/[\u0300-\u036f]/g,''))}
function salvarHistoricoAssistente(pergunta,resposta,tipo='normal'){
  const chave=chaveHistoricoAssistente();if(!chave)return;
  if(contemDadoSensivelAssistente(pergunta)){console.info('Mensagem sensível mantida apenas nesta sessão e não salva no histórico local.');return}
  try{const atual=JSON.parse(localStorage.getItem(chave)||'[]');const historico=Array.isArray(atual)?atual:[];historico.push({pergunta:String(pergunta||''),resposta:String(resposta||''),tipo,em:agoraIso()});localStorage.setItem(chave,JSON.stringify(historico.slice(-100)))}catch(erro){console.warn('Não foi possível salvar a conversa local:',erro)}
}
function carregarHistoricoAssistente(){
  const historicoElemento=document.getElementById('historico-conversa');const chave=chaveHistoricoAssistente();if(!historicoElemento||!chave)return;
  try{const historico=JSON.parse(localStorage.getItem(chave)||'[]');if(!Array.isArray(historico)||!historico.length)return;historicoElemento.innerHTML='';historico.slice(-100).forEach(item=>{if(!item||typeof item.pergunta!=='string'||typeof item.resposta!=='string')return;historicoElemento.insertAdjacentHTML('beforeend',`<div class="mensagem-usuario"><p>${escapeHtml(item.pergunta)}</p></div><div class="mensagem-assistente ${item.tipo==='atencao'?'atencao':'normal'}"><p>${item.resposta}</p></div>`)});historicoElemento.scrollTop=historicoElemento.scrollHeight}catch(erro){console.warn('Histórico local inválido:',erro)}
}
function limparConversaAssistente(){
  const chave=chaveHistoricoAssistente();if(!chave)return;
  if(!window.confirm('Apagar somente o histórico de conversa deste usuário?'))return;
  localStorage.removeItem(chave);const historicoElemento=document.getElementById('historico-conversa');if(historicoElemento)historicoElemento.innerHTML='<div class="mensagem-assistente"><p><strong>Olá! Sou o Aure.</strong> A inteligência própria do Aureus está sendo preparada. Enquanto isso, posso fazer cálculos, explicar o funcionamento do aplicativo e analisar compras com os dados registrados localmente.</p></div>';mostrarToast('Conversa apagada');
}

function personalizarInterface(){
  const textos={
    '#pagina-despesas .descricao-pagina':'Contas, compras e compromissos do dia a dia',
    '#pagina-receitas .descricao-pagina':'Tudo o que chega para manter seus planos em movimento',
    '#pagina-dividas .descricao-pagina':'Acompanhe valores pendentes e organize os próximos pagamentos',
    '#pagina-saude .descricao-pagina':'Uma visão prática para entender o momento das suas finanças',
    '#pagina-calendario .descricao-pagina':'Veja seus compromissos financeiros distribuídos no tempo',
    '#pagina-metas .descricao-pagina':'Dê um destino claro para o dinheiro que você quer guardar',
    '#pagina-relatorios .descricao-pagina':'Transforme seus registros em uma visão fácil de consultar',
    '#pagina-livro-caixa .descricao-pagina':'Confira cada entrada, saída e ajuste feito no seu caixa',
    '#pagina-exportacoes .descricao-pagina':'Leve seus dados com você em formatos fáceis de compartilhar',
    '#pagina-configuracoes .descricao-pagina':'Ajuste seu perfil e as preferências do seu Aureus',
    '#pagina-calculadora .descricao-pagina':'Faça uma conta rápida enquanto organiza seus números',
    '#pagina-painel .painel-alertas .cabecalho-painel p':'O que merece sua atenção',
    '#pagina-painel .painel-transacoes .cabecalho-painel p':'O que aconteceu por último'
  };
  Object.entries(textos).forEach(([seletor,texto])=>{const elemento=document.querySelector(seletor);if(elemento)elemento.textContent=texto});
}

async function gerarHashSenha(senha,sal){
  const encoder=new TextEncoder();
  const chave=await crypto.subtle.importKey('raw',encoder.encode(senha),'PBKDF2',false,['deriveBits']);
  const derivado=await crypto.subtle.deriveBits({name:'PBKDF2',salt:encoder.encode(sal),iterations:100000,hash:'SHA-256'},chave,256);
  return Array.from(new Uint8Array(derivado)).map(byte=>byte.toString(16).padStart(2,'0')).join('');
}

function dadosIniciais(){return {despesas:[],receitas:[],dividas:[],pagamentos:[],metas:[],categorias:[],recorrencias:[],notificacoes:[],movimentos:[],auditoria:[],plano:[],eventos:[],configuracoes:{alertaAntecedencia:7,tema:'claro'}}}

function obterRecorrenciaDoRegistro(registro){return registro?.recorrenciaId?(dadosUsuario?.recorrencias||[]).find(item=>item.id===registro.recorrenciaId):null}
function dataRecorrenciaMes(ano,mes,regra,dia){
  if(regra==='dia-util'){
    const alvo=Math.max(1,Math.min(31,Number(dia)||1));let data=new Date(ano,mes,1);let uteis=0;
    while(data.getMonth()===mes){const semana=data.getDay();if(semana!==0&&semana!==6){uteis++;if(uteis===alvo)return new Date(data)}data.setDate(data.getDate()+1)}
    return null;
  }
  const ultimoDia=new Date(ano,mes+1,0).getDate();return new Date(ano,mes,Math.min(Math.max(1,Number(dia)||1),ultimoDia));
}
function processarRecorrencias(){
  if(!dadosUsuario||!usuarioAtual)return false;dadosUsuario.recorrencias=Array.isArray(dadosUsuario.recorrencias)?dadosUsuario.recorrencias:[];let criou=false;const hoje=new Date();hoje.setHours(23,59,59,999);
  dadosUsuario.recorrencias.filter(item=>item.ativa!==false).forEach(recorrencia=>{
    const inicio=analisarData(recorrencia.inicio);if(!inicio)return;inicio.setHours(0,0,0,0);const fim=recorrencia.fim?analisarData(recorrencia.fim):null;if(fim)fim.setHours(23,59,59,999);if(inicio>hoje)return;
    const cursor=new Date(inicio.getFullYear(),inicio.getMonth(),1);let guardiao=0;
    while(cursor<=hoje&&guardiao<240){const data=dataRecorrenciaMes(cursor.getFullYear(),cursor.getMonth(),recorrencia.regra,recorrencia.dia);if(data&&data>=inicio&&data<=hoje&&(!fim||data<=fim)){const chave=formatoDataLocal(data);if(recorrencia.tipo==='receita'){const existe=dadosUsuario.receitas.some(item=>item.recorrenciaId===recorrencia.id&&item.data===chave);if(!existe){const item={id:novoIdentificador(),recorrenciaId:recorrencia.id,descricao:recorrencia.descricao,valor:recorrencia.valor,categoria:recorrencia.categoria, data:chave,origem:recorrencia.origem||'',status:'recebido',observacoes:'Lançamento automático da recorrência.',atualizadoEm:agoraIso()};dadosUsuario.receitas.push(item);criarMovimento('entrada',item.descricao,item.valor,item.data,item.categoria,'recorrencia',item.id);criou=true}}else{const existe=dadosUsuario.despesas.some(item=>item.recorrenciaId===recorrencia.id&&(item.dataPagamento||item.data)===chave);if(!existe){const item={id:novoIdentificador(),recorrenciaId:recorrencia.id,descricao:recorrencia.descricao,valor:recorrencia.valor,categoria:recorrencia.categoria,data:chave,dataPagamento:chave,forma:recorrencia.forma||'Débito automático',status:'pago',observacoes:'Pagamento automático da recorrência.',atualizadoEm:agoraIso()};dadosUsuario.despesas.push(item);criarMovimento('saida',item.descricao,item.valor,chave,item.categoria,'recorrencia',item.id);criou=true}}}cursor.setMonth(cursor.getMonth()+1);guardiao++}
  });
  if(criou)salvarDados();return criou;
}
function salvarRecorrenciaFormulario(tipo,dados,registro){
  dadosUsuario.recorrencias=Array.isArray(dadosUsuario.recorrencias)?dadosUsuario.recorrencias:[];const repetir=dados.get('repetir')==='on';
  if(!repetir){if(registro?.recorrenciaId)dadosUsuario.recorrencias=dadosUsuario.recorrencias.filter(item=>item.id!==registro.recorrenciaId);return null}
  const existente=obterRecorrenciaDoRegistro(registro);const recorrencia=existente||{id:novoIdentificador(),criadaEm:agoraIso()};Object.assign(recorrencia,{tipo:tipo.includes('receita')?'receita':'despesa',descricao:String(dados.get('descricao')||'').trim(),valor:converterDecimal(dados.get('valor')),categoria:String(dados.get('categoria')||''),origem:String(dados.get('origem')||'').trim(),forma:String(dados.get('forma')||'Débito automático'),regra:dados.get('regraRecorrencia')==='dia-util'?'dia-util':'dia-fixo',dia:Math.max(1,Math.min(31,Number(dados.get('diaRecorrencia'))||1)),inicio:String(dados.get('inicioRecorrencia')||dados.get('data')||formatoDataLocal(new Date())),fim:String(dados.get('fimRecorrencia')||''),ativa:true});if(!existente)dadosUsuario.recorrencias.push(recorrencia);return recorrencia.id;
}
function excluirRecorrencia(id){const recorrencia=(dadosUsuario.recorrencias||[]).find(item=>item.id===id);if(!recorrencia)return;if(!window.confirm(`Desativar a recorrência “${recorrencia.descricao}”? Os lançamentos já criados serão preservados.`))return;dadosUsuario.recorrencias=dadosUsuario.recorrencias.filter(item=>item.id!==id);salvarDados();renderizarDespesas();renderizarReceitas();mostrarToast('Recorrência desativada')}

function mostrarTelaAutenticacao(){document.querySelectorAll('.tela-apresentacao,.tela-autenticacao,.aplicativo').forEach(el=>el.classList.remove('ativa'));document.getElementById('tela-autenticacao').classList.add('ativa')}
function mostrarAplicativo(){document.querySelectorAll('.tela-apresentacao,.tela-autenticacao,.aplicativo').forEach(el=>el.classList.remove('ativa'));document.getElementById('aplicativo').classList.add('ativo');processarRecorrencias();atualizarInterfaceCompleta()}

function iniciarApp(){
  personalizarInterface();
  document.getElementById('botao-comecar').addEventListener('click',mostrarTelaAutenticacao);
  document.querySelectorAll('.aba-autenticacao').forEach(botao=>botao.addEventListener('click',()=>{
    document.querySelectorAll('.aba-autenticacao').forEach(item=>item.classList.remove('ativa'));botao.classList.add('ativa');
    document.getElementById('formulario-entrada').classList.toggle('oculto',botao.dataset.aba!=='entrar');
    document.getElementById('formulario-cadastro').classList.toggle('oculto',botao.dataset.aba!=='cadastrar');
  }));
  document.getElementById('formulario-cadastro').addEventListener('submit',cadastrarUsuario);
  document.getElementById('formulario-entrada').addEventListener('submit',entrarUsuario);

  document.querySelectorAll('.item-navegacao[data-tela]').forEach(botao=>botao.addEventListener('click',()=>abrirTela(botao.dataset.tela)));
  document.querySelectorAll('[data-tela]').forEach(botao=>{if(botao.classList.contains('item-navegacao'))return;botao.addEventListener('click',()=>abrirTela(botao.dataset.tela))});
  document.querySelectorAll('[data-acao]').forEach(botao=>botao.addEventListener('click',()=>abrirFormulario(botao.dataset.acao)));
  inicializarCalculadoras();
  document.addEventListener('click',evento=>{
    const botao=evento.target.closest('[data-evento-calendario]');
    if(botao)abrirEventoCalendario(botao.dataset.id,botao.dataset.tipo);
    const eventoAntigo=evento.target.closest('.evento-calendario[onclick]');
    if(eventoAntigo){
      const partes=eventoAntigo.getAttribute('onclick')?.match(/abrirEventoCalendario\('([^']*)','([^']*)'\)/);
      if(partes){eventoAntigo.removeAttribute('onclick');abrirEventoCalendario(partes[1],partes[2]);}
    }
  });
  document.addEventListener('click',evento=>{
    const botao=evento.target.closest('[data-acao-registro]');
    if(!botao)return;
    const tipo=botao.dataset.tipo;
    const identificador=botao.dataset.id;
    const colecao={despesa:'despesas',receita:'receitas',divida:'dividas',meta:'metas'}[tipo];
    const registro=colecao?dadosUsuario?.[colecao]?.find(item=>item.id===identificador):null;
    if(botao.dataset.acaoRegistro==='editar'&&registro){abrirFormulario(`editar-${tipo}`,registro)}
    if(botao.dataset.acaoRegistro==='excluir'){confirmarExclusao(tipo,identificador,botao.dataset.nome||'este registro')}
  });

  document.getElementById('botao-adicionar-global').addEventListener('click',abrirMenuNovoRegistro);
  document.getElementById('fechar-modal').addEventListener('click',fecharModal);
  document.getElementById('cortina-modal').addEventListener('click',evento=>{if(evento.target.id==='cortina-modal')fecharModal()});
  document.getElementById('botao-abrir-menu').addEventListener('click',()=>document.querySelector('.barra-lateral').classList.add('aberta'));
  document.getElementById('botao-fechar-menu').addEventListener('click',()=>document.querySelector('.barra-lateral').classList.remove('aberta'));
  document.getElementById('botao-notificacoes').addEventListener('click',()=>document.getElementById('painel-notificacoes').classList.add('ativo'));
  document.getElementById('fechar-notificacoes').addEventListener('click',()=>document.getElementById('painel-notificacoes').classList.remove('ativo'));
  document.getElementById('botao-tema').addEventListener('click',alternarTema);

  document.querySelectorAll('.filtro-periodo').forEach(botao=>botao.addEventListener('click',()=>{document.querySelectorAll('.filtro-periodo').forEach(item=>item.classList.remove('ativo'));botao.classList.add('ativo');periodoAtual=botao.dataset.periodo;atualizarDashboard()}));
  document.getElementById('busca-despesas').addEventListener('input',renderizarDespesas);
  document.getElementById('filtro-categoria-despesas').addEventListener('change',renderizarDespesas);
  document.getElementById('filtro-status-despesas').addEventListener('change',renderizarDespesas);
  document.getElementById('busca-receitas').addEventListener('input',renderizarReceitas);
  document.getElementById('filtro-status-receitas').addEventListener('change',renderizarReceitas);
  document.getElementById('busca-caixa').addEventListener('input',renderizarLivroCaixa);
  document.getElementById('filtro-tipo-caixa').addEventListener('change',renderizarLivroCaixa);

  document.querySelectorAll('[data-modo-calendario]').forEach(botao=>botao.addEventListener('click',()=>{document.querySelectorAll('[data-modo-calendario]').forEach(item=>item.classList.remove('ativo'));botao.classList.add('ativo');modoCalendario=botao.dataset.modoCalendario;renderizarCalendario()}));
  document.getElementById('calendario-anterior').addEventListener('click',()=>navegarCalendario(-1));
  document.getElementById('calendario-proximo').addEventListener('click',()=>navegarCalendario(1));
  document.getElementById('calendario-hoje').addEventListener('click',()=>{dataCalendario=new Date();renderizarCalendario()});
  document.getElementById('reducao-gastos').addEventListener('input',atualizarSimulador);
  document.getElementById('meses-economia').addEventListener('input',atualizarSimulador);

  document.getElementById('botao-imprimir').addEventListener('click',()=>window.print());
  document.getElementById('botao-exportar-pdf').addEventListener('click',exportarPdfAureus);
  document.getElementById('periodo-exportacao').addEventListener('change',alternarPeriodoPersonalizado);
  document.getElementById('botao-atualizar-previa').addEventListener('click',atualizarPreviaExportacao);
  document.getElementById('botao-exportar-csv').addEventListener('click',exportarCsvGeral);
  document.getElementById('botao-exportar-caixa').addEventListener('click',exportarCsvGeral);
  document.getElementById('botao-exportar-excel').addEventListener('click',exportarExcelAureusFinal);
  document.getElementById('botao-salvar-configuracoes').addEventListener('click',salvarConfiguracoes);
  document.getElementById('botao-sair').addEventListener('click',sairUsuario);
  const formularioAssistente=document.getElementById('formulario-assistente');if(formularioAssistente)formularioAssistente.addEventListener('submit',enviarPerguntaAssistente);
  document.getElementById('botao-limpar-conversa')?.addEventListener('click',limparConversaAssistente);
  document.querySelectorAll('[data-pergunta]').forEach(botao=>botao.addEventListener('click',()=>executarRespostaAssistente(botao.dataset.pergunta)));
  document.getElementById('perfil-investidor')?.addEventListener('change',atualizarRecomendacaoInvestimento);
  document.getElementById('meta-investimento')?.addEventListener('change',atualizarRecomendacaoInvestimento);
  document.getElementById('prazo-investimento')?.addEventListener('change',atualizarRecomendacaoInvestimento);

  atualizarDataCabecalho();
  const sessao=localStorage.getItem(chaveSessao);
  const expira=Number(localStorage.getItem(chaveSessaoSegura)||'0');
  if(sessao&&expira>Date.now()){
    try{
      usuarioAtual=JSON.parse(sessao);
      if(!usuarioAtual?.id||!usuarioAtual?.email)throw new Error('Sessão inválida');
      const todos=obterDados();
      dadosUsuario=todos[usuarioAtual.id]||dadosIniciais();
      mostrarAplicativo();
      return;
    }catch(erro){
      localStorage.removeItem(chaveSessao);
      localStorage.removeItem(chaveSessaoSegura);
      usuarioAtual=null;
    }
  }else if(sessao||expira){
    localStorage.removeItem(chaveSessao);
    localStorage.removeItem(chaveSessaoSegura);
  }
  document.getElementById('tela-apresentacao').classList.add('ativa')
}

async function cadastrarUsuario(evento){
  evento.preventDefault();const formulario=new FormData(evento.currentTarget);const nome=formulario.get('nome').trim();const email=String(formulario.get('email')).trim().toLowerCase();const senha=formulario.get('senha');
  const erro=document.getElementById('erro-cadastro');erro.textContent='';if(senha.length<10){erro.textContent='Use uma senha com pelo menos 10 caracteres.';return}
  const usuarios=obterUsuarios();if(usuarios[email]){erro.textContent='Este e-mail já possui uma conta.';return}
  const sal=novoIdentificador();const hash=await gerarHashSenha(senha,sal);usuarios[email]={id:novoIdentificador(),nome,email,hash,sal,criadoEm:agoraIso()};salvarUsuarios(usuarios);
  usuarioAtual={id:usuarios[email].id,nome,email};dadosUsuario=dadosIniciais();salvarDados();localStorage.setItem(chaveSessao,JSON.stringify(usuarioAtual));localStorage.setItem(chaveSessaoSegura,String(Date.now()+8*60*60*1000));mostrarToast('Conta criada com sucesso');mostrarAplicativo();
}

function verificarBloqueioLogin(email){try{const registro=JSON.parse(localStorage.getItem(chaveTentativasLogin)||'{}');const dados=registro[email];if(!dados)return null;if(dados.bloqueadoAte>Date.now())return Math.ceil((dados.bloqueadoAte-Date.now())/60000);return null}catch(erro){return null}}

function registrarTentativaLogin(email,senhaCorreta){try{const registro=JSON.parse(localStorage.getItem(chaveTentativasLogin)||'{}');const dados=registro[email]||{tentativas:0,bloqueadoAte:0};if(senhaCorreta){delete registro[email]}else{dados.tentativas=(dados.tentativas||0)+1;if(dados.tentativas>=5){dados.bloqueadoAte=Date.now()+15*60000;dados.tentativas=0}registro[email]=dados}localStorage.setItem(chaveTentativasLogin,JSON.stringify(registro))}catch(erro){console.error('Falha ao registrar tentativa:',erro)}}

async function entrarUsuario(evento){
  evento.preventDefault();const formulario=new FormData(evento.currentTarget);const email=String(formulario.get('email')).trim().toLowerCase();const senha=formulario.get('senha');const erro=document.getElementById('erro-entrada');erro.textContent='';
  const minutosBloqueado=verificarBloqueioLogin(email);if(minutosBloqueado){erro.textContent=`Muitas tentativas. Aguarde ${minutosBloqueado} minuto(s).`;return}
  const usuarios=obterUsuarios();const usuario=usuarios[email];if(!usuario){registrarTentativaLogin(email,false);erro.textContent='E-mail ou senha incorretos.';return}
  const hash=await gerarHashSenha(senha,usuario.sal);if(hash!==usuario.hash){registrarTentativaLogin(email,false);erro.textContent='E-mail ou senha incorretos.';return}
  registrarTentativaLogin(email,true);
  usuarioAtual={id:usuario.id,nome:usuario.nome,email};const todos=obterDados();dadosUsuario=todos[usuario.id]||dadosIniciais();localStorage.setItem(chaveSessao,JSON.stringify(usuarioAtual));localStorage.setItem(chaveSessaoSegura,String(Date.now()+8*60*60*1000));localStorage.removeItem(chaveTentativasLogin);mostrarToast('Login realizado');mostrarAplicativo();
}

function sairUsuario(){localStorage.removeItem(chaveSessao);localStorage.removeItem(chaveSessaoSegura);usuarioAtual=null;dadosUsuario=null;document.body.classList.remove('modo-escuro');mostrarTelaAutenticacao()}

function atualizarDataCabecalho(){const hoje=new Date();document.getElementById('saudacao-data').textContent=hoje.toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long'})}
function abrirTela(nome){
  document.querySelectorAll('.pagina').forEach(pagina=>pagina.classList.remove('ativa'));document.querySelectorAll('.item-navegacao').forEach(item=>item.classList.remove('ativo'));
  const pagina=document.getElementById(`pagina-${nome}`);if(pagina)pagina.classList.add('ativa');const item=document.querySelector(`.item-navegacao[data-tela="${nome}"]`);if(item)item.classList.add('ativo');
  const titulos={painel:'Painel financeiro',despesas:'Despesas',receitas:'Receitas',dividas:'Dívidas',saude:'Saúde financeira',calendario:'Calendário financeiro',metas:'Metas financeiras',relatorios:'Relatórios','livro-caixa':'Livro-Caixa Aureus',assistente:'Assistente Aureus',calculadora:'Calculadora',exportacoes:'Exportações',configuracoes:'Configurações'};document.getElementById('titulo-pagina').textContent=titulos[nome]||'';document.querySelector('.barra-lateral').classList.remove('aberta');
  if(nome==='painel')atualizarDashboard();if(nome==='assistente')atualizarAssistente();if(nome==='exportacoes')atualizarPreviaExportacao();if(nome==='despesas')renderizarDespesas();if(nome==='receitas')renderizarReceitas();if(nome==='dividas')renderizarDividas();if(nome==='saude')atualizarSaude();if(nome==='calendario')renderizarCalendario();if(nome==='metas')renderizarMetas();if(nome==='relatorios')renderizarRelatorios();if(nome==='livro-caixa')renderizarLivroCaixa();
}

function inicioPeriodo(periodo){const hoje=new Date();const inicio=new Date(hoje.getFullYear(),hoje.getMonth(),hoje.getDate());if(periodo==='hoje')return inicio;if(periodo==='semana'){const dia=(hoje.getDay()+6)%7;return new Date(hoje.getFullYear(),hoje.getMonth(),hoje.getDate()-dia)}if(periodo==='mes')return new Date(hoje.getFullYear(),hoje.getMonth(),1);if(periodo==='ano')return new Date(hoje.getFullYear(),0,1);return null}
function registroDentroPeriodo(valor,periodo){if(periodo==='todos')return true;const data=analisarData(valor);const inicio=inicioPeriodo(periodo);if(!data||!inicio)return false;const hoje=new Date();return data>=inicio&&data<=hoje}

function calcularDeficitSaldo(){const receitas=dadosUsuario.receitas.filter(item=>item.status==='recebido').reduce((total,item)=>total+converterDecimal(item.valor),0);const despesas=dadosUsuario.despesas.filter(item=>item.status==='pago').reduce((total,item)=>total+converterDecimal(item.valor),0);return Math.max(0,despesas-receitas)}

function sincronizarDividaAutomatica(){const deficit=calcularDeficitSaldo();let dividaAutomatica=dadosUsuario.dividas.find(item=>item.origem==='saldo-negativo');if(deficit>0){if(!dividaAutomatica){dividaAutomatica={id:novoIdentificador(),nome:'Déficit por saldo negativo',credor:'Ajuste automático Aureus',valor:deficit,valorPago:0,data:formatoDataLocal(new Date()),parcelas:1,origem:'saldo-negativo',atualizadoEm:agoraIso()};dadosUsuario.dividas.push(dividaAutomatica)}else{dividaAutomatica.valor=deficit;dividaAutomatica.valorPago=0;dividaAutomatica.data=formatoDataLocal(new Date());dividaAutomatica.atualizadoEm=agoraIso()}}else if(dividaAutomatica&&converterDecimal(dividaAutomatica.valor)>0){dividaAutomatica.valorPago=converterDecimal(dividaAutomatica.valor);dividaAutomatica.atualizadoEm=agoraIso()}return deficit}

function calcularTotais(periodo='todos'){sincronizarDividaAutomatica();const receitas=dadosUsuario.receitas.filter(item=>item.status==='recebido'&&registroDentroPeriodo(item.data,periodo));const despesas=dadosUsuario.despesas.filter(item=>item.status==='pago'&&registroDentroPeriodo(item.dataPagamento||item.data,periodo));const pendentes=dadosUsuario.despesas.filter(item=>item.status==='pendente'&&registroDentroPeriodo(item.data,periodo));const totalReceitas=receitas.reduce((total,item)=>total+converterDecimal(item.valor),0);const totalDespesas=despesas.reduce((total,item)=>total+converterDecimal(item.valor),0);const totalPendentes=pendentes.reduce((total,item)=>total+converterDecimal(item.valor),0);const totalDividas=dadosUsuario.dividas.reduce((total,item)=>total+Math.max(0,converterDecimal(item.valor)-converterDecimal(item.valorPago)),0);const economia=totalReceitas-totalDespesas;return{receitas:totalReceitas,despesas:totalDespesas,pendentes:totalPendentes,dividas:totalDividas,economia}}

function atualizarInterfaceCompleta(){
  document.getElementById('nome-usuario').textContent=usuarioAtual.nome;document.getElementById('email-usuario').textContent=usuarioAtual.email;document.getElementById('avatar-usuario').textContent=usuarioAtual.nome.charAt(0).toUpperCase();document.getElementById('configuracao-nome').value=usuarioAtual.nome;document.getElementById('configuracao-alertas').value=dadosUsuario.configuracoes?.alertaAntecedencia||7;
  document.body.classList.toggle('modo-escuro',dadosUsuario.configuracoes?.tema==='escuro');
  sincronizarDividaAutomatica();salvarDados();popularCategorias();atualizarDashboard();renderizarDespesas();renderizarReceitas();renderizarDividas();atualizarSaude();renderizarCalendario();renderizarMetas();renderizarRelatorios();renderizarLivroCaixa();atualizarNotificacoes();atualizarAssistente();
}

function atualizarDashboard(){
  const totais=calcularTotais(periodoAtual);const totaisAcumulados=calcularTotais('todos');const percentualEconomia=totais.receitas>0?totais.economia/totais.receitas*100:0;
  document.getElementById('resumo-saldo').textContent=formatarDinheiro(totaisAcumulados.economia);document.getElementById('resumo-receitas').textContent=formatarDinheiro(totais.receitas);document.getElementById('resumo-despesas').textContent=formatarDinheiro(totais.despesas);document.getElementById('resumo-pendentes').textContent=formatarDinheiro(totais.pendentes);document.getElementById('resumo-dividas').textContent=formatarDinheiro(totais.dividas);document.getElementById('resumo-economia').textContent=formatarDinheiro(totais.economia);
  document.getElementById('resumo-economia-percentual').textContent=`${Math.max(0,percentualEconomia).toFixed(1)}% da renda`;document.getElementById('resumo-receitas-contagem').textContent=`${dadosUsuario.receitas.filter(i=>i.status==='recebido').length} lançamentos`;document.getElementById('resumo-despesas-contagem').textContent=`${dadosUsuario.despesas.filter(i=>i.status==='pago').length} lançamentos`;document.getElementById('resumo-pendentes-contagem').textContent=`${dadosUsuario.despesas.filter(i=>i.status==='pendente').length} pendências`;document.getElementById('resumo-dividas-contagem').textContent=`${dadosUsuario.dividas.filter(i=>converterDecimal(i.valor)-converterDecimal(i.valorPago)>0).length} dívidas`;
  renderizarGraficoPainel();renderizarAlertasPainel();renderizarLancamentosPainel();
}

function renderizarGraficoPainel(){
  if(typeof Chart==='undefined')return;const canvas=document.getElementById('grafico-painel');if(!canvas)return;
  const meses=[];const receitas=[];const despesas=[];for(let indice=5;indice>=0;indice--){const data=new Date();data.setDate(1);data.setMonth(data.getMonth()-indice);const chave=`${data.getFullYear()}-${String(data.getMonth()+1).padStart(2,'0')}`;meses.push(data.toLocaleDateString('pt-BR',{month:'short'}));receitas.push(dadosUsuario.receitas.filter(item=>item.status==='recebido'&&item.data?.startsWith(chave)).reduce((t,i)=>t+converterDecimal(i.valor),0));despesas.push(dadosUsuario.despesas.filter(item=>item.status==='pago'&&(item.dataPagamento||item.data)?.startsWith(chave)).reduce((t,i)=>t+converterDecimal(i.valor),0))}
  if(graficoPainel)graficoPainel.destroy();graficoPainel=new Chart(canvas,{type:'bar',data:{labels:meses,datasets:[{label:'Receitas',data:receitas,backgroundColor:'#1f684a',borderRadius:4},{label:'Despesas',data:despesas,backgroundColor:'#d6ddd8',borderRadius:4}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'top',labels:{boxWidth:8,usePointStyle:true,font:{family:'DM Sans',size:11}}}},scales:{x:{grid:{display:false}},y:{beginAtZero:true,border:{display:false},grid:{color:'#edf0ed'},ticks:{callback:valor=>`R$ ${valor}`}}}}});
}

function criarMovimento(tipo,descricao,valor,data,categoria,origem,referencia,status='confirmado'){dadosUsuario.movimentos.push({id:novoIdentificador(),tipo,descricao,valor:converterDecimal(valor),data:data||agoraIso(),categoria,origem,referencia,status})}
function registrarAuditoria(operacao,entidade,referencia,dadosAntes,dadosDepois){dadosUsuario.auditoria.push({id:novoIdentificador(),operacao,entidade,referencia,dadosAntes,dadosDepois,dataHora:agoraIso(),usuario:usuarioAtual.email})}

function popularCategorias(){const select=document.getElementById('filtro-categoria-despesas');const categorias=[...new Set([...categoriasPadrao,...dadosUsuario.categorias.map(item=>item.nome)])];select.innerHTML='<option value="">Todas as categorias</option>'+categorias.map(categoria=>`<option value="${escapeHtml(categoria)}">${escapeHtml(categoria)}</option>`).join('')}

function abrirMenuNovoRegistro(){const opcoes=[['nova-despesa','Nova despesa','receipt-text'],['nova-receita','Nova receita','circle-dollar-sign'],['nova-divida','Nova dívida','landmark'],['nova-meta','Nova meta','target']];abrirModal('Novo registro','Escolha o tipo',`<div class="grade-menu-novo">${opcoes.map(([acao,nome,icone])=>`<button class="cartao-menu-novo" data-acao-modal="${acao}"><i data-lucide="${icone}"></i><span>${nome}</span></button>`).join('')}</div>`);document.querySelectorAll('[data-acao-modal]').forEach(botao=>botao.addEventListener('click',()=>abrirFormulario(botao.dataset.acaoModal)));if(window.lucide)lucide.createIcons();}

function abrirModal(titulo,subtitulo,conteudo){document.getElementById('titulo-modal').textContent=titulo;document.getElementById('subtitulo-modal').textContent=subtitulo;document.getElementById('conteudo-modal').innerHTML=conteudo;document.getElementById('cortina-modal').classList.add('ativo');if(window.lucide)lucide.createIcons()}
function fecharModal(){document.getElementById('cortina-modal').classList.remove('ativo')}

function abrirFormulario(tipo,registro=null){
  if(registro){registro={...registro,descricao:escapeHtml(registro.descricao||''),nome:escapeHtml(registro.nome||''),credor:escapeHtml(registro.credor||''),origem:escapeHtml(registro.origem||''),observacoes:escapeHtml(registro.observacoes||'')}}
  const hoje=formatoDataLocal(new Date());let titulo='Adicionar registro',subtitulo='',conteudo='';
  if(tipo==='nova-despesa'||tipo==='editar-despesa'){const item=registro||{};titulo=tipo==='editar-despesa'?'Editar despesa':'Nova despesa';subtitulo='Controle de saída';const categorias=[...new Set([...categoriasPadrao,...dadosUsuario.categorias.map(c=>c.nome)])];conteudo=`<form id="formulario-despesa"><div class="grade-formulario"><label class="campo-formulario largo">Descrição<input name="descricao" required value="${item.descricao||''}"></label><label class="campo-formulario">Valor (R$)<input name="valor" type="number" min="0.01" step="0.01" required value="${item.valor||''}"></label><label class="campo-formulario">Categoria<select name="categoria">${categorias.map(c=>`<option ${item.categoria===c?'selected':''}>${c}</option>`).join('')}</select></label><label class="campo-formulario">Data de vencimento<input name="data" type="date" required value="${item.data||hoje}"></label><label class="campo-formulario">Data de pagamento<input name="dataPagamento" type="date" value="${item.dataPagamento||''}"></label><label class="campo-formulario">Forma de pagamento<select name="forma"><option ${item.forma==='Dinheiro'?'selected':''}>Dinheiro</option><option ${item.forma==='Cartão'?'selected':''}>Cartão</option><option ${item.forma==='PIX'?'selected':''}>PIX</option><option ${item.forma==='Débito automático'?'selected':''}>Débito automático</option><option ${item.forma==='Transferência'?'selected':''}>Transferência</option></select></label><label class="campo-formulario">Status<select name="status"><option value="pendente" ${item.status==='pendente'?'selected':''}>Pendente</option><option value="pago" ${item.status==='pago'?'selected':''}>Pago</option></select></label><label class="campo-formulario largo">Observações<textarea name="observacoes">${item.observacoes||''}</textarea></label></div><div class="rodape-modal"><button type="button" class="botao-secundario fechar-modal-acao">Cancelar</button><button type="submit" class="botao-principal">Salvar despesa</button></div></form>`}
  if(tipo==='nova-receita'||tipo==='editar-receita'){const item=registro||{};titulo=tipo==='editar-receita'?'Editar receita':'Nova receita';subtitulo='Controle de entrada';conteudo=`<form id="formulario-receita"><div class="grade-formulario"><label class="campo-formulario largo">Descrição<input name="descricao" required value="${item.descricao||''}"></label><label class="campo-formulario">Valor (R$)<input name="valor" type="number" min="0.01" step="0.01" required value="${item.valor||''}"></label><label class="campo-formulario">Categoria<select name="categoria"><option ${item.categoria==='Salário'?'selected':''}>Salário</option><option ${item.categoria==='Freelance'?'selected':''}>Freelance</option><option ${item.categoria==='Investimentos'?'selected':''}>Investimentos</option><option ${item.categoria==='Venda'?'selected':''}>Venda</option><option ${item.categoria==='Outros'?'selected':''}>Outros</option></select></label><label class="campo-formulario">Data de recebimento<input name="data" type="date" required value="${item.data||hoje}"></label><label class="campo-formulario">Origem<input name="origem" value="${escapeHtml(item.origem||'')}" placeholder="Empresa, cliente..."></label><label class="campo-formulario">Status<select name="status"><option value="recebido" ${item.status==='recebido'?'selected':''}>Recebida</option><option value="previsto" ${item.status==='previsto'?'selected':''}>Prevista</option></select></label><label class="campo-formulario largo">Observações<textarea name="observacoes">${item.observacoes||''}</textarea></label></div><div class="rodape-modal"><button type="button" class="botao-secundario fechar-modal-acao">Cancelar</button><button type="submit" class="botao-principal">Salvar receita</button></div></form>`}
  if(tipo==='nova-divida'||tipo==='editar-divida'){const item=registro||{};titulo=tipo==='editar-divida'?'Editar dívida':'Nova dívida';subtitulo='Compromisso financeiro';conteudo=`<form id="formulario-divida"><div class="grade-formulario"><label class="campo-formulario largo">Nome da dívida<input name="nome" required value="${item.nome||''}"></label><label class="campo-formulario">Credor<input name="credor" required value="${escapeHtml(item.credor||'')}"></label><label class="campo-formulario">Valor total (R$)<input name="valor" type="number" min="0.01" step="0.01" required value="${item.valor||''}"></label><label class="campo-formulario">Valor já pago (R$)<input name="valorPago" type="number" min="0" step="0.01" value="${item.valorPago||0}"></label><label class="campo-formulario">Vencimento<input name="data" type="date" required value="${item.data||hoje}"></label><label class="campo-formulario">Quantidade de parcelas<input name="parcelas" type="number" min="1" value="${item.parcelas||1}"></label></div><div class="rodape-modal"><button type="button" class="botao-secundario fechar-modal-acao">Cancelar</button><button type="submit" class="botao-principal">Salvar dívida</button></div></form>`}
  if(tipo==='nova-meta'||tipo==='editar-meta'){const item=registro||{};titulo=tipo==='editar-meta'?'Editar meta':'Nova meta';subtitulo='Planejamento financeiro';conteudo=`<form id="formulario-meta"><div class="grade-formulario"><label class="campo-formulario largo">Nome da meta<input name="nome" required value="${item.nome||''}"></label><label class="campo-formulario">Valor desejado (R$)<input name="valor" type="number" min="0.01" step="0.01" required value="${item.valor||''}"></label><label class="campo-formulario">Valor atual (R$)<input name="valorAtual" type="number" min="0" step="0.01" value="${item.valorAtual||0}"></label><label class="campo-formulario largo">Prazo<input name="prazo" type="date" required value="${item.prazo||hoje}"></label></div><div class="rodape-modal"><button type="button" class="botao-secundario fechar-modal-acao">Cancelar</button><button type="submit" class="botao-principal">Salvar meta</button></div></form>`}
  abrirModal(titulo,subtitulo,conteudo);
  document.querySelectorAll('.fechar-modal-acao').forEach(botao=>botao.addEventListener('click',fecharModal));
  const formulario=conteudo.match(/id="([^"]+)"/)?.[1];if(formulario){document.getElementById(formulario).addEventListener('submit',evento=>salvarFormulario(evento,tipo,registro))}
}

function salvarFormulario(evento,tipo,registro){
  evento.preventDefault();const dados=new FormData(evento.currentTarget);const antes=registro?JSON.parse(JSON.stringify(registro)):null;
  if(tipo.includes('despesa')){const item={id:registro?.id||novoIdentificador(),descricao:dados.get('descricao').trim(),valor:converterDecimal(dados.get('valor')),categoria:dados.get('categoria'),data:dados.get('data'),dataPagamento:dados.get('dataPagamento')||'',forma:dados.get('forma'),status:dados.get('status'),observacoes:dados.get('observacoes').trim(),atualizadoEm:agoraIso()};if(item.status==='pago'&&!item.dataPagamento)item.dataPagamento=item.data;tipo==='editar-despesa'?dadosUsuario.despesas=dadosUsuario.despesas.map(i=>i.id===item.id?item:i):dadosUsuario.despesas.push(item);if(item.status==='pago'){criarMovimento('saida',item.descricao,item.valor,item.dataPagamento||item.data,item.categoria,'despesa',item.id)}registrarAuditoria(registro?'edicao':'criacao','despesa',item.id,antes,item);renderizarDespesas()}
  if(tipo.includes('receita')){const item={id:registro?.id||novoIdentificador(),descricao:dados.get('descricao').trim(),valor:converterDecimal(dados.get('valor')),categoria:dados.get('categoria'),data:dados.get('data'),origem:dados.get('origem').trim(),status:dados.get('status'),observacoes:dados.get('observacoes').trim(),atualizadoEm:agoraIso()};tipo==='editar-receita'?dadosUsuario.receitas=dadosUsuario.receitas.map(i=>i.id===item.id?item:i):dadosUsuario.receitas.push(item);if(item.status==='recebido')criarMovimento('entrada',item.descricao,item.valor,item.data,item.categoria,'receita',item.id);registrarAuditoria(registro?'edicao':'criacao','receita',item.id,antes,item);renderizarReceitas()}
  if(tipo.includes('divida')){const item={id:registro?.id||novoIdentificador(),nome:dados.get('nome').trim(),credor:dados.get('credor').trim(),valor:converterDecimal(dados.get('valor')),valorPago:Math.min(converterDecimal(dados.get('valorPago')),converterDecimal(dados.get('valor'))),data:dados.get('data'),parcelas:Number(dados.get('parcelas')),atualizadoEm:agoraIso()};tipo==='editar-divida'?dadosUsuario.dividas=dadosUsuario.dividas.map(i=>i.id===item.id?item:i):dadosUsuario.dividas.push(item);registrarAuditoria(registro?'edicao':'criacao','divida',item.id,antes,item);renderizarDividas()}
  if(tipo.includes('meta')){const item={id:registro?.id||novoIdentificador(),nome:dados.get('nome').trim(),valor:converterDecimal(dados.get('valor')),valorAtual:Math.min(converterDecimal(dados.get('valorAtual')),converterDecimal(dados.get('valor'))),prazo:dados.get('prazo')};tipo==='editar-meta'?dadosUsuario.metas=dadosUsuario.metas.map(i=>i.id===item.id?item:i):dadosUsuario.metas.push(item);registrarAuditoria(registro?'edicao':'criacao','meta',item.id,antes,item);renderizarMetas()}
  sincronizarDividaAutomatica();salvarDados();fecharModal();atualizarInterfaceCompleta();mostrarToast('Registro salvo com sucesso');
}

function confirmarExclusao(tipo,identificador,nome){abrirModal('Confirmar exclusão','Proteção contra exclusão acidental',`<p>Deseja excluir <strong>${nome}</strong>? O histórico de auditoria será preservado.</p><div class="rodape-modal"><button class="botao-secundario fechar-modal-acao">Cancelar</button><button class="botao-principal" id="confirmar-exclusao" style="background:#b94d4d">Excluir</button></div>`);document.querySelectorAll('.fechar-modal-acao').forEach(botao=>botao.addEventListener('click',fecharModal));document.getElementById('confirmar-exclusao').addEventListener('click',()=>excluirRegistro(tipo,identificador))}
function excluirRegistro(tipo,identificador){let item=null;if(tipo==='despesa'){item=dadosUsuario.despesas.find(i=>i.id===identificador);dadosUsuario.despesas=dadosUsuario.despesas.filter(i=>i.id!==identificador)}if(tipo==='receita'){item=dadosUsuario.receitas.find(i=>i.id===identificador);dadosUsuario.receitas=dadosUsuario.receitas.filter(i=>i.id!==identificador)}if(tipo==='divida'){item=dadosUsuario.dividas.find(i=>i.id===identificador);dadosUsuario.dividas=dadosUsuario.dividas.filter(i=>i.id!==identificador)}if(tipo==='meta'){item=dadosUsuario.metas.find(i=>i.id===identificador);dadosUsuario.metas=dadosUsuario.metas.filter(i=>i.id!==identificador)}registrarAuditoria('exclusao',tipo,identificador,item,null);sincronizarDividaAutomatica();salvarDados();fecharModal();atualizarInterfaceCompleta();mostrarToast('Registro excluído; auditoria preservada')}

function renderizarDespesas(){const busca=document.getElementById('busca-despesas')?.value.toLowerCase()||'';const categoria=document.getElementById('filtro-categoria-despesas')?.value||'';const status=document.getElementById('filtro-status-despesas')?.value||'';let itens=dadosUsuario.despesas.filter(item=>(!busca||item.descricao.toLowerCase().includes(busca)||item.categoria.toLowerCase().includes(busca))&&(!categoria||item.categoria===categoria)&&(!status||item.status===status)).sort((a,b)=>(b.data||'').localeCompare(a.data||''));const alvo=document.getElementById('lista-despesas');if(!itens.length){alvo.innerHTML=estadoVazio('receipt-text','Nenhuma despesa encontrada','Cadastre uma despesa para começar a acompanhar seus gastos.');return}alvo.innerHTML=`<div class="cabecalho-tabela"><span>Despesa</span><span>Valor</span><span>Categoria</span><span>Vencimento</span><span>Status</span><span></span></div>`+itens.map(item=>`<div class="linha-tabela"><div><strong>${escapeHtml(item.descricao)}</strong><small>${escapeHtml(item.observacoes||'Sem observações')}</small></div><strong class="valor-tabela saida">${formatarDinheiro(item.valor)}</strong><span>${escapeHtml(item.categoria)}</span><span>${formatarData(item.data)}</span><span class="status-selo ${item.status}">${item.status==='pago'?'Pago':'Pendente'}</span><div class="acoes-tabela"><button type="button" title="Editar" data-acao-registro="editar" data-tipo="despesa" data-id="${escapeHtml(item.id)}"><i data-lucide="pencil"></i></button><button type="button" title="Excluir" data-acao-registro="excluir" data-tipo="despesa" data-id="${escapeHtml(item.id)}" data-nome="${escapeHtml(item.descricao)}"><i data-lucide="trash-2"></i></button></div></div>`).join('');if(window.lucide)lucide.createIcons()}
function renderizarReceitas(){const busca=document.getElementById('busca-receitas')?.value.toLowerCase()||'';const status=document.getElementById('filtro-status-receitas')?.value||'';let itens=dadosUsuario.receitas.filter(item=>(!busca||item.descricao.toLowerCase().includes(busca)||item.origem?.toLowerCase().includes(busca))&&(!status||item.status===status)).sort((a,b)=>(b.data||'').localeCompare(a.data||''));const alvo=document.getElementById('lista-receitas');if(!itens.length){alvo.innerHTML=estadoVazio('circle-dollar-sign','Nenhuma receita encontrada','Cadastre uma entrada recebida ou prevista.');return}alvo.innerHTML=`<div class="cabecalho-tabela"><span>Receita</span><span>Valor</span><span>Categoria</span><span>Data</span><span>Status</span><span></span></div>`+itens.map(item=>`<div class="linha-tabela"><div><strong>${escapeHtml(item.descricao)}</strong><small>${escapeHtml(item.origem||'Origem não informada')}</small></div><strong class="valor-tabela entrada">${formatarDinheiro(item.valor)}</strong><span>${escapeHtml(item.categoria)}</span><span>${formatarData(item.data)}</span><span class="status-selo ${item.status}">${item.status==='recebido'?'Recebida':'Prevista'}</span><div class="acoes-tabela"><button type="button" title="Editar" data-acao-registro="editar" data-tipo="receita" data-id="${escapeHtml(item.id)}"><i data-lucide="pencil"></i></button><button type="button" title="Excluir" data-acao-registro="excluir" data-tipo="receita" data-id="${escapeHtml(item.id)}" data-nome="${escapeHtml(item.descricao)}"><i data-lucide="trash-2"></i></button></div></div>`).join('');if(window.lucide)lucide.createIcons()}
function renderizarDividas(){const alvo=document.getElementById('lista-dividas');if(!dadosUsuario.dividas.length){alvo.innerHTML=estadoVazio('landmark','Nenhuma dívida cadastrada','Adicione dívidas para acompanhar vencimentos e parcelas.');return}alvo.innerHTML=dadosUsuario.dividas.map(item=>{const pago=converterDecimal(item.valorPago),total=converterDecimal(item.valor),restante=Math.max(0,total-pago),percentual=total>0?pago/total*100:0;return `<article class="cartao-divida"><div class="cabecalho-meta"><h3>${escapeHtml(item.nome)}</h3><span class="status-selo ${restante<=0?'pago':'pendente'}">${restante<=0?'Quitada':'Em aberto'}</span></div><p>${escapeHtml(item.credor)} · venc. ${formatarData(item.data)}</p><div class="valores-divida"><div><span>Total</span><strong>${formatarDinheiro(total)}</strong></div><div><span>Pago</span><strong>${formatarDinheiro(pago)}</strong></div><div><span>Restante</span><strong>${formatarDinheiro(restante)}</strong></div></div><div class="barra-progresso"><span style="width:${percentual}%"></span></div><div class="acoes-cartao"><button type="button" data-acao-registro="editar" data-tipo="divida" data-id="${escapeHtml(item.id)}">Editar</button><button type="button" data-acao-registro="excluir" data-tipo="divida" data-id="${escapeHtml(item.id)}" data-nome="${escapeHtml(item.nome)}">Excluir</button></div></article>`}).join('')}

function calcularSaude(){const totais=calcularTotais('todos');const temReceitas=totais.receitas>0;const temDespesas=totais.despesas>0;const temDados=temReceitas||temDespesas||dadosUsuario.dividas.length>0||dadosUsuario.metas.length>0;if(!temDados)return null;let pontuacao=50;if(temReceitas){const comprometimento=totais.despesas/totais.receitas*100;const economia=totalEconomiaPositiva(totais);pontuacao+=comprometimento<=70?12:comprometimento<=90?4:-12;pontuacao+=economia>=20?18:economia>=10?10:economia>0?4:-10}sincronizarDividaAutomatica();const dividasAbertas=dadosUsuario.dividas.reduce((t,i)=>t+Math.max(0,converterDecimal(i.valor)-converterDecimal(i.valorPago)),0);if(totais.receitas>0){const dividaPercentual=dividasAbertas/totais.receitas*100;pontuacao+=dividaPercentual===0?12:dividaPercentual<=30?6:dividaPercentual<=60?-4:-12}else if(dividasAbertas>0)pontuacao-=12;let atrasadas=0;dadosUsuario.despesas.forEach(item=>{if(item.status==='pendente'&&analisarData(item.data)<new Date(new Date().setHours(0,0,0,0)))atrasadas++});pontuacao-=Math.min(20,atrasadas*7);pontuacao+=dadosUsuario.metas.filter(meta=>converterDecimal(meta.valorAtual)>=converterDecimal(meta.valor)&&converterDecimal(meta.valor)>0).length>0?8:0;pontuacao=Math.max(0,Math.min(100,Math.round(pontuacao)));const classificacao=pontuacao<=20?'Situação crítica':pontuacao<=40?'Situação preocupante':pontuacao<=60?'Situação regular':pontuacao<=80?'Situação boa':'Situação excelente';return{pontuacao,classificacao,comprometimento:temReceitas?(totais.despesas/totais.receitas*100):null,economia:temReceitas?(totalEconomiaPositiva(totais)/totais.receitas*100):null,dividasPercentual:temReceitas?(dividasAbertas/totais.receitas*100):null,atrasadas}}
function totalEconomiaPositiva(totais){return Math.max(0,totais.economia)}
function atualizarSaude(){const resultado=calcularSaude();const circulo=document.getElementById('circulo-saude');if(!resultado){document.getElementById('pontuacao-saude').textContent='--';document.getElementById('titulo-saude').textContent='Dados insuficientes';document.getElementById('mensagem-saude').textContent='Dados insuficientes para uma avaliação completa';circulo.style.strokeDashoffset='452.4';document.getElementById('lista-diagnostico').innerHTML='<p class="mensagem-saude">Cadastre receitas, despesas ou dívidas para gerar um diagnóstico real.</p>';document.getElementById('saude-comprometimento').textContent='--';document.getElementById('saude-economia').textContent='--';document.getElementById('saude-dividas').textContent='--';return}document.getElementById('pontuacao-saude').textContent=resultado.pontuacao;document.getElementById('titulo-saude').textContent=resultado.classificacao;document.getElementById('mensagem-saude').textContent=resultado.classificacao;circulo.style.strokeDashoffset=452.4-(452.4*resultado.pontuacao/100);circulo.style.stroke=resultado.pontuacao<=40?'#c84d4d':resultado.pontuacao<=60?'#c58a2b':'#1f684a';
  const comprometimento=resultado.comprometimento||0,economia=resultado.economia||0,dividas=resultado.dividasPercentual||0;document.getElementById('saude-comprometimento').textContent=`${comprometimento.toFixed(1)}%`;document.getElementById('saude-economia').textContent=`${economia.toFixed(1)}%`;document.getElementById('saude-dividas').textContent=`${dividas.toFixed(1)}%`;document.getElementById('barra-comprometimento').style.width=`${Math.min(100,comprometimento)}%`;document.getElementById('barra-economia').style.width=`${Math.min(100,economia)}%`;document.getElementById('barra-dividas').style.width=`${Math.min(100,dividas)}%`;renderizarDiagnostico(resultado);atualizarSimulador();renderizarPlano(resultado)}

function renderizarDiagnostico(resultado){const diagnosticos=[];if(resultado.comprometimento!==null){if(resultado.comprometimento<=70)diagnosticos.push(['positivo','circle-check','Renda bem administrada',`As despesas pagas representam ${resultado.comprometimento.toFixed(1)}% da renda recebida.`]);else if(resultado.comprometimento<=90)diagnosticos.push(['atencao','triangle-alert','Comprometimento elevado',`As despesas ocupam ${resultado.comprometimento.toFixed(1)}% da renda recebida.`]);else diagnosticos.push(['critico','circle-alert','Gastos acima do sustentável',`As despesas excedem ou quase excedem a renda recebida.`])}if(resultado.atrasadas>0)diagnosticos.push(['critico','calendar-x','Pagamentos atrasados',`Existem ${resultado.atrasadas} despesa(s) pendente(s) vencida(s).`]);else if(dadosUsuario.despesas.length>0)diagnosticos.push(['positivo','badge-check','Regularidade positiva','Não há despesas vencidas pendentes no cadastro.']);const categorias={};dadosUsuario.despesas.filter(i=>i.status==='pago').forEach(i=>categorias[i.categoria]=(categorias[i.categoria]||0)+converterDecimal(i.valor));const entrada=Object.entries(categorias).sort((a,b)=>b[1]-a[1])[0];if(entrada){const totais=calcularTotais('todos');const percentual=totais.despesas>0?entrada[1]/totais.despesas*100:0;if(percentual>=30)diagnosticos.push(['atencao','chart-pie','Categoria com maior peso',`${entrada[0]} representa ${percentual.toFixed(1)}% dos gastos pagos. Considere estabelecer um limite.`])}if(dadosUsuario.dividas.length){sincronizarDividaAutomatica();const abertas=dadosUsuario.dividas.reduce((t,i)=>t+Math.max(0,converterDecimal(i.valor)-converterDecimal(i.valorPago)),0);diagnosticos.push(abertas>0?['atencao','landmark','Dívidas em aberto',`Restam ${formatarDinheiro(abertas)} em dívidas.`]:['positivo','badge-check','Dívidas quitadas','Não há dívidas abertas no cadastro.'])}if(!diagnosticos.length)diagnosticos.push(['atencao','info','Diagnóstico limitado','Ainda não há dados suficientes para identificar pontos positivos ou dificuldades.']);document.getElementById('lista-diagnostico').innerHTML=diagnosticos.map(([tipo,icone,titulo,descricao])=>`<div class="item-diagnostico ${tipo}"><i data-lucide="${icone}"></i><div><strong>${escapeHtml(titulo)}</strong><p>${escapeHtml(descricao)}</p></div></div>`).join('');if(window.lucide)lucide.createIcons()}

function atualizarSimulador(){const reducao=Number(document.getElementById('reducao-gastos').value);const meses=Number(document.getElementById('meses-economia').value);document.getElementById('valor-reducao').textContent=`${reducao}%`;document.getElementById('valor-meses').textContent=`${meses} meses`;const despesas=calcularTotais('todos').despesas;const estimativa=despesas*reducao/100*meses;document.getElementById('resultado-simulador').textContent=formatarDinheiro(estimativa)}
function renderizarPlano(resultado){const acoes=[];const comprometimento=resultado.comprometimento||0;if(comprometimento>80)acoes.push(['Reduzir gastos fixos','Suas despesas comprometem uma parcela elevada da renda.']);if(resultado.atrasadas>0)acoes.push(['Priorizar contas atrasadas','Quite primeiro os vencimentos já vencidos.']);if(dadosUsuario.dividas.some(i=>converterDecimal(i.valor)-converterDecimal(i.valorPago)>0))acoes.push(['Evitar novas dívidas','Pause novos compromissos até reduzir o saldo aberto.']);if((resultado.economia||0)<10)acoes.push(['Reservar parte das receitas','Defina uma transferência mensal para uma reserva.']);acoes.push(['Organizar despesas recorrentes','Revise assinaturas e compromissos mensais.']);const concluidos=dadosUsuario.plano||[];document.getElementById('lista-plano').innerHTML=acoes.map((acao,index)=>`<label class="item-plano"><input type="checkbox" ${concluidos.includes(index)?'checked':''} data-plano="${index}"><div><strong>${acao[0]}</strong><small>${acao[1]}</small></div></label>`).join('');document.querySelectorAll('[data-plano]').forEach(input=>input.addEventListener('change',()=>{dadosUsuario.plano=dadosUsuario.plano||[];const index=Number(input.dataset.plano);dadosUsuario.plano=input.checked?[...new Set([...dadosUsuario.plano,index])]:dadosUsuario.plano.filter(i=>i!==index);salvarDados()}))}

function renderizarMetas(){const alvo=document.getElementById('lista-metas');if(!dadosUsuario.metas.length){alvo.innerHTML=estadoVazio('target','Nenhuma meta criada','Defina um objetivo financeiro e acompanhe o progresso.');return}alvo.innerHTML=dadosUsuario.metas.map(meta=>{const valor=converterDecimal(meta.valor),atual=converterDecimal(meta.valorAtual),percentual=valor>0?Math.min(100,atual/valor*100):0;return `<article class="cartao-meta"><div class="cabecalho-meta"><h3>${escapeHtml(meta.nome)}</h3><span>${percentual.toFixed(0)}%</span></div><p>Prazo: ${formatarData(meta.prazo)}</p><div class="meta-valores"><strong>${formatarDinheiro(atual)}</strong><span>de ${formatarDinheiro(valor)}</span></div><div class="barra-progresso progresso-meta"><span style="width:${percentual}%"></span></div><div class="acoes-cartao"><button type="button" data-acao-registro="editar" data-tipo="meta" data-id="${escapeHtml(meta.id)}">Editar</button><button type="button" data-acao-registro="excluir" data-tipo="meta" data-id="${escapeHtml(meta.id)}" data-nome="${escapeHtml(meta.nome)}">Excluir</button></div></article>`}).join('')}

function renderizarAlertasPainel(){const alertas=[];const hoje=new Date();hoje.setHours(0,0,0,0);dadosUsuario.despesas.forEach(item=>{if(item.status!=='pendente')return;const vencimento=analisarData(item.data);if(!vencimento)return;const diferenca=Math.ceil((vencimento-hoje)/86400000);if(diferenca<0)alertas.push(['vermelho','circle-alert','Conta atrasada',`${item.descricao} venceu em ${formatarData(item.data)}`]);else if(diferenca<=7)alertas.push(['amarelo','calendar-clock','Vencimento próximo',`${item.descricao} vence em ${diferenca===0?'hoje':diferenca===1?'amanhã':`${diferenca} dias`}`])});dadosUsuario.receitas.forEach(item=>{if(item.status==='previsto')alertas.push(['verde','circle-dollar-sign','Receita prevista',`${item.descricao}: ${formatarDinheiro(item.valor)} em ${formatarData(item.data)}`])});const alvo=document.getElementById('lista-alertas-painel');if(!alertas.length){alvo.innerHTML='<div class="estado-vazio"><div><i data-lucide="badge-check"></i><h3>Nenhum alerta urgente</h3><p>Não há vencimentos próximos ou atrasados.</p></div></div>';if(window.lucide)lucide.createIcons();return}alvo.innerHTML=alertas.slice(0,5).map(([tipo,icone,titulo,descricao])=>`<div class="item-alerta ${tipo}"><i data-lucide="${icone}"></i><div><strong>${escapeHtml(titulo)}</strong><small>${escapeHtml(descricao)}</small></div></div>`).join('');if(window.lucide)lucide.createIcons()}
function renderizarLancamentosPainel(){const movimentos=[...dadosUsuario.movimentos].sort((a,b)=>(b.data||'').localeCompare(a.data||'')).slice(0,6);const alvo=document.getElementById('lista-lancamentos-painel');if(!movimentos.length){alvo.innerHTML=estadoVazio('arrow-left-right','Nenhuma movimentação','Os lançamentos efetivos aparecerão aqui.');return}alvo.innerHTML=movimentos.map(item=>`<div class="linha-lancamento"><div class="icone-lancamento ${item.tipo==='entrada'?'':'saida'}"><i data-lucide="${item.tipo==='entrada'?'arrow-down-left':'arrow-up-right'}"></i></div><div><strong>${escapeHtml(item.descricao)}</strong><small>${escapeHtml(item.categoria||item.origem)}</small></div><span>${formatarData(item.data)}</span><strong class="${item.tipo==='entrada'?'positivo':'negativo'}">${item.tipo==='entrada'?'+':'-'} ${formatarDinheiro(item.valor)}</strong><span class="status-selo pago">Confirmado</span></div>`).join('');if(window.lucide)lucide.createIcons()}

function renderizarCalendario(){const ano=dataCalendario.getFullYear(),mes=dataCalendario.getMonth();document.getElementById('titulo-calendario').textContent=dataCalendario.toLocaleDateString('pt-BR',{month:'long',year:'numeric'});const primeiro=new Date(ano,mes,1);const inicio=new Date(primeiro);inicio.setDate(primeiro.getDate()-primeiro.getDay());const eventos=montarEventosCalendario();let quantidade=modoCalendario==='dia'?1:modoCalendario==='semana'?7:42;let dias=[];if(modoCalendario==='dia'){dias=[new Date(dataCalendario)]}else if(modoCalendario==='semana'){const inicioSemana=new Date(dataCalendario);inicioSemana.setDate(inicioSemana.getDate()-((inicioSemana.getDay()+6)%7));for(let i=0;i<7;i++){const data=new Date(inicioSemana);data.setDate(inicioSemana.getDate()+i);dias.push(data)}}else{for(let i=0;i<quantidade;i++){const data=new Date(inicio);data.setDate(inicio.getDate()+i);dias.push(data)}}const hoje=formatoDataLocal(new Date());const grade=document.getElementById('grade-calendario');grade.style.gridTemplateColumns=modoCalendario==='dia'?'1fr':modoCalendario==='semana'?'repeat(7,1fr)':'repeat(7,1fr)';grade.innerHTML=dias.map(data=>{const chave=formatoDataLocal(data);const eventosDia=eventos.filter(evento=>evento.data===chave);return `<div class="dia-calendario ${data.getMonth()!==mes&&modoCalendario==='mes'?'fora-do-mes':''} ${chave===hoje?'hoje':''}" ${modoCalendario==='dia'?'style="min-height:520px"':''}><span class="numero-dia">${data.getDate()}</span>${eventosDia.slice(0,4).map(evento=>`<button class="evento-calendario ${evento.tipo}" title="${escapeHtml(evento.nome)}" data-evento-calendario data-id="${escapeHtml(evento.id)}" data-tipo="${escapeHtml(evento.tipoOriginal)}">${escapeHtml(evento.nome)}</button>`).join('')}</div>`}).join('');atualizarFluxoFuturo()}
function montarEventosCalendario(){const eventos=[];dadosUsuario.despesas.forEach(item=>eventos.push({id:item.id,tipoOriginal:'despesa',tipo:'despesa',nome:item.descricao,data:item.data,status:item.status,valor:item.valor,categoria:item.categoria,forma:item.forma}));dadosUsuario.receitas.forEach(item=>eventos.push({id:item.id,tipoOriginal:'receita',tipo:'receita',nome:item.descricao,data:item.data,status:item.status,valor:item.valor,categoria:item.categoria}));dadosUsuario.dividas.forEach(item=>{const restante=converterDecimal(item.valor)-converterDecimal(item.valorPago);eventos.push({id:item.id,tipoOriginal:'divida',tipo:'divida',nome:item.nome,data:item.data,status:restante<=0?'quitada':'pendente',valor:restante,categoria:'Dívida'})});dadosUsuario.metas.forEach(item=>eventos.push({id:item.id,tipoOriginal:'meta',tipo:'meta',nome:item.nome,data:item.prazo,status:'meta',valor:item.valor,categoria:'Meta'}));return eventos}
function navegarCalendario(direcao){if(modoCalendario==='dia')dataCalendario.setDate(dataCalendario.getDate()+direcao);else if(modoCalendario==='semana')dataCalendario.setDate(dataCalendario.getDate()+direcao*7);else dataCalendario.setMonth(dataCalendario.getMonth()+direcao);renderizarCalendario()}
function abrirEventoCalendario(id,tipo){if(tipo==='despesa'){const item=dadosUsuario.despesas.find(i=>i.id===id);abrirFormulario('editar-despesa',item)}else if(tipo==='receita'){const item=dadosUsuario.receitas.find(i=>i.id===id);abrirFormulario('editar-receita',item)}else if(tipo==='divida'){const item=dadosUsuario.dividas.find(i=>i.id===id);abrirFormulario('editar-divida',item)}else{const item=dadosUsuario.metas.find(i=>i.id===id);abrirFormulario('editar-meta',item)}}
function atualizarFluxoFuturo(){const hoje=new Date();hoje.setHours(0,0,0,0);const limite=new Date(hoje);limite.setDate(limite.getDate()+7);const receitas=dadosUsuario.receitas.filter(i=>i.status==='previsto').filter(i=>{const data=analisarData(i.data);return data>=hoje&&data<=limite}).reduce((t,i)=>t+converterDecimal(i.valor),0);const despesas=dadosUsuario.despesas.filter(i=>i.status==='pendente').filter(i=>{const data=analisarData(i.data);return data>=hoje&&data<=limite}).reduce((t,i)=>t+converterDecimal(i.valor),0);const totais=calcularTotais('todos');const inicial=totais.economia;document.getElementById('fluxo-inicial').textContent=formatarDinheiro(inicial);document.getElementById('fluxo-receitas').textContent=formatarDinheiro(receitas);document.getElementById('fluxo-despesas').textContent=formatarDinheiro(despesas);document.getElementById('fluxo-final').textContent=formatarDinheiro(inicial+receitas-despesas)}

function atualizarNotificacoes(){const notificacoes=[];const hoje=new Date();hoje.setHours(0,0,0,0);const antecedencia=dadosUsuario.configuracoes?.alertaAntecedencia||7;dadosUsuario.despesas.forEach(item=>{if(item.status!=='pendente')return;const vencimento=analisarData(item.data);if(!vencimento)return;const diferenca=Math.ceil((vencimento-hoje)/86400000);if(diferenca<=antecedencia)notificacoes.push({id:`despesa-${item.id}`,nome:item.descricao,descricao:diferenca<0?`Conta atrasada há ${Math.abs(diferenca)} dia(s)`:`Vence ${diferenca===0?'hoje':diferenca===1?'amanhã':`em ${diferenca} dias`}`,leida:false,data:item.data,tipo:diferenca<0?'critico':'despesa'});});dadosUsuario.dividas.forEach(item=>{const restante=Math.max(0,converterDecimal(item.valor)-converterDecimal(item.valorPago));if(restante<=0)return;const vencimento=analisarData(item.data);const vencida=vencimento&&vencimento<hoje;const prefixo=item.origem==='saldo-negativo'?'Déficit automático: ':'Dívida em aberto: ';notificacoes.push({id:`divida-${item.id}`,nome:`${prefixo}${item.nome}`,descricao:`${formatarDinheiro(restante)} restantes${vencida?' · vencida':''}`,leida:false,data:item.data,tipo:vencida?'critico':'divida'});});dadosUsuario.notificacoes.forEach(item=>notificacoes.push({...item,leida:true,tipo:item.tipo||'informativa'}));document.getElementById('contador-notificacoes').style.display=notificacoes.length?'block':'none';document.getElementById('lista-notificacoes').innerHTML=notificacoes.length?notificacoes.sort((a,b)=>(a.data||'9999').localeCompare(b.data||'9999')).map(item=>`<div class="item-notificacao ${escapeHtml(item.tipo||'informativa')}"><strong>${escapeHtml(item.nome)}</strong><span>${escapeHtml(item.descricao)}</span><small>${item.data?formatarData(item.data):''}</small></div>`).join(''):'<div class="estado-vazio"><div><i data-lucide="bell-off"></i><h3>Sem notificações</h3><p>Despesas próximas e dívidas abertas aparecerão aqui.</p></div></div>';if(window.lucide)lucide.createIcons()}

function renderizarRelatorios(){if(typeof Chart==='undefined')return;const mensal={},categorias={};dadosUsuario.receitas.filter(i=>i.status==='recebido').forEach(i=>{const chave=i.data?.slice(0,7);if(chave){mensal[chave]=mensal[chave]||{receitas:0,despesas:0};mensal[chave].receitas+=converterDecimal(i.valor)}});dadosUsuario.despesas.filter(i=>i.status==='pago').forEach(i=>{const chave=(i.dataPagamento||i.data)?.slice(0,7);if(chave){mensal[chave]=mensal[chave]||{receitas:0,despesas:0};mensal[chave].despesas+=converterDecimal(i.valor)}categorias[i.categoria]=(categorias[i.categoria]||0)+converterDecimal(i.valor)});const chaves=Object.keys(mensal).sort().slice(-12);const labels=chaves.map(chave=>{const [ano,mes]=chave.split('-');return new Date(Number(ano),Number(mes)-1,1).toLocaleDateString('pt-BR',{month:'short'})});if(graficoMensal)graficoMensal.destroy();graficoMensal=new Chart(document.getElementById('grafico-relatorio-mensal'),{type:'line',data:{labels,datasets:[{label:'Receitas',data:chaves.map(c=>mensal[c].receitas),borderColor:'#1f684a',backgroundColor:'rgba(31,104,74,.08)',fill:true,tension:.35},{label:'Despesas',data:chaves.map(c=>mensal[c].despesas),borderColor:'#c84d4d',backgroundColor:'rgba(200,77,77,.05)',fill:true,tension:.35}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{usePointStyle:true,boxWidth:8}}},scales:{x:{grid:{display:false}},y:{beginAtZero:true}}}});if(graficoCategorias)graficoCategorias.destroy();const nomes=Object.keys(categorias),valores=Object.values(categorias);graficoCategorias=new Chart(document.getElementById('grafico-categorias'),{type:'doughnut',data:{labels:nomes,datasets:[{data:valores,backgroundColor:['#1f684a','#6e987f','#c58a2b','#c84d4d','#4775a8','#7666a8','#9aaa9f','#c5a86a','#6e8e75','#bcc5bf'],borderWidth:0}]},options:{responsive:true,maintainAspectRatio:false,cutout:'65%',plugins:{legend:{position:'right',labels:{boxWidth:8,usePointStyle:true,font:{size:10}}}}}});const totais=calcularTotais('todos');document.getElementById('resumo-relatorio').innerHTML=`<article><p>Total recebido</p><strong class="positivo">${formatarDinheiro(totais.receitas)}</strong></article><article><p>Total gasto</p><strong class="negativo">${formatarDinheiro(totais.despesas)}</strong></article><article><p>Saldo do período</p><strong>${formatarDinheiro(totais.economia)}</strong></article><article><p>Dívidas existentes</p><strong>${formatarDinheiro(totais.dividas)}</strong></article>`}

function renderizarLivroCaixa(){const busca=document.getElementById('busca-caixa')?.value.toLowerCase()||'';const tipo=document.getElementById('filtro-tipo-caixa')?.value||'';let movimentos=[...dadosUsuario.movimentos];movimentos=movimentos.filter(item=>(!busca||item.descricao.toLowerCase().includes(busca)||item.categoria?.toLowerCase().includes(busca))&&(!tipo||item.tipo===tipo)).sort((a,b)=>(b.data||'').localeCompare(a.data||''));let saldo=0,entradas=0,saidas=0;const movimentosOrdenados=[...movimentos].sort((a,b)=>(a.data||'').localeCompare(b.data||''));const linhas=movimentosOrdenados.map(item=>{if(item.tipo==='entrada')entradas+=converterDecimal(item.valor);else if(item.tipo==='saida')saidas+=converterDecimal(item.valor);saldo=entradas-saidas;return {...item,saldo}}).reverse();document.getElementById('caixa-abertura').textContent=formatarDinheiro(0);document.getElementById('caixa-entradas').textContent=formatarDinheiro(entradas);document.getElementById('caixa-saidas').textContent=formatarDinheiro(saidas);document.getElementById('caixa-fechamento').textContent=formatarDinheiro(saldo);const alvo=document.getElementById('lista-livro-caixa');if(!linhas.length){alvo.innerHTML=estadoVazio('book-open-text','Nenhuma movimentação registrada','Entradas e saídas efetivas aparecerão neste livro.');return}alvo.innerHTML=`<div class="cabecalho-tabela"><span>Movimentação</span><span>Tipo</span><span>Data</span><span>Entrada</span><span>Saída</span><span>Saldo</span></div>`+linhas.map(item=>`<div class="linha-tabela"><div><strong>${escapeHtml(item.descricao)}</strong><small>${escapeHtml(item.categoria||item.origem||'Ajuste')} · ${escapeHtml(item.status||'confirmado')}</small></div><span>${item.tipo==='entrada'?'Entrada':item.tipo==='saida'?'Saída':'Ajuste'}</span><span>${formatarData(item.data)}</span><strong class="valor-tabela entrada">${item.tipo==='entrada'?formatarDinheiro(item.valor):'-'}</strong><strong class="valor-tabela saida">${item.tipo==='saida'?formatarDinheiro(item.valor):'-'}</strong><strong>${formatarDinheiro(item.saldo)}</strong></div>`).join('')}

function salvarConfiguracoes(){const nome=document.getElementById('configuracao-nome').value.trim();if(nome.length<2){mostrarToast('Informe um nome válido','erro');return}usuarioAtual.nome=nome;const usuarios=obterUsuarios();if(usuarios[usuarioAtual.email])usuarios[usuarioAtual.email].nome=nome;salvarUsuarios(usuarios);dadosUsuario.configuracoes=dadosUsuario.configuracoes||{};dadosUsuario.configuracoes.alertaAntecedencia=Number(document.getElementById('configuracao-alertas').value);salvarDados();localStorage.setItem(chaveSessao,JSON.stringify(usuarioAtual));atualizarInterfaceCompleta();mostrarToast('Configurações salvas')}
function alternarTema(){dadosUsuario.configuracoes=dadosUsuario.configuracoes||{};dadosUsuario.configuracoes.tema=dadosUsuario.configuracoes.tema==='escuro'?'claro':'escuro';document.body.classList.toggle('modo-escuro',dadosUsuario.configuracoes.tema==='escuro');salvarDados()}

function obterPeriodoExportacao(){
  const periodo=document.getElementById('periodo-exportacao')?.value||'todos';
  const hoje=new Date();hoje.setHours(23,59,59,999);
  let inicio=null, fim=hoje;
  if(periodo==='mes')inicio=new Date(hoje.getFullYear(),hoje.getMonth(),1);
  if(periodo==='3meses'){inicio=new Date(hoje);inicio.setMonth(inicio.getMonth()-3)}
  if(periodo==='6meses'){inicio=new Date(hoje);inicio.setMonth(inicio.getMonth()-6)}
  if(periodo==='ano')inicio=new Date(hoje.getFullYear(),0,1);
  if(periodo==='personalizado'){const inicial=document.getElementById('data-inicial-exportacao')?.value;const final=document.getElementById('data-final-exportacao')?.value;inicio=inicial?analisarData(inicial):null;fim=final?analisarData(final):hoje;if(fim)fim.setHours(23,59,59,999)}
  return {periodo,inicio,fim}
}

function registroNoPeriodoExportacao(valor){const periodo=obterPeriodoExportacao();if(periodo.periodo==='todos'||!periodo.inicio)return true;const data=analisarData(valor);if(!data)return false;return data>=periodo.inicio&&data<=periodo.fim}

function alternarPeriodoPersonalizado(){const personalizado=document.getElementById('periodo-exportacao')?.value==='personalizado';document.getElementById('campo-data-inicial')?.classList.toggle('oculto',!personalizado);document.getElementById('campo-data-final')?.classList.toggle('oculto',!personalizado);atualizarPreviaExportacao()}

function atualizarPreviaExportacao(){const despesas=dadosUsuario.despesas.filter(item=>registroNoPeriodoExportacao(item.dataPagamento||item.data));const receitas=dadosUsuario.receitas.filter(item=>registroNoPeriodoExportacao(item.data));const dividas=dadosUsuario.dividas.filter(item=>registroNoPeriodoExportacao(item.data));const texto=`${despesas.length} despesas · ${receitas.length} receitas · ${dividas.length} dívidas`;const alvo=document.getElementById('previa-exportacao');if(alvo)alvo.textContent=texto}

function definirEstadoBotao(botao,carregando,textoOriginal,textoCarregamento){if(!botao)return;if(carregando){botao.disabled=true;botao.dataset.textoOriginal=textoOriginal||botao.textContent;botao.innerHTML=`<span class="carregando-aureus"></span> ${textoCarregamento||'Preparando...'}`}else{botao.disabled=false;botao.textContent=botao.dataset.textoOriginal||textoOriginal||''}}

function exportarCsvGeral(){
  try{
    const botao=document.getElementById('botao-exportar-csv');definirEstadoBotao(botao,true,'Baixar CSV (.csv)','Preparando CSV');
    atualizarPreviaExportacao();
    const linhas=[['Tipo','Descrição','Categoria','Data','Valor','Status','Origem','Observações']];
    dadosUsuario.despesas.filter(item=>registroNoPeriodoExportacao(item.dataPagamento||item.data)).forEach(item=>linhas.push(['Despesa',item.descricao,item.categoria,item.dataPagamento||item.data,converterDecimal(item.valor),item.status==='pago'?'Pago':'Pendente',item.forma||'',item.observacoes||'']));
    dadosUsuario.receitas.filter(item=>registroNoPeriodoExportacao(item.data)).forEach(item=>linhas.push(['Receita',item.descricao,item.categoria,item.data,converterDecimal(item.valor),item.status==='recebido'?'Recebida':'Prevista',item.origem||'',item.observacoes||'']));
    dadosUsuario.dividas.filter(item=>registroNoPeriodoExportacao(item.data)).forEach(item=>linhas.push(['Dívida',item.nome,item.credor||'Dívidas',item.data,Math.max(0,converterDecimal(item.valor)-converterDecimal(item.valorPago)),converterDecimal(item.valor)-converterDecimal(item.valorPago)<=0?'Quitada':'Em aberto','',`Parcelas: ${item.parcelas||1}`]));
    dadosUsuario.movimentos.filter(item=>registroNoPeriodoExportacao(item.data)).forEach(item=>linhas.push(['Movimentação',item.descricao,item.categoria||'',item.data,converterDecimal(item.valor),item.status||'Confirmado',item.origem||'',item.tipo||'']));
    const texto='\ufeff'+linhas.map(linha=>linha.map(valor=>`"${String(valor??'').replace(/"/g,'""').replace(/;/g,',')}"`).join(';')).join('\r\n');
    const nome=`Aureus_Movimentacoes_${formatoDataLocal(new Date())}.csv`;
    baixarArquivo(nome,texto,'text/csv;charset=utf-8');
    mostrarToast('CSV preparado e download iniciado');
  }catch(erro){console.error('Falha ao exportar CSV:',erro);mostrarToast('Não foi possível gerar o CSV','erro')}
  finally{definirEstadoBotao(document.getElementById('botao-exportar-csv'),false,'Baixar CSV (.csv)','Preparando CSV')}
}
async function exportarExcel(){
  if(typeof ExcelJS==='undefined'){mostrarToast('Biblioteca Excel indisponível','erro');return}

  const cores={verdeEscuro:'12372A',verde:'1F684A',verdeSuave:'E8F3EC',branco:'FFFFFF',preto:'17201B',cinza:'69736D',cinzaClaro:'E7EBE7',cinzaFundo:'F4F6F3',vermelho:'C84D4D',vermelhoSuave:'F9EAEA',amarelo:'C58A2B',amareloSuave:'FBF3DF',azul:'4775A8'};
  const livro=new ExcelJS.Workbook();
  livro.creator='Aureus';livro.lastModifiedBy=usuarioAtual?.nome||'Aureus';livro.created=new Date();livro.modified=new Date();livro.company='Aureus';livro.description='Relatório financeiro gerado pelo Meu Regulador de Despesas Aureus';

  const formatarMoeda='R$ #,##0.00;[Red]-R$ #,##0.00';
  const formatarData='dd/mm/yyyy';

  function aplicarImpressao(planilha,area){
    planilha.pageSetup.orientation='landscape';planilha.pageSetup.fitToPage=true;planilha.pageSetup.fitToWidth=1;planilha.pageSetup.fitToHeight=0;
    planilha.pageSetup.paperSize=9;planilha.pageSetup.margins={left:.25,right:.25,top:.55,bottom:.55,header:.20,footer:.20};
    if(area)planilha.pageSetup.printArea=area;
    planilha.headerFooter.oddHeader='&B AUREUS &| Meu Regulador de Despesas';planilha.headerFooter.oddFooter='&LGerado em &D às &T&RPágina &P de &N';
  }

  function criarTitulo(planilha,titulo,subtitulo,ultimaColuna){
    planilha.mergeCells(1,1,1,ultimaColuna);const tituloCelula=planilha.getCell('A1');tituloCelula.value=titulo;tituloCelula.font={name:'Aptos Display',size:18,bold:true,color:{argb:cores.branco}};tituloCelula.fill={type:'pattern',pattern:'solid',fgColor:{argb:cores.verdeEscuro}};tituloCelula.alignment={vertical:'middle',horizontal:'left'};planilha.getRow(1).height=34;
    if(subtitulo){planilha.mergeCells(2,1,2,ultimaColuna);const sub=planilha.getCell('A2');sub.value=subtitulo;sub.font={name:'Aptos',size:10,color:{argb:cores.cinza}};sub.alignment={horizontal:'left'};planilha.getRow(2).height=22}
  }

  function configurarCabecalhoTabela(planilha,linha,cabecalho){
    const quantidade=cabecalho.length;planilha.getRow(linha).height=28;
    cabecalho.forEach((nome,coluna)=>{const celula=planilha.getCell(linha,coluna+1);celula.value=nome;celula.font={name:'Aptos',size:10,bold:true,color:{argb:cores.branco}};celula.fill={type:'pattern',pattern:'solid',fgColor:{argb:cores.verde}};celula.alignment={vertical:'middle',horizontal:'center',wrapText:true};celula.border={bottom:{style:'thin',color:{argb:cores.verdeEscuro}}}});
    planilha.autoFilter={from:{row:linha,column:1},to:{row:linha,column:quantidade}};planilha.views=[{state:'frozen',ySplit:linha,topLeftCell:`A${linha+1}`}];
  }

  function configurarLinha(planilha,linha,numeroColunas){planilha.getRow(linha).height=22;for(let coluna=1;coluna<=numeroColunas;coluna++){const celula=planilha.getCell(linha,coluna);celula.font={name:'Aptos',size:10,color:{argb:cores.preto}};celula.border={bottom:{style:'hair',color:{argb:cores.cinzaClaro}}};celula.alignment={vertical:'middle'}}}

  function ajustarLarguras(planilha,larguras){planilha.columns.forEach((coluna,indice)=>{coluna.width=larguras[indice]||14})}

  const resumo=livro.addWorksheet('RESUMO FINANCEIRO',{properties:{tabColor:cores.verde}});
  resumo.columns=[{width:18},{width:18},{width:18},{width:18},{width:18},{width:18},{width:18},{width:18},{width:18},{width:18},{width:18},{width:18}];
  criarTitulo(resumo,'AUREUS | RESUMO FINANCEIRO','Visão executiva baseada exclusivamente nos registros do usuário',12);

  const totais=calcularTotais('todos');
  const resultadoSaude=calcularSaude();
  const dividasRestantes=dadosUsuario.dividas.reduce((total,item)=>total+Math.max(0,converterDecimal(item.valor)-converterDecimal(item.valorPago)),0);
  const pendentes=dadosUsuario.despesas.filter(item=>item.status==='pendente').reduce((total,item)=>total+converterDecimal(item.valor),0);
  const economia=totais.economia;
  const cartoes=[
    ['SALDO ATUAL',totais.economia,'Receitas recebidas - despesas pagas'],
    ['TOTAL DE RECEITAS',totais.receitas,'Receitas efetivamente recebidas'],
    ['TOTAL DE DESPESAS',totais.despesas,'Despesas efetivamente pagas'],
    ['DÍVIDAS EM ABERTO',dividasRestantes,'Saldo restante das dívidas'],
    ['TOTAL ECONOMIZADO',economia>0?economia:0,'Economia positiva no período'],
    ['CONTAS PENDENTES',pendentes,'Despesas ainda não pagas']
  ];
  cartoes.forEach((cartao,indice)=>{
    const inicio=1+(indice%3)*4;const linhaBase=indice<3?4:8;
    resumo.mergeCells(linhaBase,inicio,linhaBase+2,inicio+3);
    const celula=resumo.getCell(linhaBase,inicio);celula.value={richText:[{text:`${cartao[0]}\n`,font:{name:'Aptos',size:9,bold:true,color:{argb:cores.cinza}}},{text:`${formatadorDinheiro.format(cartao[1])}\n`,font:{name:'Aptos Display',size:18,bold:true,color:{argb:cartao[0].includes('DESPESAS')||cartao[0].includes('PENDENTES')?cores.vermelho:cores.verdeEscuro}}},{text:cartao[2],font:{name:'Aptos',size:9,color:{argb:cores.cinza}}}]};
    celula.fill={type:'pattern',pattern:'solid',fgColor:{argb:cores.branco}};celula.alignment={vertical:'middle',horizontal:'left',wrapText:true};celula.border={top:{style:'thin',color:{argb:cores.cinzaClaro}},left:{style:'thin',color:{argb:cores.cinzaClaro}},bottom:{style:'thin',color:{argb:cores.cinzaClaro}},right:{style:'thin',color:{argb:cores.cinzaClaro}}};resumo.getRow(linhaBase).height=24;resumo.getRow(linhaBase+1).height=24;resumo.getRow(linhaBase+2).height=24;
  });

  resumo.mergeCells('A13:F13');resumo.getCell('A13').value='COMPARAÇÃO ENTRADAS E SAÍDAS';resumo.getCell('A13').font={bold:true,color:{argb:cores.verdeEscuro}};
  resumo.mergeCells('G13:L13');resumo.getCell('G13').value='DESPESAS POR CATEGORIA';resumo.getCell('G13').font={bold:true,color:{argb:cores.verdeEscuro}};
  resumo.getRow(14).values=['Receitas',totais.receitas,'','', 'Categoria','Valor','','','','','', ''];
  resumo.getRow(15).values=['Despesas',totais.despesas,'','', '', '','','','','','', ''];
  ['A14','A15'].forEach(endereco=>resumo.getCell(endereco).font={bold:true});['B14','B15'].forEach(endereco=>{resumo.getCell(endereco).numFmt=formatarMoeda;resumo.getCell(endereco).fill={type:'pattern',pattern:'solid',fgColor:{argb: endereco==='B14'?cores.verdeSuave:cores.vermelhoSuave}}});

  const categorias={};dadosUsuario.despesas.filter(item=>item.status==='pago').forEach(item=>{categorias[item.categoria]=(categorias[item.categoria]||0)+converterDecimal(item.valor)});
  const categoriasOrdenadas=Object.entries(categorias).sort((a,b)=>b[1]-a[1]);
  categoriasOrdenadas.forEach((item,indice)=>{const linha=14+indice;resumo.getCell(linha,5).value=item[0];resumo.getCell(linha,6).value=item[1];resumo.getCell(linha,6).numFmt=formatarMoeda;const proporcao=totais.despesas>0?item[1]/totais.despesas:0;resumo.getCell(linha,7).value=proporcao;resumo.getCell(linha,7).numFmt='0.0%';if(proporcao>=.3)resumo.getCell(linha,7).fill={type:'pattern',pattern:'solid',fgColor:{argb:cores.amareloSuave}}});
  resumo.addConditionalFormatting({ref:'G14:G25',rules:[{type:'dataBar',color:{argb:cores.amarelo},showValue:true}]});
  if(!categoriasOrdenadas.length){resumo.mergeCells('E14:L15');resumo.getCell('E14').value='Ainda não existem despesas pagas para distribuir por categoria.';resumo.getCell('E14').alignment={horizontal:'center',vertical:'middle',wrapText:true};resumo.getCell('E14').font={color:{argb:cores.cinza},italic:true}}

  resumo.mergeCells('A18:L18');resumo.getCell('A18').value='EVOLUÇÃO FINANCEIRA MENSAL';resumo.getCell('A18').font={bold:true,color:{argb:cores.verdeEscuro}};
  const mensal=[];for(let indice=11;indice>=0;indice--){const data=new Date();data.setDate(1);data.setMonth(data.getMonth()-indice);const chave=`${data.getFullYear()}-${String(data.getMonth()+1).padStart(2,'0')}`;const receitas=dadosUsuario.receitas.filter(item=>item.status==='recebido'&&item.data?.startsWith(chave)).reduce((total,item)=>total+converterDecimal(item.valor),0);const despesas=dadosUsuario.despesas.filter(item=>item.status==='pago'&&(item.dataPagamento||item.data)?.startsWith(chave)).reduce((total,item)=>total+converterDecimal(item.valor),0);mensal.push([data.toLocaleDateString('pt-BR',{month:'short',year:'numeric'}),receitas,despesas,receitas-despesas])}
  configurarCabecalhoTabela(resumo,19,['Mês','Receitas','Despesas','Saldo acumulado']);ajustarLarguras(resumo,[16,16,16,18,18,16,16,16,16,16,16,16]);
  resumo.addConditionalFormatting({ref:'B14:B15',rules:[{type:'dataBar',color:{argb:cores.verde},showValue:true}]});
  mensal.forEach((linha,indice)=>{
    const numero=20+indice;
    resumo.getRow(numero).values=[linha[0],linha[1],linha[2],linha[3],'','','','','','','',''];
    configurarLinha(resumo,numero,12);
    resumo.getCell(numero,2).numFmt=formatarMoeda;
    resumo.getCell(numero,3).numFmt=formatarMoeda;
    resumo.getCell(numero,4).numFmt=formatarMoeda;
    if(linha[3]<0){resumo.getCell(numero,4).font={color:{argb:cores.vermelho},bold:true}}
    else{resumo.getCell(numero,4).font={color:{argb:cores.verde},bold:true}}
  });
  resumo.mergeCells('F19:L19');resumo.getCell('F19').value='NAVEGAÇÃO';resumo.getCell('F19').font={bold:true,color:{argb:cores.branco}};resumo.getCell('F19').fill={type:'pattern',pattern:'solid',fgColor:{argb:cores.verde}};
  resumo.addConditionalFormatting({ref:'B20:D31',rules:[{type:'dataBar',color:{argb:cores.azul},showValue:true}]});
  [['F20','DESPESAS','#Despesas!A1'],['F21','RECEITAS','#Receitas!A1'],['F22','DÍVIDAS','#Dividas!A1'],['F23','LIVRO-CAIXA','#Livro-Caixa!A1'],['F24','SAÚDE FINANCEIRA','#Saude Financeira!A1']].forEach(([celula,texto,link])=>{const item=resumo.getCell(celula);item.value={text:texto,hyperlink:link};item.font={bold:true,color:{argb:cores.verde}};item.fill={type:'pattern',pattern:'solid',fgColor:{argb:cores.verdeSuave}};item.alignment={horizontal:'center'}});
  aplicarImpressao(resumo,'A1:L31');

  const despesas=livro.addWorksheet('Despesas',{properties:{tabColor:'C84D4D'}});criarTitulo(despesas,'AUREUS | DESPESAS','Histórico completo de despesas cadastradas',8);const despesasCabecalho=['Descrição','Valor','Categoria','Vencimento','Data do pagamento','Status','Forma de pagamento','Observações'];configurarCabecalhoTabela(despesas,4,despesasCabecalho);despesas.columns.forEach((coluna,indice)=>coluna.width=[32,16,22,16,18,16,22,42][indice]||14);
  if(despesas.rows?.length){};
  if(dadosUsuario.despesas.length){dadosUsuario.despesas.slice().sort((a,b)=>(b.data||'').localeCompare(a.data||'')).forEach((item,indice)=>{const linha=5+indice;despesas.getRow(linha).values=[item.descricao,converterDecimal(item.valor),item.categoria,analisarData(item.data),item.dataPagamento?analisarData(item.dataPagamento):null,item.status==='pago'?'Pago':item.status==='pendente'?'Pendente':item.status,item.forma||'',item.observacoes||''];configurarLinha(despesas,linha,8);despesas.getCell(linha,2).numFmt=formatarMoeda;despesas.getCell(linha,4).numFmt=formatarData;despesas.getCell(linha,5).numFmt=formatarData;const hoje=new Date();hoje.setHours(0,0,0,0);const atrasada=item.status==='pendente'&&analisarData(item.data)<hoje;const cor=atrasada?cores.vermelhoSuave:item.status==='pago'?cores.verdeSuave:cores.amareloSuave;despesas.getRow(linha).eachCell(celula=>{celula.fill={type:'pattern',pattern:'solid',fgColor:{argb:indice%2?cores.branco:cores.cinzaFundo}};celula.border={bottom:{style:'hair',color:{argb:cores.cinzaClaro}}}});despesas.getCell(linha,6).fill={type:'pattern',pattern:'solid',fgColor:{argb:cor}};despesas.getCell(linha,6).font={bold:true,color:{argb:atrasada?cores.vermelho:item.status==='pago'?cores.verde:cores.amarelo}}});despesas.autoFilter={from:'A4',to:`H${4+dadosUsuario.despesas.length}`};}else{despesas.mergeCells('A5:H7');despesas.getCell('A5').value='Ainda não existem despesas cadastradas nesta planilha.';despesas.getCell('A5').alignment={horizontal:'center',vertical:'middle'};despesas.getCell('A5').font={italic:true,color:{argb:cores.cinza}}}
  despesas.dataValidations.add('F5:F500',{type:'list',allowBlank:true,formulae:['"Pago,Pendente,Atrasada"']});despesas.dataValidations.add('C5:C500',{type:'list',allowBlank:true,formulae:[`"${[...new Set([...categoriasPadrao,...dadosUsuario.categorias.map(item=>item.nome)])].join(',')}"`]});aplicarImpressao(despesas,`A1:H${Math.max(7,4+dadosUsuario.despesas.length)}`);

  const receitas=livro.addWorksheet('Receitas',{properties:{tabColor:'1F684A'}});criarTitulo(receitas,'AUREUS | RECEITAS','Histórico de receitas recebidas e previstas',8);const receitasCabecalho=['Descrição','Valor','Categoria','Data prevista','Data do recebimento','Status','Origem','Observações'];configurarCabecalhoTabela(receitas,4,receitasCabecalho);receitas.columns.forEach((coluna,indice)=>coluna.width=[32,16,22,16,18,16,22,42][indice]||14);
  if(dadosUsuario.receitas.length){dadosUsuario.receitas.slice().sort((a,b)=>(b.data||'').localeCompare(a.data||'')).forEach((item,indice)=>{const linha=5+indice;receitas.getRow(linha).values=[item.descricao,converterDecimal(item.valor),item.categoria,item.status==='previsto'?analisarData(item.data):null,item.status==='recebido'?analisarData(item.data):null,item.status==='recebido'?'Recebida':'Prevista',item.origem||'',item.observacoes||''];configurarLinha(receitas,linha,8);receitas.getCell(linha,2).numFmt=formatarMoeda;receitas.getCell(linha,4).numFmt=formatarData;receitas.getCell(linha,5).numFmt=formatarData;receitas.getRow(linha).eachCell(celula=>celula.fill={type:'pattern',pattern:'solid',fgColor:{argb:indice%2?cores.branco:cores.cinzaFundo}});receitas.getCell(linha,6).fill={type:'pattern',pattern:'solid',fgColor:{argb:item.status==='recebido'?cores.verdeSuave:cores.amareloSuave}};receitas.getCell(linha,6).font={bold:true,color:{argb:item.status==='recebido'?cores.verde:cores.amarelo}}});receitas.autoFilter={from:'A4',to:`H${4+dadosUsuario.receitas.length}`};}else{receitas.mergeCells('A5:H7');receitas.getCell('A5').value='Ainda não existem receitas cadastradas nesta planilha.';receitas.getCell('A5').alignment={horizontal:'center',vertical:'middle'};receitas.getCell('A5').font={italic:true,color:{argb:cores.cinza}}}
  receitas.dataValidations.add('F5:F500',{type:'list',allowBlank:true,formulae:['"Recebida,Prevista"']});receitas.dataValidations.add('C5:C500',{type:'list',allowBlank:true,formulae:['"Salário,Freelance,Investimentos,Venda,Outros"']});aplicarImpressao(receitas,`A1:H${Math.max(7,4+dadosUsuario.receitas.length)}`);

  const dividas=livro.addWorksheet('Dividas',{properties:{tabColor:'7666A8'}});criarTitulo(dividas,'AUREUS | DÍVIDAS','Controle de quitação e parcelas',10);const dividasCabecalho=['Nome da dívida','Credor','Valor original','Valor já pago','Valor restante','Vencimento','Número de parcelas','Parcelas pagas','Parcelas restantes','Status'];configurarCabecalhoTabela(dividas,4,dividasCabecalho);dividas.columns.forEach((coluna,indice)=>coluna.width=[28,22,18,18,18,16,18,18,18,16][indice]||14);
  if(dadosUsuario.dividas.length){dadosUsuario.dividas.slice().sort((a,b)=>(b.data||'').localeCompare(a.data||'')).forEach((item,indice)=>{const linha=5+indice;const total=converterDecimal(item.valor),pago=converterDecimal(item.valorPago),parcelas=Number(item.parcelas)||1;dividas.getRow(linha).values=[item.nome,item.credor,total,pago,null,analisarData(item.data),parcelas,null,null,null];dividas.getCell(linha,5).value={formula:`MAX(0,C${linha}-D${linha})`};dividas.getCell(linha,8).value={formula:`IF(C${linha}>0,MIN(G${linha},ROUNDDOWN(D${linha}/(C${linha}/G${linha}),0)),0)`};dividas.getCell(linha,9).value={formula:`MAX(0,G${linha}-H${linha})`};dividas.getCell(linha,10).value={formula:`IF(E${linha}=0,"Quitada",IF(F${linha}<TODAY(),"Atrasada","Em aberto"))`};configurarLinha(dividas,linha,10);[3,4,5].forEach(coluna=>dividas.getCell(linha,coluna).numFmt=formatarMoeda);dividas.getCell(linha,6).numFmt=formatarData;dividas.getRow(linha).eachCell(celula=>celula.fill={type:'pattern',pattern:'solid',fgColor:{argb:indice%2?cores.branco:cores.cinzaFundo}});});dividas.autoFilter={from:'A4',to:`J${4+dadosUsuario.dividas.length}`};}else{dividas.mergeCells('A5:J7');dividas.getCell('A5').value='Ainda não existem dívidas cadastradas nesta planilha.';dividas.getCell('A5').alignment={horizontal:'center',vertical:'middle'};dividas.getCell('A5').font={italic:true,color:{argb:cores.cinza}}}
  dividas.dataValidations.add('J5:J500',{type:'list',allowBlank:true,formulae:['"Em aberto,Quitada,Atrasada"']});aplicarImpressao(dividas,`A1:J${Math.max(7,4+dadosUsuario.dividas.length)}`);

  const caixa=livro.addWorksheet('Livro-Caixa',{properties:{tabColor:'4775A8'}});criarTitulo(caixa,'AUREUS | LIVRO-CAIXA','Rastreabilidade cronológica das movimentações financeiras',9);const caixaCabecalho=['Data','Descrição','Categoria','Tipo de movimentação','Entrada','Saída','Saldo acumulado','Origem','Observações'];configurarCabecalhoTabela(caixa,4,caixaCabecalho);caixa.columns.forEach((coluna,indice)=>coluna.width=[16,32,22,22,16,16,18,22,40][indice]||14);
  const movimentos=[...dadosUsuario.movimentos].sort((a,b)=>(a.data||'').localeCompare(b.data||''));if(movimentos.length){movimentos.forEach((item,indice)=>{const linha=5+indice;const tipo=item.tipo==='entrada'?'Entrada':item.tipo==='saida'?'Saída':'Ajuste';caixa.getRow(linha).values=[analisarData(item.data),item.descricao,item.categoria||'',tipo,tipo==='Entrada'?converterDecimal(item.valor):null,tipo==='Saída'?converterDecimal(item.valor):null,null,item.origem||'',item.status==='confirmado'?'Movimentação confirmada':'Ajuste registrado'];caixa.getCell(linha,7).value={formula:`SUM(E$5:E${linha})-SUM(F$5:F${linha})`};configurarLinha(caixa,linha,9);caixa.getCell(linha,1).numFmt=formatarData;[5,6,7].forEach(coluna=>caixa.getCell(linha,coluna).numFmt=formatarMoeda);caixa.getRow(linha).eachCell(celula=>celula.fill={type:'pattern',pattern:'solid',fgColor:{argb:indice%2?cores.branco:cores.cinzaFundo}});caixa.getCell(linha,5).font={bold:true,color:{argb:cores.verde}};caixa.getCell(linha,6).font={bold:true,color:{argb:cores.vermelho}}});caixa.autoFilter={from:'A4',to:`I${4+movimentos.length}`};}else{caixa.mergeCells('A5:I7');caixa.getCell('A5').value='Ainda não existem movimentações registradas no Livro-Caixa.';caixa.getCell('A5').alignment={horizontal:'center',vertical:'middle'};caixa.getCell('A5').font={italic:true,color:{argb:cores.cinza}}}
  caixa.dataValidations.add('D5:D500',{type:'list',allowBlank:true,formulae:['"Entrada,Saída,Ajuste"']});aplicarImpressao(caixa,`A1:I${Math.max(7,4+movimentos.length)}`);

  const saude=livro.addWorksheet('Saude Financeira',{properties:{tabColor:'C58A2B'}});criarTitulo(saude,'AUREUS | SAÚDE FINANCEIRA','Avaliação calculada pelas regras financeiras do sistema',8);saude.columns=[{width:28},{width:20},{width:20},{width:18},{width:18},{width:18},{width:18},{width:18}];
  if(resultadoSaude){const indicadores=[['Pontuação',resultadoSaude.pontuacao,'de 100'],['Classificação',resultadoSaude.classificacao,''],['Percentual de economia',resultadoSaude.economia||0,''],['Percentual de comprometimento',resultadoSaude.comprometimento||0,''],['Relação receitas/despesas',totais.receitas>0?totais.despesas/totais.receitas:0,''],['Total de dívidas',dividasRestantes,'']];indicadores.forEach((item,indice)=>{const linha=4+indice;saude.getCell(linha,1).value=item[0];saude.getCell(linha,1).font={bold:true,color:{argb:cores.verdeEscuro}};saude.getCell(linha,2).value=item[1];saude.getCell(linha,3).value=item[2];if(indice>=2&&indice<=4)saude.getCell(linha,2).numFmt='0.0%';if(indice===5)saude.getCell(linha,2).numFmt=formatarMoeda;saude.getRow(linha).height=24;saude.getRow(linha).eachCell(celula=>celula.border={bottom:{style:'hair',color:{argb:cores.cinzaClaro}}})});saude.mergeCells('E4:H4');saude.getCell('E4').value='INDICADORES DE ATENÇÃO';saude.getCell('E4').font={bold:true,color:{argb:cores.branco}};saude.getCell('E4').fill={type:'pattern',pattern:'solid',fgColor:{argb:cores.verde}};
    const atencoes=[];if(resultadoSaude.atrasadas>0)atencoes.push(['Contas atrasadas',resultadoSaude.atrasadas,'Crítico']);if((resultadoSaude.comprometimento||0)>80)atencoes.push(['Renda comprometida','Acima de 80%','Atenção']);if((resultadoSaude.economia||0)<10)atencoes.push(['Capacidade de economia','Abaixo de 10%','Atenção']);if(!atencoes.length)atencoes.push(['Situação atual','Sem indicadores críticos','Positivo']);atencoes.forEach((item,indice)=>{const linha=5+indice;saude.getCell(linha,5).value=item[0];saude.getCell(linha,6).value=item[1];saude.getCell(linha,7).value=item[2];const cor=item[2]==='Crítico'?cores.vermelhoSuave:item[2]==='Atenção'?cores.amareloSuave:cores.verdeSuave;saude.getCell(linha,7).fill={type:'pattern',pattern:'solid',fgColor:{argb:cor}}})
  }else{saude.mergeCells('A4:H7');saude.getCell('A4').value='Dados insuficientes para uma avaliação completa';saude.getCell('A4').alignment={horizontal:'center',vertical:'middle'};saude.getCell('A4').font={italic:true,size:12,color:{argb:cores.cinza}}}
  saude.mergeCells('A11:H11');saude.getCell('A11').value='EVOLUÇÃO FINANCEIRA';saude.getCell('A11').font={bold:true,color:{argb:cores.verdeEscuro}};
  configurarCabecalhoTabela(saude,12,['Mês','Receitas','Despesas','Economia','Status','Observação','', '']);mensal.forEach((item,indice)=>{const linha=13+indice;saude.getRow(linha).values=[item[0],item[1],item[2],item[1]-item[2],item[1]-item[2]>=0?'Positivo':'Negativo','Comparação baseada nos registros', '',''];configurarLinha(saude,linha,8);[2,3,4].forEach(coluna=>saude.getCell(linha,coluna).numFmt=formatarMoeda)});aplicarImpressao(saude,'A1:H24');

  const buffer=await livro.xlsx.writeBuffer();const blob=new Blob([buffer],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=`Aureus-Relatorio-Financeiro-${formatoDataLocal(new Date())}.xlsx`;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);mostrarToast('Excel premium exportado')
}

async function exportarExcelAureusFinal(){
  const botao=document.getElementById('botao-exportar-excel');
  definirEstadoBotao(botao,true,'Baixar Excel (.xlsx)','Preparando Excel');
  try{
    if(typeof ExcelJS==='undefined')throw new Error('ExcelJS não foi carregado');

    const c={verde:'12372A',verdeMedio:'1F684A',verdeSuave:'E8F3EC',branco:'FFFFFF',texto:'17201B',cinza:'69736D',borda:'DDE4DF',fundo:'F7F9F7',vermelho:'C84D4D',vermelhoSuave:'F9EAEA',amarelo:'C58A2B',amareloSuave:'FBF3DF',azul:'4775A8'};
    const moeda='R$ #,##0.00;[Red]-R$ #,##0.00';
    const data='dd/mm/yyyy';
    const livro=new ExcelJS.Workbook();
    livro.creator='Aureus';livro.lastModifiedBy=usuarioAtual?.nome||'Aureus';livro.created=new Date();livro.modified=new Date();livro.subject='Relatório financeiro';livro.description='Relatório financeiro real gerado pelo Meu Regulador de Despesas Aureus';

    function configurarPagina(planilha,area){
      planilha.pageSetup={orientation:'landscape',paperSize:'9',fitToPage:true,fitToWidth:1,fitToHeight:0,margins:{left:.25,right:.25,top:.55,bottom:.55,header:.20,footer:.20},printArea:area};
      planilha.headerFooter={oddHeader:'&BAUREUS | Meu Regulador de Despesas',oddFooter:'&LGerado em &D às &T&RPágina &P de &N'};
    }

    function criarCabecalho(planilha,titulo,subtitulo,larguras){
      planilha.columns=larguras.map(largura=>({width:largura}));
      planilha.mergeCells(1,1,1,larguras.length);
      const celulaTitulo=planilha.getCell(1,1);celulaTitulo.value=`AUREUS  |  ${titulo}`;celulaTitulo.fill={type:'pattern',pattern:'solid',fgColor:{argb:c.verde}};celulaTitulo.font={name:'Aptos Display',size:18,bold:true,color:{argb:c.branco}};celulaTitulo.alignment={vertical:'middle',horizontal:'left',wrapText:true};celulaTitulo.border={bottom:{style:'medium',color:{argb:c.verdeMedio}}};planilha.getRow(1).height=44;
      planilha.mergeCells(2,1,2,larguras.length);
      const celulaSub=planilha.getCell(2,1);celulaSub.value=subtitulo;celulaSub.fill={type:'pattern',pattern:'solid',fgColor:{argb:c.fundo}};celulaSub.font={name:'Aptos',size:10,color:{argb:c.cinza}};celulaSub.alignment={vertical:'middle',horizontal:'left',wrapText:true};planilha.getRow(2).height=30;
    }

    function criarLinhaCabecalho(planilha,linha,cabecalhos){
      cabecalhos.forEach((texto,indice)=>{const celula=planilha.getCell(linha,indice+1);celula.value=texto;celula.fill={type:'pattern',pattern:'solid',fgColor:{argb:c.verdeMedio}};celula.font={name:'Aptos',size:10,bold:true,color:{argb:c.branco}};celula.alignment={vertical:'middle',horizontal:'center',wrapText:true};celula.border={top:{style:'thin',color:{argb:c.verde}},bottom:{style:'thin',color:{argb:c.verde}},left:{style:'hair',color:{argb:c.borda}},right:{style:'hair',color:{argb:c.borda}}}});planilha.getRow(linha).height=36;
      planilha.autoFilter={from:{row:linha,column:1},to:{row:linha,column:cabecalhos.length}};
      planilha.views=[{state:'frozen',ySplit:linha,topLeftCell:`A${linha+1}`}];
    }
    function preencherLinhas(planilha,linhaInicial,linhas,formatos={}){
      linhas.forEach((valores,indice)=>{const linha=linhaInicial+indice;const maiorTexto=Math.max(...valores.map(valor=>String(valor??'').length));planilha.getRow(linha).height=maiorTexto>100?54:maiorTexto>45?42:30;valores.forEach((valor,coluna)=>{const celula=planilha.getCell(linha,coluna+1);celula.value=valor;celula.font={name:'Aptos',size:10,color:{argb:c.texto}};celula.border={top:{style:'hair',color:{argb:c.borda}},bottom:{style:'hair',color:{argb:c.borda}},left:{style:'hair',color:{argb:c.borda}},right:{style:'hair',color:{argb:c.borda}}};celula.alignment={vertical:'middle',horizontal:typeof valor==='number'?'right':'left',wrapText:true,shrinkToFit:false};celula.fill={type:'pattern',pattern:'solid',fgColor:{argb:indice%2===0?c.branco:c.fundo}}});Object.entries(formatos).forEach(([coluna,formato])=>{planilha.getColumn(Number(coluna)+1).numFmt=formato})});
    }

    const despesas=dadosUsuario.despesas.filter(item=>registroNoPeriodoExportacao(item.dataPagamento||item.data));
    const receitas=dadosUsuario.receitas.filter(item=>registroNoPeriodoExportacao(item.data));
    const dividas=dadosUsuario.dividas.filter(item=>registroNoPeriodoExportacao(item.data));
    const metas=dadosUsuario.metas.filter(item=>registroNoPeriodoExportacao(item.prazo));
    const movimentos=dadosUsuario.movimentos.filter(item=>registroNoPeriodoExportacao(item.data));
    const totais=calcularTotais('todos');
    const resultadoSaude=calcularSaude();
    const dividasRestantes=dividas.reduce((total,item)=>total+Math.max(0,converterDecimal(item.valor)-converterDecimal(item.valorPago)),0);
    const pendentes=despesas.filter(item=>item.status==='pendente').reduce((total,item)=>total+converterDecimal(item.valor),0);

    const resumo=livro.addWorksheet('Resumo Financeiro',{properties:{tabColor:c.verdeMedio}});
    criarCabecalho(resumo,'RESUMO FINANCEIRO','Painel executivo com dados reais do período selecionado',[18,18,18,18,18,18,18,18,18,18,18,18]);
    const cartoes=[['SALDO ATUAL',totais.economia,c.verdeMedio],['RECEITAS RECEBIDAS',totais.receitas,c.verdeMedio],['DESPESAS PAGAS',totais.despesas,c.vermelho],['DÍVIDAS EM ABERTO',dividasRestantes,c.azul],['ECONOMIA',Math.max(0,totais.economia),c.verdeMedio],['CONTAS PENDENTES',pendentes,c.amarelo]];
    cartoes.forEach((cartao,indice)=>{const inicio=1+(indice%3)*4;const linha=4+Math.floor(indice/3)*5;resumo.mergeCells(linha,inicio,linha+3,inicio+3);const celula=resumo.getCell(linha,inicio);celula.value={richText:[{text:`${cartao[0]}\n`,font:{name:'Aptos',size:9,bold:true,color:{argb:c.cinza}}},{text:`${formatadorDinheiro.format(cartao[1])}\n`,font:{name:'Aptos Display',size:17,bold:true,color:{argb:cartao[2]}}},{text:'Valor calculado pelos registros atuais',font:{name:'Aptos',size:8,color:{argb:c.cinza}}}]};celula.fill={type:'pattern',pattern:'solid',fgColor:{argb:c.branco}};celula.font={name:'Aptos'};celula.alignment={vertical:'middle',horizontal:'left',wrapText:true};celula.border={top:{style:'thin',color:{argb:c.borda}},left:{style:'thin',color:{argb:c.borda}},bottom:{style:'thin',color:{argb:c.borda}},right:{style:'thin',color:{argb:c.borda}}};for(let n=0;n<4;n++)resumo.getRow(linha+n).height=22});

    resumo.mergeCells('A15:F15');resumo.getCell('A15').value='COMPARAÇÃO FINANCEIRA';resumo.getCell('A15').font={bold:true,color:{argb:c.verde}};
    resumo.mergeCells('G15:L15');resumo.getCell('G15').value='GASTOS POR CATEGORIA';resumo.getCell('G15').font={bold:true,color:{argb:c.verde}};
    resumo.getRow(16).values=['Receitas',totais.receitas,'','','Categoria','Valor','%','', '','','',''];resumo.getRow(17).values=['Despesas',totais.despesas,'','','','','','','','','',''];['A16','A17'].forEach(endereco=>resumo.getCell(endereco).font={bold:true});['B16','B17'].forEach(endereco=>resumo.getCell(endereco).numFmt=moeda);
    const categorias={};despesas.filter(item=>item.status==='pago').forEach(item=>{categorias[item.categoria]=(categorias[item.categoria]||0)+converterDecimal(item.valor)});
    const categoriasOrdenadas=Object.entries(categorias).sort((a,b)=>b[1]-a[1]);
    categoriasOrdenadas.forEach(([nome,valor],indice)=>{const linha=16+indice;resumo.getCell(linha,5).value=nome;resumo.getCell(linha,6).value=valor;resumo.getCell(linha,6).numFmt=moeda;resumo.getCell(linha,7).value=totais.despesas>0?valor/totais.despesas:0;resumo.getCell(linha,7).numFmt='0.0%';resumo.getRow(linha).height=22});

    resumo.mergeCells('A20:L20');resumo.getCell('A20').value='EVOLUÇÃO DOS ÚLTIMOS 12 MESES';resumo.getCell('A20').font={bold:true,color:{argb:c.verde}};
    criarLinhaCabecalho(resumo,21,['Mês','Receitas','Despesas','Saldo']);
    for(let indice=11;indice>=0;indice--){const dataMes=new Date();dataMes.setDate(1);dataMes.setMonth(dataMes.getMonth()-indice);const chave=`${dataMes.getFullYear()}-${String(dataMes.getMonth()+1).padStart(2,'0')}`;const entradas=dadosUsuario.receitas.filter(item=>item.status==='recebido'&&item.data?.startsWith(chave)).reduce((t,i)=>t+converterDecimal(i.valor),0);const saidas=dadosUsuario.despesas.filter(item=>item.status==='pago'&&(item.dataPagamento||item.data)?.startsWith(chave)).reduce((t,i)=>t+converterDecimal(i.valor),0);const linha=22+(11-indice);resumo.getRow(linha).values=[dataMes.toLocaleDateString('pt-BR',{month:'short',year:'numeric'}),entradas,saidas,entradas-saidas];resumo.getRow(linha).height=23;[2,3,4].forEach(coluna=>resumo.getCell(linha,coluna).numFmt=moeda);for(let col=1;col<=4;col++){resumo.getCell(linha,col).fill={type:'pattern',pattern:'solid',fgColor:{argb:(linha%2===0)?c.branco:c.fundo}};resumo.getCell(linha,col).border={bottom:{style:'hair',color:{argb:c.borda}}}}}
    configurarPagina(resumo,'A1:L34');

    const despesasPlanilha=livro.addWorksheet('Despesas',{properties:{tabColor:c.vermelho}});criarCabecalho(despesasPlanilha,'DESPESAS','Despesas cadastradas no período selecionado',[34,16,22,16,18,16,22,44]);criarLinhaCabecalho(despesasPlanilha,4,['Descrição','Valor','Categoria','Vencimento','Pagamento','Status','Forma','Observações']);const despesasLinhas=despesas.slice().sort((a,b)=>(b.data||'').localeCompare(a.data||'')).map(item=>{const vencimento=analisarData(item.data);const atrasada=item.status==='pendente'&&vencimento&&vencimento<new Date(new Date().setHours(0,0,0,0));return[item.descricao,converterDecimal(item.valor),item.categoria,vencimento,item.dataPagamento?analisarData(item.dataPagamento):null,atrasada?'Atrasada':item.status==='pago'?'Pago':'Pendente',item.forma||'',item.observacoes||'',atrasada]});preencherLinhas(despesasPlanilha,5,despesasLinhas.map(linha=>linha.slice(0,8)),{1:moeda,3:data,4:data});despesasLinhas.forEach((linha,indice)=>{const excelLinha=5+indice;const cor=linha[8]?c.vermelhoSuave:linha[5]==='Pago'?c.verdeSuave:c.amareloSuave;despesasPlanilha.getCell(excelLinha,6).fill={type:'pattern',pattern:'solid',fgColor:{argb:cor}};despesasPlanilha.getCell(excelLinha,6).font={bold:true,color:{argb:linha[8]?c.vermelho:linha[5]==='Pago'?c.verdeMedio:c.amarelo}}});despesasPlanilha.dataValidations.add('C5:C500',{type:'list',allowBlank:true,formulae:['"Alimentação,Moradia,Transporte,Saúde,Educação,Lazer,Compras,Assinaturas,Contas básicas,Outros"']});despesasPlanilha.dataValidations.add('F5:F500',{type:'list',allowBlank:true,formulae:['"Pago,Pendente,Atrasada"']});configurarPagina(despesasPlanilha,`A1:H${Math.max(4,4+despesasLinhas.length)}`);

    const receitasPlanilha=livro.addWorksheet('Receitas',{properties:{tabColor:c.verdeMedio}});criarCabecalho(receitasPlanilha,'RECEITAS','Receitas recebidas e previstas no período',[34,16,22,16,18,16,22,44]);criarLinhaCabecalho(receitasPlanilha,4,['Descrição','Valor','Categoria','Data prevista','Recebimento','Status','Origem','Observações']);const receitasLinhas=receitas.slice().sort((a,b)=>(b.data||'').localeCompare(a.data||'')).map(item=>[item.descricao,converterDecimal(item.valor),item.categoria,item.status==='previsto'?analisarData(item.data):null,item.status==='recebido'?analisarData(item.data):null,item.status==='recebido'?'Recebida':'Prevista',item.origem||'',item.observacoes||'']);preencherLinhas(receitasPlanilha,5,receitasLinhas,{1:moeda,3:data,4:data});receitasLinhas.forEach((linha,indice)=>{const excelLinha=5+indice;const recebida=linha[5]==='Recebida';receitasPlanilha.getCell(excelLinha,6).fill={type:'pattern',pattern:'solid',fgColor:{argb:recebida?c.verdeSuave:c.amareloSuave}};receitasPlanilha.getCell(excelLinha,6).font={bold:true,color:{argb:recebida?c.verdeMedio:c.amarelo}}});receitasPlanilha.dataValidations.add('F5:F500',{type:'list',allowBlank:true,formulae:['"Recebida,Prevista"']});configurarPagina(receitasPlanilha,`A1:H${Math.max(4,4+receitasLinhas.length)}`);

    const dividasPlanilha=livro.addWorksheet('Dívidas',{properties:{tabColor:'7666A8'}});criarCabecalho(dividasPlanilha,'DÍVIDAS','Parcelamento e situação de quitação',[28,22,18,18,18,16,18,18,18,16]);criarLinhaCabecalho(dividasPlanilha,4,['Nome','Credor','Original','Pago','Restante','Vencimento','Parcelas','Pagas','Restantes','Status']);const dividasLinhas=dividas.map((item,indice)=>{const total=converterDecimal(item.valor),pago=converterDecimal(item.valorPago),parcelas=Number(item.parcelas)||1,restante=Math.max(0,total-pago),pagas=total>0?Math.min(parcelas,Math.floor(pago/(total/parcelas))):0;return[item.nome,item.credor||'',total,pago,restante,analisarData(item.data),parcelas,pagas,Math.max(0,parcelas-pagas),restante<=0?'Quitada':'Em aberto']});preencherLinhas(dividasPlanilha,5,dividasLinhas,{2:moeda,3:moeda,4:moeda,5:data});configurarPagina(dividasPlanilha,`A1:J${Math.max(4,4+dividasLinhas.length)}`);

    const caixaPlanilha=livro.addWorksheet('Livro-Caixa',{properties:{tabColor:c.azul}});criarCabecalho(caixaPlanilha,'LIVRO-CAIXA','Movimentações financeiras rastreáveis',[16,34,22,22,16,16,18,22,40]);criarLinhaCabecalho(caixaPlanilha,4,['Data','Descrição','Categoria','Tipo','Entrada','Saída','Saldo acumulado','Origem','Observações']);let saldoAcumulado=0;const caixaLinhas=movimentos.slice().sort((a,b)=>(a.data||'').localeCompare(b.data||'')).map(item=>{const valor=converterDecimal(item.valor);if(item.tipo==='entrada')saldoAcumulado+=valor;if(item.tipo==='saida')saldoAcumulado-=valor;return[analisarData(item.data),item.descricao,item.categoria||'',item.tipo==='entrada'?'Entrada':item.tipo==='saida'?'Saída':'Ajuste',item.tipo==='entrada'?valor:null,item.tipo==='saida'?valor:null,saldoAcumulado,item.origem||'',item.status==='confirmado'?'Movimentação confirmada':'Ajuste registrado']});preencherLinhas(caixaPlanilha,5,caixaLinhas,{0:data,4:moeda,5:moeda,6:moeda});caixaLinhas.forEach((linha,indice)=>{const excelLinha=5+indice;caixaPlanilha.getCell(excelLinha,5).font={bold:true,color:{argb:c.verdeMedio}};caixaPlanilha.getCell(excelLinha,6).font={bold:true,color:{argb:c.vermelho}}});configurarPagina(caixaPlanilha,`A1:I${Math.max(4,4+caixaLinhas.length)}`);

    const saudePlanilha=livro.addWorksheet('Saúde Financeira',{properties:{tabColor:c.amarelo}});criarCabecalho(saudePlanilha,'SAÚDE FINANCEIRA','Indicadores calculados pelas regras financeiras',[30,22,22,22,22,22,22,22]);const indicadores=resultadoSaude?[['Pontuação',resultadoSaude.pontuacao,'de 100'],['Classificação',resultadoSaude.classificacao,''],['Economia',(resultadoSaude.economia||0)/100,''],['Comprometimento',(resultadoSaude.comprometimento||0)/100,''],['Dívidas',dividasRestantes,''],['Contas atrasadas',resultadoSaude.atrasadas||0,'']] : [['Avaliação','Dados insuficientes','Cadastre registros para calcular']];preencherLinhas(saudePlanilha,4,indicadores,{2:moeda});if(resultadoSaude){saudePlanilha.getCell(6,2).numFmt='0.0%';saudePlanilha.getCell(7,2).numFmt='0.0%'}configurarPagina(saudePlanilha,'A1:H12');

    const eventos=[];despesas.forEach(item=>eventos.push([analisarData(item.data),'Despesa',item.descricao,converterDecimal(item.valor),item.status==='pago'?'Pago':'Pendente']));receitas.forEach(item=>eventos.push([analisarData(item.data),'Receita',item.descricao,converterDecimal(item.valor),item.status==='recebido'?'Recebida':'Prevista']));dividas.forEach(item=>eventos.push([analisarData(item.data),'Dívida',item.nome,Math.max(0,converterDecimal(item.valor)-converterDecimal(item.valorPago)),converterDecimal(item.valor)-converterDecimal(item.valorPago)<=0?'Quitada':'Em aberto']));const calendarioPlanilha=livro.addWorksheet('Calendário Financeiro',{properties:{tabColor:'4775A8'}});criarCabecalho(calendarioPlanilha,'CALENDÁRIO FINANCEIRO','Vencimentos e compromissos organizados por data',[18,22,38,18,20]);criarLinhaCabecalho(calendarioPlanilha,4,['Data','Tipo','Descrição','Valor','Status']);preencherLinhas(calendarioPlanilha,5,eventos.sort((a,b)=>(a[0]||0)-(b[0]||0)),{0:data,3:moeda});configurarPagina(calendarioPlanilha,`A1:E${Math.max(4,4+eventos.length)}`);

    const metasPlanilha=livro.addWorksheet('Metas Financeiras',{properties:{tabColor:c.amarelo}});criarCabecalho(metasPlanilha,'METAS FINANCEIRAS','Metas cadastradas e progresso atual',[32,18,18,18,16,16,18]);criarLinhaCabecalho(metasPlanilha,4,['Nome','Desejado','Atual','Restante','Prazo','Progresso','Status']);const metasLinhas=metas.map(item=>{const valor=converterDecimal(item.valor),atual=converterDecimal(item.valorAtual),percentual=valor>0?atual/valor:0;return[item.nome,valor,atual,Math.max(0,valor-atual),analisarData(item.prazo),percentual,percentual>=1?'Concluída':'Em andamento']});preencherLinhas(metasPlanilha,5,metasLinhas,{1:moeda,2:moeda,3:moeda,4:data,5:'0.0%'});configurarPagina(metasPlanilha,`A1:G${Math.max(4,4+metasLinhas.length)}`);

    const buffer=await livro.xlsx.writeBuffer();
    const blob=new Blob([buffer],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
    const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=`Aureus_Relatorio_Financeiro_${formatoDataLocal(new Date())}.xlsx`;document.body.appendChild(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
    mostrarToast('Excel preparado e download iniciado');
  }catch(erro){console.error('Falha ao exportar Excel:',erro);mostrarToast('Não foi possível gerar o Excel','erro')}
  finally{definirEstadoBotao(botao,false,'Baixar Excel (.xlsx)','Preparando Excel')}
}

// O botão utiliza a implementação final; a versão anterior fica como referência interna.
window.exportarExcel=exportarExcelAureusFinal;

async function exportarPdfAureus(){
  const botao=document.getElementById('botao-exportar-pdf');
  definirEstadoBotao(botao,true,'Gerar relatório PDF','Preparando PDF');
  try{
    if(!window.jspdf?.jsPDF){throw new Error('Biblioteca jsPDF não carregada')}
    const jspdf=window.jspdf.jsPDF;
    const pdf=new jspdf({orientation:'portrait',unit:'mm',format:'a4'}); 
    const verde=[18,55,42], verdeMedio=[31,104,74], verdeClaro=[232,243,236], cinza=[105,115,109], cinzaClaro=[231,235,231], branco=[255,255,255], preto=[23,32,27], amarelo=[197,138,43], vermelho=[200,77,77];

    const despesas=dadosUsuario.despesas.filter(item=>registroNoPeriodoExportacao(item.dataPagamento||item.data));
    const receitas=dadosUsuario.receitas.filter(item=>registroNoPeriodoExportacao(item.data));
    const dividas=dadosUsuario.dividas.filter(item=>registroNoPeriodoExportacao(item.data));
    const metas=dadosUsuario.metas.filter(item=>registroNoPeriodoExportacao(item.prazo));
    const totais=calcularTotais('todos');
    const resultadoSaude=calcularSaude();
    const pendentes=despesas.filter(item=>item.status==='pendente').reduce((total,item)=>total+converterDecimal(item.valor),0);
    const dividasRestantes=dividas.reduce((total,item)=>total+Math.max(0,converterDecimal(item.valor)-converterDecimal(item.valorPago)),0);

    function tituloPagina(titulo,subtitulo){
      pdf.setFillColor(...verde);pdf.rect(0,0,210,24,'F');pdf.setTextColor(...branco);pdf.setFont('helvetica','bold');pdf.setFontSize(16);pdf.text('AUREUS',14,10);pdf.setFontSize(8);pdf.setFont('helvetica','normal');pdf.text('MEU REGULADOR DE DESPESAS',14,16);pdf.setFontSize(13);pdf.setFont('helvetica','bold');pdf.text(titulo,14,31);pdf.setTextColor(...cinza);pdf.setFontSize(8);pdf.setFont('helvetica','normal');if(subtitulo)pdf.text(subtitulo,14,36);
    }

    function rodape(){const pagina=pdf.internal.getNumberOfPages();pdf.setDrawColor(...cinzaClaro);pdf.line(14,286,196,286);pdf.setFontSize(7);pdf.setTextColor(...cinza);pdf.text(`Aureus · ${usuarioAtual?.nome||'Usuário'} · Gerado em ${formatarData(new Date())}`,14,291);pdf.text(`Página ${pagina}`,196,291,{align:'right'})}

    function cartao(x,y,w,h,rotulo,valor,cor=verdeMedio){pdf.setDrawColor(...cinzaClaro);pdf.setFillColor(...branco);pdf.roundedRect(x,y,w,h,2,2,'FD');pdf.setFillColor(...verdeClaro);pdf.rect(x,y,3,h,'F');pdf.setTextColor(...cinza);pdf.setFont('helvetica','bold');pdf.setFontSize(7);pdf.text(rotulo.toUpperCase(),x+7,y+7);pdf.setTextColor(...cor);pdf.setFont('helvetica','bold');pdf.setFontSize(12);pdf.text(valor,x+7,y+16)}

    function adicionarSecaoTabela(titulo,corpo,colunas,larguras){if(!corpo.length){pdf.setFont('helvetica','italic');pdf.setTextColor(...cinza);pdf.setFontSize(9);pdf.text('Não existem registros nesta seção para o período selecionado.',14,pdf.lastAutoTable?.finalY?pdf.lastAutoTable.finalY+12:45);return}pdf.autoTable({startY:pdf.lastAutoTable?.finalY?pdf.lastAutoTable.finalY+10:45,head:[colunas],body:corpo,theme:'grid',tableWidth:'auto',styles:{overflow:'linebreak',font:'helvetica',fontSize:7,cellPadding:2.2,textColor:preto,lineColor:cinzaClaro,lineWidth:.1,valign:'middle'},headStyles:{fillColor:verde,textColor:branco,fontStyle:'bold'},alternateRowStyles:{fillColor:[248,250,248]},columnStyles:larguras||{},margin:{left:14,right:14},showHead:'everyPage',didDrawPage:()=>{}})}

    pdf.setFillColor(...verde);pdf.rect(0,0,210,297,'F');pdf.setFillColor(...verdeClaro);pdf.roundedRect(14,14,182,269,4,4,'F');pdf.setFillColor(...branco);pdf.roundedRect(20,22,170,248,3,3,'F');pdf.setFillColor(...verde);pdf.rect(20,22,6,248,'F');pdf.setTextColor(...verde);pdf.setFont('helvetica','bold');pdf.setFontSize(26);pdf.text('RELATÓRIO',35,55);pdf.setFontSize(26);pdf.text('FINANCEIRO',35,66);pdf.setDrawColor(...verdeMedio);pdf.setLineWidth(1.2);pdf.line(35,73,158,73);pdf.setTextColor(...preto);pdf.setFontSize(10);pdf.setFont('helvetica','bold');pdf.text('MEU REGULADOR DE DESPESAS',35,88);pdf.setFont('helvetica','normal');pdf.setTextColor(...cinza);pdf.setFontSize(9);pdf.text(`Preparado para ${usuarioAtual?.nome||'Usuário'}`,35,104);pdf.text(`Período: ${obterPeriodoExportacao().periodo==='todos'?'Todo o histórico':'Período selecionado'}`,35,112);pdf.text(`Gerado em ${formatarData(new Date())}`,35,120);pdf.setFillColor(...verdeClaro);pdf.roundedRect(35,232,140,18,2,2,'F');pdf.setTextColor(...verde);pdf.setFont('helvetica','bold');pdf.setFontSize(9);pdf.text('AUREUS — Organização, controle e inteligência financeira.',105,243,{align:'center'});

    pdf.addPage();tituloPagina('RESUMO FINANCEIRO','Visão executiva do período selecionado');cartao(14,43,57,23,'Saldo atual',formatarDinheiro(totais.economia));cartao(76.5,43,57,23,'Receitas',formatarDinheiro(totais.receitas));cartao(139,43,57,23,'Despesas pagas',formatarDinheiro(totais.despesas),vermelho);cartao(14,71,57,23,'Dívidas em aberto',formatarDinheiro(dividasRestantes));cartao(76.5,71,57,23,'Contas pendentes',formatarDinheiro(pendentes),amarelo);cartao(139,71,57,23,'Economia',formatarDinheiro(totais.economia>0?totais.economia:0));pdf.setTextColor(...preto);pdf.setFont('helvetica','bold');pdf.setFontSize(10);pdf.text('Receitas x despesas',14,108);const base=155,maximo=Math.max(totais.receitas,totais.despesas,1);pdf.setDrawColor(...cinzaClaro);pdf.line(14,base,196,base);pdf.setFillColor(...verdeMedio);pdf.roundedRect(43,base-(totais.receitas/maximo*38),20,totais.receitas/maximo*38,1,1,'F');pdf.setFillColor(...vermelho);pdf.roundedRect(89,base-(totais.despesas/maximo*38),20,totais.despesas/maximo*38,1,1,'F');pdf.setTextColor(...cinza);pdf.setFontSize(8);pdf.text('Receitas',43,162);pdf.text('Despesas',89,162);pdf.setTextColor(...preto);pdf.setFont('helvetica','bold');pdf.text('Visão geral',14,178);pdf.setFont('helvetica','normal');pdf.setTextColor(...cinza);pdf.setFontSize(9);const economiaTexto=totais.receitas>0?`${((totais.economia>0?totais.economia:0)/totais.receitas*100).toFixed(1)}% da renda foi economizada.`:'A receita recebida ainda não permite calcular o percentual de economia.';pdf.text(economiaTexto,14,185,{maxWidth:182});rodape();

    pdf.addPage();tituloPagina('DESPESAS','Movimentações pagas e pendentes');const linhasDespesas=despesas.map(item=>[item.descricao,formatarData(item.data),formatarDinheiro(item.valor),item.categoria,item.status==='pago'?'Pago':'Pendente',item.forma||'-']);adicionarSecaoTabela('Despesas',linhasDespesas,['Descrição','Vencimento','Valor','Categoria','Status','Forma'],{0:{cellWidth:43},1:{cellWidth:22},2:{cellWidth:23},3:{cellWidth:29},4:{cellWidth:23},5:{cellWidth:31}});if(linhasDespesas.length){pdf.setFillColor(...verdeClaro);pdf.roundedRect(14,273,182,10,2,2,'F');pdf.setTextColor(...verde);pdf.setFont('helvetica','bold');pdf.setFontSize(8);pdf.text(`Total listado: ${formatarDinheiro(despesas.reduce((t,i)=>t+converterDecimal(i.valor),0))}`,190,279.5,{align:'right'})}rodape();

    pdf.addPage();tituloPagina('RECEITAS','Entradas recebidas e previstas');const linhasReceitas=receitas.map(item=>[item.descricao,formatarData(item.data),formatarDinheiro(item.valor),item.categoria,item.status==='recebido'?'Recebida':'Prevista',item.origem||'-']);adicionarSecaoTabela('Receitas',linhasReceitas,['Descrição','Data','Valor','Categoria','Status','Origem'],{0:{cellWidth:44},1:{cellWidth:24},2:{cellWidth:25},3:{cellWidth:28},4:{cellWidth:24},5:{cellWidth:26}});rodape();

    pdf.addPage();tituloPagina('DÍVIDAS','Compromissos financeiros em aberto');const linhasDividas=dividas.map(item=>{const restante=Math.max(0,converterDecimal(item.valor)-converterDecimal(item.valorPago));return[item.nome,item.credor||'-',formatarDinheiro(item.valor),formatarDinheiro(item.valorPago),formatarDinheiro(restante),formatarData(item.data),item.parcelas||1,restante<=0?'Quitada':'Em aberto']});adicionarSecaoTabela('Dívidas',linhasDividas,['Nome','Credor','Original','Pago','Restante','Vencimento','Parcelas','Status'],{0:{cellWidth:32},1:{cellWidth:24},2:{cellWidth:21},3:{cellWidth:21},4:{cellWidth:21},5:{cellWidth:22},6:{cellWidth:18},7:{cellWidth:23}});rodape();

    pdf.addPage();tituloPagina('SAÚDE FINANCEIRA','Indicadores calculados pelos dados reais');if(resultadoSaude){cartao(14,43,57,23,'Pontuação',`${resultadoSaude.pontuacao}/100`);cartao(76.5,43,57,23,'Classificação',resultadoSaude.classificacao);cartao(139,43,57,23,'Economia',`${(resultadoSaude.economia||0).toFixed(1)}%`);cartao(14,71,57,23,'Renda comprometida',`${(resultadoSaude.comprometimento||0).toFixed(1)}%`);cartao(76.5,71,57,23,'Dívidas',formatarDinheiro(dividasRestantes));cartao(139,71,57,23,'Contas atrasadas',String(resultadoSaude.atrasadas||0),resultadoSaude.atrasadas>0?vermelho:verdeMedio);pdf.setTextColor(...preto);pdf.setFont('helvetica','bold');pdf.setFontSize(10);pdf.text('Diagnóstico',14,108);pdf.setFont('helvetica','normal');pdf.setTextColor(...cinza);pdf.setFontSize(9);let y=116;const comprom=resultadoSaude.comprometimento||0;if(comprom>80){pdf.text('• Sua renda está altamente comprometida por despesas pagas.',14,y);y+=7}else if(comprom>0){pdf.text(`• As despesas pagas representam ${comprom.toFixed(1)}% da renda recebida.`,14,y,{maxWidth:182});y+=7}if(resultadoSaude.atrasadas>0){pdf.text(`• Existem ${resultadoSaude.atrasadas} despesa(s) vencida(s) ainda pendente(s).`,14,y);y+=7}else{pdf.text('• Não foram identificadas despesas vencidas pendentes.',14,y);y+=7}pdf.text('• Recomendações: revisar categorias com maior gasto e priorizar contas atrasadas.',14,y,{maxWidth:182})}else{pdf.setFont('helvetica','italic');pdf.setTextColor(...cinza);pdf.setFontSize(10);pdf.text('Dados insuficientes para uma avaliação completa.',14,50)}rodape();

    pdf.addPage();tituloPagina('GRÁFICOS E EVOLUÇÃO','Distribuição e desempenho calculados pelos registros');const categorias={};despesas.filter(item=>item.status==='pago').forEach(item=>{categorias[item.categoria]=(categorias[item.categoria]||0)+converterDecimal(item.valor)});const categoriasOrdenadas=Object.entries(categorias).sort((a,b)=>b[1]-a[1]).slice(0,8);pdf.setTextColor(...preto);pdf.setFont('helvetica','bold');pdf.setFontSize(10);pdf.text('Gastos por categoria',14,48);let yCategoria=58;if(categoriasOrdenadas.length){const maxCategoria=Math.max(...categoriasOrdenadas.map(item=>item[1]),1);categoriasOrdenadas.forEach(([nome,valor])=>{pdf.setFont('helvetica','normal');pdf.setTextColor(...cinza);pdf.setFontSize(7);pdf.text(nome,14,yCategoria);pdf.setFillColor(...cinzaClaro);pdf.roundedRect(48,yCategoria-3,120,4,1,1,'F');pdf.setFillColor(...verdeMedio);pdf.roundedRect(48,yCategoria-3,120*(valor/maxCategoria),4,1,1,'F');pdf.text(formatarDinheiro(valor),182,yCategoria,{align:'right'});yCategoria+=10})}else{pdf.setFont('helvetica','italic');pdf.setTextColor(...cinza);pdf.text('Não existem despesas pagas para análise por categoria.',14,yCategoria)}pdf.setTextColor(...preto);pdf.setFont('helvetica','bold');pdf.setFontSize(10);pdf.text('Evolução mensal',14,145);const meses=[];for(let indice=5;indice>=0;indice--){const data=new Date();data.setDate(1);data.setMonth(data.getMonth()-indice);const chave=`${data.getFullYear()}-${String(data.getMonth()+1).padStart(2,'0')}`;const entradas=dadosUsuario.receitas.filter(item=>item.status==='recebido'&&item.data?.startsWith(chave)).reduce((t,i)=>t+converterDecimal(i.valor),0);const saidas=dadosUsuario.despesas.filter(item=>item.status==='pago'&&(item.dataPagamento||item.data)?.startsWith(chave)).reduce((t,i)=>t+converterDecimal(i.valor),0);meses.push([data.toLocaleDateString('pt-BR',{month:'short'}),entradas,saidas])}const maxMes=Math.max(...meses.flatMap(item=>item.slice(1)),1);meses.forEach((item,indice)=>{const x=14+indice*30;pdf.setFillColor(...verdeMedio);pdf.rect(x,238-75*(item[1]/maxMes),10,75*(item[1]/maxMes),'F');pdf.setFillColor(...vermelho);pdf.rect(x+12,238-75*(item[2]/maxMes),10,75*(item[2]/maxMes),'F');pdf.setTextColor(...cinza);pdf.setFontSize(7);pdf.text(item[0],x+11,244,{align:'center'})});rodape();

    pdf.addPage();tituloPagina('CALENDÁRIO FINANCEIRO','Compromissos organizados por data');const eventos=[];despesas.forEach(item=>eventos.push({data:item.data,tipo:'Despesa',descricao:item.descricao,valor:item.valor,status:item.status==='pago'?'Pago':'Pendente'}));receitas.forEach(item=>eventos.push({data:item.data,tipo:'Receita',descricao:item.descricao,valor:item.valor,status:item.status==='recebido'?'Recebida':'Prevista'}));dividas.forEach(item=>eventos.push({data:item.data,tipo:'Dívida',descricao:item.nome,valor:Math.max(0,converterDecimal(item.valor)-converterDecimal(item.valorPago)),status:converterDecimal(item.valor)-converterDecimal(item.valorPago)<=0?'Quitada':'Em aberto'}));eventos.sort((a,b)=>(a.data||'').localeCompare(b.data||''));const linhasEventos=eventos.map(item=>[formatarData(item.data),item.tipo,item.descricao,formatarDinheiro(item.valor),item.status]);adicionarSecaoTabela('Calendário',linhasEventos,['Data','Tipo','Descrição','Valor','Status'],{0:{cellWidth:24},1:{cellWidth:27},2:{cellWidth:75},3:{cellWidth:27},4:{cellWidth:29}});rodape();

    pdf.addPage();tituloPagina('METAS FINANCEIRAS E CONCLUSÃO','Acompanhamento de objetivos');const linhasMetas=metas.map(item=>{const valor=converterDecimal(item.valor),atual=converterDecimal(item.valorAtual),percentual=valor>0?Math.min(100,atual/valor*100):0;return[item.nome,formatarDinheiro(valor),formatarDinheiro(atual),formatarDinheiro(Math.max(0,valor-atual)),formatarData(item.prazo),`${percentual.toFixed(0)}%`,percentual>=100?'Concluída':'Em andamento']});adicionarSecaoTabela('Metas',linhasMetas,['Meta','Desejado','Atual','Restante','Prazo','Progresso','Status'],{0:{cellWidth:39},1:{cellWidth:25},2:{cellWidth:23},3:{cellWidth:25},4:{cellWidth:23},5:{cellWidth:20},6:{cellWidth:27}});pdf.setFillColor(...verdeClaro);pdf.roundedRect(14,245,182,28,3,3,'F');pdf.setTextColor(...verde);pdf.setFont('helvetica','bold');pdf.setFontSize(11);pdf.text('Síntese financeira',20,254);pdf.setFont('helvetica','normal');pdf.setTextColor(...cinza);pdf.setFontSize(8);pdf.text(`Saldo atual: ${formatarDinheiro(totais.economia)} · Receitas: ${formatarDinheiro(totais.receitas)} · Despesas: ${formatarDinheiro(totais.despesas)}.`,20,263,{maxWidth:170});rodape();

    const nome=`Aureus_Relatorio_Financeiro_${formatoDataLocal(new Date())}.pdf`;pdf.save(nome);mostrarToast('PDF preparado e download iniciado');
  }catch(erro){console.error('Falha ao exportar PDF:',erro);mostrarToast('Não foi possível gerar o PDF','erro')}
  finally{definirEstadoBotao(document.getElementById('botao-exportar-pdf'),false,'Gerar relatório PDF','Preparando PDF')}
}

function baixarArquivo(nome,conteudo,tipo){const blob=new Blob(['\ufeff'+conteudo],{type:tipo});const url=URL.createObjectURL(blob);const link=document.createElement('a');link.href=url;link.download=nome;link.click();URL.revokeObjectURL(url)}

const calculadorasExpressao=new WeakMap();

function atualizarVisorCalculadora(calculadora){
  const visor=calculadora.querySelector('.visor-calculadora');
  if(visor)visor.value=calculadorasExpressao.get(calculadora)||'';
}

function inicializarCalculadoras(){
  document.querySelectorAll('.calculadora-aureus').forEach(calculadora=>{
    calculadorasExpressao.set(calculadora,'');
    calculadora.addEventListener('click',evento=>{
      const botao=evento.target.closest('[data-calculadora]');
      if(!botao)return;
      const acao=botao.dataset.calculadora;
      let expressao=calculadorasExpressao.get(calculadora)||'';
      if(acao==='limpar')expressao='';
      else if(acao==='apagar')expressao=expressao.slice(0,-1);
      else if(acao==='valor')expressao+=botao.textContent.trim().replace('×','*').replace('÷','/').replace('−','-');
      else if(acao==='resultado'){
        const resultado=analisarCalculoAssistente(expressao);
        expressao=resultado?.resultado||'';
        if(!resultado?.resultado)mostrarToast(resultado?.erro||'Conta inválida','erro');
      }
      calculadorasExpressao.set(calculadora,expressao);atualizarVisorCalculadora(calculadora);
    });
  });
}

function atualizarAssistente(){
  carregarHistoricoAssistente();
  const selectMeta=document.getElementById('meta-investimento');if(selectMeta){const valorAtual=selectMeta.value||'geral';selectMeta.innerHTML='<option value="geral">Reserva geral</option>'+dadosUsuario.metas.map(meta=>`<option value="${escapeHtml(meta.id)}">${escapeHtml(meta.nome)}</option>`).join('');if([...selectMeta.options].some(opcao=>opcao.value===valorAtual))selectMeta.value=valorAtual}
  atualizarRecomendacaoInvestimento();
}

function enviarPerguntaAssistente(evento){evento.preventDefault();const entrada=document.getElementById('entrada-assistente');const pergunta=entrada.value.trim();if(!pergunta)return;entrada.value='';executarRespostaAssistente(pergunta)}

async function executarRespostaAssistente(pergunta){
  const historico=document.getElementById('historico-conversa');
  if(!historico){await responderAssistente(pergunta);return}
  historico.insertAdjacentHTML('beforeend','<div class="digitacao-assistente"><span></span><span></span><span></span></div>');const digitacao=historico.lastElementChild;historico.scrollTop=historico.scrollHeight;
  await new Promise(resolve=>setTimeout(resolve,360));
  try{await responderAssistente(pergunta)}finally{if(digitacao?.isConnected)digitacao.remove()}
}

function adicionarMensagemAssistente(pergunta,resposta,tipo='normal'){const historico=document.getElementById('historico-conversa');if(!historico)return;historico.insertAdjacentHTML('beforeend',`<div class="mensagem-usuario"><p>${escapeHtml(pergunta)}</p></div><div class="mensagem-assistente ${tipo}"><p>${resposta}</p></div>`);salvarHistoricoAssistente(pergunta,resposta,tipo);historico.scrollTop=historico.scrollHeight}

function analisarCalculoAssistente(texto){
  const trecho=String(texto||'').match(/[\d][\d\s.,()]*[+\-*\/%][\d\s.,()+\-*\/%@]*/)?.[0];
  if(!trecho)return null;
  const expressao=trecho.trim();
  if(!/^[\d\s.,()+\-*\/%]+$/.test(expressao))return{erro:'Use apenas números e operadores +, -, *, /, % e parênteses.'};
  const semEspacos=expressao.replace(/\s/g,'');
  if(/^\d+(?:\+\d+)+$/.test(semEspacos)){
    try{return{resultado:semEspacos.split('+').reduce((total,parte)=>total+BigInt(parte),0n).toString()}}catch(erro){return{erro:'Não consegui calcular esse número.'}}
  }
  const tokens=expressao.replace(/,/g,'.').match(/\d*\.?\d+|[()+\-*\/%]/g)||[];
  if(tokens.join('')!==expressao.replace(/\s/g,'').replace(/,/g,'.'))return{erro:'Não consegui entender essa conta.'};
  let posicao=0;
  const consumirNumero=()=>{const valor=Number(tokens[posicao++]);if(!Number.isFinite(valor))throw new Error('número inválido');return valor};
  const fator=()=>{if(tokens[posicao]==='('){posicao++;const valor=somar();if(tokens[posicao++]!==')')throw new Error('parênteses');return valor}if(tokens[posicao]==='-'){posicao++;return-consumirNumero()}return consumirNumero()};
  const multiplicar=()=>{let valor=fator();while(['*','/','%'].includes(tokens[posicao])){const operador=tokens[posicao++],proximo=fator();if((operador==='/'||operador==='%')&&proximo===0)throw new Error('divisão por zero');valor=operador==='*'?valor*proximo:operador==='/'?valor/proximo:valor%proximo}return valor};
  const somar=()=>{let valor=multiplicar();while(['+','-'].includes(tokens[posicao])){const operador=tokens[posicao++],proximo=multiplicar();valor=operador==='+'?valor+proximo:valor-proximo}return valor};
  try{const resultado=somar();if(posicao!==tokens.length||!Number.isFinite(resultado))throw new Error('conta inválida');return{resultado:String(Number.isInteger(resultado)?resultado:resultado.toFixed(10).replace(/0+$/,'').replace(/\.$/,''))}}catch(erro){return{erro:'Não consegui calcular essa conta. Confira os números e operadores.'}}
}

function normalizarPerguntaAssistente(pergunta){
  return String(pergunta||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/\bvc\b/g,'voce').replace(/\bpra\b/g,'para').replace(/\btb\b/g,'tambem').replace(/\bapp\b/g,'aplicativo').replace(/\bdispesa(s)?\b/g,'despesa$1').replace(/\bdivida(s)?\b/g,'divida$1').replace(/\s+/g,' ').trim();
}

function responderAjudaApp(texto){
  if(/quem criou|quem te criou|quem fez|quem desenvolveu|quem te desenvolveu|quem criou voce|autor|criador|desenvolvedor/.test(texto))return '<strong>Antonio Sidrim da empresa Aureus Software.</strong><br>Eu sou o Aure, o assistente criado para orientar você no uso do app e nas suas decisões financeiras.';
  if(/meta|objetivo/.test(texto)&&/como|criar|cadastrar|funciona|fazer|usar|acessar|passo/.test(texto))return '<strong>Como criar uma meta:</strong><br>1. Abra <strong>Metas</strong> no menu lateral.<br>2. Clique em <strong>Nova meta</strong>.<br>3. Informe o nome, o valor desejado, o valor já guardado e o prazo.<br>4. Clique em <strong>Salvar meta</strong>.<br><br>Depois o Aureus calcula o progresso e estima quanto você precisa guardar por mês.';
  if(/livro.?caixa|caixa/.test(texto)&&/como|funciona|usar|ver|acessar|passo/.test(texto))return '<strong>Como funciona o Livro-Caixa:</strong><br>1. Abra <strong>Livro-Caixa</strong> no menu lateral.<br>2. Consulte entradas, saídas, saldo de fechamento e histórico.<br>3. Use a busca e o filtro por tipo para localizar movimentos.<br>4. Clique em <strong>Exportar CSV</strong> se quiser baixar os dados.<br><br>O Livro-Caixa registra os movimentos efetivamente confirmados.';
  if(/saude financeira|saude/.test(texto)&&/como|funciona|entender|ver|acessar|passo/.test(texto))return '<strong>Como funciona a Saúde Financeira:</strong><br>1. Abra <strong>Saúde financeira</strong>.<br>2. Veja sua pontuação de 0 a 100.<br>3. Confira comprometimento da renda, economia, dívidas e diagnóstico.<br>4. Use o simulador para estimar economia reduzindo gastos.<br>5. Siga as próximas ações sugeridas pelo Aureus.';
  if(/despesa|gasto/.test(texto)&&/como|criar|cadastrar|lançar|registrar|passo|usar/.test(texto))return '<strong>Como cadastrar uma despesa:</strong><br>1. Abra <strong>Despesas</strong>.<br>2. Clique em <strong>Nova despesa</strong>.<br>3. Preencha descrição, valor, categoria, vencimento, pagamento e status.<br>4. Clique em <strong>Salvar despesa</strong>.<br><br>Use <strong>Editar</strong> para corrigir e <strong>Excluir</strong> para remover após confirmação.';
  if(/receita|entrada|salario|renda/.test(texto)&&/como|criar|cadastrar|lançar|registrar|passo|usar/.test(texto))return '<strong>Como cadastrar uma receita:</strong><br>1. Abra <strong>Receitas</strong>.<br>2. Clique em <strong>Nova receita</strong>.<br>3. Informe descrição, valor, categoria, data, origem e status.<br>4. Clique em <strong>Salvar receita</strong>.<br><br>Receitas recebidas entram no saldo e no Livro-Caixa.';
  if(/divida|compromisso/.test(texto)&&/como|criar|cadastrar|registrar|passo|usar|funciona/.test(texto))return '<strong>Como cadastrar uma dívida:</strong><br>1. Abra <strong>Dívidas</strong>.<br>2. Clique em <strong>Nova dívida</strong>.<br>3. Informe nome, credor, valor total, valor pago, vencimento e parcelas.<br>4. Salve o registro.<br><br>O cartão mostra quanto já foi pago, o restante e o progresso.';
  if(/painel|dashboard|resumo/.test(texto)&&/como|funciona|entender|ver|acessar|mostra/.test(texto))return '<strong>Como funciona o Painel:</strong><br>O Painel mostra saldo disponível, receitas, despesas pagas, pendências, dívidas e economia. Você pode filtrar por hoje, semana, mês, ano ou todo o histórico. Também há gráficos, alertas e movimentações recentes.';
  if(/calculadora|conta|calculo/.test(texto)&&/onde|como|usar|acessar|funciona/.test(texto))return '<strong>Como usar a calculadora:</strong><br>Abra <strong>Calculadora</strong> no menu lateral, toque nos números e operadores, pressione <strong>=</strong> para calcular, use <strong>⌫</strong> para apagar um caractere e <strong>Limpar</strong> para começar de novo.';
  return '';
}

async function responderAssistente(pergunta){
  const textoOriginal=String(pergunta||'').trim();
  const texto=normalizarPerguntaAssistente(textoOriginal);
  window.AureusIntelligence?.registrarContexto(textoOriginal);
  const totais=calcularTotais('todos');
  sincronizarDividaAutomatica();const dividasRestantes=dadosUsuario.dividas.reduce((total,item)=>total+Math.max(0,converterDecimal(item.valor)-converterDecimal(item.valorPago)),0);
  const pendentes=dadosUsuario.despesas.filter(item=>item.status==='pendente');
  const pendentesValor=pendentes.reduce((total,item)=>total+converterDecimal(item.valor),0);
  const metasAporteMensal=dadosUsuario.metas.reduce((total,item)=>{
    const restante=Math.max(0,converterDecimal(item.valor)-converterDecimal(item.valorAtual));
    const prazo=analisarData(item.prazo);
    const meses=Math.max(1,prazo?Math.ceil((prazo-new Date())/2629800000):1);
    return total+restante/meses;
  },0);
  const temDados=totais.receitas>0||totais.despesas>0||dadosUsuario.dividas.length>0||dadosUsuario.metas.length>0;
  let resposta='';

  const calculo=analisarCalculoAssistente(textoOriginal);
  if(calculo){
    resposta=calculo.resultado?`<strong>Resultado: ${escapeHtml(calculo.resultado)}</strong>`:`<strong>Não consegui calcular.</strong><br>${escapeHtml(calculo.erro)}`;
    adicionarMensagemAssistente(textoOriginal,resposta,calculo.resultado?'normal':'atencao');return;
  }

  const respostaUniversal=window.AureusIntelligence?.respostaConversacionalUniversal(textoOriginal);
  if(respostaUniversal){
    window.AureusIntelligence?.registrarConversacaoUniversal(textoOriginal,respostaUniversal);
    adicionarMensagemAssistente(textoOriginal,respostaUniversal);return;
  }

  const ajudaApp=responderAjudaApp(texto);
  if(ajudaApp){adicionarMensagemAssistente(textoOriginal,ajudaApp);return;}

  if(/^(oi|ola|ola aure|bom dia|boa tarde|boa noite)(\s|[!.?]|$)/.test(texto)||/tudo bem|como vai|como voce esta/.test(texto)){
    const nome=usuarioAtual?.nome?.split(' ')[0]||'';const saudacao=nome?`${nome}, `:'';
    resposta=`Oi, ${saudacao}tudo bem! Estou aqui para ajudar com decisões do seu dinheiro. Posso analisar uma compra específica, dizer se o momento está bom para investir, organizar metas ou revisar suas dívidas.<br><br><strong>O que você gostaria de decidir agora?</strong>`;
  }else if(/obrigad|valeu|ajudou/.test(texto)){
    resposta='De nada! Quando quiser avaliar outra compra ou meta, me diga o valor e o prazo. Eu consigo explicar o impacto usando os registros que já estão no Aureus.';
  }else if(/quem e voce|o que voce faz|como voce funciona|voce usa ia|inteligencia|como voce pensa|voce consegue fazer/.test(texto)){
    resposta='Sou o Aure, assistente do Aureus. Posso conversar sobre assuntos gerais, calcular expressões, explicar produtos e ideias, recomendar caminhos e analisar compras usando suas receitas, despesas, dívidas e metas. Quando a decisão for financeira, mostro os números considerados e aviso quando faltarem dados.';
  }else if(/^(ajuda|o que posso perguntar|exemplos|menu|me ajude|preciso de ajuda)/.test(texto)){
    resposta='<strong>Você pode me perguntar praticamente qualquer coisa:</strong><br>• “Posso comprar uma casa de R$ 500.000?”<br>• “Uma geladeira de 1.500 cabe no meu orçamento?”<br>• “O que é melhor para minha meta?”<br>• “Quanto é 287387819789489+89748971070470?”<br>• “Explique carro elétrico, cavalo, pizza ou um livro.”';
  }else if(!temDados&&/(invest|meta|objetivo|dinheiro|saldo|dicas|guardar|economizar|divida)/.test(texto)&&!/(gastar|comprar|compra|de \d|por \d)/.test(texto)){
    resposta='<strong>Dados insuficientes para uma avaliação completa.</strong><br>Cadastre pelo menos uma receita recebida, uma despesa paga ou uma meta. Depois eu consigo comparar seu saldo, seus compromissos e o impacto da decisão sem inventar números.';
  }else{
    const regexValor=texto.match(/(?:r\$\s*)?(\d{1,3}(?:[.,]\d{3})+(?:[.,]\d{1,2})?|\d+(?:[.,]\d{1,2})?)/);
    let valorProposto=0;
    if(regexValor){
      const valorTexto=regexValor[1].replace(/\s/g,'');
      const separadores=valorTexto.match(/[.,]/g)||[];
      const ultimoSeparador=valorTexto.search(/[.,]\d{1,2}$/);
      const temDecimal=ultimoSeparador>=0&&valorTexto.length-ultimoSeparador<=3;
      if(separadores.length>1&&temDecimal){
        const inteiro=valorTexto.slice(0,-3).replace(/[.,]/g,'');
        valorProposto=converterDecimal(`${inteiro}.${valorTexto.slice(-2)}`);
      }else if(separadores.length===1&&temDecimal){
        valorProposto=converterDecimal(valorTexto.replace(',','.'));
      }else{
        valorProposto=converterDecimal(valorTexto.replace(/[.,]/g,''));
      }
    }

    if(/quanto posso gastar|quanto posso usar|limite para gastar|quanto posso comprar/.test(texto)){
      const limite=Math.max(0,totais.economia-pendentesValor-metasAporteMensal-Math.min(dividasRestantes,totais.economia*0.2));
      resposta=`<strong>Uma estimativa responsável seria até ${formatarDinheiro(limite)}.</strong><br>Eu considerei seu saldo de ${formatarDinheiro(totais.economia)}, ${formatarDinheiro(pendentesValor)} em pendências, ${formatarDinheiro(dividasRestantes)} em dívidas abertas e cerca de ${formatarDinheiro(metasAporteMensal)} por mês para manter suas metas. Esse limite é para gasto variável: contas essenciais, emergências e compromissos já cadastrados devem ficar fora dele.`;
    }else if(valorProposto>0){
      const saldo=totais.economia;const saldoComprometido=saldo-pendentesValor-metasAporteMensal;const aposCompra=saldoComprometido-valorProposto;const percentual=totais.receitas>0?valorProposto/totais.receitas*100:0;
      if(saldoComprometido<=0||aposCompra<0||dividasRestantes>saldo*0.5){resposta=`<strong>Minha recomendação: não faça essa compra agora.</strong><br>Depois de reservar ${formatarDinheiro(pendentesValor)} para pendências e cerca de ${formatarDinheiro(metasAporteMensal)} para suas metas, essa compra deixaria sua margem em aproximadamente ${formatarDinheiro(aposCompra)}. Priorize ${pendentesValor>0?`${formatarDinheiro(pendentesValor)} em contas pendentes`:'reduzir suas dívidas abertas'} antes de aumentar despesas.<br><br><strong>Sugestão:</strong> adie a compra, ajuste o valor ou corte outra despesa equivalente.`}
      else if(aposCompra>=valorProposto*2&&percentual<10){resposta=`<strong>Pode gastar, desde que seja uma escolha consciente.</strong><br>Após a compra, restariam cerca de ${formatarDinheiro(aposCompra)} e o valor representaria ${percentual.toFixed(1)}% da renda recebida. Isso parece compatível com seu saldo atual.<br><br><strong>Minha sugestão:</strong> registre a compra como despesa paga e evite uma segunda compra variável hoje.`}
      else if(aposCompra>=0){resposta=`<strong>A compra é possível, mas exige cautela.</strong><br>Você ficaria com cerca de ${formatarDinheiro(aposCompra)}. O valor não parece crítico sozinho, mas vale considerar se existem contas próximas, metas ou dívidas ainda abertas.<br><br><strong>Alternativa melhor:</strong> aguarde até confirmar todas as pendências ou reduza o gasto para preservar margem.`}
      else{resposta=`<strong>Não recomendo essa compra agora.</strong><br>Ela deixaria seu saldo negativo em ${formatarDinheiro(Math.abs(aposCompra))}. Eu sugiro esperar uma nova receita, reduzir o valor ou cancelar a compra até recuperar o equilíbrio.`}
    }else if(/emprestimo|emprestimos|pegar credito|tomar credito|fazer.*credito|contratar.*credito|financiamento|resolver.*todas.*divid|quitar.*todas.*divid|como resolv/.test(texto)){
      if(dividasRestantes<=0){
        resposta='<strong>Você não precisa de empréstimo para quitar dívidas pelo cadastro atual.</strong><br>Não há dívidas abertas registradas. Antes de contratar crédito, mantenha uma reserva básica e use seu saldo para objetivos reais. Um novo empréstimo só faria sentido se fosse para uma necessidade essencial claramente documentada e com juros menores.';
      }else{
        const renda=totais.receitas;const porcentagemDivida=renda>0?dividasRestantes/renda*100:null;const capacidadeReserva=Math.max(0,totais.economia-pendentesValor);const limiteParcela=renda>0?Math.max(0,renda*0.25-capacidadeReserva*0.05):0;const parcelas12=dividasRestantes/12;const parcelas24=dividasRestantes/24;const parcelas36=dividasRestantes/36;
        resposta=`<strong>Minha recomendação é não pegar empréstimo ainda sem negociar suas dívidas.</strong><br>Você tem <strong>${formatarDinheiro(dividasRestantes)}</strong> em dívidas abertas${renda>0?` e elas representam aproximadamente ${porcentagemDivida.toFixed(1)}% da sua renda recebida registrada`:''}. Seu saldo disponível é ${formatarDinheiro(totais.economia)} e há ${formatarDinheiro(pendentesValor)} em pendências.<br><br><strong>Faça nesta ordem:</strong><br>1. Liste cada dívida, juros, atraso e parcela mínima na aba Dívidas.<br>2. Priorize atrasos e negocie diretamente com os credores para reduzir juros ou mudar o prazo.<br>3. Tente um único acordo somente se ele reduzir o valor total pago e a parcela couber no orçamento.<br>4. Não use empréstimo para pagar despesa comum, férias ou gastos não essenciais.<br><br><strong>Referência sem juros:</strong> ${formatarDinheiro(dividasRestantes)} dividido em 12 meses daria cerca de ${formatarDinheiro(parcelas12)}; em 24 meses, ${formatarDinheiro(parcelas24)}; em 36 meses, ${formatarDinheiro(parcelas36)} por mês. Esses valores não incluem juros, taxas ou seguros. <strong>Só considere um empréstimo</strong> se a parcela proposta ficar abaixo de ${formatarDinheiro(Math.max(0,Math.min(renda*0.25,limiteParcela)))} e o CET não tornar a dívida maior.<br><br><strong>Minha sugestão final:</strong> não contrate nada hoje. Primeiro negocie os contratos existentes e informe o total, o prazo e a taxa de cada um.`;
      }
    }else if(/vale.*d(i|í)vida|quitar.*invest|divida.*invest|pagar.*divida|devo pagar.*divida/.test(texto)){
      if(dividasRestantes<=0){resposta='<strong>Você não possui dívidas abertas no cadastro.</strong><br>Com isso, pode direcionar parte do saldo para uma reserva e depois para metas ou investimentos, mantendo liquidez. Comece pelos objetivos com prazo mais próximo.'}else{resposta=`<strong>Se as dívidas tiverem juros altos, quitar as dívidas costuma ser prioridade.</strong><br>Há ${formatarDinheiro(dividasRestantes)} em aberto. Pagamentos garantidos evitam juros e reduzem o risco; investir só faz mais sentido depois de reduzir esse custo e manter uma reserva mínima.`}
  }else if(/invest|investimento|investir|aplic|quando.*bom|bom.*invest/.test(texto)||/como estou/.test(texto)){
      resposta=`<strong>Análise do momento:</strong><br>${textoRecomendacaoInvestimento()}<br><br><strong>Regra prática:</strong> antes de investir, mantenha uma reserva básica, quite dívidas caras e preserve liquidez para objetivos de curto prazo.`;
    }else if(/vale.*d(i|í)vida|quitar.*invest|divida.*invest|pagar.*divida/.test(texto)){
      if(dividasRestantes<=0){resposta='<strong>Você não possui dívidas abertas no cadastro.</strong><br>Com isso, pode direcionar parte do saldo para uma reserva e depois para metas ou investimentos, mantendo liquidez. Comece pelos objetivos com prazo mais próximo.'}else{resposta=`<strong>Se as dívidas tiverem juros altos, quitar as dívidas costuma ser prioridade.</strong><br>Há ${formatarDinheiro(dividasRestantes)} em aberto. Pagamentos garantidos evitam juros e reduzem o risco; investir só faz mais sentido depois de reduzir esse custo e manter uma reserva mínima.`}
    }else if(/meta|objetivo|guardar|economizar|quanto preciso/.test(texto)){
      if(!dadosUsuario.metas.length){const capacidade=Math.max(0,totais.economia);resposta=`<strong>Você ainda não possui metas cadastradas.</strong><br>Sua capacidade atual é de ${formatarDinheiro(capacidade)}. Minha sugestão é criar uma reserva inicial e registrar uma meta com valor, prazo e aporte mensal. Assim o acompanhamento fica real e você não precisa estimar no escuro.`}else{const metas=dadosUsuario.metas.map(item=>{const restante=Math.max(0,converterDecimal(item.valor)-converterDecimal(item.valorAtual));const prazo=analisarData(item.prazo);const meses=Math.max(1,prazo?Math.ceil((prazo-new Date())/2629800000):1);return`<strong>${escapeHtml(item.nome)}:</strong> faltam ${formatarDinheiro(restante)}; aproximadamente ${formatarDinheiro(restante/meses)} por mês até ${formatarData(item.prazo)}.`}).join('<br>');resposta=`<strong>Plano das suas metas:</strong><br>${metas}<br><br><strong>Minha sugestão:</strong> configure o aporte mensal logo após receber sua renda e priorize a meta com prazo mais próximo.`}
    }else if(/posso|gasto|despesa|dinheiro|comprar/.test(texto)){
      resposta=`<strong>Seu saldo confirmado é ${formatarDinheiro(totais.economia)}.</strong><br>${pendentesValor>0?`Há ${formatarDinheiro(pendentesValor)} em contas pendentes.<br>`:'Não há contas pendentes cadastradas.<br>'}Envie o valor da compra, por exemplo “Posso gastar R$ 35 em pizza hoje?”, e eu calculo o saldo restante e explico os riscos.`;
    }else if(/sa(u|ú)de|como estou|situacao financeira|resumo/.test(texto)){
      const resultado=calcularSaude();if(!resultado){resposta='Dados insuficientes para uma avaliação completa da sua saúde financeira. Cadastre receitas, despesas ou dívidas para que eu consiga calcular sua situação.'}else{resposta=`<strong>Sua situação atual: ${resultado.classificacao}.</strong><br>Pontuação: ${resultado.pontuacao}/100.<br>Renda comprometida: ${(resultado.comprometimento||0).toFixed(1)}%.<br>Capacidade de economia: ${(resultado.economia||0).toFixed(1)}%.<br><br>${resultado.atrasadas>0?'Há contas atrasadas que devem ser priorizadas.':'Não há despesas vencidas pendentes no cadastro.'}`}
    }else if(/o que voce pode fazer|o que pode fazer|suas capacidades|como voce pode me ajudar|o que voce faz/.test(texto)){
      resposta='<strong>Posso ajudar você em quatro áreas principais:</strong><br>• Decidir compras usando seu saldo e pendências reais.<br>• Criar ou revisar metas financeiras por prazo e aporte mensal.<br>• Sugerir prioridades entre dívidas, reserva e investimentos.<br>• Explicar sua saúde financeira e resumir seus dados.<br><br>Me diga o que você quer decidir e inclua o valor ou o prazo quando houver.';
  }else if(/tchau|ate logo|ate mais|sair/.test(texto)){
      resposta='Até mais! Quando precisar decidir uma compra, revisar uma meta ou avaliar investimentos, basta abrir o Assistente Aureus.';
    }else{
      const paginaSolicitada=window.AureusIntelligence?.detectarNavegacao(textoOriginal);
      if(paginaSolicitada){abrirTela(paginaSolicitada);resposta=`<strong>Abri a área ${escapeHtml(paginaSolicitada.replace('-', ' '))}.</strong><br>Você pode continuar por aqui ou me perguntar como usar essa seção.`}
      else{const respostaInteligente=window.AureusIntelligence?.respostaContextual(textoOriginal,{totais:{receitas:totais.receitas,despesas:totais.despesas,pendentes:totais.pendentes,dividas:dividasRestantes,economia:totais.economia}});resposta=respostaInteligente||'Tudo bem, ainda não entendi completamente. Pode explicar com outras palavras ou me dizer o que você está tentando fazer? Eu posso ajudar passo a passo.'}
    }
  }
  adicionarMensagemAssistente(textoOriginal,resposta,resposta.includes('Não recomendo')||resposta.includes('Dados insuficientes')?'atencao':'normal')
}

function textoRecomendacaoInvestimento(){
  const totais=calcularTotais('todos');sincronizarDividaAutomatica();const dividasRestantes=dadosUsuario.dividas.reduce((total,item)=>total+Math.max(0,converterDecimal(item.valor)-converterDecimal(item.valorPago)),0);const reserva=Math.max(0,totais.economia);const perfil=document.getElementById('perfil-investidor')?.value||'conservador';const prazo=document.getElementById('prazo-investimento')?.value||'medio';
  if(dividasRestantes>0)return `Existem ${formatarDinheiro(dividasRestantes)} em dívidas abertas. Minha recomendação é priorizar dívidas com juros mais altos e manter uma pequena reserva antes de investir. Seu perfil atual é ${perfil}.`;
  if(reserva<=0)return 'Ainda não há saldo positivo confirmado para investimentos. Primeiro registre receitas recebidas e despesas pagas, evite aumentar dívidas e forme uma reserva básica.';
  let estrategia='Mantenha a reserva em liquidez alta e baixo risco';if(perfil==='moderado')estrategia=prazo==='longo'?'Combine liquidez imediata com renda fixa e diversificação moderada em ativos mais equilibrados':'Use renda fixa como prioridade e reserve apenas uma parcela para diversificação moderada';if(perfil==='arrojado')estrategia=prazo==='longo'?'Considere diversificar em renda fixa e ativos de maior risco somente após formar reserva e conhecer sua tolerância':'Mesmo em perfil arrojado, mantenha liquidez e evite concentrar metas de curto prazo em ativos voláteis';
  return `Com ${formatarDinheiro(reserva)} de saldo confirmado, ${estrategia}. Para metas próximas, prefira liquidez e previsibilidade; para objetivos acima de três anos, mantenha disciplina e diversifique gradualmente.`
}

function atualizarRecomendacaoInvestimento(){const alvo=document.getElementById('recomendacao-investimento');if(!alvo)return;const selectMeta=document.getElementById('meta-investimento');const meta=selectMeta?.value==='geral'?null:dadosUsuario.metas.find(item=>item.id===selectMeta?.value);const perfil=document.getElementById('perfil-investidor')?.value||'conservador';const prazo=document.getElementById('prazo-investimento')?.value||'medio';const totais=calcularTotais('todos');let texto='';let titulo='Reserva e liquidez';
  if(dadosUsuario.dividas.some(item=>converterDecimal(item.valor)-converterDecimal(item.valorPago)>0)){titulo='Prioridade: quitar dívidas';texto='Antes de investir, priorize juros altos e mantenha uma reserva mínima para imprevistos.'}else if(meta){const restante=Math.max(0,converterDecimal(meta.valor)-converterDecimal(meta.valorAtual));const prazoData=analisarData(meta.prazo);const meses=Math.max(1,prazoData?Math.ceil((prazoData-new Date())/2629800000):1);titulo=meta.nome;texto=`Restam ${formatarDinheiro(restante)}. Aporte sugerido: ${formatarDinheiro(restante/meses)} por mês. Perfil ${perfil}; prazo ${prazo}.` }else{texto=textoRecomendacaoInvestimento()}
  alvo.innerHTML=`<span class="categoria-investimento">Plano sugerido</span><h3>${escapeHtml(titulo)}</h3><p>${escapeHtml(texto)}</p><div class="lista-recomendacoes"><span><i data-lucide="shield-check"></i> Proteja uma reserva</span><span><i data-lucide="calendar-range"></i> Ajuste ao prazo da meta</span><span><i data-lucide="scale"></i> Diversifique pelo perfil</span></div>`;if(window.lucide)lucide.createIcons()
}

function estadoVazio(icone,titulo,texto){return `<div class="estado-vazio"><div><i data-lucide="${icone}"></i><h3>${titulo}</h3><p>${texto}</p></div></div>`}
function escapeHtml(valor){return String(valor??'').replace(/[&<>'"]/g,caractere=>({'&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'}[caractere]))}
function mostrarToast(mensagem,tipo='sucesso'){const container=document.getElementById('contaniner-toast');const toast=document.createElement('div');toast.className=`toast ${tipo==='erro'?'erro':''}`;toast.textContent=mensagem;container.appendChild(toast);setTimeout(()=>toast.remove(),3500)}

let eventoInstalacaoApp=null;

window.addEventListener('beforeinstallprompt',evento=>{
  evento.preventDefault();
  eventoInstalacaoApp=evento;
  const botao=document.getElementById('botao-instalar-app');
  if(botao)botao.hidden=false;
});

function ocultarBotaoInstalacao(){const botoes=[document.getElementById('botao-instalar-app'),document.getElementById('botao-instalar-apresentacao')];botoes.forEach(botao=>{if(botao)botao.hidden=true})}

function instalarAplicativoAureus(){
  if(aplicativoJaInstalado()){ocultarBotaoInstalacao();return}
  if(eventoInstalacaoApp){
    eventoInstalacaoApp.prompt();
    eventoInstalacaoApp.userChoice.then(resultado=>{eventoInstalacaoApp=null;if(resultado?.outcome==='accepted')ocultarBotaoInstalacao()}).catch(()=>{eventoInstalacaoApp=null});
    return;
  }
  mostrarInstrucoesInstalacao();
}

function mostrarInstrucoesInstalacao(){
  const agente=navigator.userAgent||'';
  const telefone=/Android|iPhone|iPad|iPod/i.test(agente);
  const ios=/iPhone|iPad|iPod/i.test(agente)&&!/CriOS|Chrome/i.test(agente);
  const cortina=document.getElementById('cortina-instalacao');
  const titulo=document.getElementById('titulo-instalacao');
  const conteudo=document.getElementById('conteudo-instalacao');
  if(!cortina||!conteudo)return;
  titulo.textContent=ios?'Instalar Aureus no iPhone ou iPad':telefone?'Instalar Aureus no telefone':'Instalar Aureus no PC';
  conteudo.innerHTML=ios
    ?'<div class="passos-instalacao"><p>1. Abra este site no Safari e toque em <strong>Compartilhar</strong>.</p><p>2. Escolha <strong>Adicionar &#224; Tela de In&#237;cio</strong>.</p><p>3. Toque em <strong>Adicionar</strong>. O Aureus ficar&#225; junto dos seus aplicativos.</p></div>'
    :telefone
      ?'<div class="passos-instalacao"><p>1. Abra o menu de tr&#234;s pontos do navegador.</p><p>2. Toque em <strong>Instalar aplicativo</strong> ou <strong>Adicionar &#224; tela inicial</strong>.</p><p>3. Confirme para criar o Aureus na tela do telefone.</p></div>'
      :'<div class="passos-instalacao"><p>1. Procure o &#237;cone de instala&#231;&#227;o na barra de endere&#231;o.</p><p>2. Se ele n&#227;o aparecer, abra o menu do navegador e escolha <strong>Instalar Aureus</strong>.</p><p>3. Confirme. O Aureus ser&#225; adicionado aos seus aplicativos do PC.</p></div>';
  cortina.classList.add('ativo');
}

window.addEventListener('appinstalled',()=>{eventoInstalacaoApp=null;ocultarBotaoInstalacao();mostrarToast('Aureus instalado com sucesso')});

function aplicativoJaInstalado(){
  return window.matchMedia?.('(display-mode: standalone)').matches||window.navigator.standalone===true||document.referrer.startsWith('android-app://');
}

function atualizarEstadoInstalacao(){
  if(aplicativoJaInstalado())ocultarBotaoInstalacao();
  else document.querySelectorAll('#botao-instalar-app,#botao-instalar-apresentacao').forEach(botao=>{botao.hidden=false});
}

window.addEventListener('DOMContentLoaded',()=>{
  iniciarApp();
  const botoesInstalar=[document.getElementById('botao-instalar-app'),document.getElementById('botao-instalar-apresentacao')];
  botoesInstalar.forEach(botao=>{if(botao){botao.hidden=false;botao.addEventListener('click',instalarAplicativoAureus)}});
  atualizarEstadoInstalacao();
  const fecharInstalacao=document.getElementById('fechar-instalacao');
  if(fecharInstalacao)fecharInstalacao.addEventListener('click',()=>document.getElementById('cortina-instalacao').classList.remove('ativo'));
  const cortinaInstalacao=document.getElementById('cortina-instalacao');
  if(cortinaInstalacao)cortinaInstalacao.addEventListener('click',evento=>{if(evento.target.id==='cortina-instalacao')cortinaInstalacao.classList.remove('ativo')});
  if('serviceWorker'in navigator){navigator.serviceWorker.register('./service-worker.js').catch(erro=>console.error('Falha ao registrar PWA:',erro))}
  if(window.lucide)lucide.createIcons();
});
