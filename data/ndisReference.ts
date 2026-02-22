import { NDISLineItem } from '../types';

export const COMMON_NDIS_ITEMS: NDISLineItem[] = [
  {
    code: '04_104_0125_6_1',
    name: 'Access Community Social and Rec Activities - Standard',
    priceLimit: 65.47,
    unit: 'Hour',
    category: 'Core',
    description: 'Support to participate in community based social and recreational activities.'
  },
  {
    code: '04_102_0125_6_1',
    name: 'Access Community Social and Rec Activities - Saturday',
    priceLimit: 92.12,
    unit: 'Hour',
    category: 'Core'
  },
  {
    code: '04_103_0125_6_1',
    name: 'Access Community Social and Rec Activities - Sunday',
    priceLimit: 118.78,
    unit: 'Hour',
    category: 'Core'
  },
  {
    code: '01_011_0107_1_1',
    name: 'Assistance With Self-Care Activities - Standard',
    priceLimit: 65.47,
    unit: 'Hour',
    category: 'Core',
    description: 'Assisting with, or supervising, personal tasks of daily life.'
  },
  {
    code: '15_037_0117_1_3',
    name: 'Skill Development And Training',
    priceLimit: 74.63,
    unit: 'Hour',
    category: 'Capacity Building',
    description: 'Individual training provided by a support worker to increase independence.'
  },
  {
    code: '04_590_0125_6_1',
    name: 'Activity Based Transport',
    priceLimit: 1.00,
    unit: 'Km',
    category: 'Core',
    description: 'Billing for kilometers traveled during the support.'
  },
  {
    code: '04_210_0125_6_1',
    name: 'Community Social and Recreational Activities',
    priceLimit: 1.00,
    unit: 'Each',
    category: 'Core',
    description: 'Reimbursement for activity costs (tickets, entry fees) if applicable.'
  }
];

export const getLineItemByCode = (code: string): NDISLineItem | undefined => {
  return COMMON_NDIS_ITEMS.find(item => item.code === code);
};
