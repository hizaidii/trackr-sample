import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { performanceSeries } from '@/data/mockSeries';
import { usePortfolio } from '@/context/PortfolioContext';
import {
  aggregateByField,
  formatCurrency,
  formatPct,
  sectorConcentration,
} from '@/lib/aggregates';
import './Dashboard.css';

const CHART_COLORS = [
  '#0a0a0a',
  '#2563eb',
  '#0d7a4f',
  '#b45309',
  '#7c3aed',
  '#0891b2',
  '#c41e3a',
];

function StatCard({
  label,
  value,
  sub,
  subPositive,
  valueSentiment,
}: {
  label: string;
  value: string;
  sub?: string;
  subPositive?: boolean | null;
  valueSentiment?: boolean | null;
}) {
  const valueClass =
    'stat-card__value' +
    (valueSentiment === true
      ? ' stat-card__value--up'
      : valueSentiment === false
        ? ' stat-card__value--down'
        : '');

  return (
    <div className="stat-card">
      <p className="stat-card__label">{label}</p>
      <p className={valueClass}>{value}</p>
      {sub != null && (
        <p
          className={
            subPositive === true
              ? 'stat-card__sub stat-card__sub--up'
              : subPositive === false
                ? 'stat-card__sub stat-card__sub--down'
                : 'stat-card__sub'
          }
        >
          {sub}
        </p>
      )}
    </div>
  );
}

export function Dashboard() {
  const { assets, totalValue, dayChangeWeighted, totalReturnWeighted } =
    usePortfolio();

  const byAsset = [...assets]
    .sort((a, b) => b.marketValue - a.marketValue)
    .map((a) => ({
      name: a.symbol,
      value: a.marketValue,
    }));

  const bySector = aggregateByField(assets, 'sector').map((x) => ({
    name: x.name,
    value: x.value,
    pct: x.pct,
  }));

  const byRegion = aggregateByField(assets, 'region').map((x) => ({
    name: x.name,
    value: x.value,
    pct: x.pct,
  }));

  const concentration = sectorConcentration(assets);
  const effectiveSectors =
    concentration > 0 ? Math.min(assets.length, 1 / concentration) : 0;
  const topSector = bySector[0];
  const sectorCount = bySector.filter((s) => s.pct >= 0.5).length;

  const todaySentiment =
    dayChangeWeighted > 0 ? true : dayChangeWeighted < 0 ? false : null;
  const totalReturnSentiment =
    totalReturnWeighted > 0 ? true : totalReturnWeighted < 0 ? false : null;

  return (
    <div className="dashboard">
      <div className="dashboard__hero">
        <h1 className="dashboard__heading">Overview</h1>
        <p className="dashboard__lede">
          Portfolio value, allocation, and how your exposures cluster across
          sectors and regions.
        </p>
      </div>

      <div className="dashboard__stats">
        <StatCard label="Total value" value={formatCurrency(totalValue)} />
        <StatCard
          label="Today"
          value={formatPct(dayChangeWeighted)}
          sub="Weighted by position size"
          valueSentiment={todaySentiment}
          subPositive={todaySentiment}
        />
        <StatCard
          label="Total return"
          value={formatPct(totalReturnWeighted)}
          sub="Blended across holdings"
          valueSentiment={totalReturnSentiment}
          subPositive={totalReturnSentiment}
        />
      </div>

      <section className="panel panel--chart">
        <div className="panel__header">
          <h2 className="panel__title">Portfolio performance</h2>
          <span className="badge badge--blue">12M</span>
        </div>
        <p className="panel__hint">
          Illustrative history — connect a data source to stream live prices.
        </p>
        <div className="chart-block" style={{ height: 280 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart
              data={performanceSeries}
              margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="perfFill" x1="0" y1="0" x2="0" y2="1">
                  <stop
                    offset="0%"
                    stopColor="var(--color-positive)"
                    stopOpacity={0.12}
                  />
                  <stop
                    offset="100%"
                    stopColor="var(--color-positive)"
                    stopOpacity={0}
                  />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e8e8e8"
              />
              <XAxis
                dataKey="date"
                tick={{ fontSize: 11, fill: '#6b6b6b' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={(v) =>
                  new Intl.NumberFormat('en-US', {
                    notation: 'compact',
                    compactDisplay: 'short',
                  }).format(v as number)
                }
                tick={{ fontSize: 11, fill: '#6b6b6b' }}
                axisLine={false}
                tickLine={false}
                width={48}
              />
              <Tooltip
                contentStyle={{
                  borderRadius: 10,
                  border: '1px solid #e8e8e8',
                  fontSize: 13,
                }}
                formatter={(value: number) => [formatCurrency(value), 'Value']}
              />
              <Area
                type="monotone"
                dataKey="value"
                stroke="var(--color-positive)"
                strokeWidth={2}
                fill="url(#perfFill)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </section>

      <div className="dashboard__grid2">
        <section className="panel">
          <div className="panel__header">
            <h2 className="panel__title">Composition</h2>
            <span className="badge badge--neutral">By holding</span>
          </div>
          <div className="chart-block" style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={byAsset}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={88}
                  paddingAngle={2}
                >
                  {byAsset.map((_, i) => (
                    <Cell
                      key={i}
                      fill={CHART_COLORS[i % CHART_COLORS.length]}
                      stroke="none"
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value: number) => formatCurrency(value)}
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #e8e8e8',
                    fontSize: 13,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <ul className="legend">
            {byAsset.map((row, i) => (
              <li key={row.name} className="legend__row">
                <span
                  className="legend__swatch"
                  style={{
                    background: CHART_COLORS[i % CHART_COLORS.length],
                  }}
                />
                <span className="legend__name">{row.name}</span>
                <span className="legend__val">
                  {formatCurrency(row.value)}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <section className="panel">
          <div className="panel__header">
            <h2 className="panel__title">Geography</h2>
            <span className="badge badge--amber">Diversity</span>
          </div>
          <div className="chart-block" style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={byRegion}
                layout="vertical"
                margin={{ top: 8, right: 16, left: 8, bottom: 8 }}
              >
                <CartesianGrid
                  strokeDasharray="3 3"
                  horizontal={false}
                  stroke="#e8e8e8"
                />
                <XAxis
                  type="number"
                  tickFormatter={(v) => `${v}%`}
                  domain={[0, 100]}
                  tick={{ fontSize: 11, fill: '#6b6b6b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={100}
                  tick={{ fontSize: 11, fill: '#6b6b6b' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(_value: number, _n, item) => {
                    const p = item?.payload as {
                      pct?: number;
                      value?: number;
                    };
                    const pct = p?.pct;
                    const val = p?.value;
                    return [
                      `${pct != null ? pct.toFixed(1) : '—'}% · ${val != null ? formatCurrency(val) : '—'}`,
                      'Allocation',
                    ];
                  }}
                  contentStyle={{
                    borderRadius: 10,
                    border: '1px solid #e8e8e8',
                    fontSize: 13,
                  }}
                />
                <Bar dataKey="pct" radius={[0, 6, 6, 0]} maxBarSize={28}>
                  {byRegion.map((_, i) => (
                    <Cell
                      key={i}
                      fill={CHART_COLORS[(i + 1) % CHART_COLORS.length]}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
          <p className="panel__hint panel__hint--tight">
            Regional weights by market value of each holding’s assigned region.
          </p>
        </section>
      </div>

      <section className="panel">
        <div className="panel__header">
          <h2 className="panel__title">Sector allocation & overlap</h2>
          <span className="badge badge--green">Exposure</span>
        </div>
        <p className="panel__hint">
          Overlap shows how concentrated you are in a single sector. Higher
          concentration index means more of your portfolio sits in fewer
          sectors.
        </p>
        <div className="overlap-row">
          <div className="overlap-metric">
            <span className="overlap-metric__label">Sector overlap</span>
            <span className="overlap-metric__value">
              {topSector
                ? `${topSector.pct.toFixed(1)}%`
                : '—'}
            </span>
            <span className="overlap-metric__sub">
              Largest sector share · ~{effectiveSectors.toFixed(1)} effective
              equal-weight sectors · {sectorCount} sector
              {sectorCount === 1 ? '' : 's'} ≥ 0.5%
            </span>
          </div>
        </div>
        <div className="chart-block" style={{ height: 220 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={bySector}
              margin={{ top: 8, right: 8, left: 0, bottom: 4 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#e8e8e8"
              />
              <XAxis
                dataKey="name"
                tick={{ fontSize: 11, fill: '#6b6b6b' }}
                axisLine={false}
                tickLine={false}
                interval={0}
                angle={-18}
                textAnchor="end"
                height={56}
              />
              <YAxis
                tickFormatter={(v) => `${v}%`}
                tick={{ fontSize: 11, fill: '#6b6b6b' }}
                axisLine={false}
                tickLine={false}
                width={40}
              />
              <Tooltip
                formatter={(value: number, _n, item) => {
                  const p = (item?.payload as { pct?: number })?.pct;
                  return [
                    `${formatCurrency(value)} (${p != null ? p.toFixed(1) : '—'}%)`,
                    'Sector',
                  ];
                }}
                contentStyle={{
                  borderRadius: 10,
                  border: '1px solid #e8e8e8',
                  fontSize: 13,
                }}
              />
              <Bar dataKey="pct" radius={[6, 6, 0, 0]} maxBarSize={48}>
                {bySector.map((_, i) => (
                  <Cell
                    key={i}
                    fill={CHART_COLORS[i % CHART_COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
