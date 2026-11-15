export type TableData = [headers: string[], rows: (string | number)[][]];
export interface ChartSeries {
  label: string;
  data: number[];
}
export type StackedChartData = [labels: string[], datasets: ChartSeries[]];
