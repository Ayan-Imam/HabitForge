import { useState } from 'react';
import { Line } from 'react-chartjs-2';
import { CalendarCheck, ChartNoAxesCombined, CircleCheckBig, Flame } from 'lucide-react';
import { summarize } from './activity';

const palette = [
  { Icon: CircleCheckBig, color: '#ff6937' },
  { Icon: CalendarCheck, color: '#d99035' },
  { Icon: Flame, color: '#ff512b' },
  { Icon: ChartNoAxesCombined, color: '#ce7858' },
];

function areaFill(color) {
  return ({ chart }) => {
    if (!chart.chartArea) return 'transparent';
    const { top, bottom } = chart.chartArea;
    const gradient = chart.ctx.createLinearGradient(0, top, 0, bottom);
    gradient.addColorStop(0, color + '45');
    gradient.addColorStop(1, color + '02');
    return gradient;
  };
}

const miniOptions = {
  responsive: true,
  maintainAspectRatio: false,
  animation: false,
  events: [],
  scales: { x: { display: false }, y: { display: false, grace: '8%', ticks: { maxTicksLimit: 5 } } },
  plugins: { tooltip: { enabled: false }, legend: { display: false } },
};

export function Summary({ days }) {
  return (
    <div className="summary">
      {summarize(days).map(({ label, value, unit, trend }, index) => {
        const { Icon, color } = palette[index];
        const data = {
          labels: days.map(day => day.label),
          datasets: [{
            data: trend, borderColor: color, backgroundColor: areaFill(color), fill: 'start',
            tension: 0.35, borderWidth: 2, pointRadius: 0, cubicInterpolationMode: 'monotone',
          }],
        };
        return (
          <section key={label} className="panel metric" style={{ '--accent': color }}>
            <h2><span><Icon size={18} strokeWidth={2.2} /></span>{label}</h2>
            <div className="metric-value">
              <strong>{value}</strong> {unit && <small>{unit}</small>}
              <div className="spark"><Line aria-hidden="true" data={data} options={miniOptions} /></div>
            </div>
          </section>
        );
      })}
    </div>
  );
}

export function Consistency({ days, dark }) {
  const [showAverage, setShowAverage] = useState(true);
  const counts = days.map(day => day.count);
  const average = counts.reduce((sum, count) => sum + count, 0) / days.length;
  const accent = dark ? '#ff6737' : '#bf3b0d';
  const surface = dark ? '#19191c' : '#ffffff';
  const ticks = {
    color: dark ? '#aaa8ad' : '#726661',
    font: { family: 'Manrope Variable, sans-serif', size: 12, weight: 500 },
    padding: 9,
  };
  const data = {
    labels: days.map(day => day.label),
    datasets: [
      {
        label: 'Check-ins', data: counts, borderColor: accent, borderWidth: 3,
        cubicInterpolationMode: 'monotone', fill: true, backgroundColor: areaFill(accent),
        pointRadius: days.length > 30 ? 0 : 3, pointBackgroundColor: surface,
        pointBorderWidth: 2, pointHoverRadius: 5, pointHoverBorderWidth: 3,
      },
      {
        label: 'Average', data: counts.map(() => average), hidden: !showAverage,
        borderColor: dark ? '#bcb5b2' : '#a99891', borderWidth: 1.5, borderDash: [5, 5],
        pointRadius: 0, pointHoverRadius: 0,
      },
    ],
  };
  const options = {
    maintainAspectRatio: false,
    animation: false,
    interaction: { mode: 'index', intersect: false },
    scales: {
      x: {
        border: { display: false }, grid: { display: false },
        ticks: { ...ticks, maxRotation: 0, maxTicksLimit: 10, autoSkipPadding: 20 },
      },
      y: {
        beginAtZero: true, suggestedMax: 1, border: { display: false, dash: [4, 4] },
        grid: { color: dark ? '#343438' : '#e1dad4', drawTicks: false },
        ticks: { ...ticks, precision: 0, maxTicksLimit: 6 },
      },
    },
    plugins: {
      legend: { display: false },
      tooltip: {
        displayColors: false, padding: 12, cornerRadius: 8,
        callbacks: {
          label: item => item.dataset.label + ': ' + Number(item.parsed.y.toFixed(1)),
        },
      },
    },
  };

  return (
    <section className="panel consistency">
      <div className="panel-heading">
        <h2>Daily consistency</h2>
        <div className="legend">
          <span>Check-ins</span>
          <button aria-pressed={showAverage} onClick={() => setShowAverage(!showAverage)}>Average</button>
        </div>
      </div>
      <div className="plot">
        <Line data={data} options={options} aria-label={'Daily check-ins for the last ' + days.length + ' days'}>
          {days.map(day => day.label + ': ' + day.count).join(', ')}
        </Line>
      </div>
    </section>
  );
}
