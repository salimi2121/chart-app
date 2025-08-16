import React, { useState, useEffect } from 'react';
import ChartRenderer from './components/ChartRenderer';
import { ChartData } from './types';
import './App.css';

const App: React.FC = () => {
  const [chartsData, setChartsData] = useState<ChartData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch('/data.json');
        if (!response.ok) {
          throw new Error('Failed to load data');
        }
        const data = await response.json();
        setChartsData(data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'An unknown error occurred');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return <div>Loading data...</div>;
  }

  if (error) {
    return <div>Error: {error}</div>;
  }

  if (chartsData.length === 0) {
    return <div>No chart data available</div>;
  }

  return (
    <div className="App">
      <h1>D3.js Charts with React</h1>
      <ChartRenderer chartsData={chartsData} />
    </div>
  );
};

export default App;