'use client';

export default function PainChart({ sessions }) {
  if (!sessions || sessions.length < 2) {
    return (
      <div style={{ 
        textAlign: 'center', 
        padding: '2.5rem 1.5rem', 
        color: 'var(--text-muted)', 
        background: '#faf7f5', 
        borderRadius: '8px', 
        border: '1px dashed var(--bg-darker)',
        marginBottom: '2rem'
      }}>
        <i className="fas fa-chart-line fa-2x" style={{ marginBottom: '0.8rem', color: 'var(--secondary)' }}></i>
        <p style={{ fontWeight: 500 }}>Se necesitan registrar al menos 2 sesiones para graficar la evolución del dolor.</p>
        <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Los niveles de dolor se registran del 1 al 10 en la escala EVA.</p>
      </div>
    );
  }

  // Sort sessions oldest to newest for the chart progression (left to right)
  const chronologicalSessions = [...sessions].sort((a, b) => new Date(a.date) - new Date(b.date));

  const paddingX = 50;
  const paddingY = 40;
  const chartWidth = 650;
  const chartHeight = 220;
  
  const width = chartWidth - paddingX * 2;
  const height = chartHeight - paddingY * 2;

  const pointsCount = chronologicalSessions.length;
  // If only 1 point, avoid division by zero (handled above, but safe guard)
  const stepX = pointsCount > 1 ? width / (pointsCount - 1) : width;

  // Generate points coordinates
  const coords = chronologicalSessions.map((session, index) => {
    const x = paddingX + index * stepX;
    // painLevel is 0-10. So height - (level/10 * height)
    const y = paddingY + (height - (session.painLevel / 10) * height);
    return { x, y, pain: session.painLevel, date: session.date };
  });

  // Polyline points string
  const pointsStr = coords.map(c => `${c.x},${c.y}`).join(' ');

  // SVG Area path for gradient fill
  const areaPointsStr = `${coords[0].x},${chartHeight - paddingY} ` + pointsStr + ` ${coords[coords.length - 1].x},${chartHeight - paddingY}`;

  return (
    <div className="chart-container">
      <div className="chart-title">
        Evolución del Dolor <span>Escala Analógica Visual (EVA 0-10)</span>
      </div>
      
      <div style={{ position: 'relative', width: '100%', overflowX: 'auto' }}>
        <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} width="100%" height="100%" style={{ overflow: 'visible', minWidth: '450px' }}>
          <defs>
            <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity="0.4" />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity="0.0" />
            </linearGradient>
          </defs>
          
          {/* Y Axis Grid lines & labels */}
          {[0, 2, 4, 6, 8, 10].map((level) => {
            const y = paddingY + (height - (level / 10) * height);
            return (
              <g key={level}>
                <line 
                  x1={paddingX} 
                  y1={y} 
                  x2={chartWidth - paddingX} 
                  y2={y} 
                  stroke="#e2dcd6" 
                  strokeWidth="1"
                  strokeDasharray="4 4"
                />
                <text 
                  x={paddingX - 12} 
                  y={y + 4} 
                  textAnchor="end" 
                  fontSize="11" 
                  fill="var(--text-muted)"
                  fontWeight="600"
                  style={{ fontFamily: 'var(--font-main)' }}
                >
                  {level === 10 ? '10 (Máx)' : level === 0 ? '0 (Sin Dolor)' : level}
                </text>
              </g>
            );
          })}

          {/* X Axis labels (Dates) */}
          {coords.map((coord, index) => {
            const dateFormatted = coord.date.split('-').reverse().slice(0, 2).join('/'); // dd/mm
            return (
              <text 
                key={index}
                x={coord.x} 
                y={chartHeight - paddingY + 22} 
                textAnchor="middle" 
                fontSize="10" 
                fill="var(--text-muted)"
                fontWeight="700"
                style={{ fontFamily: 'var(--font-main)' }}
              >
                {dateFormatted}
              </text>
            );
          })}

          {/* Fill Area under the line */}
          <polygon points={areaPointsStr} fill="url(#chartGradient)" />

          {/* Line connecting the points */}
          <polyline 
            points={pointsStr} 
            fill="none" 
            stroke="var(--primary)" 
            strokeWidth="4" 
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Data points dots & values */}
          {coords.map((coord, index) => (
            <g key={index}>
              {/* Outer stroke dot */}
              <circle 
                cx={coord.x} 
                cy={coord.y} 
                r="6" 
                fill="var(--white)" 
                stroke="var(--secondary)" 
                strokeWidth="3" 
              />
              
              {/* Value Indicator Bubble */}
              <g>
                <rect 
                  x={coord.x - 20} 
                  y={coord.y - 28} 
                  width="40" 
                  height="18" 
                  rx="4" 
                  fill="var(--text-main)" 
                />
                <text 
                  x={coord.x} 
                  y={coord.y - 16} 
                  textAnchor="middle" 
                  fontSize="9.5" 
                  fill="var(--white)"
                  fontWeight="800"
                  style={{ fontFamily: 'var(--font-main)' }}
                >
                  {coord.pain}
                </text>
              </g>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
