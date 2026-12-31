// Histórico de versões do app MacroForge — fonte única para a API /api/app-version (lida pelo app) e para a
// página pública /changelog.
//
// COMO ATUALIZAR A CADA RELEASE (só DEPOIS que o Google aprovar a versão — antes disso o aviso manda o
// cliente para a Play sem atualização lá): acrescente a versão nova no TOPO do HISTORICO, com o changelog.
// O versionCode tem que casar com o do app/app/build.gradle.kts. `data` é opcional (aparece no /changelog).
//
// ⚠️ ESTE TEXTO É LIDO PELO CLIENTE. Não anunciar o que não funciona.

export type Versao = { versionCode: number; versionName: string; changelog: string[]; data?: string };

// Todas as versões publicadas, da mais nova para a mais antiga (a 1.0.3 não tem registro).
export const HISTORICO: Versao[] = [
  {
    // o versionCode 18 foi enviado à Play com defeito no refil e nunca saiu: a 1.4.1 publicada é a 19
    versionCode: 19,
    versionName: "1.4.1",
    data: "dezembro de 2026",
    changelog: [
      "Dificuldade de 1 a 5: o robô compra as Gemas da Transcendência que faltarem.",
      "Refil de tempo: quando o tempo de calabouço acaba, ele compra mais com Alz.",
      "Skills por DG: escolha as automáticas e uma skill especial para quando a vida cair.",
      "DGs terminam mais rápido e a conversa com NPC está mais ágil.",
      "O AUTO é religado sozinho se apagar no meio da DG.",
      "Correções na TG, na reconexão e na leitura do inventário.",
    ],
  },
  {
    versionCode: 17,
    versionName: "1.4.0",
    data: "dezembro de 2026",
    changelog: [
      "Robô novo dos Macros Forjados em todas as resoluções (a partir de 720p), inclusive na Missão de Guerra (TG).",
      "Moldes em pacotes: um pacote comum e um por DG. O comum se atualiza sozinho e o app avisa o que mudou.",
      "Tesouro da Guilda recebido automaticamente (Receba tudo e a Caixa Dourada).",
      "Janelas do login tratadas sozinhas em qualquer ordem: Item Especial (Fechado Hoje), Item Expirado, Recompensa diária e o aviso de calabouço incompleto.",
      "Reconexão: se a internet cair, o robô tenta entrar de novo por até 10 minutos e volta para a DG.",
      "Compra mais rápida na Loja e no Vendedor Unon, e a lista do Unon agora passa por todos os itens.",
      "Fim da DG mais rápido (Tesouro, SP Bônus e Completo em sequência).",
      "Sub-Senha: se não estiver guardada, o app avisa e leva direto para Configurações.",
    ],
  },
  {
    versionCode: 16,
    versionName: "1.3.5",
    data: "dezembro de 2026",
    changelog: [
      "1080p: corrigidas as DGs que não eram reconhecidas na loja (ex.: Apocalipse Dimensional, Castelo das Ilusões, Siena, Arena do Caos).",
      "Tokens do evento em 1080p: o app não trava mais na janela de resultado (\"Completo\").",
      "TG: lado da Aliança reconhecido em 1080p, bases conquistadas identificadas pela cor, novo toque quando o personagem não anda e Evocar com Alz.",
      "Novo: botão Enviar relatório no Log do overlay — gera um arquivo com o registro e as imagens para mandar ao suporte.",
      "Histórico de ações mostra as falhas com a imagem do erro (toque para ampliar).",
      "Playlist: o Carregar confere a captura de tela e a acessibilidade antes de começar.",
    ],
  },
  {
    // 1.3.3 (vc14) só foi para o teste interno: as novidades dela vêm juntas aqui
    versionCode: 15,
    versionName: "1.3.4",
    data: "dezembro de 2026",
    changelog: [
      "Esta versão reúne as novidades da 1.3.3 e da 1.3.4.",
      "Telas 1920x1080 (1080p): o app agora tem reconhecimento próprio para essa resolução — tela inicial, todas as DGs, lojas e a Missão de Guerra (TG).",
      "TG: troca de canal pela leitura do número na tela, ressurreição mais confiável, não insiste em evocar sem grupo e recebe o Tesouro da Guilda logo no fim da guerra.",
      "Janela de Item Periódico Expirado fechada automaticamente.",
      "DGs mais rápidas: o toque em \"Mover para o próximo local\" ficou mais ágil.",
      "Quem usa 720p continua com o mesmo funcionamento de antes.",
    ],
  },
  {
    versionCode: 13,
    versionName: "1.3.2",
    changelog: [
      "O app não fecha mais sozinho em emuladores (MSI, MuMu, BlueStacks): o leitor de texto roda nativo neles.",
      "Missão de Guerra (TG): depois que o Guardião do Legado cai, o app vai ao centro do ponto, acha o Núcleo do Legado na tela, captura e evoca o nosso Guardião com 500 pontos.",
      "TG: não larga mais o Guardião quase morto; na Barreira do Legado procura o Guardião na hora e, se o jogo recusar a captura com a Barreira de pé, fica e derruba a Barreira.",
      "TG: ressurreição certa nos dois lados, espera a faixa START sumir antes de escolher o ponto e fecha sozinho as janelas do fim da guerra.",
      "Compra em Massa no Vendedor Unon: compra tudo de uma vez, com a quantidade conferida e o máximo que o personagem pode comprar; espera a mensagem do sistema sair antes de tocar.",
      "Tokens do evento: abre os de bronze, prata e ouro, também nas abas V a VIII do inventário.",
    ],
  },
  {
    versionCode: 12,
    versionName: "1.3.1",
    changelog: [
      "16 novos Macros Forjados.",
      "Se o personagem morrer na DG, revive no lugar (você escolhe quantas vezes) e depois sai da DG.",
      "Abre os tokens do evento entre as DGs (opcional, no cartão da DG).",
      "Correção: a compra no Vendedor Unon se recupera sozinha quando o jogo leva o personagem a outro NPC.",
      "Busca na loja dos Macros Forjados e histórico de versões na tela Sobre.",
    ],
  },
  {
    versionCode: 11,
    versionName: "1.3.0",
    changelog: [
      "Teste grátis de 3 dias vale para 1 celular + 1 PC.",
      "Macros Forjados: digitação automática da Sub-Senha e coleta da recompensa diária.",
      "Macros Forjados: a TG (Missão de Guerra) pode ser feita automaticamente quando abrir.",
      "Aviso claro quando o plano não tem vaga para mais um celular.",
    ],
  },
  {
    versionCode: 10,
    versionName: "1.2.0",
    changelog: ["Novo motor dos Macros Forjados: mais rápido e mais preciso para achar as telas e os itens."],
  },
  {
    versionCode: 9,
    versionName: "1.1.0",
    changelog: ["Planos por quantidade de aparelhos.", "Loja dos Macros Forjados: DGs prontas para baixar."],
  },
  {
    versionCode: 8,
    versionName: "1.0.5",
    changelog: [
      "Correção: contas com mais de uma licença passam a usar a licença livre em vez de dizer \"já ativada em outro dispositivo\".",
    ],
  },
  {
    versionCode: 7,
    versionName: "1.0.4",
    changelog: [
      "Compatível com Android 16.",
      "Preparação para assinatura pela Google Play — a compra ainda não está liberada.",
      "Correção: o app podia fechar sozinho ao trocar de aba durante o login ou uma compra.",
      "A tela de Planos passa a mostrar o preço vindo da Google Play, e avisa quando o valor muda depois do período promocional.",
    ],
  },
  {
    versionCode: 5,
    versionName: "1.0.2",
    changelog: [
      "Overlay recolhível: toque em Ocultar e a barra vira uma bolha na borda; toque pra reabrir.",
      "Novo botão Fechar (com confirmação) quando não há macro em execução.",
      "Correção: overlay bugava ao trocar de tela em celulares dobráveis.",
      "Correção: o efeito de toque no botão Ocultar não aparecia.",
      "Correção: o app não sugere mais 'iniciar outro overlay' quando já está recolhido.",
      "Macros de exemplo reorganizados em 2 pastas (Celular e Emulador).",
    ],
  },
  {
    versionCode: 4,
    versionName: "1.0.1",
    changelog: [
      "Correção de uso alto de memória ao usar 'Verificar imagem'.",
      "Padrões das Configurações agora valem ao criar Localizar Imagem/Pixel.",
      "Editar a imagem de um Repetir não zera mais o tempo configurado.",
      "Licença aparece corretamente no menu lateral após ativar.",
      "Ativação de licença agora é confirmada por você (não automática).",
      "Telas de permissão rolam corretamente no celular deitado.",
    ],
  },
];
