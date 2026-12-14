// --- models/ ---
class Exame {
  constructor(nome, tipo, dataAgendada) {
    this.id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
    this.nome = nome;
    this.tipo = tipo;
    this.dataAgendada = dataAgendada;
    this.resultado = null;
  }
  registrarResultado(resultado) {
    this.resultado = resultado;
  }
}

class Atendimento {
  constructor(observacoes, diagnostico) {
    this.observacoes = observacoes;
    this.diagnostico = diagnostico;
    this.examesSolicitados = [];
    this.dataRegistro = new Date().toISOString();
  }
  solicitarExame(nome, tipo, dataAgendada) {
    const exame = new Exame(nome, tipo, dataAgendada);
    this.examesSolicitados.push(exame);
    return exame;
  }
}

class Paciente {
  constructor(nome, cpf, telefone) {
    this.nome = nome;
    this.cpf = cpf;
    this.telefone = telefone;
    this.historicoConsultas = [];
    this.consentimentoLGPD = null;
  }
  adicionarConsulta(consulta) {
    this.historicoConsultas.push(consulta);
  }
  definirConsentimento(consentimento) {
    this.consentimentoLGPD = consentimento;
  }
  resumo() {
    return `${this.nome} (CPF: ${this.cpf})`;
  }
}

class Medico {
  constructor(nome, crm, especialidade, id = null) {
    this.id = id || "MED-" + Math.random().toString(36).slice(2, 8).toUpperCase();
    this.nome = nome;
    this.crm = crm;
    this.especialidade = especialidade;
  }
  resumo() {
    return `Dr(a). ${this.nome} [ID: ${this.id}] (${this.especialidade} - CRM ${this.crm})`;
  }
}

class Consulta {
  constructor(medico, paciente, dataHora) {
    this.id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now() + Math.random());
    this.medico = medico;
    this.medicoId = medico ? medico.id : null;
    this.paciente = paciente;
    this.dataHora = dataHora;
    this.status = "Agendada";
    this.atendimento = null;
    this.pagamentoPix = null;
    if (this.paciente && typeof this.paciente.adicionarConsulta === "function") {
      this.paciente.adicionarConsulta(this);
    }
  }
  realizarAtendimento(observacoes, diagnostico) {
    this.status = "Realizada";
    this.atendimento = new Atendimento(observacoes, diagnostico);
    return this.atendimento;
  }
  vincularPagamentoPix(pagamentoPix) {
    this.pagamentoPix = pagamentoPix;
  }
  cancelar() {
    this.status = "Cancelada";
  }
}

// --- compliance/ ---
class ConsentimentoLGPD {
  constructor(paciente, finalidades = []) {
    this.id = typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
    this.pacienteCpf = paciente ? paciente.cpf : null;
    this.finalidades = Array.isArray(finalidades) ? finalidades : [];
    this.aceito = true;
    this.dataHoraAceite = new Date().toISOString();
    this.dataHoraRevogacao = null;
    this.versaoTermo = "v1.0-2026";
  }
  revogar() {
    this.aceito = false;
    this.dataHoraRevogacao = new Date().toISOString();
  }
}

class PagamentoPix {
  constructor(consulta, valor, chavePixRecebedor, nomeRecebedor, cidade) {
    this.txid = "CONS" + String(Date.now()).slice(-10);
    this.consultaId = consulta ? consulta.id : null;
    this.valor = Number(valor).toFixed(2);
    this.chavePix = chavePixRecebedor;
    this.nomeRecebedor = String(nomeRecebedor || "CONSULTORIO").slice(0, 25);
    this.cidade = String(cidade || "BRASIL").slice(0, 15);
    this.status = "Pendente";
    this.dataCriacao = new Date().toISOString();
    this.dataPagamento = null;
  }
  gerarCopiaECola() {
    const campo = (id, conteudo) => {
      const texto = String(conteudo);
      return `${id}${String(texto.length).padStart(2, "0")}${texto}`;
    };
    const merchantAccount =
      campo("00", "br.gov.bcb.pix") +
      campo("01", this.chavePix) +
      campo("02", `Consulta ${this.txid}`);
    const payloadSemCRC =
      campo("00", "01") +
      campo("26", merchantAccount) +
      campo("52", "0000") +
      campo("53", "986") +
      campo("54", this.valor) +
      campo("58", "BR") +
      campo("59", this.nomeRecebedor) +
      campo("60", this.cidade) +
      campo("62", campo("05", this.txid)) +
      "6304";
    return payloadSemCRC + this.calcularCRC16(payloadSemCRC);
  }
  calcularCRC16(str) {
    let crc = 0xffff;
    for (let i = 0; i < str.length; i++) {
      crc ^= str.charCodeAt(i) << 8;
      for (let j = 0; j < 8; j++) {
        crc = (crc & 0x8000) !== 0 ? (crc << 1) ^ 0x1021 : crc << 1;
      }
    }
    return (crc & 0xffff).toString(16).toUpperCase().padStart(4, "0");
  }
  confirmarPagamento() {
    this.status = "Pago";
    this.dataPagamento = new Date().toISOString();
  }
}
