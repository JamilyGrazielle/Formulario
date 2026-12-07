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