
export interface DebtItem {
  year: number;
  value: number;
  active: boolean;
}

export interface GenericDebt {
  count: number;
  total: number;
}

export interface VehicleData {
  plate: string;
  renavam: string;
  uf: string;
  despachante: string;
  date: string;
}

export interface BudgetState {
  vehicle: VehicleData;
  licensing: DebtItem[];
  bombeiro: DebtItem[];
  ipva: DebtItem[];
  fines: GenericDebt;
  activeDebt: GenericDebt;
  serviceFee: number;
}
