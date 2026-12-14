import { useEffect, useState } from 'react';
import { getPing } from './api/health';

export function App() {
  const [status, setStatus] = useState('loading...');

  useEffect(() => {
    getPing()
      .then((res) => setStatus(res.status))
      .catch((err: unknown) => setStatus(`error: ${err instanceof Error ? err.message : String(err)}`));
  }, []);

  return (
    <main>
      <h1>finance-app</h1>
      <p>API: {status}</p>
    </main>
  );
}
