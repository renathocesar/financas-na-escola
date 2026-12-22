// Funções de cálculo dos três simuladores
// Arredonda valores monetários para duas casas decimais.
function arredondar(valor) {
  return Math.round(valor * 100) / 100;
}
// Soma as despesas e calcula o saldo do orçamento.
function orcamento(receita, gastos) {
  const despesas = arredondar(gastos.reduce((soma, gasto) => soma + gasto, 0));
  return { despesas, saldo: arredondar(receita - despesas) };
}
// Compara o custo total à vista e parcelado.
function compra(vista, parcelas, prestacao) {
  const total = arredondar(parcelas * prestacao);
  const diferenca = arredondar(total - vista);
  return { total, diferenca, percentual: (diferenca / vista) * 100 };
}
// Calcula o valor restante, o prazo e o progresso da meta.
function meta(valor, guardado, mensal) {
  const falta = Math.max(0, arredondar(valor - guardado));
  return {
    falta,
    meses:
      falta === 0
        ? 0
        : mensal > 0
          ? Math.ceil(Math.round(falta * 100) / Math.round(mensal * 100))
          : null,
    progresso: Math.min(100, (guardado / valor) * 100),
  };
}
// Formata valores em reais.
function moeda(valor) {
  return valor.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
// Formata números e percentuais no padrão brasileiro.
function numero(valor) {
  return valor.toLocaleString("pt-BR", { maximumFractionDigits: 2 });
}

// Atualiza o resultado quando o estudante modifica os campos.
function atualizar(formulario) {
  const resultado = formulario.querySelector("output");
  // Seleciona os campos numéricos do simulador.
  const campos = [...formulario.querySelectorAll("input[type=number]")];
  // Verifica se os campos foram preenchidos com números válidos.
  if (
    campos.some(
      (c) =>
        !c.validity.valid ||
        c.value === "" ||
        !Number.isFinite(c.valueAsNumber),
    )
  ) {
    resultado.textContent = "Preencha os campos com valores válidos.";
    return;
  }
  // Obtém os valores e identifica qual simulador deve ser calculado.
  const valores = campos.map((c) => c.valueAsNumber);
  if (formulario.id === "orcamento") {
    const r = orcamento(valores[0], valores.slice(1));
    resultado.textContent =
      `Receitas: ${moeda(valores[0])}\nDespesas: ${moeda(r.despesas)}\nSaldo: ${moeda(r.saldo)}\n` +
      (r.saldo > 0
        ? "Orçamento superavitário. Você gastou menos do que recebeu."
        : r.saldo < 0
          ? "Orçamento deficitário. Revise seus gastos."
          : "Orçamento equilibrado. Avalie se é possível guardar uma parte.");
  } else if (formulario.id === "compra") {
    const r = compra(...valores);
    resultado.textContent =
      `À vista: ${moeda(valores[0])}\nParcelado: ${moeda(r.total)}\nDiferença: ${moeda(Math.abs(r.diferenca))}\n` +
      (r.diferenca === 0
        ? "As opções têm o mesmo valor total."
        : `O parcelamento custa ${numero(Math.abs(r.percentual))}% ${r.diferenca > 0 ? "a mais" : "a menos"}.`);
  } else {
    const r = meta(...valores);
    const objetivo = formulario.querySelector("input[type=text]").value.trim();
    resultado.textContent =
      `${objetivo || "Minha meta financeira"}\nJá guardado: ${moeda(valores[1])}\nFalta: ${moeda(r.falta)}\nProgresso: ${numero(r.progresso)}%\n` +
      (r.meses === 0
        ? "Meta alcançada!"
        : r.meses === null
          ? "Informe um valor mensal positivo para estimar o prazo."
          : `Prazo estimado: ${r.meses} ${r.meses === 1 ? "mês" : "meses"}.`);
  }
}
if (typeof document !== "undefined") {
  // Atualiza os simuladores ao digitar, enviar ou limpar os campos.
  document.querySelectorAll(".simulador").forEach((formulario) => {
    formulario.addEventListener("input", () => atualizar(formulario));
    formulario.addEventListener("submit", (evento) => {
      evento.preventDefault();
      atualizar(formulario);
    });
    formulario.addEventListener("reset", () =>
      setTimeout(() => atualizar(formulario), 0),
    );
    atualizar(formulario);
  });
}
// Permite testar os cálculos com Node.js, sem afetar o navegador.
if (typeof module !== "undefined") module.exports = { orcamento, compra, meta };

// Quiz: corrige as respostas e mostra a explicação de cada questão.
if (typeof document !== "undefined") {
  const quiz = document.getElementById("quiz");
  if (quiz) {
    const perguntas = [...quiz.querySelectorAll(".pergunta")];
    const resultado = quiz.querySelector("output");
    const avaliacao = document.getElementById("avaliacao");
    const formularioAvaliacao = document.getElementById("formulario-avaliacao");
    quiz.addEventListener("submit", (evento) => {
      evento.preventDefault();
      // Impede a correção enquanto houver questões sem resposta.
      if (perguntas.some((p) => !p.querySelector("input:checked"))) {
        resultado.textContent =
          "Responda a todas as 12 perguntas antes de conferir.";
        return;
      }
      // Compara a alternativa escolhida com o gabarito e conta os acertos.
      let acertos = 0;
      perguntas.forEach((pergunta) => {
        const escolhida = pergunta.querySelector("input:checked");
        if (escolhida.value === pergunta.dataset.correta) acertos++;
        // Marca as alternativas com cores e bloqueia alterações após a correção.
        pergunta.querySelectorAll("input").forEach((campo) => {
          campo.parentElement.classList.toggle(
            "certa",
            campo.value === pergunta.dataset.correta,
          );
          campo.parentElement.classList.toggle(
            "errada",
            campo.checked && campo.value !== pergunta.dataset.correta,
          );
          campo.disabled = true;
        });
        // Mostra a explicação correspondente à pergunta.
        pergunta.querySelector(".resposta").hidden = false;
      });
      // Apresenta a pontuação total do participante.
      resultado.textContent = `Você acertou ${acertos} de ${perguntas.length} perguntas. Revise as questões acima para conferir as respostas corretas e suas explicações.`;

      // Exibe o formulário somente quando todas as questões são respondidas.
      avaliacao.hidden = false;
      // Carrega o Google Forms apenas uma vez por tentativa.
      if (!formularioAvaliacao.hasAttribute("src")) {
        formularioAvaliacao.src = formularioAvaliacao.dataset.src;
      }
    });
    // Limpa a correção e oculta a pesquisa ao refazer o quiz.
    quiz.addEventListener("reset", () => {
      perguntas.forEach((pergunta) => {
        pergunta.querySelectorAll("input").forEach((campo) => {
          campo.disabled = false;
          campo.parentElement.classList.remove("certa", "errada");
        });
        pergunta.querySelector(".resposta").hidden = true;
      });
      resultado.textContent = "";
      avaliacao.hidden = true;
      formularioAvaliacao.removeAttribute("src");
    });
  }
}
