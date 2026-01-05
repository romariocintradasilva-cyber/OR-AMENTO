
import { BudgetState, DebtItem } from './types';
import { PIX_INFO } from './constants';

export const formatCurrency = (value: number) => {
  return value.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
};

/**
 * Formata um número para string de moeda brasileira (ex: 1234.56 -> 1.234,56)
 * sem o símbolo R$ para uso em inputs.
 */
export const formatDisplayCurrency = (value: number): string => {
  if (isNaN(value)) return '0,00';
  return new Intl.NumberFormat('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

/**
 * Converte a string digitada (ex: "1.234,56") de volta para número (1234.56)
 */
export const parseCurrencyString = (value: string): number => {
  // Remove tudo que não é dígito
  const cleanValue = value.replace(/\D/g, '');
  if (!cleanValue) return 0;
  // Transforma em número considerando os dois últimos dígitos como centavos
  return parseFloat(cleanValue) / 100;
};

const formatSection = (title: string, items: DebtItem[], emoji: string) => {
  const activeItems = items.filter(i => i.active);
  if (activeItems.length === 0) return '';
  
  let text = `\n${emoji} ${title}\n`;
  activeItems.forEach(item => {
    text += `${title} ${item.year}: ${formatCurrency(item.value)}\n`;
  });
  return text;
};

export const generateBudgetText = (state: BudgetState): string => {
  const { vehicle, licensing, bombeiro, ipva, fines, activeDebt, serviceFee } = state;

  const totalDebts = 
    licensing.reduce((acc, i) => acc + (i.active ? i.value : 0), 0) +
    bombeiro.reduce((acc, i) => acc + (i.active ? i.value : 0), 0) +
    ipva.reduce((acc, i) => acc + (i.active ? i.value : 0), 0) +
    fines.total +
    activeDebt.total;

  const grandTotal = totalDebts + serviceFee;

  let text = `*ORÇAMENTO DOS DÉBITOS*\n`;
  text += `Despachante: ${vehicle.despachante}\n`;
  text += `Data: ${vehicle.date}\n\n`;
  
  text += `🚗 *DADOS DO VEÍCULO*\n`;
  text += `Placa: ${vehicle.plate || '[Preencher]'}\n`;
  text += `RENAVAM: ${vehicle.renavam || '[Preencher]'}\n`;
  text += `UF: ${vehicle.uf || '[Preencher]'}\n\n`;

  text += `📋 *DETALHAMENTO DE DÉBITOS*`;
  
  text += formatSection('Licenciamento', licensing, '🔹');
  text += formatSection('Taxa Bombeiro', bombeiro, '🔹');
  text += formatSection('IPVA', ipva, '🔹');

  if (fines.count > 0 || fines.total > 0) {
    text += `\n🔹 *MULTAS E DÍVIDA ATIVA*\n`;
    text += `Multas: ${fines.count} multa(s) — Total: ${formatCurrency(fines.total)}\n`;
  }
  
  if (activeDebt.count > 0 || activeDebt.total > 0) {
    if (!(fines.count > 0 || fines.total > 0)) text += `\n🔹 *MULTAS E DÍVIDA ATIVA*\n`;
    text += `Dívida Ativa: ${activeDebt.count} débito(s) — Total: ${formatCurrency(activeDebt.total)}\n`;
  }

  text += `\n💰 *RESUMO DOS VALORES*\n`;
  text += `Soma dos Débitos: ${formatCurrency(totalDebts)}\n`;
  text += `Honorários (Serviço): ${formatCurrency(serviceFee)}\n`;
  text += `*TOTAL GERAL: ${formatCurrency(grandTotal)}*\n\n`;

  text += `Dados para PIX:\n`;
  text += `CNPJ: ${PIX_INFO.cnpj}\n`;
  text += `${PIX_INFO.name}\n`;
  text += `Banco: ${PIX_INFO.bank}\n\n`;

  text += `_Observações: Valores sujeitos a alteração diária devido a juros e multas do sistema do DETRAN/Secretaria da Fazenda._`;

  return text;
};
