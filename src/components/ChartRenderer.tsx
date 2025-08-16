import React from 'react';
import LineChart from './LineChart';
import { ChartData } from '../types';

interface ChartRendererProps {
  chartsData: ChartData[];
}

const ChartRenderer: React.FC<ChartRendererProps> = ({ chartsData }) => {
  return (
    <div className="charts-container">
      {chartsData.map((chartData, index) => (
        <div key={index} className="chart-wrapper">
          <LineChart data={chartData} />
        </div>
      ))}
    </div>
  );
};

export default ChartRenderer;