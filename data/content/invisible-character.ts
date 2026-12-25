import type { ContentBlock, FaqItem } from '@/types/content';

export const invisibleCharacterIntro =
  'Copie um caractere invisível com um toque e cole no Fortnite, Free Fire, Discord e outros. Se o jogo recusar, há 20 opções para tentar.';

export const invisibleCharacterContentBlocks: ContentBlock[] = [
  {
    title: 'Como usar o caractere invisível no Fortnite e em outros jogos',
    paragraphs: [
      'Escolha o jogo ou a rede social e toque em copiar. Depois cole no campo de nome. Para usar com um nickname, digite o nome e escolha onde o invisível fica: antes, depois, no meio, dos dois lados ou sozinho.',
      'Cada jogo ou rede social valida nomes de um jeito, e o resultado pode mudar por região, versão do app e tipo de conta. Por isso a ferramenta oferece combinações de 2, 3 ou 4 caracteres Unicode, além dos caracteres avulsos.',
    ],
  },
  {
    title: 'As 20 opções para copiar',
    paragraphs: [
      'São 7 combinações e 13 caracteres avulsos. A opção recomendada para a plataforma aparece primeiro. Se ela for recusada, toque em outra da lista: ela é copiada na hora e passa a valer também para o seu nickname.',
      'Exemplo: para o Free Fire, o padrão recomendado é o "Hangul x2", que repete duas vezes o caractere U+3164. Com o nome "Ana" e a posição "depois", o resultado é "Ana" seguido desses dois caracteres, que não aparecem na tela. O campo de repetições aumenta essa sequência quando o jogo pede um nome mais longo.',
    ],
    list: [
      'Copiar só o invisível, para testes rápidos.',
      'Gerar o nickname com o invisível antes, depois, entre as letras ou em volta.',
      'Copiar outra das 20 opções quando a primeira for recusada.',
      'Ver a sequência Unicode do resultado antes de colar.',
    ],
  },
  {
    title: 'Caracteres incluídos, detector e removedor',
    paragraphs: [
      'A lista tem 13 caracteres. Sete são invisíveis de verdade: U+3164 (Hangul Filler), U+2800 (Braille Blank), U+200B, U+200C, U+200D, U+2060 e U+FEFF. Os outros seis são espaços especiais, como o espaço sem quebra (U+00A0), que ocupam largura e podem ser filtrados com mais facilidade.',
      'O detector permite colar um nickname para ver quantos caracteres invisíveis ele tem, em que posição estão, qual é o ponto Unicode de cada um e qual seria a versão limpa. Caracteres invisíveis fora da lista aparecem como "não catalogado".',
    ],
  },
  {
    title: 'Limites e privacidade',
    paragraphs: [
      'Nenhum padrão garante aprovação. As plataformas mudam filtros com atualizações, alguns jogos removem ou normalizam caracteres invisíveis, e o nome pode aparecer em branco ou diferente conforme a fonte. As indicações de compatibilidade da ferramenta são orientações de teste, não garantias: valide no campo de nome real antes de confirmar.',
      'A geração e a detecção acontecem no seu navegador. O texto digitado ou colado não é enviado para um servidor nem salvo pela ferramenta. Use nomes invisíveis com bom senso e respeite as regras de cada plataforma.',
    ],
  },
];

export const invisibleCharacterFaq: FaqItem[] = [
  {
    question: 'Qual caractere invisível funciona melhor no Fortnite?',
    answer:
      'Não existe garantia fixa. Combinações com Hangul Filler (U+3164), Braille Blank (U+2800) e zero-width são boas primeiras opções. Teste as combinações de 2 a 4 caracteres e confira no campo de nome do jogo.',
  },
  {
    question: 'O primeiro caractere foi recusado. O que faço?',
    answer:
      'Toque em outra opção da lista, que copia na hora, ou mude a posição do invisível no nickname. As combinações de 2 a 4 caracteres costumam ser as próximas a testar.',
  },
  {
    question: 'Free Fire, COD Mobile, Fortnite e Discord aceitam nome invisível?',
    answer:
      'Podem aceitar em alguns casos, mas isso depende da validação atual de cada plataforma, da região e da conta. Por isso a ferramenta oferece 20 opções para você testar.',
  },
  {
    question: 'Como saber se meu texto tem caractere invisível?',
    answer:
      'Cole o texto no detector da página. Ele lista cada caractere invisível encontrado, com posição e ponto Unicode, e mostra o texto limpo para copiar.',
  },
  {
    question: 'Os dados são enviados para servidor?',
    answer:
      'Não. A geração e a detecção acontecem no seu navegador, e a ferramenta não salva o que você digita.',
  },
];
