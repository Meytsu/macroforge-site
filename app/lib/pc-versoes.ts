// Versões anteriores do MacroForge PC, da mais nova para a mais antiga (página /changelog). O mesmo texto de
// pc/macroforge_pc/novidades.py do programa. A versão atual fica em pc.ts: ao trocar PC_VERSAO, traga a que saiu para o
// topo daqui e ajuste ITENS_DA_ATUAL (quantos itens do começo do PC_CHANGELOG são só da versão atual).
export const ITENS_DA_ATUAL = 3;

export const PC_ANTERIORES: { versao: string; data: string; novidades: string[] }[] = [
  {
    versao: "0.1.16",
    data: "8 de dezembro de 2026",
    novidades: [
      "Level UP: quando a quest certa não aparece na tela, o programa volta a rolar a lista do Cenário e da Normal até achá-la. Personagens de nível alto voltam a fazer as quests de Cenário.",
      "Level UP: lê o nível do personagem também com 3 casas (como 161 ou 194). Antes podia parar com \"não consegui ler o nível\".",
      "Level UP: leitura do nível das quests mais segura — se um número não for reconhecido, o programa confere de outro jeito em vez de parar.",
      "Ctrl+F12 e Ctrl+F11 agora param e pausam só o Cabal Next; os Androids continuam rodando (eles não usam o mouse).",
    ],
  },
  {
    versao: "0.1.15",
    data: "6 de dezembro de 2026",
    novidades: [
      "Novo: Cabal Next no Windows (em fase de testes para DGs). Cada janela aberta do jogo aparece como \"Cabal Next 1\", \"Cabal Next 2\"… junto com os Androids, com play, pausa e playlist.",
      "Cabal Next: o programa abre o jogo sozinho, acerta as configurações (janela 1280x720, escala 100%) e entra pela tela inicial e pelo login salvo (nunca digita usuário nem senha).",
      "Level UP no Cabal Next: escolhe a nação que você marcar nas opções do Up, fecha as Últimas Notícias e distribui os pontos do personagem quando a bolinha vermelha aparece.",
      "No Cabal Next o robô usa o mouse do Windows. Para parar: Ctrl+F12; para pausar: Ctrl+F11 (troque em Configurações → Atalhos do teclado). Também pausa: o mouse no canto superior esquerdo da tela.",
      "Level UP: agora só faz as quests (as compras dos níveis 30 e 70 saíram), não fecha e reabre a Missão no começo e não perde tempo rolando listas curtas.",
      "Cada tela mostra qual Cabal está rodando nela (Cabal Mobile ou Cabal Next).",
    ],
  },
  {
    versao: "0.1.14",
    data: "29 de novembro de 2026",
    novidades: [
      "Missão de Guerra (TG): depois que o Guardião do Legado cai, o programa vai ao centro do ponto, acha o Núcleo do Legado na tela, captura e evoca o nosso Guardião com 500 pontos.",
      "TG: não larga mais o Guardião quase morto; na Barreira do Legado procura o Guardião na hora (segundos, não minutos) e, se o jogo recusar a captura com a Barreira de pé, fica e derruba a Barreira.",
      "TG: ressurreição certa também do lado Capella; espera a faixa START sumir antes de escolher o ponto; portão da base inimiga sem alvo passa ao outro portão e depois ao centro da base.",
      "TG: o programa ligado depois de uma guerra fecha sozinho as janelas do fim (Chat do Líder, Tesouro da Guilda, Recompensa, Batalha) e segue.",
      "Compra em Massa no Vendedor Unon mais firme: espera a mensagem do sistema sair, acha o cartão pela referência e respeita o máximo que o personagem pode comprar (conferida nos 37 itens do Unon, 2 vezes, sem erro).",
      "Tokens do evento: abre os de bronze, prata e ouro, também nas abas V a VIII do inventário, e troca de aba mais rápido.",
      "Conta Premium: o reconhecimento do AUTO de cima fica desligado nesta versão até ser confirmado; o programa usa o AUTO de sempre.",
    ],
  },
  {
    versao: "0.1.13",
    data: "27 de novembro de 2026",
    novidades: [
      "Compra no Vendedor Unon: se o jogo levar o personagem a outro NPC (vendedor de armas, armazém…), o programa fecha na hora, teleporta pelo mapa e volta ao Unon sozinho.",
      "Atualização: não é mais preciso abrir o programa duas vezes para atualizar, e ele reabre sozinho no fim.",
      "Com o programa aberto, uma janela avisa quando sai uma versão nova; em \"Depois\", um ícone no canto de cima lembra a atualização.",
    ],
  },
  {
    versao: "0.1.12",
    data: "26 de novembro de 2026",
    novidades: [
      "Correção: a Compra em Massa no Vendedor Unon cancelava algumas quantidades (como 10 de uma vez). Agora compra qualquer quantidade de 1 a 50.",
    ],
  },
  {
    versao: "0.1.11",
    data: "26 de novembro de 2026",
    novidades: [
      "Compra no Vendedor Unon mais firme em computadores mais simples: o robô espera a tela assentar antes de tocar e não abre mais a loja do vizinho no lugar da do Unon.",
      "Inventário ampliado: as abas extras liberadas (V a VIII) também entram na procura do item.",
      "Conta Premium: o robô liga o AUTO do Calabouço (o de cima, ao lado da missão).",
      "Limpar o inventário não apaga mais as Dragonas 2SS.",
    ],
  },
  {
    versao: "0.1.10",
    data: "24 de novembro de 2026",
    novidades: [
      "Nova aba Início: a sua conta, o tempo que falta do plano, os planos para assinar ou renovar e as novidades de cada versão. Pagou? O programa avisa assim que o plano entra.",
      "Tema claro e escuro, com as cores do app (Configurações → Aparência).",
      "Tela de login nova, com \"Esqueceu a senha?\" e \"Criar conta\".",
      "A tela dos Androids ficou nítida nos Monitores, na tela ampliada e na tela cheia.",
      "Depois de atualizar, o programa abre de novo sozinho.",
      "Coleção/Alquimia, Loja de DP e Configurações mais organizadas.",
      "Os Tokens de Prata e de Ouro são reconhecidos com mais precisão.",
    ],
  },
  {
    versao: "0.1.9",
    data: "24 de novembro de 2026",
    novidades: [
      "Correção: o Cacto Contaminado não achava o item na loja.",
      "Os nomes das DGs novas no catálogo sem a marca \"(em teste)\".",
      "O instalador já vem com o atalho na Área de Trabalho marcado.",
    ],
  },
  {
    versao: "0.1.8",
    data: "23 de novembro de 2026",
    novidades: [
      "Correção: as DGs novas (Jardim Decadente, Pandemônio, Arena Lendária, Enfraquecidas e outras) não rodavam no programa instalado.",
    ],
  },
  {
    versao: "0.1.7",
    data: "23 de novembro de 2026",
    novidades: [
      "Atualização automática: o programa baixa só o que mudou.",
      "Suporte ao MuMu Player.",
      "LDPlayer mais robusto para achar a conexão de cada instância.",
    ],
  },
  {
    versao: "0.1.6",
    data: "23 de novembro de 2026",
    novidades: [
      "20 DGs novas no catálogo.",
      "Compra no Vendedor Unon mais robusta (itens com acento e lojinha errada).",
      "Morreu na DG: revive no lugar até o número de vezes escolhido e depois abandona.",
      "Abre também os Tokens de Prata e de Ouro.",
    ],
  },
];
