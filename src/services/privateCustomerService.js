/**
 * Atendente automático para conversas privadas.
 * Personalize mensagens e palavras-chave em database/customer-service.json.
 */
import fs from "node:fs";
import path from "node:path";
import { DATABASE_DIR } from "../config.js";
import { errorLog } from "../utils/logger.js";

const CONFIG_PATH = path.join(DATABASE_DIR, "customer-service.json");

export const DEFAULT_CUSTOMER_SERVICE_CONFIG = {
  enabled: true,
  storeName: "Nossa Sorveteria",
  fallbackMessage:
    "Não entendi sua mensagem. 😊 Escreva *cardápio*, *sabores*, *preços*, *entrega* ou *horário*. Para pedir ajuda, escreva *atendente*.",
  rules: [
    {
      enabled: true,
      name: "Cardápio",
      match: "contains",
      keywords: ["cardápio", "cardapio", "menu"],
      response:
        "🍨 Este é nosso cardápio: [COLOQUE AQUI O LINK OU A LISTA DE PRODUTOS].\n\nO que você gostaria de pedir?",
    },
    {
      enabled: true,
      name: "Sabores",
      match: "contains",
      keywords: ["sabores", "sabor"],
      response:
        "😋 Nossos sabores disponíveis são: [EDITE AQUI A LISTA DE SABORES].",
    },
    {
      enabled: true,
      name: "Preços",
      match: "contains",
      keywords: ["preço", "precos", "preços", "valor", "valores", "quanto custa"],
      response:
        "💰 Nossos preços são: [EDITE AQUI OS PREÇOS E TAMANHOS].",
    },
    {
      enabled: true,
      name: "Entrega",
      match: "contains",
      keywords: ["entrega", "delivery", "taxa", "frete", "retirada", "buscar"],
      response:
        "🛵 Entregamos em: [EDITE AQUI OS BAIRROS, TAXAS E OPÇÕES DE RETIRADA].",
    },
    {
      enabled: true,
      name: "Horário",
      match: "contains",
      keywords: ["horário", "horario", "funcionamento", "abre", "aberto", "fecha", "fechado"],
      response:
        "🕒 Nosso horário de funcionamento é: [EDITE AQUI OS DIAS E HORÁRIOS].",
    },
    {
      enabled: true,
      name: "Atendente humano",
      match: "contains",
      keywords: ["atendente", "humano", "pessoa", "falar com alguém", "falar com alguem"],
      response:
        "Claro! 😊 Para falar com nossa equipe: [EDITE AQUI O TELEFONE OU HORÁRIO DO ATENDIMENTO HUMANO].",
    },
    {
      enabled: true,
      name: "Saudação",
      match: "contains",
      keywords: ["oi", "olá", "ola", "bom dia", "boa tarde", "boa noite", "tudo bem"],
      response:
        "Olá, {nome}! 🍦 Seja bem-vindo(a) à {loja}. Como podemos ajudar?\n\nEscreva *cardápio* para conhecer nossos produtos.",
    },
  ],
};

export function normalizeCustomerText(value) {
  return String(value ?? "")
    .toLocaleLowerCase("pt-BR")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function containsWholePhrase(message, phrase) {
  return Boolean(phrase) && (" " + message + " ").includes(" " + phrase + " ");
}

function renderTemplate(template, customerName, storeName) {
  return String(template)
    .replaceAll("{nome}", customerName || "tudo bem")
    .replaceAll("{loja}", storeName || "Nossa Sorveteria");
}

/** Função pura exportada para validar as regras de resposta com testes. */
export function findCustomerAutoReply(config, messageText, customerName = "") {
  const normalizedMessage = normalizeCustomerText(messageText);
  if (!normalizedMessage) return null;

  const rules = Array.isArray(config?.rules) ? config.rules : [];
  for (const rule of rules) {
    if (rule?.enabled === false || !Array.isArray(rule?.keywords)) continue;

    const matched = rule.keywords
      .map(normalizeCustomerText)
      .filter(Boolean)
      .some((keyword) =>
        rule.match === "exact"
          ? normalizedMessage === keyword
          : containsWholePhrase(normalizedMessage, keyword),
      );

    if (matched && typeof rule.response === "string" && rule.response.trim()) {
      return renderTemplate(rule.response.trim(), customerName, config.storeName);
    }
  }

  if (typeof config?.fallbackMessage === "string" && config.fallbackMessage.trim()) {
    return renderTemplate(config.fallbackMessage.trim(), customerName, config.storeName);
  }
  return null;
}

function loadCustomerServiceConfig() {
  fs.mkdirSync(DATABASE_DIR, { recursive: true });
  if (!fs.existsSync(CONFIG_PATH)) {
    fs.writeFileSync(
      CONFIG_PATH,
      JSON.stringify(DEFAULT_CUSTOMER_SERVICE_CONFIG, null, 2) + "\n",
      "utf8",
    );
  }

  try {
    const config = JSON.parse(fs.readFileSync(CONFIG_PATH, "utf8"));
    if (!config || typeof config !== "object" || Array.isArray(config)) {
      throw new Error("A configuração precisa ser um objeto JSON.");
    }
    return { ...DEFAULT_CUSTOMER_SERVICE_CONFIG, ...config };
  } catch (error) {
    errorLog(
      "Não foi possível ler database/customer-service.json: " +
        error.message +
        ". Usando as respostas padrão.",
    );
    return DEFAULT_CUSTOMER_SERVICE_CONFIG;
  }
}

export async function handlePrivateCustomerMessage({ webMessage, commonFunctions }) {
  const config = loadCustomerServiceConfig();
  if (config.enabled === false) return;

  const messageText = commonFunctions?.fullMessage;
  // Áudio, figurinha ou imagem sem legenda não geram resposta automática nesta etapa.
  if (!messageText || messageText === "#auto-command") return;

  const reply = findCustomerAutoReply(
    config,
    messageText,
    webMessage?.pushName ?? "",
  );
  if (reply) {
    await commonFunctions.sendReply(reply);
  }
}
