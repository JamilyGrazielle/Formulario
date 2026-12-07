'use strict';

const IDADE_MINIMA = 14;   // AJUSTE conforme a regra real do programa
const IDADE_MAXIMA = 120;
const CHAVE_STORAGE = 'trilhas_inscricoes';

const form = document.querySelector('form');
form.noValidate = true; // desliga as mensagens nativas; usamos as nossas

const campos = {
  nome: form.elements.nome,
  nascimento: form.elements.nascimento,
  cpf: form.elements.cpf,
  sexo: form.elements.sexo,
  email: form.elements.email,
  telefone: form.elements.telefone,
  termos: form.elements.termos,
};

const soDigitos = (texto) => texto.replace(/\D/g, '');

function lerData(valor) {
  const [ano, mes, dia] = valor.split('-').map(Number);
  const data = new Date(ano, mes - 1, dia);
  const valida =
    data.getFullYear() === ano &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia;
  return valida ? data : null;
}

function calcularIdade(nascimento) {
  const hoje = new Date();
  let idade = hoje.getFullYear() - nascimento.getFullYear();
  const aindaNaoFez =
    hoje.getMonth() < nascimento.getMonth() ||
    (hoje.getMonth() === nascimento.getMonth() && hoje.getDate() < nascimento.getDate());
  if (aindaNaoFez) idade--;
  return idade;
}

function cpfValido(cpf) {
  const d = soDigitos(cpf);
  if (d.length !== 11) return false;
  if (/^(\d)\1{10}$/.test(d)) return false; // 111.111.111-11 etc.

  const digito = (tamanho) => {
    let soma = 0;
    for (let i = 0; i < tamanho; i++) soma += Number(d[i]) * (tamanho + 1 - i);
    const resto = (soma * 10) % 11;
    return resto === 10 ? 0 : resto;
  };

  return digito(9) === Number(d[9]) && digito(10) === Number(d[10]);
}

function mascararCPF(valor) {
  const d = soDigitos(valor).slice(0, 11);
  return d
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1-$2');
}

function mascararTelefone(valor) {
  const d = soDigitos(valor).slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}

campos.cpf.addEventListener('input', () => {
  campos.cpf.value = mascararCPF(campos.cpf.value);
});

campos.telefone.addEventListener('input', () => {
  campos.telefone.value = mascararTelefone(campos.telefone.value);
});

/* ---------- Regras de validação ----------
   Cada função devolve '' (ok) ou a mensagem de erro. */

const regras = {
  nome(valor) {
    const nome = valor.trim().replace(/\s+/g, ' ');
    if (!nome) return 'Informe seu nome completo.';
    if (!/^[A-Za-zÀ-ÖØ-öø-ÿ' -]+$/.test(nome)) return 'Use apenas letras no nome.';
    if (nome.split(' ').length < 2) return 'Informe nome e sobrenome.';
    if (nome.length < 5) return 'O nome está muito curto.';
    return '';
  },

  nascimento(valor) {
    if (!valor) return 'Informe sua data de nascimento.';
    const data = lerData(valor);
    if (!data) return 'Data inválida.';
    if (data > new Date()) return 'A data não pode estar no futuro.';
    const idade = calcularIdade(data);
    if (idade > IDADE_MAXIMA) return 'Data de nascimento inválida.';
    if (idade < IDADE_MINIMA) return `Idade mínima para participar: ${IDADE_MINIMA} anos.`;
    return '';
  },

  cpf(valor) {
    if (!valor.trim()) return 'Informe seu CPF.';
    if (soDigitos(valor).length < 11) return 'O CPF deve ter 11 dígitos.';
    if (!cpfValido(valor)) return 'CPF inválido.';
    return '';
  },

  sexo(valor) {
    return valor ? '' : 'Selecione uma opção.';
  },

  email(valor) {
    const email = valor.trim();
    if (!email) return 'Informe seu e-mail.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) return 'E-mail inválido.';
    return '';
  },

  telefone(valor) {
    const d = soDigitos(valor);
    if (!d) return 'Informe seu telefone.';
    if (d.length < 10) return 'Telefone incompleto. Inclua o DDD.';
    const ddd = Number(d.slice(0, 2));
    if (ddd < 11 || ddd > 99) return 'DDD inválido.';
    if (d.length === 11 && d[2] !== '9') return 'Celular deve começar com 9 após o DDD.';
    return '';
  },

  termos(_valor, campo) {
    return campo.checked ? '' : 'Você precisa aceitar os termos para continuar.';
  },
};

/* ---------- Exibição de erros ---------- */

function containerDe(campo) {
  return campo.closest('.campo, .termos');
}

function mostrarErro(campo, mensagem) {
  const container = containerDe(campo);
  let aviso = container.querySelector('.erro');

  if (!aviso) {
    aviso = document.createElement('span');
    aviso.className = 'erro';
    aviso.id = `erro-${campo.id}`;
    aviso.setAttribute('role', 'alert');
    container.appendChild(aviso);
  }

  aviso.textContent = mensagem;
  campo.classList.add('invalido');
  campo.setAttribute('aria-invalid', 'true');
  campo.setAttribute('aria-describedby', aviso.id);
}

function limparErro(campo) {
  const aviso = containerDe(campo).querySelector('.erro');
  if (aviso) aviso.remove();
  campo.classList.remove('invalido');
  campo.removeAttribute('aria-invalid');
  campo.removeAttribute('aria-describedby');
}

function validarCampo(nome) {
  const campo = campos[nome];
  const mensagem = regras[nome](campo.value, campo);
  if (mensagem) mostrarErro(campo, mensagem);
  else limparErro(campo);
  return !mensagem;
}

Object.keys(campos).forEach((nome) => {
  const campo = campos[nome];
  const evento = campo.type === 'checkbox' || campo.tagName === 'SELECT' ? 'change' : 'blur';

  campo.addEventListener(evento, () => validarCampo(nome));
  campo.addEventListener('input', () => {
    if (campo.classList.contains('invalido')) validarCampo(nome);
  });
});

/* ---------- Armazenamento (localStorage) ---------- */

function lerInscricoes() {
  try {
    return JSON.parse(localStorage.getItem(CHAVE_STORAGE)) || [];
  } catch {
    return [];
  }
}

function salvarInscricao(dados) {
  const lista = lerInscricoes();
  lista.push(dados);
  localStorage.setItem(CHAVE_STORAGE, JSON.stringify(lista));
}

/* ---------- Mensagem de status ---------- */

function mostrarStatus(texto, tipo) {
  let status = document.getElementById('status-form');
  if (!status) {
    status = document.createElement('p');
    status.id = 'status-form';
    status.setAttribute('role', 'status');
    form.querySelector('.botoes').before(status);
  }
  status.className = `status ${tipo}`; // "sucesso" ou "falha"
  status.textContent = texto;
}

function limparStatus() {
  document.getElementById('status-form')?.remove();
}

/* ---------- Envio ---------- */

form.addEventListener('submit', (evento) => {
  evento.preventDefault();
  limparStatus();

  const resultados = Object.keys(campos).map((nome) => ({ nome, ok: validarCampo(nome) }));
  const primeiroErro = resultados.find((r) => !r.ok);

  if (primeiroErro) {
    campos[primeiroErro.nome].focus();
    mostrarStatus('Corrija os campos destacados e tente novamente.', 'falha');
    return;
  }

  const dados = {
    nome: campos.nome.value.trim().replace(/\s+/g, ' '),
    nascimento: campos.nascimento.value,
    cpf: soDigitos(campos.cpf.value),
    sexo: campos.sexo.value,
    email: campos.email.value.trim().toLowerCase(),
    telefone: soDigitos(campos.telefone.value),
    dataInscricao: new Date().toISOString(),
  };

  // Regra de negócio: uma inscrição por CPF e por e-mail
  const existentes = lerInscricoes();

  if (existentes.some((i) => i.cpf === dados.cpf)) {
    mostrarErro(campos.cpf, 'Este CPF já está inscrito.');
    campos.cpf.focus();
    return;
  }
  if (existentes.some((i) => i.email === dados.email)) {
    mostrarErro(campos.email, 'Este e-mail já está inscrito.');
    campos.email.focus();
    return;
  }

  try {
    salvarInscricao(dados);
  } catch {
    mostrarStatus('Não foi possível salvar a inscrição. Tente novamente.', 'falha');
    return;
  }

  form.reset(); // dispara o evento "reset", que limpa os erros
  mostrarStatus('Inscrição realizada com sucesso!', 'sucesso');
});

/* ---------- Cancelar (reset) ---------- */

form.addEventListener('reset', () => {
  Object.values(campos).forEach(limparErro);
  limparStatus();
});