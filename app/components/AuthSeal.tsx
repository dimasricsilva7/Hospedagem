// Nº de série de 6 dígitos: usa os dígitos do código; se tiver menos de 6, deriva um estável do próprio código.
export function serialFrom(code: string) {
  let d = code.replace(/\D/g, "");
  if (d.length < 6) {
    let h = 0;
    for (const c of code) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    d = (100000 + (h % 900000)).toString();
  }
  return d.slice(-6);
}

// Selo de autenticidade holográfico (estilo etiqueta de segurança). Só para TELA — holográfico não imprime bem.
// Puro CSS/SVG (ver globals.css). O brilho holográfico passa automaticamente.
export function AuthSeal({ code }: { code: string }) {
  const serial = serialFrom(code);
  const pid = "holo-" + code.replace(/[^a-zA-Z0-9]/g, "");
  return (
    <div className="holo-seal" role="img" aria-label={`Selo de autenticidade ${serial}`}>
      <div className="holo-seal__bg" />
      <svg className="holo-seal__mesh" viewBox="0 0 200 130" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <defs>
          <pattern id={pid} width="120" height="30" patternUnits="userSpaceOnUse" patternTransform="rotate(-10)">
            <text x="0" y="12" className="holo-seal__word">GENUINE ★ ORIGINAL ✦</text>
            <text x="-34" y="26" className="holo-seal__word holo-seal__word--b">AUTHENTIC ★ SECURE ✦ VALID</text>
          </pattern>
        </defs>
        <rect width="200" height="130" fill={`url(#${pid})`} />
      </svg>
      <div className="holo-seal__face">
        <span className="holo-seal__mini">SECURE ✦ GENUINE</span>
        <span className="holo-seal__num">{serial}</span>
        <span className="holo-seal__mini">AUTHENTIC ✦ ORIGINAL</span>
      </div>
      <div className="holo-seal__sheen" />
    </div>
  );
}

// Selo de autenticidade para IMPRESSÃO/PDF: carimbo sólido verde/dourado (cores que imprimem bem,
// sem holografia que vira preto). Transmite validade sem parecer "falso/colorido".
export function PrintSeal({ code, date }: { code: string; date?: string }) {
  const serial = serialFrom(code);
  return (
    <div className="print-seal" role="img" aria-label={`Selo de autenticidade ${serial}`}>
      <svg viewBox="0 0 120 120" width="104" height="104" aria-hidden>
        <circle cx="60" cy="60" r="57" fill="#fbf8f1" stroke="#15362f" strokeWidth="3" />
        <circle cx="60" cy="60" r="50" fill="none" stroke="#a58a64" strokeWidth="1.5" />
        <circle cx="60" cy="60" r="47" fill="none" stroke="#a58a64" strokeWidth="1" strokeDasharray="2 3" />
        <defs>
          <path id={`ps-arc-${serial}`} d="M 18 60 A 42 42 0 0 1 102 60" />
          <path id={`ps-arc-b-${serial}`} d="M 20 68 A 40 40 0 0 0 100 68" />
        </defs>
        <text fill="#15362f" fontSize="9.5" fontWeight="700" letterSpacing="1.5">
          <textPath href={`#ps-arc-${serial}`} startOffset="50%" textAnchor="middle">RESERVA AUTENTICADA</textPath>
        </text>
        <text fill="#8a7350" fontSize="7" fontWeight="700" letterSpacing="2">
          <textPath href={`#ps-arc-b-${serial}`} startOffset="50%" textAnchor="middle">★ VERIFICADA ★</textPath>
        </text>
        <path d="M46 60 l9 9 l19 -20" fill="none" stroke="#15362f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <text x="60" y="84" textAnchor="middle" fill="#15362f" fontSize="11" fontWeight="800" fontFamily="ui-monospace, monospace" letterSpacing="2">{serial}</text>
        {date ? <text x="60" y="95" textAnchor="middle" fill="#8a7350" fontSize="6" letterSpacing="1">{date}</text> : null}
      </svg>
    </div>
  );
}
