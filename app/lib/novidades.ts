// O resumo das novidades no quadro da página inicial, uma frase curta por item, por versão. A lista completa continua em
// app-versoes.ts (Android) e pc.ts (PC). Versão nova sem resumo aqui: o quadro mostra os textos do changelog.
const ANDROID: Record<string, string[]> = {
  "1.4.1": [
    "Dificuldade de 1 a 5: compra as gemas que faltarem",
    "Refil de tempo: acabou o tempo, ele compra mais com Alz",
    "Skills por DG: as automáticas e uma para quando a vida cair",
    "DGs terminam mais rápido e o AUTO religa sozinho",
    "Correções na TG, na reconexão e no inventário",
  ],
  "1.4.0": [
    "Robô novo nos Macros Forjados, em todas as telas a partir de 720p",
    "Missão de Guerra (TG) também com o robô novo",
    "Se a internet cair, o robô tenta voltar por até 10 minutos",
    "Tesouro da Guilda recebido sozinho, com a Caixa Dourada",
    "Compra mais rápida na Loja e no Vendedor Unon",
  ],
};

const PC: Record<string, string[]> = {
  "0.1.17": [
    "Level UP: lê certo o nível do personagem, como o 73",
    "Level UP: confere o nível da quest antes de tocar em Mover",
    "A versão instalada aparece embaixo da marca, na aba Início",
  ],
};

export const resumoAndroid = (versao: string, textos: string[]) => ANDROID[versao] ?? textos.slice(0, 3);
export const resumoPc = (versao: string, textos: string[]) => PC[versao] ?? textos.slice(0, 3);
