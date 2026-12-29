(function criarAureusIntelligence(global) {
  const sinonimos = {
    saldo: ['saldo', 'dinheiro', 'disponivel', 'disponibilidade', 'economia', 'quanto tenho'],
    receita: ['receita', 'receitas', 'entrada', 'entradas', 'salario', 'salário', 'renda', 'recebi', 'ganho'],
    despesa: ['despesa', 'despesas', 'gasto', 'gastos', 'conta', 'contas', 'saída', 'saida', 'paguei'],
    divida: ['dívida', 'divida', 'dívidas', 'dividas', 'devo', 'parcelamento', 'parcelas', 'credor'],
    meta: ['meta', 'metas', 'objetivo', 'objetivos', 'guardar', 'economizar', 'poupar', 'juntar'],
    aplicativo: ['aureus', 'aplicativo', 'app', 'painel', 'menu', 'configuração', 'configuracao', 'relatório', 'relatorio'],
    calculo: ['quanto é', 'quanto e', 'calcule', 'calcular', 'conta', 'soma', 'porcentagem', 'percentual'],
    explicacao: ['o que é', 'o que e', 'explique', 'significa', 'como funciona', 'ensine', 'dúvida', 'duvida'],
    compra: ['comprar', 'compra', 'posso gastar', 'custa', 'preço', 'preco', 'valor', 'geladeira', 'carro', 'casa', 'barco', 'pizza'],
    conversa: ['oi', 'olá', 'ola', 'bom dia', 'boa tarde', 'boa noite', 'obrigado', 'valeu', 'tchau'],
    lazer: ['lazer', 'viagem', 'viajar', 'cinema', 'jogo', 'jogar', 'passeio', 'festa', 'hobby'],
    educacao: ['livro', 'livros', 'curso', 'estudo', 'faculdade', 'escola', 'aula'],
    tecnologia: ['celular', 'telefone', 'computador', 'notebook', 'internet', 'aplicativo'],
    alimentacao: ['comida', 'pizza', 'mercado', 'supermercado', 'restaurante', 'lanche'],
    animal: ['animal', 'cavalo', 'cachorro', 'gato', 'pet', 'veterinario']
  };

  const correcoes = {
    dispesa: 'despesa', dispesas: 'despesas', dividaa: 'divida', dividas: 'dividas',
    recieta: 'receita', recitas: 'receitas', enrada: 'entrada', enrrada: 'entrada',
    obijetivo: 'objetivo', obetivo: 'objetivo', economisar: 'economizar', ecônomizar: 'economizar',
    geladeria: 'geladeira', calculadoura: 'calculadora', relatorioo: 'relatorio',
    financas: 'financas', finanças: 'financas', orcamento: 'orcamento', orçamento: 'orcamento'
  };

  const conhecimento = {
    pizza: 'Pizza é uma refeição preparada normalmente com massa, molho e cobertura. Para avaliar uma compra de pizza, informe o preço e eu comparo com seu saldo e compromissos registrados.',
    geladeira: 'Uma geladeira é um eletrodoméstico usado para conservar alimentos. Antes de comprar, compare preço, consumo de energia, espaço, garantia e o impacto da parcela no seu orçamento.',
    carro: 'Um carro envolve mais do que o preço de compra: considere seguro, combustível, manutenção, impostos, financiamento e depreciação.',
    casa: 'Uma casa exige avaliar entrada, financiamento, juros, impostos, manutenção, condomínio e estabilidade da renda. O Aureus pode ajudar a organizar a meta e simular valores informados.',
    barco: 'Um barco pode envolver compra, marina, documentação, manutenção, combustível e seguro. O valor anunciado sozinho não representa o custo total.',
    cavalo: 'Um cavalo exige espaço adequado, alimentação, cuidados veterinários, equipamentos e acompanhamento contínuo. O custo de manutenção deve entrar no planejamento.',
    livro: 'Um livro pode ser avaliado pelo tema, autor, edição, formato e preço. Para uma compra, informe o valor e eu analiso o impacto financeiro.',
    juros: 'Juros são o custo de usar dinheiro ao longo do tempo. Em juros compostos, os juros também incidem sobre valores acumulados anteriormente.'
    ,orcamento: 'Orçamento é um plano para comparar o dinheiro que entra com o que sai. Ele ajuda a decidir quanto pode ser gasto, guardado e reservado para imprevistos.',
    reserva: 'Uma reserva de emergência é um valor separado para situações inesperadas. Ela deve ser construída de forma gradual e ficar disponível para necessidades reais.',
    inflacao: 'Inflação é o aumento geral dos preços ao longo do tempo. Por isso, uma meta futura pode exigir revisão do valor planejado.',
    salario: 'Salário é uma receita recorrente de trabalho. Organizar o dia de recebimento ajuda a priorizar contas, metas e reserva.',
    parcelamento: 'Parcelamento divide uma compra em pagamentos. Antes de aceitar, compare o valor total, juros, entrada e impacto das parcelas no orçamento.',
    credito: 'Crédito permite usar dinheiro agora e pagar depois. Verifique juros, prazo, custo total e se a parcela cabe depois das despesas essenciais.',
    categoria: 'Categorias agrupam registros parecidos, como alimentação, moradia e transporte. Elas ajudam a descobrir onde o dinheiro está sendo usado.',
    relatorio: 'Relatórios organizam os registros para mostrar evolução, receitas, despesas e categorias. Use os dados reais do Aureus para comparar períodos.',
    viagem: 'Uma viagem envolve transporte, hospedagem, alimentação, passeios, seguro e uma margem para imprevistos. Monte o valor total antes de decidir.',
    celular: 'Um celular pode ter custo de compra, acessórios, plano, seguro e manutenção. Compare o custo total e veja se a parcela cabe depois das despesas essenciais.',
    computador: 'Um computador deve ser avaliado pelo uso, desempenho, garantia, acessórios e custo total. Para uma compra, informe o valor e eu comparo com seu orçamento.',
    comida: 'Alimentação é uma necessidade recorrente. Para avaliar um gasto, considere o preço, a frequência e se ele está dentro do limite da categoria.',
    lazer: 'Lazer é importante, mas deve ter um limite planejado. Defina um valor mensal e preserve primeiro as despesas essenciais, dívidas e metas.',
    curso: 'Um curso pode ser um investimento em conhecimento. Compare mensalidade, duração, material e retorno esperado com a sua capacidade de pagamento.',
    cachorro: 'Um animal exige alimentação, vacinas, consultas, higiene e cuidados contínuos. Considere o custo mensal antes de assumir essa responsabilidade.',
    gato: 'Um animal exige alimentação, vacinas, consultas, higiene e cuidados contínuos. Considere o custo mensal antes de assumir essa responsabilidade.'
  };

  const contexto = { assunto: '', entidades: {}, anterior: null, ultimaPergunta: '', ultimaIntencao: '' };
  const contextoUniversal = {
    assunto: '',
    perguntaPendente: '',
    opcoesPendentes: [],
    ultimaResposta: '',
    aguardandoDetalhes: false
  };
  const paginas = {
    painel: ['painel', 'dashboard', 'resumo'], despesas: ['despesa', 'despesas', 'gasto', 'gastos'], receitas: ['receita', 'receitas', 'entrada', 'entradas'],
    dividas: ['divida', 'dividas', 'dívida', 'dívidas'], metas: ['meta', 'metas', 'objetivo', 'objetivos'], relatorios: ['relatorio', 'relatórios', 'relatorios', 'gráfico', 'graficos'],
    'livro-caixa': ['livro caixa', 'livro-caixa', 'caixa'], calculadora: ['calculadora', 'calcular'], configuracoes: ['configuração', 'configuracao', 'configurações', 'configuracoes']
  };

  function normalizar(texto) {
    let normalizado = String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\bvc\b/g, 'voce').replace(/\bpra\b/g, 'para').replace(/\bapp\b/g, 'aplicativo').replace(/\s+/g, ' ').trim();
    Object.entries(correcoes).forEach(([incorreto, correto]) => { normalizado = normalizado.replace(new RegExp(`\\b${normalizarBasico(incorreto)}\\b`, 'g'), normalizarBasico(correto)); });
    return normalizado;
  }

  function normalizarBasico(texto) { return String(texto || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }

  function extrairValores(texto) {
    return [...String(texto || '').matchAll(/(?:r\$\s*)?(\d+(?:(?:[.,\s])\d{3})*(?:[.,]\d{1,2})?)/gi)].map(item => {
      const bruto = item[1].replace(/\s/g, '');
      let decimal = bruto;
      if (bruto.includes(',') && bruto.includes('.')) {
        decimal = bruto.lastIndexOf(',') > bruto.lastIndexOf('.') ? bruto.replace(/\./g, '').replace(',', '.') : bruto.replace(/,/g, '');
      } else if (bruto.includes(',')) {
        decimal = /,\d{3}$/.test(bruto) ? bruto.replace(',', '') : bruto.replace(',', '.');
      } else {
        decimal = bruto.replace(/\.(?=\d{3}(?:\D|$))/g, '');
      }
      return Number(decimal);
    }).filter(Number.isFinite);
  }

  function extrairMeses(texto) {
    const normalizado = normalizar(texto);
    const numero = normalizado.match(/(\d+)\s*mes(?:es)?/);
    if (numero) return Number(numero[1]);
    const palavras = { um: 1, dois: 2, tres: 3, quatro: 4, cinco: 5, seis: 6, sete: 7, oito: 8, nove: 9, dez: 10, onze: 11, doze: 12 };
    const palavra = Object.keys(palavras).find(item => new RegExp(`\\b${item}\\s+mes`).test(normalizado));
    return palavra ? palavras[palavra] : 0;
  }

  function identificarIntencao(texto) {
    const normalizado = normalizar(texto);
    const pontuacoes = {};
    Object.entries(sinonimos).forEach(([intencao, termos]) => {
      pontuacoes[intencao] = termos.reduce((total, termo) => total + (normalizado.includes(normalizar(termo)) ? (termo.includes(' ') ? 2 : 1) : 0), 0);
    });
    const [intencao, pontos] = Object.entries(pontuacoes).sort((a, b) => b[1] - a[1])[0] || ['desconhecida', 0];
    const total = Object.values(pontuacoes).reduce((soma, valor) => soma + valor, 0);
    const confianca = pontos === 0 ? 0 : Math.min(1, pontos / Math.max(2, total));
    return { intencao: pontos ? intencao : 'desconhecida', confianca, pontuacoes, valores: extrairValores(texto), texto: normalizado };
  }

  function registrarContexto(texto) {
    const analise = identificarIntencao(texto);
    contexto.anterior = { assunto: contexto.assunto, entidades: { ...contexto.entidades }, ultimaPergunta: contexto.ultimaPergunta, ultimaIntencao: contexto.ultimaIntencao };
    contexto.assunto = analise.intencao;
    contexto.entidades.valores = analise.valores;
    const meses = extrairMeses(texto);
    if (meses) contexto.entidades.meses = meses;
    if (analise.valores.length && (analise.intencao === 'meta' || /juntar|guardar|economizar|objetivo/.test(analise.texto))) contexto.entidades.valorMeta = analise.valores[0];
    contexto.ultimaPergunta = String(texto || '');
    contexto.ultimaIntencao = analise.intencao;
    return analise;
  }

  function detectarNavegacao(texto) {
    const normalizado = normalizar(texto);
    if (!/\b(abra|abrir|ir para|va para|me leve|me leva|mostre|mostrar|onde fica|acessar|acesse|quero ver)\b/.test(normalizado)) return '';
    return Object.entries(paginas).find(([, termos]) => termos.some(termo => normalizado.includes(termo)))?.[0] || '';
  }

  function temAssuntoEspecializado(texto) {
    return /\b(financa|financeir|saldo|receita|despesa|gasto|divida|meta|orcamento|dinheiro|compra|comprar|invest|calcul|conta|aureus|painel|relatorio|livro.?caixa|celular|computador|program|codigo|filme|serie|jogo|historia|geografia|ciencia|estudo|viagem|pizza|geladeira|carro|casa|barco)\b/.test(texto);
  }

  function classificarConversacaoUniversal(pergunta) {
    const texto = normalizar(pergunta);
    const curto = texto.split(/\s+/).filter(Boolean).length <= 5;
    const pedidoEstrutural = /\b(preciso|quero|queria|pode|consegue|tem como|posso|me da|me de|me|estou|to|da pra)\b/.test(texto) && /\b(ajud\w*|orient\w*|forca|mao|luz|caminho|travado|perdid\w*|entend\w*|explic\w*|pergunta|ideia|direcao|duvida|sugest\w*|decid\w*|aprend\w*|convers\w*|falar|problema|dificuldade|sab\w*|comecar)\b/.test(texto);
    if (/\b(me ajuda|pode me ajudar|preciso de ajuda|quero ajuda|da uma forca|me da uma forca|da uma mao|me da uma mao|socorro|me salva|me orienta|me da uma luz|preciso de uma orientacao|queria tirar uma duvida|posso perguntar|posso te perguntar|consegue me ajudar|tem como me ajudar|queria sua ajuda|nao sei por onde|nao sei como|nao estou conseguindo|nao to conseguindo|estou perdido|estou com dificuldade|tenho um problema|estou com um problema|preciso conversar|me ensina|me explica)\b/.test(texto) || pedidoEstrutural) return 'ajuda';
    if (/^(oi|ola|e ai|eae|opa|bom dia|boa tarde|boa noite|tudo bem|como vai|vamos conversar|bora conversar)([!.?]|$)/.test(texto)) return 'cumprimento';
    if (/^(kkkk+|haha+|rsrs+|que doideira|que loucura|que saco|e eu com isso|sei la|nao faco ideia|esqueci o que ia falar|voce e engracada)([!.?]|$)/.test(texto)) return 'casual';
    if (/\b(nao entendi|nao compreendi|explica melhor|explicar de outro jeito|mais simples|de novo|repete|pode repetir|continua|continue|como assim)\b/.test(texto)) return 'continuidade';
    if (/\b(muda de assunto|outro assunto|vamos falar de outra coisa|deixa pra la|esquece isso)\b/.test(texto)) return 'mudar-assunto';
    if (/\b(nao quero|não quero|para|pare|espera|aguarda|mudei de ideia)\b/.test(texto)) return 'recusa';
    if (/^(sim|nao|talvez|pode ser|acho que sim|acho que nao|claro|com certeza|jamais|tanto faz|nao sei|entendi|beleza|fechou|a primeira|a segunda|essa|aquela)([!.?]|$)/.test(texto)) return 'resposta-curta';
    if (/\b(estou triste|to triste|estou cansado|to cansado|estou irritado|to irritado|estou nervoso|to nervoso|estou ansioso|to ansioso|estou preocupado|to preocupado|estou mal)\b/.test(texto)) return 'emocional';
    if (/\b(sou gay|sou lesbica|sou trans|minha orientacao|eu gosto de homens|eu gosto de mulheres)\b/.test(texto)) return 'pessoal-respeito';
    if (/\b(quem e voce|voce e quem|o que voce e|quem esta falando)\b/.test(texto)) return 'identidade';
    if (/\b(banana de computador|computador banana|frase sem sentido)\b/.test(texto)) return 'ambigua-humor';
    if (/\b(como mexo nas dividas|quero aprender a usar isso|me ajuda a resolver uma conta)\b/.test(texto)) return 'esclarecimento';
    return '';
  }

  function respostaConversacionalUniversal(pergunta) {
    const texto = normalizar(pergunta);
    if (contextoUniversal.assunto === 'ajuda' && /\b(problema|dificuldade)\b.*\b(computador|pc|notebook)\b|\b(computador|pc|notebook)\b.*\b(problema|dificuldade)\b/.test(texto)) {
      contextoUniversal.assunto = 'computador';
      contextoUniversal.aguardandoDetalhes = true;
      return 'Entendi. O que está acontecendo com o computador? Se aparecer alguma mensagem de erro, pode me contar também.';
    }
    if (contextoUniversal.assunto === 'computador' && /\b(nao liga|não liga|nao inicia|não inicia)\b/.test(texto)) {
      contextoUniversal.aguardandoDetalhes = true;
      return 'Ele não apresenta nenhum sinal de funcionamento ou chega a acender alguma luz?';
    }
    if (contextoUniversal.assunto === 'computador' && /\b(luz acende|acende a luz|tem luz|led acende)\b/.test(texto)) {
      contextoUniversal.aguardandoDetalhes = false;
      return 'Se a luz acende, o computador recebe energia. Confira se aparece alguma imagem, ruído ou mensagem; depois podemos verificar tela, carregador, cabo e inicialização por etapas.';
    }
    if (contextoUniversal.aguardandoDetalhes && /\b(nao sei explicar|não sei explicar|nao sei|não sei)\b/.test(texto)) return 'Tudo bem! Pode escrever do jeito que conseguir, mesmo em poucas palavras. Vou tentar entender junto com você.';
    const classe = classificarConversacaoUniversal(pergunta);
    const temEspecializado = temAssuntoEspecializado(texto);
    if (!classe) return '';
    if (classe === 'ajuda' && temEspecializado) return '';
    if (classe === 'ajuda') {
      contextoUniversal.assunto = 'ajuda';
      contextoUniversal.perguntaPendente = 'O que você precisa de ajuda?';
      contextoUniversal.aguardandoDetalhes = true;
      return 'Claro! Com o que você precisa de ajuda? Pode me contar do seu jeito. Não precisa formular a pergunta perfeitamente.';
    }
    if (classe === 'cumprimento') {
      contextoUniversal.assunto = 'conversa';
      return 'Oi! Tudo bem? Estou aqui com você. Quer conversar, tirar uma dúvida ou resolver alguma coisa no Aureus?';
    }
    if (classe === 'casual') return /kkkk|haha|rsrs/.test(texto) ? 'Hahaha! Essa foi boa. Quer conversar sobre alguma coisa ou precisa de ajuda com uma decisão?' : 'Entendi. Pode continuar do jeito que vier à cabeça; eu tento acompanhar você.';
    if (classe === 'continuidade') {
      if (contextoUniversal.ultimaResposta) return 'Claro. Posso explicar de um jeito mais simples: me diga qual parte ficou confusa ou escreva “continue” para eu desenvolver a última explicação.';
      return 'Claro! Sobre qual assunto você quer que eu continue?';
    }
    if (classe === 'mudar-assunto') { contextoUniversal.assunto = ''; contextoUniversal.perguntaPendente = ''; contextoUniversal.aguardandoDetalhes = false; return 'Tudo bem, vamos mudar de assunto. Sobre o que você quer conversar agora?'; }
    if (classe === 'recusa') { contextoUniversal.aguardandoDetalhes = false; return 'Tudo bem, vou respeitar. Se quiser retomar ou falar de outra coisa depois, é só me chamar.'; }
    if (classe === 'identidade') return 'Eu sou o Aure, assistente local do Aureus. Posso conversar, explicar o aplicativo, calcular valores e ajudar você a organizar decisões com os dados registrados.';
    if (classe === 'resposta-curta') {
      if (contextoUniversal.aguardandoDetalhes) { contextoUniversal.aguardandoDetalhes = false; return 'Entendi. Pode me explicar um pouco mais do que está acontecendo para eu ajudar melhor?'; }
      if (/a primeira/.test(texto) && contextoUniversal.opcoesPendentes[0]) return `Você escolheu a primeira opção: ${contextoUniversal.opcoesPendentes[0]}. Pode me dizer o que deseja fazer com ela?`;
      if (/a segunda|essa|aquela/.test(texto) && contextoUniversal.opcoesPendentes[1]) return `Você escolheu: ${contextoUniversal.opcoesPendentes[1]}. Pode continuar a partir daí.`;
      return 'Entendi. Pode me contar um pouco mais para eu responder com segurança?';
    }
    if (classe === 'emocional') return 'Sinto muito que você esteja se sentindo assim. Se quiser, pode me contar o que aconteceu; vou ouvir e tentar ajudar sem julgar. Se houver risco imediato ou você pensar em se machucar, procure uma pessoa de confiança ou um serviço de emergência da sua região.';
    if (classe === 'pessoal-respeito') return 'Tudo bem. Obrigado por compartilhar isso comigo. Eu respeito você e continuo aqui para conversar sobre o que quiser.';
    if (classe === 'ambigua-humor') return 'Hahaha, essa foi diferente! Você está brincando ou quer falar sobre alguma coisa relacionada a computadores?';
    if (classe === 'esclarecimento') {
      if (/divid/.test(texto)) { contextoUniversal.opcoesPendentes = ['usar a área de Dívidas do Aureus', 'organizar suas dívidas pessoais']; return 'Você quer aprender a usar a área de Dívidas do aplicativo Aureus ou deseja ajuda para organizar suas dívidas pessoais?'; }
      if (/conta/.test(texto)) { contextoUniversal.opcoesPendentes = ['uma conta matemática', 'uma conta financeira', 'uma conta de usuário']; return 'Você está falando de uma conta matemática, uma conta financeira ou uma conta de usuário?'; }
      return 'Claro! Você está se referindo a alguma função do Aureus ou a outra coisa?';
    }
    return '';
  }

  function registrarConversacaoUniversal(pergunta, resposta) {
    contextoUniversal.ultimaPergunta = String(pergunta || '');
    contextoUniversal.ultimaResposta = String(resposta || '');
  }

  function respostaConhecimento(texto) {
    const chave = Object.keys(conhecimento).find(item => texto.includes(item));
    return chave ? conhecimento[chave] : '';
  }

  function dinheiro(valor) {
    return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  }

  function respostaContextual(pergunta, dados) {
    const analise = identificarIntencao(pergunta);
    contexto.assunto = analise.intencao;
    contexto.entidades.valores = analise.valores;
    contexto.ultimaPergunta = pergunta;
    contexto.ultimaIntencao = analise.intencao;

    const entidadeAnterior = contexto.anterior?.entidades || {};
    const valorMeta = contexto.entidades.valorMeta || entidadeAnterior.valorMeta;
    const meses = contexto.entidades.meses || entidadeAnterior.meses;
    if (valorMeta && meses && /mes|m[eê]s|prazo|tempo/.test(analise.texto)) {
      const mensal = valorMeta / meses;
      return `<strong>Plano da meta:</strong><br>Para juntar ${dinheiro(valorMeta)} em ${meses} meses, a referência é guardar aproximadamente ${dinheiro(mensal)} por mês. Isso é uma estimativa sem considerar rendimentos ou alterações na renda.`;
    }
    if (valorMeta && /por semana|semanal|semana/.test(analise.texto)) {
      const mensal = meses ? valorMeta / meses : valorMeta;
      return `<strong>Por semana:</strong><br>Considerando ${dinheiro(valorMeta)}${meses ? ` em ${meses} meses` : ''}, a referência é aproximadamente ${dinheiro(mensal / 4.345)} por semana. Ajuste o valor conforme sua renda e suas despesas reais.`;
    }

    const totais = dados?.totais || {};
    if (analise.intencao === 'saldo' && /quanto|qual|meu|tenho|disponivel/.test(analise.texto)) {
      return `<strong>Seu saldo confirmado é ${dinheiro(totais.economia)}.</strong><br>Receitas recebidas: ${dinheiro(totais.receitas)}. Despesas pagas: ${dinheiro(totais.despesas)}. Pendências: ${dinheiro(totais.pendentes)}.`;
    }
    if (analise.intencao === 'receita') return `<strong>Receitas são os valores que entram no seu controle financeiro.</strong><br>No cadastro atual, você tem ${dinheiro(totais.receitas)} em receitas recebidas. Para registrar uma, abra <strong>Receitas</strong> e escolha <strong>Nova receita</strong>.`;
    if (analise.intencao === 'despesa') return `<strong>Despesas são os valores que saem do seu orçamento.</strong><br>Você registrou ${dinheiro(totais.despesas)} em despesas pagas e ${dinheiro(totais.pendentes)} em pendências. Para cadastrar uma, abra <strong>Despesas</strong> e escolha <strong>Nova despesa</strong>.`;
    if (analise.intencao === 'meta') return '<strong>Metas ajudam a transformar um objetivo em um plano.</strong><br>Abra <strong>Metas</strong>, informe o valor desejado, o que já guardou e o prazo. O Aureus calcula o progresso e o aporte necessário.';
    if (analise.intencao === 'divida') return `<strong>Dívidas devem ser acompanhadas pelo valor total, valor pago, restante e vencimentos.</strong><br>No cadastro atual, há ${dinheiro(totais.dividas)} em aberto. Abra <strong>Dívidas</strong> para conferir os detalhes.`;
    if (analise.intencao === 'aplicativo') return '<strong>Posso ensinar o Aureus por etapas.</strong><br>Use o menu para abrir Painel, Despesas, Receitas, Dívidas, Metas, Relatórios, Livro-Caixa, Calculadora e Configurações. Diga o nome da área que você quer aprender.';
    if (/dica|economizar|economia|organizar meu dinheiro|organizar minhas financas/.test(analise.texto)) return '<strong>Dica prática:</strong><br>Separe primeiro as despesas essenciais, depois reserve um valor realista para metas e mantenha uma margem para imprevistos. Registre os gastos no Aureus para comparar o planejado com o realizado.';
    if (/analise meus gastos|analisar meus gastos|situacao financeira|como estou financeir/.test(analise.texto)) {
      const economia = Number(totais.economia || 0);
      const renda = Number(totais.receitas || 0);
      const percentual = renda > 0 ? (economia / renda) * 100 : 0;
      return `<strong>Resumo financeiro:</strong><br>Receitas recebidas: ${dinheiro(totais.receitas)}.<br>Despesas pagas: ${dinheiro(totais.despesas)}.<br>Saldo do período: ${dinheiro(economia)}.<br>Margem aproximada sobre as receitas: ${percentual.toFixed(1)}%.${Number(totais.pendentes || 0) > 0 ? `<br>Há ${dinheiro(totais.pendentes)} em pendências para revisar.` : ''}`;
    }
    if (analise.intencao === 'calculo' && analise.valores.length >= 2) return `<strong>Encontrei os valores ${analise.valores.map(dinheiro).join(' e ')}.</strong><br>Para contas completas com operadores, escreva uma expressão como <strong>287387819789489+89748971070470</strong>.`;
    if (analise.intencao === 'explicacao') {
      const conhecimentoTexto = respostaConhecimento(analise.texto);
      if (conhecimentoTexto) return `<strong>Explicação:</strong><br>${conhecimentoTexto}`;
    }
    const conhecimentoTexto = respostaConhecimento(analise.texto);
    if (conhecimentoTexto) return conhecimentoTexto;
    return '';
  }

  const motorConversacaoUniversal = { classificar: classificarConversacaoUniversal, responder: respostaConversacionalUniversal, registrar: registrarConversacaoUniversal, contexto: contextoUniversal };
  global.MotorConversacaoUniversal = motorConversacaoUniversal;
  global.AureusIntelligence = { normalizar, extrairValores, identificarIntencao, registrarContexto, detectarNavegacao, respostaContextual, classificarConversacaoUniversal, respostaConversacionalUniversal, registrarConversacaoUniversal, contexto, contextoUniversal, motorConversacaoUniversal, sinonimos, conhecimento };
})(window);
