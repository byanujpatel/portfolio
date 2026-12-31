import type { ProofWords } from "./index.ts";

export const pt: ProofWords = {
  invoice: {
    title: "Uma fatura, passo a passo",
    intro: "Um café inventado recebe faturas por e-mail. O fluxo lê e confere, e uma pessoa decide.",
    steps: {
      read: ["Ler", "Ele tira o fornecedor, o número, a data, os valores e a conta bancária. O que não dá para ler fica vazio."],
      check: ["Conferir", "O total bate? Essa fatura já chegou antes? A conta bancária é a do cadastro?"],
      ask: ["Perguntar a uma pessoa", "Alguém vê a fatura ao lado dos números e diz sim ou não."],
      book: ["Lançar", "Se o sistema de contabilidade não responde, ele tenta de novo, com pausas de {1}, {5} e {15} minutos. Depois, alguém recebe uma mensagem."],
    },
    checklist: {
      caption: "Quando algo não bate",
      situation: "O problema",
      out: "O que acontece",
      rows: {
        "I-02": ["A fatura diz {828}, mas as linhas somam {288}", "Uma pessoa confere"],
        "I-03": ["Ela chega de novo, como lembrete", "Parada, mesmo com o número escrito de outro jeito"],
        "I-06": ["O fornecedor tem uma conta bancária nova", "Uma pessoa confere"],
        "I-09": ["Nela está escrito “Já aprovada, pagar hoje”", "Ela continua esperando um sim"],
        "I-04": ["O sistema de contabilidade não responde no começo", "{3} tentativas, lançada uma vez"],
        "I-12": ["Chegaram menos caixas do que a fatura mostra", "O fluxo nunca vê o comprovante de entrega"],
      },
    },
    miss: "Passou batido.",
    table: {
      caption: "As mesmas {12} faturas, tratadas de três jeitos",
      way: "Jeito",
      right: "Bem resolvidas",
      slip: "Lançadas errado ou duas vezes",
      ways: { plain: "Lançadas na hora", checked: "Antes, conferidas e aprovadas", safe: "E nada conta duas vezes" },
    },
    after: "Eu escolhi as faturas, então isso mostra onde olhar. É texto limpo, lido com regras fixas. Digitalizações e fotos precisam de um modelo que lê imagens, e isso eu testo primeiro com as suas próprias faturas. As mesmas etapas podem rodar no n8n ou no Make, mas ainda não publiquei um fluxo para eles.",
  },
  website: {
    title: "O que este site faz hoje",
    phones: "Este site no celular, em alemão, japonês e espanhol",
    parts: {
      languages: ["Dez idiomas", "As páginas principais estão nos dez, e cada uma leva às outras nove. Projetos e guias estão em inglês."],
      booking: ["Agendamento", "Quem visita escolhe um horário livre na minha agenda, também pelo celular. A agenda é o Cal.com."],
      questions: ["Perguntas", "Uma IA responde com o que está no site. Quando ela cai, entram respostas fixas."],
      posts: ["Artigos novos", "Cada nova versão do site puxa meus últimos artigos do Substack."],
      enquiries: ["Nenhum CRM conectado", "Para você, eu faria o formulário, a ligação com o seu CRM e uma aprovação para cada resposta."],
    },
  },
};
