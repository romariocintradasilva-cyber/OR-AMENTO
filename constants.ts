
import { BudgetState } from './types';

export const YEARS = [2021, 2022, 2023, 2024, 2025, 2026];

export const BRAZIL_STATES = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
  'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
  'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
];

export const INITIAL_STATE: BudgetState = {
  vehicle: {
    plate: '',
    renavam: '',
    uf: '',
    despachante: 'Auto Escola Louanna',
    date: new Date().toLocaleDateString('pt-BR'),
  },
  licensing: YEARS.map(year => ({ year, value: 0, active: false })),
  bombeiro: YEARS.map(year => ({ year, value: 0, active: false })),
  ipva: YEARS.map(year => ({ year, value: 0, active: false })),
  fines: { count: 0, total: 0 },
  activeDebt: { count: 0, total: 0 },
  serviceFee: 0,
};

export const PIX_INFO = {
  cnpj: "13.099.129/0001-40",
  name: "Auto Escola Louanna",
  bank: "Sicoob"
};
