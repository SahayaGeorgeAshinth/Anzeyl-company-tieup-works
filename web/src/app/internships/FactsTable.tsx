export function FactsTable({ rows, label }: { rows: [string, string][]; label: string }) {
  return (
    <div className="gtable facts" role="region" aria-label={label} tabIndex={0}>
      <table><tbody>{rows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody></table>
    </div>
  );
}
