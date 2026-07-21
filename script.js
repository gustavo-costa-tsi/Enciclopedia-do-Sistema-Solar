let cardContainer = document.querySelector(".card-container");
let campoBusca = document.querySelector("header input"); 
let modelo3DFixo = document.querySelector(".modelo-3d-fixo");
let mensagemBuscaVazia = document.querySelector("#mensagem-busca-vazia");
let dados=[];

// Carrega os dados silenciosamente quando a página é aberta.
document.addEventListener('DOMContentLoaded', carregarDados);
document.addEventListener('DOMContentLoaded', carregarApod);

// Adiciona um evento que dispara a busca a cada tecla digitada no campo de busca.
campoBusca.addEventListener('input', iniciarBusca);

async function carregarDados(){
    // Garante que o modelo 3D esteja visível ao carregar a página.
    modelo3DFixo.style.display = 'block';

    let resposta = await fetch("data.json");
    const dadosCarregados = await resposta.json(); 
    // Filtra para remover o modelo 3D da lista de busca, já que ele agora é fixo.
    dados = dadosCarregados.filter(dado => dado.tipo !== 'modelo_3d');
}

async function iniciarBusca(){
    const termoBusca = campoBusca.value.toLowerCase();
    
    // Se o campo de busca estiver vazio, limpa os resultados.
    if (!termoBusca.trim()) {
        cardContainer.innerHTML = "";
        modelo3DFixo.style.display = 'block'; // Mostra o modelo 3D
        mensagemBuscaVazia.style.display = 'block'; // Mostra a dica de busca
        return;
    }

    modelo3DFixo.style.display = 'none'; // Esconde o modelo 3D ao iniciar a busca
    mensagemBuscaVazia.style.display = 'none'; // Esconde a dica de busca
    
    const dadosFiltrados = dados.filter(dado => 
        dado.nome.toLowerCase().includes(termoBusca) || 
        dado.descricao.toLowerCase().includes(termoBusca) ||
        (dado.tags && dado.tags.some(tag => tag.toLowerCase().includes(termoBusca)))
    );
    renderizarCards(dadosFiltrados);
}

function renderizarCards(dados){
    // Limpa o container de cards antes de renderizar os novos.
    cardContainer.innerHTML = "";
    for(let dado of dados){
        let article = document.createElement("article");
        article.classList.add("card");
        article.innerHTML = `<h2>${dado.nome}</h2>
                            <p>${dado.descricao}</p>
                            <a href="${dado.link}" target="_blank">Saiba mais</a>`;
        cardContainer.appendChild(article);
    }
}

// ===== CTA "Inscreva-se" =====
function inscrever(){
    const mensagem = document.querySelector("#mensagem-inscricao");
    mensagem.textContent = "Inscrição realizada com sucesso! Obrigado por se juntar a nós.";
}

// ===== Formulário de Contato =====
const formContato = document.querySelector("#form-contato");

formContato.addEventListener("submit", function(evento){
    // Evita que a página recarregue ao enviar o formulário.
    evento.preventDefault();

    const nome = document.querySelector("#nome").value;
    const mensagemContato = document.querySelector("#mensagem-contato");

    // Como não há um back-end, apenas simulamos o envio com uma mensagem de agradecimento.
    mensagemContato.textContent = `Obrigado, ${nome}! Sua mensagem foi enviada com sucesso.`;

    formContato.reset();
});

// ===== Consumo da API APOD (Astronomy Picture of the Day) da NASA =====
async function carregarApod(){
    const imagem = document.querySelector("#apod-imagem");
    const explicacao = document.querySelector("#apod-explicacao");

    explicacao.textContent = "Carregando a foto do dia...";
    imagem.style.display = "none";

    try {
        // DEMO_KEY é uma chave pública de testes da própria NASA, com limite de uso por hora.
        const resposta = await fetch("https://api.nasa.gov/planetary/apod?api_key=DEMO_KEY");
        const dadosApod = await resposta.json();

        // Alguns dias o destaque é um vídeo, não uma imagem, então tratamos esse caso.
        if (dadosApod.media_type === "image") {
            imagem.src = dadosApod.url;
            imagem.style.display = "block";
        }

        explicacao.textContent = "Traduzindo para português...";

        // A NASA só retorna o texto em inglês, então traduzimos antes de exibir.
        const tituloTraduzido = await traduzirTexto(dadosApod.title);
        const explicacaoTraduzida = await traduzirTexto(dadosApod.explanation);

        explicacao.innerHTML = `<strong>${tituloTraduzido}</strong><br>${explicacaoTraduzida}`;
    } catch (erro) {
        explicacao.textContent = "Não foi possível carregar a foto do dia. Tente novamente mais tarde.";
    }
}

// ===== Tradução (inglês -> português) usando a API gratuita MyMemory =====
async function traduzirTexto(texto){
    // A API MyMemory tem um limite de caracteres por requisição, então dividimos textos longos.
    const partes = dividirEmPartes(texto);
    const partesTraduzidas = [];

    for (let parte of partes) {
        const resposta = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(parte)}&langpair=en|pt-BR`);
        const dadosTraducao = await resposta.json();
        partesTraduzidas.push(dadosTraducao.responseData.translatedText);
    }

    return partesTraduzidas.join(" ");
}

// Divide um texto longo em partes menores, quebrando entre frases (por ". ").
function dividirEmPartes(texto, tamanhoMaximo = 450){
    const frases = texto.split(". ");
    const partes = [];
    let parteAtual = "";

    for (let frase of frases) {
        if ((parteAtual + frase).length > tamanhoMaximo) {
            partes.push(parteAtual);
            parteAtual = "";
        }
        parteAtual += frase + ". ";
    }

    if (parteAtual) {
        partes.push(parteAtual);
    }

    return partes;
}