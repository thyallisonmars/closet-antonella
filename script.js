// ⚠️ CONFIGURAÇÃO — substitua pelos seus dados
const CONFIG = {
  // ID da planilha Google (veja instruções abaixo)
  sheetId: "145Xi-01Wj3RMoaPtnBvD6QpzFiHvmQjkHz7MizYaXeQ",
  aba: "Produtos",
  whatsapp: "5586994042091"
};

// Monta URL da planilha pública (gviz)
const url = `https://docs.google.com/spreadsheets/d/${CONFIG.sheetId}/gviz/tq?tqx=out:json&sheet=${CONFIG.aba}`;

let todosProdutos = [];
let categoriaAtual = "todos";
let termoBusca = "";

async function carregarProdutos() {
  try {
    const res = await fetch(url);
    const texto = await res.text();
    const json = JSON.parse(texto.substring(texto.indexOf("{"), texto.lastIndexOf("}") + 1));

    // Linhas: colunas esperadas -> A=imagem, B=nome, C=categoria, D=preco
    todosProdutos = json.table.rows
      .map(r => ({
        imagem: r.c[0]?.v || "",
        nome: r.c[1]?.v || "",
        categoria: (r.c[2]?.v || "").toLowerCase(),
        preco: r.c[3]?.v || 0
      }))
      .filter(p => p.nome);

    renderizar();
  } catch (e) {
    console.error("Erro ao carregar produtos:", e);
    document.getElementById("grid").innerHTML =
      '<p class="vazio">Não foi possível carregar os produtos. Tente novamente.</p>';
  }
}

function formatarPreco(v) {
  if (typeof v === "number") return v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
  return v;
}

function renderizar() {
  const grid = document.getElementById("grid");
  const vazio = document.getElementById("vazio");

  const filtrados = todosProdutos.filter(p => {
    const okCat = categoriaAtual === "todos" || p.categoria === categoriaAtual;
    const okBusca = p.nome.toLowerCase().includes(termoBusca.toLowerCase());
    return okCat && okBusca;
  });

  if (!filtrados.length) {
    grid.innerHTML = "";
    vazio.hidden = false;
    return;
  }
  vazio.hidden = true;

  grid.innerHTML = filtrados.map(p => {
    const msg = encodeURIComponent(`Olá! Quero o produto: ${p.nome} (${formatarPreco(p.preco)})`);
    return `
      <div class="card">
        <img src="${p.imagem}" alt="${p.nome}" loading="lazy">
        <div class="card-info">
          <h3>${p.nome}</h3>
          <span class="preco">${formatarPreco(p.preco)}</span>
          <a class="btn-whats-prod" target="_blank"
             href="https://wa.me/${CONFIG.whatsapp}?text=${msg}">
            Comprar
          </a>
        </div>
      </div>`;
  }).join("");
}todosProdutos = json.table.rows
  .slice(1)
  .map(r => ({
    imagem: r.c[0]?.v || "",
    nome: r.c[1]?.v || "",
    categoria: (r.c[2]?.v || "").toLowerCase(),
    preco: r.c[3]?.v || 0
  }))
  .filter(p => p.nome && p.nome !== "nome");

// Eventos
document.getElementById("busca").addEventListener("input", e => {
  termoBusca = e.target.value;
  renderizar();
});

document.querySelectorAll(".filtro").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filtro").forEach(b => b.classList.remove("ativo"));
    btn.classList.add("ativo");
    categoriaAtual = btn.dataset.cat;
    renderizar();
  });
});

document.getElementById("whats-geral").href =
  `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent("Olá! Vim pelo site e gostaria de mais informações.")}`;

carregarProdutos();
