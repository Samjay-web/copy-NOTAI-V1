
import React from 'react';

export enum ModelType {
  DASHBOARD = 'DASHBOARD',
  BIZ_ANALYSIS = 'BIZ_ANALYSIS',
  REPORT_DATA = 'REPORT_DATA',
  CVP = 'CVP',
  ROI = 'ROI',
  EOQ = 'EOQ',
  ABC = 'ABC',
  BSC = 'BSC',
  PRICING = 'PRICING',
  DUPONT = 'DUPONT',
  SETTINGS = 'SETTINGS',
  USER_MGMT = 'USER_MGMT'
}

// Fixed: Added AIProvider enum which was missing but required by AIAdvisor.tsx
export enum AIProvider {
  GEMINI = 'GEMINI',
  DEEPSEEK = 'DEEPSEEK'
}

export enum AccountingStandard {
  ASBE = 'ASBE', // 企业会计准则
  CAS_SMALL = 'CAS_SMALL' // 小企业会计准则
}

export interface User {
  id: string;
  username: string;
  role: 'ADMIN' | 'USER';
  permissions: ModelType[];
}

export interface TrialBalanceItem {
  code: string;
  name: string;
  openingBalance: number;
  debit: number;
  credit: number;
  closingBalance: number;
}

export interface FinancialReportData {
  standard: AccountingStandard;
  lastUpdated: string;
  balanceSheet: Record<string, number>;
  balanceSheetYearStart: Record<string, number>; // 新增：年初余额数据
  incomeStatement: Record<string, number>;
  cashFlow: Record<string, number>;
  trialBalance?: TrialBalanceItem[];
}

export type IndustryType = 'retail' | 'manufacturing' | 'tech';
export type ThemeType = 'light' | 'dark' | 'system';

export interface ModelData {
  id: string;
  name: string;
  icon: React.ReactNode;
}

export interface GlobalImportedData {
  [ModelType.CVP]?: { price: number; unitCost: number; fixedCost: number; currentSales: number };
  [ModelType.ROI]?: { initialInvestment: number; annualCashFlow: number; discountRate: number; years: number };
  [ModelType.EOQ]?: { demand: number; orderCost: number; holdingCost: number };
  [ModelType.DUPONT]?: { netProfit: number; revenue: number; totalAssets: number; totalEquity: number };
  [ModelType.PRICING]?: { baseCost: number; referencePrice: number; elasticity: number };
  [ModelType.ABC]?: { 
    activities: { id: number; name: string; cost: number; driver: string; totalVolume: number }[];
    products: { id: number; name: string; usage: number[] }[];
  };
}
