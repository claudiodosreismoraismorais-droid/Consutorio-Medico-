class Paciente {
  constructor(nome, cpf, telefone) {
    this.nome = nome;
    this.cpf = cpf;
    this.telefone = telefone;
    this.historicoConsultas = [];
  }

  adicionarConsulta(consulta) {
    this.historicoConsultas.push(consulta);
  }

  resumo() {
    return `${this.nome} (CPF: ${this.cpf})`;
  }
}