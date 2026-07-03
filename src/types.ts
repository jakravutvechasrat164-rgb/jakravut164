export interface CalculationLog {
  id: string;
  date: string;
  processName: string;
  materialType: string;
  inputWeight: number;
  productWeight: number;
  wasteWeight: number;
  recoveredWeight: number;
  yieldPercent: number;
  wastePercent: number;
  recoveryPercent: number;
  unit: string;
  eFactor: number; // Environmental factor: (wasteWeight - recoveredWeight) / productWeight
  analysis?: string; // AI recommendation text
  materialCost?: number; // Total Material Cost / ต้นทุนวัตถุดิบรวม
  trueCostPerUnit?: number; // True Cost after waste / ต้นทุนจริงหลังหัก Waste ต่อหน่วยผลผลิตสุทธิ
  spreadsheetSynced: boolean;
  spreadsheetId?: string;
  sheetUrl?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface MaterialTemplate {
  name: string;
  typicalYieldRange: { min: number; max: number };
  typicalRecoveryRate: { min: number; max: number };
  sustainabilityTips: string;
  commonUses: string;
}
