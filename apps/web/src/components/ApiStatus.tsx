'use client';

import { useEffect, useState } from 'react';
import { api, ApiError } from '@/lib/api';

interface HealthResponse {
  status: string;
  service: string;
  message: string;
  timestamp: string;
}

type ConnectionState =
  | { status: 'loading' }
  | { status: 'success'; data: HealthResponse }
  | { status: 'error'; message: string };

export default function ApiStatus() {
  const [connection, setConnection] = useState<ConnectionState>({
    status: 'loading',
  });

  useEffect(() => {
    let active = true;

    async function checkConnection() {
      try {
        const data = await api.get<HealthResponse>('/health');

        if (active) {
          setConnection({ status: 'success', data });
        }
      } catch (error) {
        if (active) {
          setConnection({
            status: 'error',
            message:
              error instanceof ApiError
                ? `API error (${error.status}): ${error.message}`
                : error instanceof Error
                  ? error.message
                  : 'An unexpected error occurred.',
          });
        }
      }
    }

    void checkConnection();

    return () => {
      active = false;
    };
  }, []);

  return (
    <section className="w-full max-w-xl rounded-2xl border border-zinc-200 bg-white p-6 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-white">
        Backend Connection
      </h2>

      {connection.status === 'loading' && (
        <p className="mt-3 text-sm text-zinc-500">
          Connecting to Webify API...
        </p>
      )}

      {connection.status === 'success' && (
        <div className="mt-4 space-y-2">
          <p className="text-sm font-medium text-green-600">
            Connected successfully
          </p>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            {connection.data.message}
          </p>
          <p className="text-xs text-zinc-500">
            Service: {connection.data.service}
          </p>
          <p className="text-xs text-zinc-500">
            Status: {connection.data.status}
          </p>
        </div>
      )}

      {connection.status === 'error' && (
        <div className="mt-4 space-y-2">
          <p className="text-sm font-medium text-red-600">
            Connection failed
          </p>
          <p className="text-sm text-zinc-600 dark:text-zinc-300">
            {connection.message}
          </p>
        </div>
      )}
    </section>
  );
}