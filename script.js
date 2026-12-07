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
  // valor vem como "AAAA-MM-DD". Evita new Date(valor) por causa de fuso horário.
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