/* Conteúdo dos jogos. Para acrescentar, é só somar itens nas listas. */
export const CATEGORIAS: { nome: string; itens: string[] }[] = [
  { nome: 'Comida', itens: ['Lasanha', 'Pizza', 'Feijoada', 'Churrasco', 'Sushi', 'Coxinha', 'Pastel', 'Estrogonofe'] },
  { nome: 'Sobremesa', itens: ['Brigadeiro', 'Pudim', 'Sorvete', 'Pavê', 'Mousse de maracujá', 'Açaí', 'Rabanada', 'Bolo de cenoura'] },
  { nome: 'Lugares', itens: ['Praia', 'Shopping', 'Aeroporto', 'Hospital', 'Cinema', 'Academia', 'Supermercado', 'Igreja'] },
  { nome: 'Festa de fim de ano', itens: ['Fogos', 'Roupa branca', 'Peru de Natal', 'Amigo secreto', 'Espumante', 'Contagem regressiva', 'Uva-passa', 'Pular sete ondas'] },
  { nome: 'Animais', itens: ['Gato', 'Cachorro', 'Capivara', 'Galinha', 'Cavalo', 'Macaco', 'Pinguim', 'Tubarão'] },
  { nome: 'Profissões', itens: ['Dentista', 'Motorista de aplicativo', 'Professor', 'Garçom', 'Policial', 'Cabeleireiro', 'Médico', 'Influenciador'] },
  { nome: 'Coisas da casa', itens: ['Geladeira', 'Sofá', 'Chuveiro', 'Air fryer', 'Ventilador', 'Vaso sanitário', 'Máquina de lavar', 'Televisão'] },
  { nome: 'Esportes', itens: ['Futebol', 'Vôlei', 'Natação', 'Surfe', 'Boxe', 'Tênis', 'Corrida', 'Beach tennis'] },
  { nome: 'Viagem', itens: ['Mala', 'Passaporte', 'Protetor solar', 'Pedágio', 'Rede', 'Barraca', 'Cadeira de praia', 'Farofa'] },
  { nome: 'Situações', itens: ['Casamento', 'Entrevista de emprego', 'Primeiro encontro', 'Mudança', 'Ressaca', 'Engarrafamento', 'Prova da faculdade', 'Conhecer os sogros'] },
  { nome: 'Personagens', itens: ['Batman', 'Papai Noel', 'Shrek', 'Harry Potter', 'Homem-Aranha', 'Chaves', 'Mônica', 'Drácula'] },
  { nome: 'Bebidas', itens: ['Café', 'Cerveja', 'Caipirinha', 'Água de coco', 'Vinho', 'Refrigerante', 'Chimarrão', 'Suco de laranja'] },
  { nome: 'Coisas de bolso e bolsa', itens: ['Celular', 'Chave', 'Carteira', 'Batom', 'Fone de ouvido', 'Chiclete', 'Guarda-chuva', 'Óculos'] },
  { nome: 'Filmes e séries', itens: ['Titanic', 'O Rei Leão', 'Friends', 'Tropa de Elite', 'Velozes e Furiosos', 'Stranger Things', 'Procurando Nemo', 'Jurassic Park'] },
];

export const DESENHOS = [
  'Capivara de férias', 'Churrasco debaixo de chuva', 'Papai Noel na praia', 'Gato pilotando avião', 'Sogra ninja', 'Tubarão no dentista', 'Pinguim com calor', 'Casamento no espaço',
  'Galinha fazendo academia', 'Dinossauro no elevador', 'Vampiro tomando sol', 'Pizza apaixonada', 'Fantasma com medo', 'Robô de ressaca', 'Vaca na escada rolante', 'Pirata no supermercado',
  'Macaco tocando violão', 'Bebê levantando peso', 'Múmia no banho', 'Sereia andando de bicicleta', 'Elefante no patinete', 'Cachorro dirigindo Uber', 'Sorvete no deserto', 'Zumbi vegetariano',
  'Astronauta pescando', 'Tartaruga atrasada', 'Coelho lutador de boxe', 'Batata no sofá', 'Peixe com guarda-chuva', 'Rei sem calça', 'Polvo cabeleireiro', 'Caracol de Fórmula 1',
  'Girafa no carro pequeno', 'Bruxa passando aspirador', 'Abacaxi de óculos escuros', 'Boneco de neve na sauna', 'Pular sete ondas', 'Briga por controle remoto', 'Soltar fogos no banheiro', 'Unicórnio no trânsito',
  'Formiga carregando geladeira', 'Super-herói lavando louça', 'Aranha tricotando', 'Primeiro encontro desastroso', 'Coruja dormindo na aula', 'Jacaré na piscina de bolinha', 'Leão de bobes no cabelo', 'Amigo secreto ruim',
];

export const ESPECTROS: [string, string][] = [
  ['Presente ruim', 'Presente ótimo'], ['Comida de pobre', 'Comida de rico'], ['Coisa fácil', 'Coisa difícil'], ['Nada romântico', 'Super romântico'], ['Inútil', 'Essencial'], ['Frio', 'Quente'],
  ['Pecado leve', 'Pecado grave'], ['Mico pequeno', 'Mico histórico'], ['Barato', 'Caro'], ['Silencioso', 'Barulhento'], ['Feio', 'Bonito'], ['Coisa de criança', 'Coisa de velho'],
  ['Nada assustador', 'Aterrorizante'], ['Fede', 'Cheira bem'], ['Superestimado', 'Subestimado'], ['Brega', 'Chique'], ['Rápido', 'Demorado'], ['Faz mal', 'Faz bem'],
  ['Mole', 'Duro'], ['Motivo bobo para brigar', 'Motivo justo para terminar'], ['Ninguém conhece', 'Todo mundo conhece'], ['Coisa de segunda-feira', 'Coisa de sábado'], ['Filme ruim', 'Filme bom'], ['Talento inútil', 'Talento incrível'],
  ['Leve', 'Pesado'], ['Relaxante', 'Estressante'], ['Pouco picante', 'Muito picante'], ['Coisa de tia', 'Coisa de adolescente'], ['Seco', 'Molhado'], ['Normal', 'Esquisito'],
  ['Aceitável em público', 'Só em casa'], ['Dá para viver sem', 'Morro sem'], ['Péssimo superpoder', 'Superpoder perfeito'], ['Pequeno', 'Enorme'], ['Triste', 'Hilário'], ['Cedo demais', 'Tarde demais'],
];

export const TEMAS_CEM: [string, string, string][] = [
  ['Coisas para levar a uma ilha deserta', 'inútil', 'salva a vida'], ['Comidas da ceia', 'ninguém toca', 'acaba primeiro'], ['Desculpas para faltar no trabalho', 'não cola', 'infalível'], ['Motivos para terminar', 'bobagem', 'na hora'],
  ['Animais numa briga', 'apanha', 'destrói'], ['Presentes de aniversário', 'devolvo', 'choro de alegria'], ['Dores', 'nem sinto', 'chamo minha mãe'], ['Lugares para passar o Ano-Novo', 'nem pagando', 'sonho'],
  ['Coisas que dão medo', 'dou risada', 'não durmo'], ['Micos em público', 'passa em 1 minuto', 'mudo de cidade'], ['Bebidas numa festa', 'deixo no copo', 'peço outra'], ['Invenções da humanidade', 'tanto faz', 'mudou tudo'],
  ['Coisas que se fala no primeiro encontro', 'foge', 'casa comigo'], ['Superpoderes', 'inútil', 'domino o mundo'], ['Famosos para ter como vizinho', 'me mudo', 'viro amigo'], ['Tarefas de casa', 'faço cantando', 'pago para não fazer'],
  ['Cheiros', 'socorro', 'compraria o perfume'], ['Coisas para comprar com 100 mil', 'desperdício', 'compro hoje'], ['Músicas para abrir a pista', 'esvazia', 'todo mundo grita'], ['Coisas que os casais discutem', 'nem é briga', 'dorme no sofá'],
  ['Profissões no apocalipse zumbi', 'morre no dia 1', 'lidera o grupo'], ['Coisas para achar no bolso', 'decepção', 'ganhei o dia'], ['Filmes para ver de novo', 'nunca mais', 'já vi 20 vezes'], ['Sabores de pizza', 'crime', 'perfeição'],
];

export const MANADA = [
  'Uma fruta', 'Uma cor de carro', 'Algo que sempre some em casa', 'Uma comida de ceia', 'Um animal que dá medo', 'Um sabor de pizza', 'Um super-herói', 'A primeira coisa que você faz ao acordar', 'Um lugar para lua de mel', 'Uma desculpa para chegar atrasado',
  'Um time de futebol', 'Um sabor de sorvete', 'Algo que se leva para a praia', 'Um motivo de briga de casal', 'Uma marca de cerveja', 'Um cantor sertanejo', 'Uma cidade do Nordeste', 'Uma palavra que combina com "réveillon"', 'Um nome de cachorro', 'Uma coisa que tem na geladeira de todo mundo',
  'Um filme que faz chorar', 'Um app que você abre todo dia', 'Um esporte da Olimpíada', 'Um país da Europa', 'Uma promessa de Ano-Novo', 'Um número de 1 a 10', 'Algo redondo', 'Um personagem de desenho animado', 'Um salgado de festa', 'Uma coisa que faz barulho à noite',
  'Uma matéria chata da escola', 'Uma carne de churrasco', 'Um presente genérico', 'Uma coisa que vovó diria', 'Uma profissão que ganha bem', 'Um doce de festa', 'Uma novela', 'Algo que você não empresta', 'Um instrumento musical', 'Uma coisa vermelha',
  'Uma parte do corpo', 'Um eletrodoméstico', 'Uma música que todo mundo sabe cantar', 'Uma peça de roupa', 'Uma coisa que se faz no banheiro além do óbvio', 'Um inseto', 'Uma coisa que acaba rápido', 'Um prato que qualquer um sabe fazer', 'Um famoso brasileiro', 'Um ingrediente do cachorro-quente',
];

/** Os dois do casal respondem quem é. */
export const QUEM_DOS_DOIS = [
  'Quem demora mais para se arrumar?', 'Quem pede desculpa primeiro?', 'Quem ronca mais alto?', 'Quem gasta mais dinheiro com bobagem?', 'Quem deu o primeiro beijo?', 'Quem é mais ciumento?', 'Quem dirige pior?', 'Quem cozinha melhor?', 'Quem dorme no meio do filme?', 'Quem é mais dramático doente?',
  'Quem come a comida do outro?', 'Quem esquece as datas?', 'Quem mandou a primeira mensagem?', 'Quem fala mais alto?', 'Quem é mais bagunceiro?', 'Quem sobreviveria mais tempo no mato?', 'Quem perde a paciência primeiro?', 'Quem é mais grudento?', 'Quem inventa mais programa?', 'Quem cancela mais programa?',
  'Quem rouba a coberta?', 'Quem fica mais tempo no celular?', 'Quem chora mais em filme?', 'Quem falou "eu te amo" primeiro?', 'Quem trapaceia em jogo?', 'Quem fica bêbado primeiro?', 'Quem é o favorito da sogra?', 'Quem tem mais medo de barata?', 'Quem é mais teimoso?', 'Quem conta melhor as histórias?',
  'Quem ganharia uma guerra de travesseiro?', 'Quem toma o banho mais demorado?', 'Quem faria uma tatuagem por impulso?', 'Quem se perde mesmo com GPS?', 'Quem acorda de mau humor?', 'Quem deixa a louça na pia?',
];
/** {x} é a pessoa da vez; ela responde a verdade e o par tenta adivinhar. */
export const DO_PAR: [string, string[]][] = [
  ['Num dia livre, {x} prefere…', ['Dormir', 'Praia ou piscina', 'Bar com amigos', 'Maratonar série']], ['O que mais irrita {x}?', ['Barulho mastigando', 'Atraso', 'Bagunça', 'Ser interrompido']], ['Se ganhasse na loteria, {x} primeiro…', ['Viajava', 'Comprava casa', 'Largava o emprego', 'Não contava para ninguém']],
  ['Que presente {x} quer de verdade?', ['Viagem', 'Tecnologia', 'Roupa', 'Dinheiro na mão']], ['Numa festa, {x} está…', ['Dançando', 'Na comida', 'Conversando num canto', 'Querendo ir embora']], ['O maior medo de {x}?', ['Altura', 'Bicho', 'Escuro', 'Falar em público']],
  ['{x} num apocalipse zumbi…', ['Lidera', 'Se esconde', 'Morre primeiro', 'Vira zumbi de propósito']], ['Que superpoder {x} escolheria?', ['Voar', 'Ler mentes', 'Ficar invisível', 'Parar o tempo']], ['O café da manhã ideal de {x}?', ['Pão na chapa', 'Tapioca ou ovo', 'Doce', 'Só café e olhe lá']],
  ['Depois de uma briga, {x}…', ['Quer resolver na hora', 'Fica em silêncio', 'Faz piada', 'Dorme e esquece']], ['O gasto que {x} esconde?', ['Comida', 'Roupa', 'Jogo ou eletrônico', 'Não esconde nada']], ['A promessa de Ano-Novo que {x} vai quebrar?', ['Academia', 'Dieta', 'Economizar', 'Menos celular']],
  ['Em uma viagem, {x} é…', ['Quem planeja tudo', 'Quem só aparece', 'Quem fotografa', 'Quem reclama']], ['O que {x} notou primeiro em você?', ['Sorriso', 'Olhos', 'Corpo', 'O papo']], ['Qual destes {x} levaria para a ilha?', ['Celular', 'Você', 'Comida', 'O pet']],
  ['Numa viagem de carro, {x}…', ['É DJ', 'Dorme', 'Reclama da direção', 'Come tudo']],
];

/** Categorias da Bomba: resposta rápida, em voz alta */
export const BOMBA = [
  'Frutas', 'Marcas de carro', 'Coisas que têm na cozinha', 'Times de futebol', 'Capitais do Brasil', 'Animais de fazenda', 'Sabores de pizza', 'Cantores sertanejos', 'Coisas geladas', 'Coisas que se leva para a praia',
  'Super-heróis', 'Países da América', 'Coisas verdes', 'Nomes com a letra M', 'Partes do corpo', 'Filmes da Disney', 'Profissões', 'Bebidas', 'Coisas que fazem barulho', 'Motivos de briga de casal',
  'Doces brasileiros', 'Coisas que voam', 'Marcas de roupa', 'Coisas para fazer no réveillon', 'Aplicativos de celular', 'Comidas de churrasco', 'Personagens da Turma da Mônica', 'Coisas que você acha no banheiro', 'Esportes', 'Instrumentos musicais',
  'Músicas de Ano-Novo ou Carnaval', 'Coisas que fedem', 'Palavras que terminam em ÃO', 'Coisas redondas', 'Desculpas para chegar atrasado', 'Novelas', 'Séries', 'Coisas que custam mais de mil reais', 'Praias do Brasil', 'Coisas que se pede por delivery',
];
export const STOP_CATS = ['Nome de pessoa', 'Animal', 'Comida ou bebida', 'Cidade, estado ou país', 'Objeto', 'Profissão', 'Filme, série ou novela', 'Famoso', 'Marca', 'Minha sogra é…', 'Tem na praia', 'Motivo para terminar', 'Presente ruim', 'Parte do corpo', 'Cor', 'Desculpa para faltar', 'Palavrão leve ou xingamento fofo', 'Fruta ou legume'];
export const STOP_LETRAS = [...'AABBCCDEFGIJLMMNOPPRSSTTV'];
/** Na Testa: fáceis de descrever e de imitar */
export const TESTA = [
  'Tubarão', 'Pinguim', 'Papai Noel', 'Garçom', 'Bebê', 'Goleiro', 'Zumbi', 'Macaco', 'Noiva', 'Dentista', 'Fogos de artifício', 'Andar de bicicleta', 'Escovar os dentes', 'Tirar selfie', 'Churrasqueiro', 'Lutador de boxe', 'Bailarina', 'Motoboy', 'Galinha', 'Elefante',
  'Violão', 'Bateria', 'Surfista', 'Pescador', 'Pular corda', 'Trocar fralda', 'Espirro', 'Ressaca', 'Karaokê', 'Vampiro', 'Robô', 'Cobra', 'Canguru', 'Astronauta', 'Pilotar moto', 'Passar aspirador', 'Assistir filme triste', 'Fazer brigadeiro', 'Abrir espumante', 'Pular sete ondas',
  'Limpar o vidro', 'Montanha-russa', 'Academia', 'Barata', 'Mosquito', 'Sereia', 'Caranguejo', 'Mágico', 'Carteiro', 'Múmia', 'Tênis de mesa', 'Fazer a barba', 'Passar maquiagem', 'Perder a chave', 'Pegar ônibus cheio', 'Pisar no Lego', 'Banho gelado', 'Empinar pipa', 'Capoeira', 'Frevo',
  'Air fryer', 'Ventilador', 'Selva', 'Piscina', 'Controle remoto', 'Guarda-chuva', 'Pizza', 'Miojo', 'Pipoca', 'Sorvete derretendo', 'Homem-Aranha', 'Batman', 'Harry Potter', 'Shrek', 'Titanic', 'Rei Leão', 'Chaves', 'Pica-Pau', 'Mônica', 'King Kong',
  'Pênalti', 'Cambalhota', 'Massagem', 'Pedido de casamento', 'Contagem regressiva', 'Amigo secreto', 'Uva-passa', 'Dormir de conchinha', 'Rede', 'Picanha',
];
/** Narração do Cidade Dorme. {v} é a vítima. */
export const NARRA = {
  noite: ['A cidade dorme. Alguém, nem tanto.', 'Mais uma noite silenciosa. Silenciosa demais.', 'As luzes se apagam. Escolham em segredo.', 'A lua subiu e o vento parou. Tem gente acordada nessa casa.'],
  morte: ['{v} saiu para pegar um copo d’água e nunca mais voltou.', 'Encontraram {v} abraçado com o último pedaço de pavê. Foi o pavê errado.', '{v} ouviu um barulho no quintal e resolveu ir ver sozinho. Clássico.', 'Acharam só os chinelos de {v} na beira da piscina.', '{v} disse "já volto" ontem à noite. Não voltou.', 'O karaokê ficou mudo no meio da música de {v}. Para sempre.'],
  salvo: ['Alguém tentou, mas o anjo estava de plantão. Todo mundo acordou vivo.', 'Teve grito, teve correria, e não teve vítima. Agradeçam ao anjo.', 'O assassino errou a porta. Ou alguém trancou por dentro.'],
  nada: ['Por incrível que pareça, ninguém morreu. O assassino pegou no sono.'],
};
/** Caçada: [o que gritar, classe que a IA conhece]. Só coisas seguras de procurar correndo. */
export const CACA: [string, string][] = [
  ['uma garrafa', 'bottle'], ['um copo ou caneca', 'cup'], ['uma banana', 'banana'], ['uma cadeira', 'chair'], ['um sofá', 'couch'], ['uma planta em vaso', 'potted plant'], ['uma cama', 'bed'], ['um vaso sanitário', 'toilet'],
  ['uma televisão', 'tv'], ['um controle remoto', 'remote'], ['o celular de outra pessoa', 'cell phone'], ['um micro-ondas', 'microwave'], ['uma pia', 'sink'], ['uma geladeira', 'refrigerator'], ['um livro', 'book'], ['um relógio de parede', 'clock'],
  ['uma mochila', 'backpack'], ['um guarda-chuva', 'umbrella'], ['uma bolsa', 'handbag'], ['uma bola', 'sports ball'], ['uma tigela', 'bowl'], ['uma laranja', 'orange'], ['uma colher', 'spoon'], ['um notebook', 'laptop'], ['uma mala', 'suitcase'], ['uma escova de dentes', 'toothbrush'],
];
/** estes a IA não conhece: a turma julga pela foto */
export const CACA_LIVRE: [string, string][] = [
  ['algo mais velho que você', ''], ['a coisa mais feia da casa', ''], ['algo que começa com P', ''], ['algo que não deveria estar onde está', ''], ['alguém fazendo careta', ''], ['algo que daria um péssimo presente', ''], ['um pé esquerdo', ''], ['algo totalmente redondo', ''], ['algo que cabe na boca, mas não deveria', ''], ['a prova de que alguém é bagunceiro', ''],
];
