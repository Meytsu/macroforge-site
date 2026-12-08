/**
 * MacroForge PC (Windows) — o instalador fica no GitHub Releases DESTE repo (público), como o APK já ficou
 * (Henrique, 2026-11-20). O download é aberto: sem login e plano ativo o programa não roda, e os moldes das DGs só
 * vêm do servidor, cifrados, para quem tem licença.
 *
 * COMO ATUALIZAR A CADA VERSÃO: compilar (pc/instalador/compilar.ps1 no repo privado), criar a release
 * `pc-v<versão>` aqui com o arquivo `MacroForge-PC-Setup-<versão>.exe` e trocar PC_VERSAO abaixo.
 */
export const PC_VERSAO = "0.1.17";

export const URL_INSTALADOR_PC =
  `https://github.com/Meytsu/macroforge-site/releases/download/pc-v${PC_VERSAO}/MacroForge-PC-Setup-${PC_VERSAO}.exe`;

/**
 * Atualização automática do programa (2026-11-23; rota /api/pc/versao). O programa compilado consulta a rota ao abrir
 * e, se PC_VERSAO for mais nova que a dele, baixa SÓ os arquivos que mudaram, um asset por conteúdo:
 * `${PC_URL_ARQUIVOS}/pc-v<origem>/<sha256>` (a lista vem de pc-manifesto.json, gerado no repo privado por
 * pc/ferramentas/gerar_manifesto_pc.py). A CADA VERSÃO: trocar PC_VERSAO, escrever PC_CHANGELOG e substituir o
 * pc-manifesto.json pelo gerado — a rota só responde se a versão do manifesto for igual a PC_VERSAO.
 *
 * ⚠️ O CHANGELOG É LIDO PELO CLIENTE na janela da atualização. Não anunciar o que não funciona.
 */
export const PC_CHANGELOG: string[] = [
  "Level UP: corrigida a leitura do nível do personagem — em alguns níveis (como 73) ele podia ser lido errado e o programa parava com \"nível insuficiente\" mesmo com quests disponíveis.",
  "Level UP: ao escolher a quest, confere o nível da linha certa antes de tocar em Mover (a lista do jogo às vezes ainda está deslizando depois de trocar de aba).",
  "Início: a versão instalada agora aparece embaixo da marca MacroForge.",
  "Level UP: quando a quest certa não aparece na tela, o programa volta a rolar a lista do Cenário e da Normal até achá-la. Personagens de nível alto voltam a fazer as quests de Cenário.",
  "Level UP: lê o nível do personagem também com 3 casas (como 161 ou 194). Antes podia parar com \"não consegui ler o nível\".",
  "Level UP: leitura do nível das quests mais segura — se um número não for reconhecido, o programa confere de outro jeito em vez de parar.",
  "Ctrl+F12 e Ctrl+F11 agora param e pausam só o Cabal Next; os Androids continuam rodando (eles não usam o mouse).",
  "Novo: Cabal Next no Windows (em fase de testes para DGs). Cada janela aberta do jogo aparece como \"Cabal Next 1\", \"Cabal Next 2\"… junto com os Androids, com play, pausa e playlist.",
  "Cabal Next: o programa abre o jogo sozinho, acerta as configurações (janela 1280x720, escala 100%) e entra pela tela inicial e pelo login salvo (nunca digita usuário nem senha).",
  "Level UP no Cabal Next: escolhe a nação que você marcar nas opções do Up, fecha as Últimas Notícias e distribui os pontos do personagem quando a bolinha vermelha aparece.",
  "No Cabal Next o robô usa o mouse do Windows. Para parar: Ctrl+F12; para pausar: Ctrl+F11 (troque em Configurações → Atalhos do teclado). Também pausa: o mouse no canto superior esquerdo da tela.",
  "Level UP: agora só faz as quests (as compras dos níveis 30 e 70 saíram), não fecha e reabre a Missão no começo e não perde tempo rolando listas curtas.",
  "Cada tela mostra qual Cabal está rodando nela (Cabal Mobile ou Cabal Next).",
  "Missão de Guerra (TG): depois que o Guardião do Legado cai, o programa vai ao centro do ponto, acha o Núcleo do Legado na tela, captura e evoca o nosso Guardião com 500 pontos.",
  "TG: não larga mais o Guardião quase morto; na Barreira do Legado procura o Guardião na hora (segundos, não minutos) e, se o jogo recusar a captura com a Barreira de pé, fica e derruba a Barreira.",
  "TG: ressurreição certa também do lado Capella; espera a faixa START sumir antes de escolher o ponto; portão da base inimiga sem alvo passa ao outro portão e depois ao centro da base.",
  "TG: o programa ligado depois de uma guerra fecha sozinho as janelas do fim (Chat do Líder, Tesouro da Guilda, Recompensa, Batalha) e segue.",
  "Compra em Massa no Vendedor Unon mais firme: espera a mensagem do sistema sair, acha o cartão pela referência e respeita o máximo que o personagem pode comprar (conferida nos 37 itens do Unon, 2 vezes, sem erro).",
  "Tokens do evento: abre os de bronze, prata e ouro, também nas abas V a VIII do inventário, e troca de aba mais rápido.",
  "Conta Premium: o reconhecimento do AUTO de cima fica desligado nesta versão até ser confirmado; o programa usa o AUTO de sempre.",
  "Compra no Vendedor Unon: se o jogo levar o personagem a outro NPC (vendedor de armas, armazém…), o programa fecha na hora, teleporta pelo mapa e volta ao Unon sozinho.",
  "Atualização: não é mais preciso abrir o programa duas vezes para atualizar, e ele reabre sozinho no fim.",
  "Com o programa aberto, uma janela avisa quando sai uma versão nova; em \"Depois\", um ícone no canto de cima lembra a atualização.",
  "Correção: a Compra em Massa no Vendedor Unon cancelava algumas quantidades (como 10 de uma vez). Agora compra qualquer quantidade de 1 a 50.",
  "Compra no Vendedor Unon mais firme em computadores mais simples: o robô espera a tela assentar antes de tocar e não abre mais a loja do vizinho no lugar da do Unon.",
  "Inventário ampliado: as abas extras liberadas (V a VIII) também entram na procura do item.",
  "Conta Premium: o robô liga o AUTO do Calabouço (o de cima, ao lado da missão).",
  "Limpar o inventário não apaga mais as Dragonas 2SS.",
];

export const PC_URL_ARQUIVOS = "https://github.com/Meytsu/macroforge-site/releases/download";
