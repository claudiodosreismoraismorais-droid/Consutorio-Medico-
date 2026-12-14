class Exame {
  constructor(nome, tipo, dataAgendada) {
    this.id = crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
    this.nome = nome;
    this.tipo = tipo;
    this.dataAgendada = dataAgendada;
    this.resultado = null;
  }

  registrarResultado(resultado) {
    this.resultado = resultado;
  }
}