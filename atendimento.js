class Atendimento {
  constructor(observacoes, diagnostico) {
    this.observacoes = observacoes;
    this.diagnostico = diagnostico;
    this.examesSolicitados = [];
    this.dataRegistro = new Date();
  }

  solicitarExame(nome, tipo, dataAgendada) {
    const exame = new Exame(nome, tipo, dataAgendada);
    this.examesSolicitados.push(exame);
    return exame;
  }
}