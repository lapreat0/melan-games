export interface Ficha { id: string; nome: string; arte: string; cor: string; tempo: string; min: number; chama: string; regras: string[]; op?: { k: string; l: [any, string][] }[] }
export const FICHAS: Ficha[] = [
  { id: 'rolha', nome: 'Guerra de Rolha', arte: 'j_rolha', cor: '#ffc22e', tempo: '3 min', min: 2, chama: 'Mire pela câmera e acerte os amigos.',
    regras: ['Antes de começar, aponte a câmera para cada pessoa e registre a camisa dela. É assim que o jogo sabe quem levou a rolhada.', 'Camisas de cores bem diferentes funcionam melhor. O casal pode usar a mesma cor.', 'Acabou a vida? Fica 8 segundos fora e volta. Acende a luz e cuidado com a escada.'],
    op: [{ k: 'modo', l: [['casais', 'Casal contra casal'], ['todos', 'Cada um por si']] }, { k: 'min', l: [[2, '2 min'], [3, '3 min'], [5, '5 min']] }] },
  { id: 'impostor', nome: 'Impostor', arte: 'j_impostor', cor: '#ff5a5f', tempo: '4 min', min: 3, chama: 'Todos sabem a palavra. Menos um.',
    regras: ['Cada um diz em voz alta uma palavra que tenha a ver com a secreta. São duas voltas.', 'O impostor não sabe a palavra e precisa disfarçar.', 'Depois do debate, todos votam. Se o impostor for pego, ainda pode virar o jogo adivinhando a palavra.'],
    op: [{ k: 'modo', l: [['normal', 'Impostor sabe que é'], ['cego', 'Ninguém sabe quem é']] }] },
  { id: 'rabisco', nome: 'Rabisco sem Fio', arte: 'j_rabisco', cor: '#7cc6ff', tempo: '6 min', min: 3, chama: 'Telefone sem fio, só que desenhado.',
    regras: ['Você desenha uma frase. O próximo adivinha. O seguinte desenha o palpite, e assim vai.', 'No fim, cada álbum é revelado para todo mundo junto.', 'Curta os melhores desenhos: cada curtida vale ponto para quem fez.'] },
  { id: 'casal', nome: 'Casal Alinhado', arte: 'j_casal', cor: '#ff9ec4', tempo: '4 min', min: 2, chama: 'Vocês se conhecem mesmo?',
    regras: ['Os dois respondem a mesma pergunta ao mesmo tempo, cada um no seu celular.', 'Respostas iguais valem ponto para o casal.', 'Proibido combinar, cochichar ou chutar a canela.'] },
  { id: 'manada', nome: 'Manada', arte: 'j_manada', cor: '#a5d86a', tempo: '5 min', min: 3, chama: 'Pense igual à maioria.',
    regras: ['Escreva a resposta que você acha que mais gente vai dar.', 'Quem estiver no maior grupo ganha 1 ponto.', 'Quem for o único diferente fica com a ovelha negra, que tira 2 pontos no final. Ela só sai quando outro fica sozinho.'],
    op: [{ k: 'curto', l: [[false, '8 perguntas'], [true, '5 perguntas']] }] },
  { id: 'sintonia', nome: 'Sintonia', arte: 'j_sintonia', cor: '#4fd1c0', tempo: '6 min', min: 2, chama: 'Uma dica, um ponteiro, várias teorias.',
    regras: ['Um jogador vê o alvo entre dois extremos, como "frio" e "quente", e dá uma dica.', 'Os outros giram o ponteiro até onde acham que a dica cai.', 'Quanto mais perto, mais pontos. Quem deu a dica ganha a média da turma.'] },
  { id: 'cem', nome: 'De 1 a 100', arte: 'j_cem', cor: '#8b9dff', tempo: '6 min', min: 3, chama: 'Todos contra o jogo.',
    regras: ['Cada um recebe um número secreto de 1 a 100 e um tema.', 'Escreva algo do tema que represente o tamanho do seu número. Não pode falar o número.', 'Juntos, coloquem as dicas em ordem. Ordem perfeita vale 2 pontos para todos; um erro só, 1 ponto.'] },
  { id: 'relampago', nome: 'Relâmpago', arte: 'j_relampago', cor: '#ff8f3d', tempo: '4 min', min: 2, chama: 'Oito provas de segundos.',
    regras: ['Reflexo, memória, mira e dedo rápido, uma prova atrás da outra.', 'Todo mundo joga ao mesmo tempo.', 'Quem somar mais nas provas leva 5 pontos na noite.'],
    op: [{ k: 'curto', l: [[false, '8 provas'], [true, '5 provas']] }] },
];
export const ficha = (id: string) => FICHAS.find(f => f.id === id)!;
