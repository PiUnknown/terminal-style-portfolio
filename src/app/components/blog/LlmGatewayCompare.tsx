import "./llm-gateway-figures.css";

/** Static before/after diagram comparing direct provider calls vs a gateway. */
export function LlmGatewayCompare() {
  return (
    <figure className="llm-gateway-figure">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 800 330"
        width="100%"
        fontFamily="ui-monospace, Menlo, Consolas, monospace"
        role="img"
        aria-label="Without a gateway every app connects to every provider. With a gateway every app connects once to the gateway, which connects to each provider."
      >
        <g stroke="#1f6f3d" strokeWidth="1.5" fill="none">
          <line x1="110" y1="80" x2="290" y2="80" />
          <line x1="110" y1="80" x2="290" y2="160" />
          <line x1="110" y1="80" x2="290" y2="240" />
          <line x1="110" y1="160" x2="290" y2="80" />
          <line x1="110" y1="160" x2="290" y2="160" />
          <line x1="110" y1="160" x2="290" y2="240" />
          <line x1="110" y1="240" x2="290" y2="80" />
          <line x1="110" y1="240" x2="290" y2="160" />
          <line x1="110" y1="240" x2="290" y2="240" />
          <line x1="470" y1="80" x2="540" y2="160" />
          <line x1="470" y1="160" x2="540" y2="160" />
          <line x1="470" y1="240" x2="540" y2="160" />
          <line x1="610" y1="160" x2="680" y2="80" />
          <line x1="610" y1="160" x2="680" y2="160" />
          <line x1="610" y1="160" x2="680" y2="240" />
        </g>
        <rect x="30" y="60" width="80" height="40" rx="6" stroke="#22c55e" fill="#050a06" strokeWidth="2" />
        <text x="70.0" y="85.0" fill="#86efac" fontSize="13" textAnchor="middle">app 1</text>
        <rect x="290" y="60" width="80" height="40" rx="6" stroke="#22c55e" fill="#050a06" strokeWidth="2" />
        <text x="330.0" y="85.0" fill="#86efac" fontSize="13" textAnchor="middle">prov A</text>
        <rect x="30" y="140" width="80" height="40" rx="6" stroke="#22c55e" fill="#050a06" strokeWidth="2" />
        <text x="70.0" y="165.0" fill="#86efac" fontSize="13" textAnchor="middle">app 2</text>
        <rect x="290" y="140" width="80" height="40" rx="6" stroke="#22c55e" fill="#050a06" strokeWidth="2" />
        <text x="330.0" y="165.0" fill="#86efac" fontSize="13" textAnchor="middle">prov B</text>
        <rect x="30" y="220" width="80" height="40" rx="6" stroke="#22c55e" fill="#050a06" strokeWidth="2" />
        <text x="70.0" y="245.0" fill="#86efac" fontSize="13" textAnchor="middle">app 3</text>
        <rect x="290" y="220" width="80" height="40" rx="6" stroke="#22c55e" fill="#050a06" strokeWidth="2" />
        <text x="330.0" y="245.0" fill="#86efac" fontSize="13" textAnchor="middle">prov C</text>
        <rect x="400" y="60" width="70" height="40" rx="6" stroke="#22c55e" fill="#050a06" strokeWidth="2" />
        <text x="435.0" y="85.0" fill="#86efac" fontSize="13" textAnchor="middle">app 1</text>
        <rect x="680" y="60" width="90" height="40" rx="6" stroke="#22c55e" fill="#050a06" strokeWidth="2" />
        <text x="725.0" y="85.0" fill="#86efac" fontSize="13" textAnchor="middle">prov A</text>
        <rect x="400" y="140" width="70" height="40" rx="6" stroke="#22c55e" fill="#050a06" strokeWidth="2" />
        <text x="435.0" y="165.0" fill="#86efac" fontSize="13" textAnchor="middle">app 2</text>
        <rect x="680" y="140" width="90" height="40" rx="6" stroke="#22c55e" fill="#050a06" strokeWidth="2" />
        <text x="725.0" y="165.0" fill="#86efac" fontSize="13" textAnchor="middle">prov B</text>
        <rect x="400" y="220" width="70" height="40" rx="6" stroke="#22c55e" fill="#050a06" strokeWidth="2" />
        <text x="435.0" y="245.0" fill="#86efac" fontSize="13" textAnchor="middle">app 3</text>
        <rect x="680" y="220" width="90" height="40" rx="6" stroke="#22c55e" fill="#050a06" strokeWidth="2" />
        <text x="725.0" y="245.0" fill="#86efac" fontSize="13" textAnchor="middle">prov C</text>
        <rect x="540" y="125" width="70" height="70" rx="6" stroke="#22c55e" fill="#050a06" strokeWidth="2" />
        <text x="575.0" y="165.0" fill="#86efac" fontSize="13" textAnchor="middle">gateway</text>
        <text x="200" y="30" fill="#86efac" fontSize="14" textAnchor="middle">without: 9 connections, 9 keys</text>
        <text x="575" y="30" fill="#86efac" fontSize="14" textAnchor="middle">with: 6 connections, keys in one place</text>
        <line x1="385" y1="20" x2="385" y2="290" stroke="#1f6f3d" strokeDasharray="4 4" />
      </svg>
    </figure>
  );
}
