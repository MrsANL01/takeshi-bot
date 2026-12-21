import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_CUSTOMER_SERVICE_CONFIG,
  findCustomerAutoReply,
  normalizeCustomerText,
} from "../services/privateCustomerService.js";

test("normaliza acentos, pontuação e espaços", () => {
  assert.equal(normalizeCustomerText("  PREÇOS!!!  "), "precos");
});

test("encontra palavras-chave sem diferenciar maiúsculas e acentos", () => {
  const answer = findCustomerAutoReply(DEFAULT_CUSTOMER_SERVICE_CONFIG, "Vocês têm CARDÁPIO?");
  assert.match(answer, /cardápio/i);
});

test("preenche as variáveis de nome do cliente e da loja", () => {
  const answer = findCustomerAutoReply(DEFAULT_CUSTOMER_SERVICE_CONFIG, "Boa noite!", "Maria");
  assert.match(answer, /Maria/);
  assert.match(answer, /Nossa Sorveteria/);
});

test("não confunde a palavra oi com parte de outra palavra", () => {
  const config = {
    ...DEFAULT_CUSTOMER_SERVICE_CONFIG,
    rules: [{ enabled: true, match: "contains", keywords: ["oi"], response: "SAUDAÇÃO" }],
    fallbackMessage: "RESPOSTA PADRÃO",
  };
  assert.equal(findCustomerAutoReply(config, "Quero uma coisa diferente"), "RESPOSTA PADRÃO");
});

test("usa resposta alternativa quando não encontra palavra-chave", () => {
  const answer = findCustomerAutoReply(DEFAULT_CUSTOMER_SERVICE_CONFIG, "Tenho outra dúvida");
  assert.match(answer, /Não entendi/);
});
