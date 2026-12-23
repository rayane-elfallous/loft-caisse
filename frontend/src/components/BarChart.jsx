import React, { useState } from 'react';

// Graduations rondes (0 / 50 / 100...) au-dessus de la plus grande valeur
const niceScale = (max) => {
  if (max <= 0) return { top: 4, ticks: [0, 2, 4] };
  const rough = max / 3;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = Math.max(1, [1, 2, 5, 10].find(factor => factor * power >= rough) * power);
  const top = Math.ceil(max / step) * step;
  const ticks = [];
  for (let value = 0; value <= top; value += step) ticks.push(value);
  return { top, ticks };
};

/**
 * Barres verticales, empilées s'il y a plusieurs séries
 * series : [{ key, label, color }], data : [{ id, label, title, [key]: nombre }]
 */
const BarChart = ({ data, series, format, labelEvery = 1, name }) => {
  const [active, setActive] = useState(null);

  // Un jour avec plus de remboursements que de ventes n'a pas de barre, mais son vrai montant s'affiche au survol
  const height = (value) => Math.max(0, value);
  const total = (item) => series.reduce((sum, { key }) => sum + item[key], 0);
  const { top, ticks } = niceScale(
    Math.max(0, ...data.map(item => series.reduce((sum, { key }) => sum + height(item[key]), 0)))
  );
  const index = data.findIndex(item => item.id === active);
  const hovered = data[index];
  const place = index < data.length / 3 ? 'left-0' : index >= (data.length * 2) / 3 ? 'right-0' : 'left-1/2 -translate-x-1/2';

  return (
    <div role="group" aria-label={name}>
      {series.length > 1 && (
        <ul className="flex flex-wrap gap-x-5 gap-y-1 mb-4 text-sm text-text-secondary">
          {series.map(({ key, label, color }) => (
            <li key={key} className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm" style={{ background: color }} />
              {label}
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-3">
        <div className="relative h-48 w-10 shrink-0 text-right text-xs text-text-muted tabular-nums">
          {ticks.map(tick => (
            <span key={tick} className="absolute right-0 translate-y-1/2" style={{ bottom: `${(tick / top) * 100}%` }}>
              {tick.toLocaleString('fr-FR')}
            </span>
          ))}
        </div>

        <div className="relative flex-1 min-w-0" onMouseLeave={() => setActive(null)}>
          <div className="relative h-48">
            {ticks.map(tick => (
              <span
                key={tick}
                className="absolute inset-x-0 h-px bg-border-color"
                style={{ bottom: `${(tick / top) * 100}%` }}
              />
            ))}
            <div className="absolute inset-0 flex">
              {data.map(item => (
                <button
                  key={item.id}
                  type="button"
                  onMouseEnter={() => setActive(item.id)}
                  onFocus={() => setActive(item.id)}
                  onClick={() => setActive(item.id)}
                  onBlur={() => setActive(null)}
                  aria-label={`${item.title} : ${format(total(item))}`}
                  className={`h-full flex-1 min-w-0 px-px flex flex-col justify-end items-center rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-primary-500 ${
                    active === item.id ? 'bg-white/5 brightness-110' : ''
                  }`}
                >
                  {[...series].reverse().filter(({ key }) => item[key] > 0).map(({ key, color }, position) => (
                    <span
                      key={key}
                      className={`w-full max-w-[24px] ${position === 0 ? 'rounded-t' : 'mt-0.5'}`}
                      style={{ height: `${(item[key] / top) * 100}%`, background: color }}
                    />
                  ))}
                </button>
              ))}
            </div>
          </div>

          <div className="flex mt-2 h-4 text-xs text-text-muted">
            {data.map((item, position) => (
              <span key={item.id} className="relative flex-1 min-w-0">
                {position % labelEvery === 0 && (
                  <span className="absolute left-1/2 -translate-x-1/2 whitespace-nowrap">{item.label}</span>
                )}
              </span>
            ))}
          </div>

          {hovered && (
            <div
              className={`absolute top-0 ${place} z-10 pointer-events-none min-w-[9rem] rounded-lg border border-border-color bg-background-primary px-3 py-2 text-sm shadow-loft`}
            >
              <p className="text-text-muted">{hovered.title}</p>
              <p className="font-bold text-text-primary">{format(total(hovered))}</p>
              {series.length > 1 && series.map(({ key, label, color }) => (
                <p key={key} className="flex items-center gap-2 whitespace-nowrap">
                  <span className="h-0.5 w-3" style={{ background: color }} />
                  <span className="text-text-primary">{format(hovered[key])}</span>
                  <span className="text-text-muted">{label}</span>
                </p>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BarChart;
