class Consulta {
  constructor(medico, paciente, dataHora) {
    this.id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
    this.medico = medico;
    this.paciente = paciente;
    this.dataHora = dataHora;
    this.status = "Agendada";
    this.atendimento = null;
    this.paciente.adicionarConsulta(this);
  }

  realizarAtendimento(observacoes, diagnostico) {
    this.status = "Realizada";
    this.atendimento = new Atendimento(observacoes, diagnostico);
    return this.atendimento;
  }
}