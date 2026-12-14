import { Line } from 'react-chartjs-2';
import { CalendarCheck, ChartNoAxesCombined, CircleCheckBig, Flame } from 'lucide-react';
import { summarize } from './activity';

const palette = [
  { Icon: CircleCheckBig, color: '#6759ee' },
  { Icon: CalendarCheck, color: '#0ca888' },
  { Icon: Flame, color: '#ff8135' },
  { Icon: ChartNoAxesCombined, color: '#3984f6' },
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
  scales: { x: { display: false }, y: { display: false, grace: '10%' } },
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
            data: trend, borderColor: color, backgroundColor: areaFill(color), fill: true,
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
