import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';

// تعریف انواع داده‌ها
type DataPoint = [number, number | null];
type MultiDataPoint = [number, (number | null)[]];
interface ChartData {
  title: string;
  data: DataPoint[] | MultiDataPoint[];
}

interface LineChartProps {
  data: ChartData;
  width?: number;
  height?: number;
  margin?: { top: number; right: number; bottom: number; left: number };
  seriesNames?: string[];
}

const LineChart: React.FC<LineChartProps> = ({
  data,
  width = 50800,
  height = 600,
  margin = { top: 50, right: 30, bottom: 50, left: 50 },
  seriesNames = ['Series 1', 'Series 2', 'Series 3'],
}) => {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!svgRef.current || !data.data || data.data.length === 0) return;

    // پاک کردن محتوای قبلی SVG
    d3.select(svgRef.current).selectAll('*').remove();

    // تشخیص نوع نمودار (تک سری یا چند سری)
    const isMultiSeries = Array.isArray(data.data[0][1]);
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;

    // ایجاد محفظه SVG
    const svg = d3
      .select(svgRef.current)
      .attr('width', width)
      .attr('height', height)
      .append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // محور X: مقیاس زمانی
    const xScale = d3
      .scaleLinear()
      .domain(d3.extent(data.data.map(d => d[0])) as [number, number])
      .range([0, innerWidth]);

    // محور Y
    const yScale = d3.scaleLinear().range([innerHeight, 0]);

    // محورها
    const xAxis = d3.axisBottom(xScale)
     .ticks(800)
     .tickFormat(d3.format('d'));
    const yAxis = d3.axisLeft(yScale);

    // اضافه کردن عنوان نمودار
    svg.append('text')
      .attr('x', innerWidth / 2)
      .attr('y', -margin.top / 2)
      .attr('text-anchor', 'middle')
      .style('font-size', '16px')
      .style('font-weight', 'bold')
      .text(data.title);

    if (!isMultiSeries) {
      // نمودار تک سری
      const singleData = data.data as DataPoint[];
      const validData = singleData.filter(d => d[1] !== null) as [number, number][];

      // به‌روزرسانی دامنه محور Y
      yScale.domain(d3.extent(validData.map(d => d[1])) as [number, number]);

      // تولید کننده خط
      const line = d3
        .line<[number, number]>()
        .x(d => xScale(d[0]))
        .y(d => yScale(d[1]));

      // رسم خط
      svg
        .append('path')
        .datum(validData)
        .attr('fill', 'none')
        .attr('stroke', '#1f77b4') // آبی
        .attr('stroke-width', 1.5)
        .attr('d', line);

      // اضافه کردن نقاط
      svg
        .selectAll('.dot')
        .data(validData)
        .enter()
        .append('circle')
        .attr('cx', d => xScale(d[0]))
        .attr('cy', d => yScale(d[1]))
        .attr('r', 1)
        .attr('fill', '#1f77b4');
    } else {
      // نمودار چند سری
      const multiData = data.data as MultiDataPoint[];
      const seriesCount = Math.min((multiData[0][1] as (number | null)[]).length, 3);

      // رنگ‌ها: آبی، سبز، قرمز
      const colors = ['#1f77b4', '#2ca02c', '#d62728'];
      const strokeWidths = [1, 1, 1];

      // محاسبه دامنه Y برای تمام سری‌ها
      const allValues: number[] = [];
      multiData.forEach(row => {
        (row[1] as (number | null)[]).slice(0, 3).forEach((val, i) => {
          if (val !== null) allValues.push(val);
        });
      });
      yScale.domain([d3.min(allValues) || 0, d3.max(allValues) || 1]);

      // اضافه کردن خطوط شبکه
      svg
        .append('g')
        .attr('class', 'grid')
        .call(
          d3
            .axisLeft(yScale)
            .tickSize(-innerWidth)
            .tickFormat(() => '')
        )
        .selectAll('.tick line')
        .attr('stroke', '#f0f0f0')
        .attr('stroke-dasharray', '0,6');

      // پردازش هر سری با فیلتر کردن مناسب داده‌ها
      for (let i = 0; i < seriesCount; i++) {
        // فیلتر کردن مقادیر null و مرتب‌سازی بر اساس زمان
        const seriesData = multiData
          .map(d => [d[0], (d[1] as (number | null)[])[i]] as [number, number | null])
          .filter(d => d[1] !== null)
          .sort((a, b) => a[0] - b[0]) as [number, number][];

        // تولید کننده خط
        const line = d3
          .line<[number, number]>()
          .x(d => xScale(d[0]))
          .y(d => yScale(d[1]));

        // رسم خط
        svg
          .append('path')
          .datum(seriesData)
          .attr('fill', 'none')
          .attr('stroke', colors[i])
          .attr('stroke-width', strokeWidths[i])
          .attr('stroke-linejoin', 'round')
          .attr('stroke-linecap', 'round')
          .attr('d', line);

        // اضافه کردن نقاط برای هر سری
        svg
          .selectAll(`.dot-series-${i}`)
          .data(seriesData)
          .enter()
          .append('circle')
          .attr('class', `dot-series-${i}`)
          .attr('cx', d => xScale(d[0]))
          .attr('cy', d => yScale(d[1]))
          .attr('r', 1)
          .attr('fill', colors[i])
          .attr('stroke', 'white')
          .attr('stroke-width', 1);
      }

      // اضافه کردن راهنما اگر نام سری‌ها ارائه شده باشد
      if (seriesNames.length > 0) {
        const legend = svg
          .append('g')
          .attr('class', 'legend')
          .attr('transform', `translate(${innerWidth - 60}, -51)`);

        seriesNames.slice(0, seriesCount).forEach((name, idx) => {
          const legendItem = legend
            .append('g')
            .attr('transform', `translate(0, ${idx * 20})`);

          legendItem
            .append('rect')
            .attr('width', 12)
            .attr('height', 12)
            .attr('fill', colors[idx]);

          legendItem
            .append('text')
            .attr('x', 18)
            .attr('y', 10)
            .attr('font-size', '12px')
            .text(name);
        });
      }
    }

    // اضافه کردن محورها
    svg
      .append('g')
      .attr('transform', `translate(0,${innerHeight})`)
      .call(xAxis)
      .append('text')
      .attr('x', innerWidth / 2)
      .attr('y', margin.bottom - 10)
      .attr('text-anchor', 'middle')
      .text('Time');

    svg.append('g')
      .call(yAxis)
      .append('text')
      .attr('transform', 'rotate(-90)')
      .attr('y', -margin.left)
      .attr('x', -innerHeight / 2)
      .attr('dy', '1em')
      .attr('text-anchor', 'middle')
      .text('Value');

  }, [data, width, height, margin, seriesNames]);

  return (
    <div className="chart-container" style={{ width: '100%', overflowX: 'auto' }}>
      <svg ref={svgRef} style={{ display: 'block', margin: '0 auto' }}></svg>
    </div>
  );
};

export default LineChart;