# Produto — Portfólio @euvitech

Para quem o portfólio existe e o que cada pessoa precisa conseguir fazer nele. Telas, testes e BLs partem daqui.

## Problema
O portfólio precisa mostrar o trabalho do dono de forma clara para quem avalia uma candidatura e deixar o próprio dono atualizar projetos, experiência e aparência sem mexer em código.

## Objetivo
- Quem avalia entende em menos de um minuto quem é o dono, o que ele já fez e como falar com ele.
- O dono troca um projeto, um texto ou o tema por um painel na própria máquina e publica com `git push`, sem editar componente.

## Personas

### Quem avalia (RH, recrutador ou entrevistador)
- **Objetivo:** decidir se chama o candidato para a próxima etapa, ou preparar a entrevista com o que ele já fez.
- **Contexto:** abre o link do currículo ou do LinkedIn entre outras candidaturas, muitas vezes no celular e com pouco tempo. Pode não ser da área técnica (RH) ou ser (líder técnico). Pode usar leitor de tela ou só o teclado.
- **Frustração:** site bonito em que não se acha o essencial: projeto sem link, CV escondido, formulário que não diz se a mensagem foi enviada, texto ilegível no tema escuro.

### Dono do portfólio (Vinicius, desenvolvedor)
- **Objetivo:** manter o portfólio atualizado a cada projeto ou emprego novo e deixar a vitrine com a cara da marca @euvitech.
- **Contexto:** sabe programar, mas atualizar hoje significa abrir vários componentes, achar o texto certo e não quebrar nada. Edita na própria máquina e publica pela Vercel.
- **Frustração:** conteúdo espalhado pelo código, medo de expor algo pessoal num repositório público e de deixar o site no ar com dados desatualizados.

## Tarefas principais
| Quem | Tarefa | Onde |
|---|---|---|
| Quem avalia | Ver os projetos e abrir o que interessa | Seção Projetos |
| Quem avalia | Ver a experiência e as habilidades | Seções Sobre, Stack e Experiência |
| Quem avalia | Ver o que estudo agora e o próximo passo | Seção Agora (Em treinamento) |
| Quem avalia | Baixar o CV | Botão "Baixar CV" na navegação |
| Quem avalia | Entrar em contato | Formulário de contato e links sociais |
| Dono | Atualizar o conteúdo (perfil, projetos, trajetória, aparência) | Painel local, depois `git push` |

## Histórias de usuário
Cada história diz quem, o quê e para quê, com o critério de aceite e a BL que a entrega.

### H1. Achar os projetos que importam (BL-12, BL-54, BL-65)
Como quem avalia, quero passar pelos projetos um a um, com uma linha sobre cada, para achar rápido os que têm a ver com a vaga.
- **Aceite:** só aparecem projetos visíveis, na ordem definida pelo dono, em cards numerados com a categoria e uma descrição curta. O carrossel mostra 3 cards no computador, 2 no tablet e 1 no celular, com setas e pontos que funcionam pelo teclado. Sem projeto visível, há uma mensagem. O filtro por categoria da BL-12 saiu na BL-65.

### H2. Entender a experiência (BL-13, BL-56, BL-57, BL-66, BL-67, BL-69)
Como quem avalia, quero ver a trajetória e as habilidades num lugar só, para comparar com o que a vaga pede.
- **Aceite:** experiências da mais recente para a mais antiga, com ano, empresa e cargo. Na Stack, cada tecnologia mostra o nível num ícone e em texto, nunca só com cor; as abas por frente mostram o que faço em cada uma. Em Agora, a curva de aprendizado tem quatro checkpoints (Base, Agora, Em seguida e Meta); escolher um mostra o status, o que já uso ou estudo e o próximo passo.

### H3. Baixar o CV (BL-15)
Como quem avalia, quero baixar o CV em um clique de qualquer parte do site, para anexar à candidatura.
- **Aceite:** o botão "Baixar CV" fica na navegação fixa e aponta para o arquivo definido no conteúdo.

### H4. Falar com o dono (BL-14, BL-58)
Como quem avalia, quero mandar uma mensagem pelo próprio site, para marcar uma conversa sem procurar o e-mail.
- **Aceite:** campo inválido mostra o erro em texto ao lado; durante o envio o botão fica desabilitado; no sucesso aparece a confirmação; na falha os campos são mantidos e há "tentar de novo".

### H5. Ler no tema que prefiro (BL-08, BL-10)
Como quem avalia, quero escolher entre tema claro e escuro, para ler com conforto no ambiente em que estou.
- **Aceite:** o tema padrão vem do conteúdo ou do aparelho; a escolha fica guardada no navegador; os dois temas têm contraste de texto de pelo menos 4,5:1.

### H6. Saber em segundos quem é (BL-11, BL-55, BL-69)
Como quem avalia, quero ver logo no início nome, função e um atalho para as seções, para decidir se continuo lendo.
- **Aceite:** o início mostra nome, frase e bio vindos do conteúdo; a barra de comando leva a projetos, sobre, contato e CV; comando desconhecido mostra ajuda; com movimento reduzido não há animação.

### H7. Navegar sem mouse e sem esperar (BL-10, BL-24)
Como quem avalia que usa teclado ou leitor de tela, quero percorrer o site inteiro com foco visível, para não ficar preso em nenhuma parte.
- **Aceite:** link "pular para o conteúdo"; navegação por teclado do início ao contato; axe sem violação séria nos dois temas; Lighthouse de pelo menos 90 no celular.

### H8. Conteúdo num lugar só (BL-09)
Como dono, quero que todo o texto do site esteja num arquivo validado, para atualizar sem procurar dentro dos componentes.
- **Aceite:** o site lê tudo de `src/content/portfolio.json`; conteúdo inválido (nome vazio, link sem https) é recusado com mensagem clara.

### H9. Editar o perfil vendo o resultado (BL-17)
Como dono, quero editar nome, frase, sobre e contatos com uma prévia ao lado, para ver como fica antes de salvar.
- **Aceite:** a prévia muda a cada tecla; "Salvar" só acende com alteração válida; "Descartar" volta ao salvo.

### H10. Cuidar dos projetos (BL-18, BL-68)
Como dono, quero criar, reordenar, ocultar e editar projetos e trocar a capa, para destacar o que é mais forte agora.
- **Aceite:** reordenar funciona também pelo teclado; link sem https é recusado; upload de tipo ou tamanho não permitido mostra o motivo; com todos ocultos aparece um aviso.

### H11. Trajetória e aparência (BL-19, BL-68)
Como dono, quero editar experiências e habilidades e escolher tema padrão, seções e animação, para ajustar o site sem código.
- **Aceite:** cada escolha aparece na prévia e é salva no conteúdo.

### H12. Não perder o que editei (BL-20)
Como dono, quero ver se o painel está carregando, salvo ou com erro, para nunca perder uma alteração.
- **Aceite:** erro ao salvar mantém as alterações e explica o motivo; sair com alteração pendente pede confirmação.

### H13. Painel só na minha máquina (BL-16, BL-21)
Como dono, quero que o painel rode só no meu computador, para que ninguém na internet consiga alterar o site.
- **Aceite:** o painel sobe num contêiner ligado a 127.0.0.1; o build publicado não tem código do painel e `/admin` dá 404.

### H14. Publicar com segurança (BL-02, BL-22)
Como dono, quero publicar com `git push` sem guardar token nem segredo no repositório, para manter o histórico e não expor nada pessoal.
- **Aceite:** só os nomes das variáveis estão no Git; a Vercel publica a `main` e gera um preview por PR.

### H15. Ver o que estou aprendendo (BL-67)
Como quem avalia, quero ver o que o dono já aplica, o que estuda agora e o próximo passo, para saber se ele cresce na direção que a vaga pede.
- **Aceite:** a seção Agora mostra quatro checkpoints numa curva de aprendizado; escolher um mostra status, itens e próximo passo, por teclado também; com movimento reduzido, nada pulsa.

## Glossário
| Termo | Significado |
|---|---|
| Painel | Tela de edição do conteúdo, que só existe no modo admin, na máquina do dono. Nunca é publicada. |
| Conteúdo | Tudo o que o site mostra e o dono pode mudar sem código: perfil, projetos, experiências, habilidades e aparência. Fica em `src/content/portfolio.json`. |
| Tema | Conjunto de cores do site: claro (pensado para RH e entrevistadores) ou escuro. Vem dos tokens da marca. |
| Publicação | Levar o conteúdo salvo para o site no ar: commit, `git push`, PR e deploy da Vercel. |
| Quem avalia | Qualquer pessoa que visita o site para avaliar o dono: RH, recrutador ou entrevistador. |
| BL | Item do backlog. BL-N é a issue #N do repositório. |

## Restrições
- **Público na Vercel:** o site e o repositório são públicos. Nada de `.env`, chave, token ou senha no Git; os contatos mostrados no site são públicos por escolha do dono ([ADR-007](adr/007-contatos-publicos.md)).
- **O painel nunca é publicado:** nem o código, nem a rota, nem a API do painel entram no build da Vercel.
- **Acessibilidade WCAG 2.2 AA:** contraste de 4,5:1 no texto e 3:1 em bordas de campo nos dois temas, foco visível, alvos de toque de pelo menos 44 px no celular, nada que dependa só de cor e respeito ao movimento reduzido.
- **Custo zero:** plano gratuito da Vercel e do EmailJS.
- **Celular primeiro:** sem rolagem horizontal em 390 px de largura.
