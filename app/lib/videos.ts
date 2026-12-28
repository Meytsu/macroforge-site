// Os vídeos do YouTube mostrados na página inicial e em /videos. Vídeo novo: acrescente no TOPO.
export type Video = { id: string; titulo: string; resumo: string };

export const VIDEOS: Video[] = [
  { id: "CBnf9NrIAz4", titulo: "Apresentação", resumo: "Conheça o MacroForge e o que ele faz." },
  { id: "b3PY_MQbxY4", titulo: "Seu primeiro macro", resumo: "Aprenda a criar um macro do zero." },
];
