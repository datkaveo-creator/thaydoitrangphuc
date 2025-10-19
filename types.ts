
export interface CustomizationOption {
  title: string;
  options: string[];
  type: 'buttons' | 'list';
}

export interface CustomizationState {
  [key: string]: string;
}
