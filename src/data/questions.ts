import type { Question } from './types'

type Seed = Omit<Question, 'id' | 'moduleId' | 'difficulty'>
const build = (moduleId: string, seeds: Seed[]): Question[] => seeds.map((item, index) => ({
  ...item, id: `${moduleId}-q${String(index + 1).padStart(2, '0')}`, moduleId,
  difficulty: index < 5 ? 'Fácil' : index < 11 ? 'Médio' : 'Difícil',
}))
const c = (stem:string, choices:string[], answer:string, explanation:string, steps?:string[]):Seed => ({kind:'choice',stem,choices,answer,explanation,steps})
const t = (stem:string, answer:'Verdadeiro'|'Falso', explanation:string):Seed => ({kind:'truefalse',stem,choices:['Verdadeiro','Falso'],answer,explanation})
const f = (stem:string, answer:string, explanation:string, steps?:string[]):Seed => ({kind:'fill',stem,answer,explanation,steps})
const x = (stem:string, answer:string, explanation:string, steps?:string[]):Seed => ({kind:'text',stem,answer,explanation,steps})

export const questions: Question[] = [
  ...build('port-prosa',[
    c('Qual alternativa diferencia corretamente prosa e poesia?',['Prosa organiza-se em frases e parágrafos; poesia privilegia ritmo e imagens, podendo ou não usar versos.','Prosa é sempre realista; poesia é sempre romântica.','Prosa só aparece em romances; poesia só em poemas narrativos.','Romance é forma de verso e novela é forma de prosa.'],'Prosa organiza-se em frases e parágrafos; poesia privilegia ritmo e imagens, podendo ou não usar versos.','Prosa e poesia são formas de organização; romance e novela são gêneros narrativos.'),
    c('No Romantismo, a idealização significa:',['Apresentar a personagem sem sentimentos.','Ampliar certas qualidades para construir uma figura modelar.','Reproduzir cada detalhe da realidade de modo documental.','Eliminar a presença do indivíduo.'],'Ampliar certas qualidades para construir uma figura modelar.','Idealização seleciona e amplia atributos; pode atingir o herói, o amor, a pátria ou a natureza.'),
    c('A prosa romântica brasileira relaciona-se à construção nacional principalmente porque:',['Abandona paisagens e personagens locais.','Busca símbolos, histórias e ambientes que representem o país.','Trata apenas de acontecimentos europeus.','Recusa leitores urbanos.'],'Busca símbolos, histórias e ambientes que representem o país.','Nacionalismo e identidade ajudam a explicar a representação de paisagens, passado e personagens locais.'),
    c('Um indígena idealizado como herói nacional aponta sobretudo para o romance:',['Urbano.','Regionalista.','Indianista.','Histórico.'],'Indianista.','A construção do indígena como símbolo de origem nacional é marca do indianismo.'),
    c('Uma narrativa sobre bailes, namoro e casamento condicionado por patrimônio familiar tende a ser:',['Urbana ou de costumes.','Indianista.','Gótica.','Histórica necessariamente.'],'Urbana ou de costumes.','Costumes da burguesia, relações amorosas e interesses financeiros são foco do romance urbano.'),
    c('Paisagem e práticas de uma região interiorana organizam a narrativa. A modalidade mais provável é:',['Histórica.','Regionalista.','Indianista sempre.','Urbana.'],'Regionalista.','O regionalismo representa ambientes do interior e especificidades culturais e geográficas.'),
    c('Qual obra se associa ao romance indianista de José de Alencar?',['A Moreninha.','O Guarani.','Amor de Perdição.','As Pupilas do Senhor Reitor.'],'O Guarani.','O Guarani, Iracema e Ubirajara são exemplos indianistas de Alencar.'),
    c('Qual par é associado à prosa urbana/de costumes nos conteúdos estudados?',['Macedo — A Moreninha; Alencar — Senhora.','Herculano — Iracema; Garrett — A Escrava Isaura.','Taunay — A Moreninha; Dinis — O Cabeleira.','Azevedo — Senhora; Camilo — O Guarani.'],'Macedo — A Moreninha; Alencar — Senhora.','Joaquim Manuel de Macedo escreveu A Moreninha; Senhora é de José de Alencar.'),
    c('Memórias de um Sargento de Milícias foi escrito por:',['José de Alencar.','Manuel Antônio de Almeida.','Visconde de Taunay.','Franklin Távora.'],'Manuel Antônio de Almeida.','A obra é referência da prosa urbana/de costumes.'),
    c('Qual associação é correta para a prosa regionalista?',['Taunay — Inocência.','Macedo — O Sertanejo.','Garrett — O Cabeleira.','Herculano — A Moreninha.'],'Taunay — Inocência.','Visconde de Taunay escreveu Inocência; O Sertanejo é de Alencar e O Cabeleira, de Franklin Távora.'),
    c('O romance histórico se distingue principalmente por:',['Ter obrigatoriamente narrador em primeira pessoa.','Reconstruir um passado e articular contextos históricos e sociais.','Ter sempre uma cidade como cenário.','Apresentar somente personagens indígenas.'],'Reconstruir um passado e articular contextos históricos e sociais.','O foco está na recriação do passado e de seu contexto, não apenas na localização.'),
    c('Viagens da Minha Terra, de Almeida Garrett, combina:',['Impressões de viagem e narrativa amorosa, com reflexão sobre Portugal.','Apenas episódios de terror em uma taverna.','A história do indígena Peri.','Uma descrição documental de uma guerra colonial.'],'Impressões de viagem e narrativa amorosa, com reflexão sobre Portugal.','Os slides destacam dois níveis narrativos e simbolismo político.'),
    c('Eurico, o Presbítero associa-se a Alexandre Herculano e à:',['Reconstrução do passado português.','Comédia urbana de costumes.','Poesia de exílio brasileira.','Prosa regionalista do sertão.'],'Reconstrução do passado português.','Herculano retoma o passado histórico como base de identidade nacional.'),
    c('Amor de Perdição, de Camilo Castelo Branco, caracteriza-se por:',['Tragédia passional atravessada por impedimentos sociais.','Narrativa sobre a origem do povo indígena.','Manual científico de costumes rurais.','Relato de viagem sem conflito amoroso.'],'Tragédia passional atravessada por impedimentos sociais.','A novela intensifica a paixão e o sofrimento de jovens amantes.'),
    c('Em uma narrativa, a voz que conta os acontecimentos é:',['O enredo.','O narrador.','O espaço.','O clímax.'],'O narrador.','Narrador é a voz narrativa; não deve ser confundido automaticamente com o autor.')
  ]),
  ...build('port-preposicao',[
    c('Em “A turma confia em argumentos sólidos”, qual palavra é termo regente?',['A turma.','Confia.','Em.','Argumentos sólidos.'],'Confia.','O verbo confiar orienta a ligação e pede o complemento introduzido por em.'),
    c('Qual é uma preposição essencial?',['Durante.','Conforme.','Entre.','Salvo.'],'Entre.','Entre integra a lista tradicional de preposições essenciais.'),
    c('Qual palavra pode funcionar como preposição acidental em “Segundo o regulamento, a inscrição termina hoje”?',['Segundo.','Hoje.','Inscrição.','Termina.'],'Segundo.','Segundo introduz a referência normativa e exerce função prepositiva.'),
    c('Em “Tremeu de medo”, “de” indica:',['Posse.','Causa.','Lugar.','Instrumento.'],'Causa.','O medo explica por que a pessoa tremeu.'),
    c('Em “Cortou o papel com a tesoura”, “com a tesoura” indica:',['Companhia.','Instrumento.','Assunto.','Origem.'],'Instrumento.','A tesoura é o recurso usado para cortar.'),
    c('Qual é uma locução prepositiva de finalidade?',['Por causa de.','A fim de.','Em vez de.','A respeito de.'],'A fim de.','A fim de introduz um propósito ou objetivo.'),
    c('A forma “do” resulta de:',['a + o.','de + o.','em + o.','por + o.'],'de + o.','Do é contração de de com o.'),
    c('Qual forma é classificada tradicionalmente como combinação de a + onde?',['Aonde.','Donde.','Naonde.','Pelo.'],'Aonde.','Aonde combina a preposição a com onde e costuma indicar movimento em direção a um destino.'),
    c('No sentido de “ver”, a construção normativa é:',['Assistir o filme.','Assistir ao filme.','Assistir do filme.','Assistir para o filme.'],'Assistir ao filme.','Assistir, no sentido de ver, rege a; a + o = ao.'),
    c('No sentido de “inalar”, a forma adequada é:',['Aspirar ao perfume.','Aspirar o perfume.','Aspirar pelo perfume.','Aspirar do perfume.'],'Aspirar o perfume.','Aspirar = inalar é transitivo direto; aspirar = desejar rege a.'),
    c('“Necessidade ___ apoio” completa-se, na regência nominal padrão, com:',['de.','por.','em.','sob.'],'de.','O nome necessidade rege a preposição de.'),
    c('Em “Vi o aluno com o binóculo”, a ambiguidade pode ser explicada porque:',['A preposição deixa de ser invariável.','A expressão pode indicar instrumento ou caracterizar o aluno.','Toda frase com com é incorreta.','Binóculo é uma conjunção.'],'A expressão pode indicar instrumento ou caracterizar o aluno.','A ligação pode ser com o verbo ver (instrumento) ou com aluno (companhia/posse circunstancial).'),
    c('Em “Estudou para o exame”, a preposição para indica principalmente:',['Finalidade.','Posse.','Causa.','Origem.'],'Finalidade.','A expressão delimita o objetivo do estudo.'),
    t('“Com” sempre expressa companhia.','Falso','Em “cortou com a tesoura” indica instrumento; em “com disciplina”, modo.'),
    c('Em “A candidata aspirava ao cargo, obedecia às regras e assistiu ao filme”, as preposições foram escolhidas por:',['Rima entre palavras.','Regência e sentido de cada verbo.','Concordância nominal.','Número de sílabas.'],'Regência e sentido de cada verbo.','Aspirar (desejar), obedecer e assistir (ver) regem a; artigos formam ao e às.')
  ]),
  ...build('port-conjuncao',[
    c('Em “Leu e anotou”, a conjunção expressa:',['Adição.','Oposição.','Condição.','Causa.'],'Adição.','E conecta ações somadas.'),
    c('“Estudou, mas não revisou.” Mas é:',['Coordenativa adversativa.','Subordinativa causal.','Coordenativa conclusiva.','Subordinativa temporal.'],'Coordenativa adversativa.','Mas coordena orações independentes e marca contraste.'),
    c('Qual conectivo costuma introduzir alternância?',['Portanto.','Ou...ou.','Embora.','Visto que.'],'Ou...ou.','Ou...ou apresenta escolha ou alternância.'),
    c('Em “Os dados coincidem; portanto, a hipótese se fortalece”, portanto indica:',['Conclusão.','Concessão.','Finalidade.','Tempo.'],'Conclusão.','A segunda ideia é apresentada como conclusão inferida das anteriores.'),
    c('“Feche a janela, porque está frio.” Porque tem valor:',['Explicativo.','Temporal.','Comparativo.','Alternativo.'],'Explicativo.','A segunda oração justifica a ordem dada.'),
    c('Em “Embora cansada, continuou”, a oração inicial expressa:',['Concessão.','Conclusão.','Adição.','Conformidade.'],'Concessão.','O cansaço poderia impedir a ação, mas não a impede.'),
    c('“Se houver revisão, o texto ficará mais claro.” Se introduz:',['Condição.','Causa certa.','Consequência.','Comparação.'],'Condição.','A revisão é condição para o resultado indicado.'),
    c('“Quando chegou, avisou.” Quando indica:',['Tempo.','Finalidade.','Concessão.','Conclusão.'],'Tempo.','A oração situa no tempo o ato de avisar.'),
    c('Em “Estudo para que compreenda o conteúdo”, a subordinada expressa:',['Finalidade.','Causa.','Conformidade.','Concessão.'],'Finalidade.','A compreensão é o objetivo do estudo.'),
    c('Em “Como choveu, ficamos em casa”, como tem valor:',['Causal.','Comparativo.','Conclusivo.','Alternativo.'],'Causal.','A chuva é o motivo para ficar em casa.'),
    c('Qual opção apresenta uma conjunção integrante?',['Espero que você volte.','Volte, porque está tarde.','Canta como a mãe.','Embora chova, sairemos.'],'Espero que você volte.','Que introduz oração substantiva que completa o sentido de espero.'),
    c('Qual par expressa proporção?',['À medida que estuda, melhora.','Estudou, mas cansou.','Como choveu, ficou.','Ou lê ou escreve.'],'À medida que estuda, melhora.','À medida que conecta mudanças proporcionais.'),
    c('Qual período apresenta uma subordinada concessiva?',['Embora o prazo fosse curto, revisou o texto.','Revisou o texto, portanto melhorou.','Revisou e enviou.','Ou revisa ou envia.'],'Embora o prazo fosse curto, revisou o texto.','Embora introduz uma circunstância contrária à expectativa, sem impedir a ação principal.'),
    t('“Mas” introduz uma oração subordinada porque marca contraste.','Falso','Mas é coordenativa adversativa e liga orações sintaticamente independentes.'),
    c('Trocar “mas” por “portanto” tende a substituir:',['Contraste por conclusão.','Tempo por finalidade.','Causa por condição.','Adição por comparação.'],'Contraste por conclusão.','Mas marca contraste; portanto apresenta uma conclusão ou consequência inferida.')
  ]),
  ...build('port-interjeicao',[
    c('A função mais característica da interjeição é:',['Ligar um verbo ao complemento.','Expressar reação, emoção ou vontade.','Marcar tempo entre orações.','Indicar gênero de um substantivo.'],'Expressar reação, emoção ou vontade.','Interjeições comunicam emoções, reações, manifestações de vontade ou chamados.'),
    c('“Oba!” costuma expressar:',['Alegria.','Dor.','Advertência.','Repulsa.'],'Alegria.','Oba e viva são interjeições comuns de alegria.'),
    c('“Ai!” após bater o dedo tende a expressar:',['Dor.','Saudação.','Aplauso.','Silêncio.'],'Dor.','A situação indica uma reação de dor.'),
    c('“Socorro!” em uma situação de perigo funciona como:',['Pedido de ajuda e manifestação de medo.','Despedida.','Aplauso.','Conformidade.'],'Pedido de ajuda e manifestação de medo.','A interjeição comunica uma reação e também a intenção de pedir ajuda.'),
    c('Qual expressão é locução interjetiva?',['Puxa vida!','Contra.','Embora.','Durante.'],'Puxa vida!','A expressão completa funciona como reação; não é uma preposição.'),
    c('“Ei!” pode ser classificada como interjeição de:',['Chamamento.','Causa.','Conclusão.','Posse.'],'Chamamento.','Ei costuma chamar a atenção de alguém.'),
    c('“Cuidado!” em um aviso expressa principalmente:',['Advertência.','Alívio.','Despedida.','Comparação.'],'Advertência.','A palavra alerta o interlocutor para um risco.'),
    c('“Eca!” costuma expressar:',['Repulsa.','Desejo.','Saudação.','Conclusão.'],'Repulsa.','Eca comunica aversão ou repulsa.'),
    c('“Bravo!” ao final de uma apresentação indica:',['Aplauso.','Medo.','Dor.','Silêncio.'],'Aplauso.','Bravo é uma manifestação de aprovação e aplauso.'),
    c('A palavra “Psiu!” pode significar:',['Chamamento ou pedido de silêncio, conforme o contexto.','Sempre alegria.','Sempre despedida.','Causa em oração subordinada.'],'Chamamento ou pedido de silêncio, conforme o contexto.','Uma forma interjetiva pode ter mais de uma intenção comunicativa.'),
    c('“Tomara!” expressa geralmente:',['Desejo.','Dor.','Repulsa.','Advertência.'],'Desejo.','Tomara e oxalá manifestam desejo.'),
    c('“Nossa!” diante de uma apresentação admirável pode expressar:',['Admiração ou surpresa.','Regência nominal.','Finalidade.','Instrumento.'],'Admiração ou surpresa.','O contexto e a entonação distinguem admiração, espanto e desaprovação.'),
    c('Qual alternativa contém uma despedida?',['Adeus!','Olá!','Ufa!','Ui!'],'Adeus!','Adeus e tchau são formas de despedida.'),
    t('Interjeições têm independência sintática frequente e são invariáveis.','Verdadeiro','Elas formam enunciados expressivos e não variam em gênero ou número.'),
    c('Na sequência “A turma confia em argumentos, mas discorda. Ufa!”, qual item é interjeição?',['Em.','Mas.','Ufa.','Argumentos.'],'Ufa.','Em é preposição; mas é conjunção; ufa expressa alívio como enunciado independente.')
  ]),
  ...build('quim-arrhenius',[
    c('Uma solução conduz corrente elétrica principalmente porque contém:',['Íons móveis.','Moléculas de açúcar sem carga.','Somente átomos neutros.','Vapor de água.'],'Íons móveis.','Cargas que podem migrar transportam corrente na solução.'),
    c('Qual é um não eletrólito típico em água?',['NaCl.','HCl.','Açúcar molecular.','NaOH.'],'Açúcar molecular.','Açúcar dissolve sem formar quantidade significativa de íons.'),
    c('Na dissociação de NaCl, os íons:',['São formados pela quebra de moléculas covalentes.','Já existiam no composto iônico e se separam.','Desaparecem ao entrar em água.','Têm todos carga positiva.'],'Já existiam no composto iônico e se separam.','Dissociação libera íons preexistentes do retículo iônico.'),
    c('A ionização de HCl em água forma, na representação completa:',['H₃O⁺ e Cl⁻.','H₂ e Cl₂.','H⁺ e O²⁻.','Na⁺ e Cl⁻.'],'H₃O⁺ e Cl⁻.','O próton é transferido à água, formando hidrônio.'),
    c('Qual é o NOX de O em OF₂?',['−2.','−1.','+2.','0.'],'+2.','F é −1; dois F totalizam −2, então O deve ser +2 para neutralidade.'),
    c('Qual NOX é atribuído a elemento em substância simples?',['+1.','−1.','0.','Depende do índice.'],'0.','Elementos em substâncias simples têm NOX zero.'),
    c('Qual é o NOX do H em NaH?',['+1.','−1.','0.','+2.'],'−1.','Em hidretos metálicos, H é −1.'),
    c('Em um composto neutro, a soma dos NOX é:',['−1.','Igual ao maior índice.','0.','+1.'],'0.','A carga total de uma espécie neutra é zero.'),
    c('No íon SO₄²⁻, a soma dos NOX deve ser:',['0.','+2.','−2.','+4.'],'−2.','Em um íon poliatômico, a soma é igual à carga do íon.'),
    c('Em H₂SO₄, sabendo H = +1 e O = −2, o NOX de S é:',['+4.','+6.','−2.','+2.'],'+6.','2(+1)+x+4(−2)=0; x=+6.',['2 H contribuem +2.','4 O contribuem −8.','2 + x − 8 = 0, então x = +6.']),
    c('Qual é o NOX de Fe em Fe₂O₃?',['+2.','+3.','+6.','−3.'],'+3.','2x+3(−2)=0; 2x=6; x=+3.',['3 O contribuem −6.','Os 2 Fe somam +6.','Cada Fe tem NOX +3.']),
    c('Qual elemento tem NOX fixo +2 no quadro do material?',['Ag.','Zn.','Al.','F.'],'Zn.','O material lista Zn e Cd como +2.'),
    c('No superóxido, o NOX médio do oxigênio é:',['−2.','−1.','−1/2.','+1.'],'−1/2.','Essa é uma exceção à regra usual do oxigênio.'),
    x('Calcule o NOX de Mn em KMnO₄. Responda com sinal, por exemplo +2.','+7','K = +1 e O = −2: (+1) + x + 4(−2) = 0; x = +7.',['K contribui +1.','4 O contribuem −8.','1 + x − 8 = 0 → x = +7.']),
    t('Na dissociação do CaCl₂, a equação correta é CaCl₂ → Ca²⁺ + 2 Cl⁻.','Verdadeiro','Dois cloretos equilibram a carga +2 do cálcio; átomos e carga são conservados.')
  ]),
  ...build('quim-acidos',[
    c('Segundo Arrhenius, um ácido em água aumenta a concentração de:',['OH⁻.','H⁺/H₃O⁺.','Na⁺.','O²⁻.'],'H⁺/H₃O⁺.','A definição escolar destaca a produção de H⁺, hidratado como H₃O⁺.'),
    c('Qual é um hidrácido?',['H₂SO₄.','HNO₃.','HCl.','H₃PO₄.'],'HCl.','Hidrácidos não possuem oxigênio.'),
    c('Qual é um oxiácido?',['HBr.','H₂S.','HCN.','H₃PO₄.'],'H₃PO₄.','Oxiácidos contêm oxigênio.'),
    c('O material classifica H₂SO₄ como:',['Monoácido.','Diácido.','Triácido.','Tetrácido.'],'Diácido.','No tratamento apresentado, H₂SO₄ tem dois hidrogênios ionizáveis.'),
    c('Qual hidrácido é moderado segundo o material?',['HF.','HI.','HCl.','HBr.'],'HF.','O quadro classifica HI, HBr e HCl como fortes, HF como moderado.'),
    c('Qual conjunto reúne os hidrácidos fracos do quadro?',['HCl e HI.','HF e HBr.','H₂S e HCN.','HNO₃ e H₂SO₄.'],'H₂S e HCN.','H₂S e HCN aparecem como fracos.'),
    c('Na regra escolar N = O − H ionizáveis, um oxiácido com N = 2 é considerado:',['Forte.','Fraco.','Neutro.','Base.'],'Forte.','Pelo critério didático do material, N ≥ 2 sugere ácido forte.'),
    c('A força de um ácido e sua concentração são:',['A mesma propriedade.','Propriedades distintas.','Sempre inversamente proporcionais.','Igual ao número de H.'],'Propriedades distintas.','Força diz respeito à ionização; concentração é quantidade de soluto por volume.'),
    c('Qual é o nome de HCl?',['Ácido clórico.','Ácido clorídrico.','Ácido cloroso.','Ácido hipocloroso.'],'Ácido clorídrico.','HCl é hidrácido; usa nome da raiz + ídrico.'),
    c('Qual é o nome tradicional de HClO₄?',['Ácido hipocloroso.','Ácido cloroso.','Ácido clórico.','Ácido perclórico.'],'Ácido perclórico.','Na série do cloro, per-ico indica o maior número de oxigênios/NOX.'),
    c('A terminação do ácido -oso dá origem, em geral, a ânion terminado em:',['-ato.','-ito.','-eto.','-uro.'],'-ito.','Ácido -oso → ânion -ito.'),
    c('Qual fórmula neutraliza o ânion SO₄²⁻ como ácido?',['H₂SO₄.','HSO₄.','H₃SO₄.','H₂(SO₄)₂.'],'H₂SO₄.','Dois H⁺ equilibram a carga 2− do sulfato.'),
    c('Por que apenas alguns H de um oxiácido são ionizáveis no modelo introdutório?',['Porque só os ligados a O são contados como ácidos.','Porque todo H com índice par não ioniza.','Porque o H nunca ioniza em água.','Porque o número de O não importa.'],'Porque só os ligados a O são contados como ácidos.','A estrutura determina quais hidrogênios são ionizáveis; o material destaca os H ligados ao oxigênio.'),
    f('Complete a nomenclatura: HBr é ácido ________.','bromídrico','HBr é hidrácido; usa-se raiz brom- e sufixo -ídrico.'),
    c('Qual afirmação sobre a regra N dos oxiácidos é correta?',['É uma lei universal para qualquer ácido.','É uma regra escolar aproximada para oxiácidos usuais.','Serve para calcular diretamente o pH.','É uma regra de solubilidade.'],'É uma regra escolar aproximada para oxiácidos usuais.','A própria interpretação deve limitar o critério N; força também depende de equilíbrio e condições.')
  ]),
  ...build('quim-bases',[
    c('Bases de Arrhenius liberam em água:',['H₃O⁺.','OH⁻.','Cl⁻.','O₂.'],'OH⁻.','Essa é a definição escolar de base de Arrhenius.'),
    c('NaOH em água sofre principalmente:',['Ionização a partir de moléculas neutras.','Dissociação de Na⁺ e OH⁻ preexistentes.','Combustão.','Neutralização espontânea.'],'Dissociação de Na⁺ e OH⁻ preexistentes.','NaOH é composto iônico; ao dissolver, separa seus íons.'),
    c('Qual forma representa melhor a amônia reagindo com água?',['NH₃ + H₂O ⇌ NH₄⁺ + OH⁻.','NH₃ → Na⁺ + OH⁻.','NH₃ + O₂ → NH₄Cl.','NH₃ → H⁺ + O²⁻.'],'NH₃ + H₂O ⇌ NH₄⁺ + OH⁻.','A amônia forma NH₄⁺ e OH⁻ em equilíbrio com água.'),
    c('Ca(OH)₂ é classificada pelo número de hidroxilas como:',['Monobase.','Dibase.','Tribase.','Tetrabase.'],'Dibase.','A fórmula tem dois grupos OH.'),
    c('Fe(OH)₃ contém qual NOX do ferro?',['+1.','+2.','+3.','+4.'],'+3.','Três OH⁻ somam −3; Fe precisa ser +3.'),
    c('Na classificação escolar, hidróxidos de metais alcalinos são em geral:',['Fortes e bastante solúveis.','Sempre insolúveis.','Não eletrólitos.','Ácidos.'],'Fortes e bastante solúveis.','O material indica alta solubilidade e força para hidróxidos alcalinos.'),
    c('Qual par expressa corretamente as regras de solubilidade didáticas?',['Alcalinos: alta; alcalino-terrosos: moderada.','Alcalinos: baixa; demais: alta.','Todas as bases: solubilidade igual.','NH₄OH: baixa; alcalinos: baixa.'],'Alcalinos: alta; alcalino-terrosos: moderada.','O quadro separa bases de metais alcalinos, alcalino-terrosos e demais.'),
    c('Qual é o nome de Fe(OH)₂?',['Hidróxido de ferro(I).','Hidróxido de ferro(II).','Hidróxido de ferro(III).','Óxido de ferro(II).'],'Hidróxido de ferro(II).','Dois OH⁻ totalizam −2, então Fe está em +2.'),
    c('Qual é a fórmula do hidróxido de alumínio?',['AlOH.','Al(OH)₂.','Al(OH)₃.','Al₃OH.'],'Al(OH)₃.','Al³⁺ precisa de três OH⁻.'),
    c('Uma solução de pH 5 é:',['Ácida.','Neutra.','Básica.','Não pode ser classificada.'],'Ácida.','Em condições usuais, pH < 7 indica solução ácida.'),
    c('Se pH = 3, qual é [H⁺] aproximada?',['10⁻³ mol·L⁻¹.','10³ mol·L⁻¹.','3 mol·L⁻¹.','10⁻⁷ mol·L⁻¹.'],'10⁻³ mol·L⁻¹.','pH = −log[H⁺], portanto [H⁺] = 10^(−pH).'),
    c('Ao passar de pH 4 para pH 3, a concentração de H⁺:',['Diminui dez vezes.','Aumenta dez vezes.','Não muda.','Aumenta uma unidade.'],'Aumenta dez vezes.','A escala é logarítmica; cada unidade representa fator 10.'),
    c('Qual método fornece leitura instrumental de pH?',['Papel indicador.','Repolho roxo.','pHmetro.','Tornassol.'],'pHmetro.','pHmetro mede com eletrodo calibrado; os demais são indicadores colorimétricos.'),
    c('A faixa indicada para azul de bromotimol no material é aproximadamente:',['3,1–4,4.','4,2–6,3.','6,0–7,6.','8,2–10,0.'],'6,0–7,6.','O quadro visual do material marca a transição de 6,0 a 7,6.'),
    t('Força da base e concentração da solução significam a mesma coisa.','Falso','Força se relaciona à dissociação; concentração é quantidade por volume.')
  ]),
  ...build('quim-sais',[
    c('Um sal é formado por:',['Somente moléculas neutras de H₂O.','Cátions e ânions em proporção eletricamente neutra.','Somente íons positivos.','Apenas metais e oxigênio.'],'Cátions e ânions em proporção eletricamente neutra.','Sais são compostos iônicos; carga total da fórmula deve ser zero.'),
    c('Em solução aquosa, sais conduzem corrente porque:',['Os íons ficam móveis.','Os elétrons se movem no ar.','A água vira metal.','Todas as moléculas ficam neutras.'],'Os íons ficam móveis.','Íons dissolvidos podem transportar carga.'),
    c('Qual é a nomenclatura de NaCl?',['Cloreto de sódio.','Clorato de sódio.','Sulfato de sódio.','Cloreto de nitrogênio.'],'Cloreto de sódio.','O ânion Cl⁻ é cloreto; o cátion é sódio.'),
    c('Ácido terminado em -ico origina, em geral, um ânion terminado em:',['-ato.','-ito.','-eto.','-oso.'],'-ato.','Ácido -ico → ânion -ato.'),
    c('Qual é o nome de KNO₃?',['Nitrito de potássio.','Nitrato de potássio.','Cloreto de potássio.','Sulfato de potássio.'],'Nitrato de potássio.','NO₃⁻ é nitrato.'),
    c('Qual carga tem o ânion sulfato?',['1−.','2−.','3−.','1+.'],'2−.','Sulfato é SO₄²⁻.'),
    c('Qual é a fórmula correta do sulfato de amônio?',['NH₄SO₄.','(NH₄)₂SO₄.','NH₄(SO₄)₂.','NH₄SO₃.'],'(NH₄)₂SO₄.','Dois NH₄⁺ equilibram um SO₄²⁻; a fórmula do PDF foi corrigida.'),
    c('Qual é a fórmula correta do sulfato de alumínio?',['AlSO₄.','Al₂(SO₄)₃.','Al₃(SO₄)₂.','Al(SO₄)₃.'],'Al₂(SO₄)₃.','Dois Al³⁺ totalizam +6 e três SO₄²⁻, −6.'),
    c('A fórmula CuSO₄ é chamada de:',['Sulfato de cobre(I).','Sulfato de cobre(II).','Sulfito de cobre(II).','Sulfeto de cobre.'],'Sulfato de cobre(II).','SO₄²⁻ exige Cu²⁺ para neutralidade.'),
    c('Na neutralização total, todos os H⁺ ionizáveis e OH⁻:',['Permanecem no sal.','São neutralizados, formando água.','Viraram gás cloro.','Produzem apenas um óxido.'],'São neutralizados, formando água.','Essa é a definição de neutralização total no material.'),
    c('Na₂SO₄ é classificado como:',['Hidrogenossal.','Hidroxissal.','Sal normal ou neutro.','Alúmen.'],'Sal normal ou neutro.','É formado por um tipo de cátion e um de ânion, após neutralização total.'),
    c('CuSO₄·5H₂O é um sal:',['Anidro.','Hidratado.','Não oxissal.','Molecular.'],'Hidratado.','As moléculas de água aparecem na estrutura cristalina.'),
    c('Qual ânion é geralmente insolúvel, salvo com alcalinos ou NH₄⁺?',['Nitrato.','Acetato.','Carbonato.','Clorato.'],'Carbonato.','Carbonatos são geralmente insolúveis, com exceções de metais alcalinos e amônio.'),
    c('Ao misturar AgNO₃(aq) e NaCl(aq), qual precipitado é esperado?',['NaNO₃(s).','AgCl(s).','AgNO₃(s).','NaClO(s).'],'AgCl(s).','AgCl é uma exceção pouco solúvel entre haletos.'),
    c('A forma NH₄SO₄ não neutraliza cargas. Qual é a carga total que resulta de NH₄⁺ + SO₄²⁻ na proporção 1:1?',['0.','+1.','−1.','−3.'],'−1.','(+1)+(−2)=−1; por isso são necessários dois íons amônio.')
  ]),
  ...build('quim-oxidos',[
    c('Um óxido é um composto binário em que:',['O oxigênio é o elemento mais eletronegativo.','O oxigênio é sempre o elemento positivo.','Há necessariamente três elementos.','Não há metais.'],'O oxigênio é o elemento mais eletronegativo.','Essa é a definição funcional usada nos slides.'),
    c('Por que OF₂ não é óxido?',['Não é binário.','F é mais eletronegativo que O.','Não contém oxigênio.','É um sal.'],'F é mais eletronegativo que O.','OF₂ falha no critério de eletronegatividade.'),
    c('FeO é nomeado pelo sistema Stock como:',['Óxido de ferro(I).','Óxido de ferro(II).','Óxido de ferro(III).','Monóxido de ferro(IV).'],'Óxido de ferro(II).','O oxigênio vale −2, então Fe vale +2.'),
    c('Qual é o nome de CO₂?',['Monóxido de carbono.','Dióxido de carbono.','Óxido de carbono(IV).','Trioxido de carbono.'],'Dióxido de carbono.','Há dois átomos de oxigênio; usa-se di-.'),
    c('Óxido de metal que reage com água formando base tende a ser:',['Básico.','Ácido.','Neutro.','Misto.'],'Básico.','Essa é uma característica dos óxidos básicos no modelo escolar.'),
    c('Qual composto é exemplo de óxido neutro no material?',['CO.','CaO.','SO₃.','Na₂O.'],'CO.','CO, NO e N₂O são exemplos de óxidos neutros.'),
    c('ZnO é classificado como anfótero porque:',['Reage com ácidos e bases.','Não tem oxigênio.','Só reage com água.','É sal duplo.'],'Reage com ácidos e bases.','Anfóteros podem reagir tanto com ácidos quanto com bases.'),
    c('Fe₃O₄ é um óxido:',['Neutro.','Misto.','Peróxido.','Molecular simples.'],'Misto.','Pode ser representado como associação de FeO e Fe₂O₃.'),
    c('No peróxido de sódio Na₂O₂, o NOX de cada O é:',['−2.','−1.','−1/2.','+1.'],'−1.','A ligação peróxido é uma exceção à regra usual O = −2.'),
    c('Qual aplicação corresponde a Fe₂O₃?',['Bauxita.','Cassiterita.','Hematita.','Gelo seco.'],'Hematita.','O PDF associa Fe₂O₃ à hematita e produção de ferro.'),
    c('Qual gás é identificado como tóxico na tabela do material?',['CO₂.','CO.','SO₃.','O₂.'],'CO.','Monóxido de carbono (CO) é tóxico.'),
    c('A reação CaO + H₂O produz principalmente:',['Ca(OH)₂.','CaH₂.','CaCO₃.','CaO₂.'],'Ca(OH)₂.','Óxido básico reage com água formando hidróxido.'),
    c('A reação de SO₃ com água pode formar:',['H₂SO₄.','H₂S.','Na₂SO₄.','SO₂.'],'H₂SO₄.','Óxido ácido reage com água formando ácido correspondente.'),
    c('Balanceie: CaO + HCl → CaCl₂ + H₂O. O coeficiente de HCl é:',['1.','2.','3.','4.'],'2.','Dois HCl fornecem dois Cl para CaCl₂ e dois H para H₂O.',['O produto CaCl₂ requer 2 Cl.','Coloque 2 diante de HCl; H e O então também ficam balanceados.']),
    c('Qual conjunto reúne óxidos associados à chuva ácida na tabela?',['SO₂ e NO₂.','Na₂O e CaO.','CO e H₂O.','Fe₂O₃ e SnO₂.'],'SO₂ e NO₂.','O material associa SO₂ e NO₂ a poluição e chuva ácida.')
  ]),
]

export const questionsByModule = questions.reduce<Record<string, Question[]>>((acc, item) => {
  (acc[item.moduleId] ??= []).push(item)
  return acc
}, {})
