"use strict";

(function exposeDeliveryForm(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.DutraDelivery = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function createDeliveryForm() {
  const STATUS_LABELS = Object.freeze({
    pending: "Pendente",
    delivered: "Entregue",
    occurrence: "Ocorrência",
    partial: "Falta parcial (registro anterior)",
    refused: "Recusa"
  });

  const RULES = Object.freeze({
    delivered: Object.freeze({
      photoRequired: true,
      hint: "Fotografe o canhoto assinado. A baixa só será concluída após a foto ser preservada."
    }),
    refused: Object.freeze({
      photoRequired: false,
      hint: "Selecione o motivo da recusa."
    }),
    occurrence: Object.freeze({
      photoRequired: false,
      hint: "Descreva a ocorrência. Em falta parcial, selecione o item e informe a quantidade física."
    })
  });

  const REFUSAL_REASONS = Object.freeze(["L02 - AREA DE RISCO","L03 - ÁREA RESTRITA TIPO VEICULO","L06 - ENDEREÇO ENTREGA Ñ LOCALIZADO","L07 - ENTREGA FORA DO HOR. DESCARGA","L08 - NÃO ATENDIMENTO AGENDAMENTO","L10 - EXPEDIÇÃO DE PRODUTO INCORRETA","L11 - FALTA DE TEMPO REALIZAR ENTREGA","L12 - FALTA EQUIPE/VEICULO ENTREGA","L13 - FALTA MERCADORIA ATO DA ENTREGA","L14 - FORA DIA DE ENTREGA","L15 - INVERSÃO ENTREGA PROD TRANSP.","L16 - PALET. DA EXPED FORA DO PADRÃO","L17 - PRAZO VALIDADE DESACORDO PEDIDO","L18 - PROBLEMA ROTEIRIZAÇÃO","L19 - PROBLEMAS MECÂNICOS","L21 - PRODUTO AVARIADO NO TRANSPORTE","L23 - SINISTRO / ROUBO","L24 - PROBLEMA REFRIGERAÇÃO VEICULO","L25 - ATRASO CARREGAMENTO/SAIDA ROTA","L26 - RETORNO SEM CONTATO CAL/CCO","L27 - TRANSPORTADOR NÃO FOI CLIENTE","L28 - ÁREA COMERCIAL NÃO CONTACTADA","L29 - EXCESSO VEÍCULOS P/ DESCARGA","L00 - REPOSIÇÃO PRODUTOS","V01 - CLIENT C/ ESTOQUE CHEIO/S. ESP","V02 - CLIENTE NÃO FEZ O PEDIDO","V03 - CLIEN. S/ RESPONSÁVEL P/ RECEBER","V04 - CLIENTE SEM DINHEIRO","V06 - CONDIÇÃO DE PAGAMENTO ERRADA","V07 - ENDEREÇO INEXISTENTE / ERRADO","V08 - PEDIDO SEM AGENDAMENTO","V09 - ESTABELECIMENTO FECHADO/BALANÇO","V12 - INFOS CLIENTE FALTANTES/INCOMP","V13 - CLIENTE NÃO RECEBE PROD FRAÇÃO","V14 - PEDIDO C/ PREÇO INCORRETO","V15 - PEDIDO C/ PRODUTO INCORRETO","V16 - PEDIDO C/ QUANTIDADE INCORRETA","V17 - PEDIDO CANCELADO PELO CLIENTE","V18 - PEDIDO EM DUPLICIDADE","V20 - PROD. N CADASTRADO NO CLIENTE","V21 - PRODUTO VENCIDO NO CLIENTE","V22 - SEM PROMOTOR DE VENDAS","V23 - VALIDADE DESACORDO C/ CLIENTE","V24 - VALIDADE PROXIMA AO VENCIMENTO","V25 - CLIENTE RECLAMA TROCA","V26 - ATRASO ENVIO REMESSA ROTEIR","V27 - FALTA ENVIO DO ARQUIVO XML","V28 - DEVOLUÇÃO PEDIDO P/ FALTA PROD","I02 - DATA TROCADA OU ERRADA","I03 - DESSORANDO","I04 - BOLO","I05 - TALHADO","I06 - MOLHADO","I07 - EMPEDRADO","I08 - FALHA SOLDA EMBALAGEM","I09 - EMBALAGEM AMASSADA","I10 - VAZAMENTO","I11 - CÓDIGO BARRAS","I12 - ESTUFAMENTO","I13 - FALTA PRODUTO","I14 - ODOR ALTERADO","I15 - SABOR ALTERADO","I16 - COR FORA DO PADRÃO","I17 - CORPO ESTRANHO","I18 - CONSISTÊNCIA ALTERADA","I21 - ASPECTO ALTERADO","I01 - DATAS FAB/LOTE OU VECTO ILEGÍV","O04 - COMPLEMENTAR DE ICMS","O05 - ACESSO IMPEDIDO","O07 - PROBLEMAS COM TRIBUTAÇÃO","O08 - VEÍCULO RETIDO FISCALIZAÇÃO","O09 - ERRO EMISSÃO NF PELO SAP","O10 - CLIENTE SEM SISTEMA","V11 - DEV/RET - EXCESSO TEMPO RETIDO CLIENTE","80 - Reentrega","L31 - DEV/RET - PROBLEMAS FATURAMENTO/EXPED","99 - Deixar Nota Fiscal"]);
  const LEGACY_REFUSAL_REASONS = ["Pedido Duplicado", "Sem Pedido"];
  const PRODUCT_TYPES = Object.freeze(["damage", "shortage", "surplus"]);
  const OCCURRENCE_TYPES = Object.freeze(["general", "partial_shortage", ...PRODUCT_TYPES]);

  function statusLabel(status) {
    return STATUS_LABELS[status] || String(status || "");
  }

  function requirements(status) {
    return RULES[status] || null;
  }

  function numberValue(value, label) {
    const text = String(value ?? "").trim().replace(",", ".");
    if (!/^\d+(?:\.\d{1,4})?$/.test(text)) throw new Error(`Informe ${label} válida.`);
    const number = Number(text);
    if (!Number.isFinite(number) || number < 0) throw new Error(`Informe ${label} válida.`);
    return number;
  }

  function validateInput(input) {
    const status = String(input?.status || "").trim();
    const rule = requirements(status);
    if (!rule) throw new Error("Escolha uma situação válida.");
    if (!input?.started) throw new Error("Toque em “Iniciar descarregamento” antes de concluir.");

    const observation = String(input?.observation || "").trim();
    if (observation.length > 940) throw new Error("A observação deve ter no máximo 940 caracteres.");
    const receiverName = status === "delivered" ? String(input?.receiverName || "").trim() : "";
    const validReceiver = receiverName.length >= 2 && receiverName.length <= 40 &&
      /^[\p{L}]+(?:[ '’-][\p{L}]+)*$/u.test(receiverName);
    if (status === "delivered" && !validReceiver) {
      throw new Error("Informe o nome do recebedor.");
    }
    if (rule.photoRequired && !input?.hasPhoto) {
      throw new Error("Fotografe o canhoto assinado para confirmar a entrega.");
    }

    let reason = "";
    let occurrenceType = "";
    let itemCode = "";
    let expectedQuantity = "";
    let receivedQuantity = "";

    if (status === "refused") {
      reason = String(input?.refusalReason || "").trim();
      if (![...REFUSAL_REASONS, ...LEGACY_REFUSAL_REASONS].includes(reason)) throw new Error("Selecione um motivo de recusa válido.");
    } else if (status === "occurrence") {
      occurrenceType = String(input?.occurrenceType || "").trim();
      const codedReason = REFUSAL_REASONS.includes(occurrenceType) ? occurrenceType : "";
      if (codedReason) occurrenceType = "general";
      if (!OCCURRENCE_TYPES.includes(occurrenceType)) throw new Error("Selecione o tipo da ocorrência.");
      if (occurrenceType === "general") {
        reason = codedReason || String(input?.reason || "").trim();
        if (reason.length < 3) throw new Error("Descreva o motivo da ocorrência.");
        if (reason.length > 1000) throw new Error("O motivo deve ter no máximo 1.000 caracteres.");
      } else if (PRODUCT_TYPES.includes(occurrenceType)) {
        if (!input.productItems?.length) throw new Error("Selecione os produtos afetados da NF-e.");
        if (occurrenceType === "damage" && input.productItems.some(item => !item.file)) {
          throw new Error("Anexe uma foto para cada produto avariado.");
        }
      } else {
        itemCode = String(input?.itemCode || "").trim();
        if (!itemCode) throw new Error("Selecione o item em falta.");
        expectedQuantity = String(input?.expectedQuantity || "").trim();
        receivedQuantity = String(input?.receivedQuantity || "").trim();
        const expected = numberValue(expectedQuantity, "a quantidade total da NF-e");
        const received = numberValue(receivedQuantity, "a quantidade física recebida");
        if (received >= expected) {
          throw new Error("A quantidade física deve ser menor que a quantidade total da NF-e.");
        }
        reason = "Falta parcial";
      }
    }

    return {
      status, reason, observation, receiverName, occurrenceType, itemCode, expectedQuantity, receivedQuantity
    };
  }

  return {
    STATUS_LABELS, REFUSAL_REASONS, OCCURRENCE_TYPES, PRODUCT_TYPES,
    statusLabel, requirements, validateInput
  };
});
