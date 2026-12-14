// ==========================================
// DADOS INICIAIS E CONTROLE DA INTERFACE
// ==========================================
const medicos = [
  new Medico("Carlos Silva", "12345-SP", "Cardiologia"),
  new Medico("Ana Paula", "67890-MG", "Clínica Geral")
];

const pacientes = [
  new Paciente("Mariana Souza", "111.222.333-44", "(11) 98888-7777"),
  new Paciente("João Pedro", "555.666.777-88", "(31) 97777-6666")
];

const consultas = [];

const selectMedico = document.getElementById("selectMedico");
const selectPaciente = document.getElementById("selectPaciente");
const selectConsulta = document.getElementById("selectConsulta");
const selectConsultaExame = document.getElementById("selectConsultaExame");
const listaConsultas = document.getElementById("listaConsultas");

function formatarData(valor) {
  if (!valor) return "";
  const data = new Date(valor);
  return Number.isNaN(data.getTime()) ? valor : data.toLocaleString("pt-BR");
}

function popularSelects() {
  selectMedico.innerHTML = medicos
    .map((m, idx) => `<option value="${idx}">${m.resumo()}</option>`)
    .join("");

  selectPaciente.innerHTML = pacientes
    .map((p, idx) => `<option value="${idx}">${p.resumo()}</option>`)
    .join("");

  selectConsulta.innerHTML = consultas.length
    ? consultas
        .map(
          (c) =>
            `<option value="${c.id}">${formatarData(c.dataHora)} — ${c.paciente.nome} com ${c.medico.nome} [${c.status}]</option>`
        )
        .join("")
    : `<option value="">Nenhuma consulta cadastrada</option>`;

  const consultasAtendidas = consultas.filter((c) => c.atendimento !== null);
  selectConsultaExame.innerHTML = consultasAtendidas.length
    ? consultasAtendidas
        .map(
          (c) =>
            `<option value="${c.id}">${c.paciente.nome} — ${c.atendimento.diagnostico}</option>`
        )
        .join("")
    : `<option value="">Realize um atendimento primeiro</option>`;
}

function renderizarConsultas() {
  if (!consultas.length) {
    listaConsultas.innerHTML = "<p>Nenhuma consulta registrada ainda.</p>";
    return;
  }

  listaConsultas.innerHTML = consultas
    .map((c) => {
      const atendimentoHtml = c.atendimento
        ? `
          <p><strong>Diagnóstico:</strong> ${c.atendimento.diagnostico}</p>
          <p><strong>Observações:</strong> ${c.atendimento.observacoes || "Nenhuma"}</p>
          <div>
            <strong>Exames solicitados:</strong>
            ${
              c.atendimento.examesSolicitados.length
                ? c.atendimento.examesSolicitados
                    .map(
                      (e) => `
                      <div class="exame-box">
                        <strong>${e.nome}</strong> (${e.tipo}) — Agendado para: ${formatarData(e.dataAgendada)}<br/>
                        Status: ${
                          e.resultado
                            ? `Resultado: <strong>${e.resultado}</strong>`
                            : `<em>Aguardando resultado</em> — <button type="button" onclick="lancarResultado('${c.id}', '${e.id}')">Registrar Resultado</button>`
                        }
                      </div>`
                    )
                    .join("")
                : "<p>Nenhum exame solicitado.</p>"
            }
          </div>
        `
        : "<p><em>Atendimento ainda não realizado.</em></p>";

      return `
        <div class="consulta-item">
          <div>
            <span class="badge">${c.status}</span>
            <strong>${formatarData(c.dataHora)}</strong>
          </div>
          <p><strong>${c.paciente.resumo()}</strong> com <strong>${c.medico.resumo()}</strong></p>
          ${atendimentoHtml}
        </div>
      `;
    })
    .join("");
}

window.lancarResultado = function (consultaId, exameId) {
  const consulta = consultas.find((c) => c.id === consultaId);
  if (!consulta || !consulta.atendimento) return;
  const exame = consulta.atendimento.examesSolicitados.find((e) => e.id === exameId);
  if (!exame) return;

  const resultado = prompt(`Digite o resultado para "${exame.nome}":`);
  if (resultado && resultado.trim()) {
    exame.registrarResultado(resultado.trim());
    renderizarConsultas();
  }
};

document.getElementById("formConsulta").addEventListener("submit", (e) => {
  e.preventDefault();
  const medico = medicos[Number(selectMedico.value)];
  const paciente = pacientes[Number(selectPaciente.value)];
  const dataHora = document.getElementById("dataConsulta").value;

  consultas.push(new Consulta(medico, paciente, dataHora));
  popularSelects();
  renderizarConsultas();
  e.target.reset();
});

document.getElementById("formAtendimento").addEventListener("submit", (e) => {
  e.preventDefault();
  const consulta = consultas.find((c) => c.id === selectConsulta.value);
  if (!consulta) return;

  const diagnostico = document.getElementById("diagnostico").value.trim();
  const observacoes = document.getElementById("observacoes").value.trim();
  consulta.realizarAtendimento(observacoes, diagnostico);

  popularSelects();
  renderizarConsultas();
  e.target.reset();
});

document.getElementById("formExame").addEventListener("submit", (e) => {
  e.preventDefault();
  const consulta = consultas.find((c) => c.id === selectConsultaExame.value);
  if (!consulta || !consulta.atendimento) return;

  const nome = document.getElementById("nomeExame").value.trim();
  const tipo = document.getElementById("tipoExame").value;
  const dataAgendada = document.getElementById("dataExame").value;

  consulta.atendimento.solicitarExame(nome, tipo, dataAgendada);
  renderizarConsultas();
  e.target.reset();
});

const exemploConsulta = new Consulta(medicos[0], pacientes[0], "2026-12-20T10:00");
const exemploAtend = exemploConsulta.realizarAtendimento( "Paciente estável.",
  "Avaliação clínica inicial");
exemploAtend.solicitarExame("Hemograma Completo", "Laboratorial", "2026-12-22T08:00");
popularSelects();
renderizarConsultas();