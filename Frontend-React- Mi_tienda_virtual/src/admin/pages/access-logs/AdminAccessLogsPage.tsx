import { useQuery } from '@tanstack/react-query';
import { getAccessLogsAction } from '@/admin/actions/access-logs.action';

const formatDate = (value: string) =>
  new Intl.DateTimeFormat('es-BO', {
    dateStyle: 'medium',
    timeStyle: 'medium',
    timeZone: 'America/La_Paz',
  }).format(new Date(value));

export const AdminAccessLogsPage = () => {
  const { data: logs, isLoading, error, refetch, isFetching } = useQuery({
    queryKey: ['admin', 'access-logs'],
    queryFn: getAccessLogsAction,
  });

  if (isLoading) return <p>Cargando historial de accesos...</p>;
  if (error) {
    return (
      <p role="alert" className="text-red-600">
        No se pudo cargar el historial de accesos.
      </p>
    );
  }

  return (
    <section>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Historial de accesos</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Se muestran los 200 eventos más recientes.
          </p>
        </div>
        <button
          type="button"
          className="rounded border bg-white px-3 py-2 text-sm disabled:opacity-50"
          disabled={isFetching}
          onClick={() => void refetch()}
        >
          Actualizar
        </button>
      </div>

      {!logs?.length ? (
        <p>No hay accesos registrados todavía.</p>
      ) : (
        <div className="overflow-x-auto rounded-lg border bg-white">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-gray-50">
              <tr>
                <th className="p-3">Usuario</th>
                <th className="p-3">Evento</th>
                <th className="p-3">Dirección IP</th>
                <th className="p-3">Navegador</th>
                <th className="p-3">Fecha y hora (Bolivia)</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-t">
                  <td className="p-3">
                    <span className="block font-medium">
                      {log.user?.fullName ?? 'Usuario eliminado'}
                    </span>
                    <span className="text-gray-600">{log.userEmail}</span>
                  </td>
                  <td className="p-3">
                    <span
                      className={
                        log.event === 'ingreso'
                          ? 'font-medium text-green-700'
                          : 'font-medium text-gray-700'
                      }
                    >
                      {log.event === 'ingreso' ? 'Ingreso' : 'Salida'}
                    </span>
                  </td>
                  <td className="p-3">{log.ipAddress ?? 'No disponible'}</td>
                  <td className="p-3">{log.browser}</td>
                  <td className="p-3">{formatDate(log.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
};
