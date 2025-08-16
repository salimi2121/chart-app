export type DataPoint = [number, number | null];
export type MultiDataPoint = [number, (number | null)[]];

export interface ChartData {
  title: string;
  data: DataPoint[] | MultiDataPoint[];
}

export type ChartType = 'single' | 'multi';