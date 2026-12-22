// ⚠️ CONFIGURAÇÃO — seus dados
const CONFIG = {
  sheetId: "145Xi-01Wj3RMoaPtnBvD6QpzFiHvmQjkHz7MizYaXeQ",
  aba: "Produtos",
  whatsapp: "5586994042091"
};

const url = `https://docs.google.com/spreadsheets/d/${CONFIG.sheetId}/gviz/tq?tqx=out:json&sheet=${CONFIG.aba}`;

let todosProdutos = [];
let categoriaAtual = "todos";
let termoBusca = "";

async function carregarProdutos() {
  const grid = document.getElementById("grid");
  const vazio = document.getElementById("vazio");

  try {
    const res = await fetch(url);
    const texto = await res.text();

    if (!texto || texto.indexOf("{") === -1) {
      throw new Error("Resposta inválida da planilha. Verifique se está compartilhada como 'Qualquer pessoa com o link'.");
    }

    const inicio = texto.indexOf("{");
    const fim = texto.lastIndexOf("}") + 1;
    const json = JSON.parse(texto.substring(inicio, fim));

    const linhas = json.table.rows || [];

    todosProdutos = linhas
      .slice(1) // pula a linha de cabeçalho (imagem, nome, categoria, preco)
      .map(r => ({
        imagem: (r.c[0] && r.c[0].v) ? String(r.c[0].v).trim() : "",
        nome: (r.c[1] && r.c[1].v) ? String(r.c[1].v).trim() : "",
        categoria: (r.c[2] && r.c[2].v) ? String(r.c[2].v).trim().toLowerCase() : "",
        preco: (r.c[3] && r.c[3].v !== null && r.c[3].v !== undefined) ? r.c[3].v : ""
      }))
      .filter(p => p.nome && p.nome.toLowerCase() !== "nome");

    renderizar();

  } catch (e) {
    console.error("Erro ao carregar produtos:", e);
    grid.innerHTML = "";
    if (vazio) {
      vazio.hidden = false;
      vazio.textContent = "Não foi possível carregar os produtos agora. Tente recarregar a página.";
    }
  }
}

function formatarPreco(v) {
  if (v === "" || v === null || v === undefined) return "";
  const n = typeof v === "number"
    ? v
    : parseFloat(String(v).replace(/\./g, "").replace(",", ".").replace(/[^\d.]/g, ""));
  if (isNaN(n)) return String(v);
  return n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

function renderizar() {
  const grid = document.getElementById("grid");
  const vazio = document.getElementById("vazio");

  if (!grid) return;

  const filtrados = todosProdutos.filter(p => {
    const okCat = categoriaAtual === "todos" || p.categoria === categoriaAtual;
    const okBusca = p.nome.toLowerCase().includes(termoBusca.toLowerCase());
    return okCat && okBusca;
  });

  if (!filtrados.length) {
    grid.innerHTML = "";
    if (vazio) {
      vazio.hidden = false;
      vazio.textContent = "Nenhum produto encontrado.";
    }
    return;
  }

  if (vazio) vazio.hidden = true;

  grid.innerHTML = filtrados.map(p => {
    const msg = encodeURIComponent(`Olá! Quero o produto: ${p.nome} (${formatarPreco(p.preco)})`);
    return `
      <div class="card">
        <img src="${p.imagem}" alt="${p.nome}" loading="lazy" onerror="this.style.display='none'">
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
}

// Eventos
const campoBusca = document.getElementById("busca");
if (campoBusca) {
  campoBusca.addEventListener("input", e => {
    termoBusca = e.target.value;
    renderizar();
  });
}

document.querySelectorAll(".filtro").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".filtro").forEach(b => b.classList.remove("ativo"));
    btn.classList.add("ativo");
    categoriaAtual = btn.dataset.cat;
    renderizar();
  });
});

const whatsGeral = document.getElementById("whats-geral");
if (whatsGeral) {
  whatsGeral.href = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent("Olá! Vim pelo site e gostaria de mais informações.")}`;
}

carregarProdutos();
