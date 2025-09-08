import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';

interface TableData {
  headers: string[];
  rows: string[][];
}

interface TablePageProps {
  tableData: TableData | null;
}

interface TableContent {
  CodigoUbicacion: string | null;
  CodigoArticulo: string | null;
  CantidadAjuste: number | null;
  Resultado: string | null;
}

const TablePage: React.FC<TablePageProps> = ({ tableData }) => {
  const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:8000';
  const [procedureResult, setProcedureResult] = useState<string | null>(null);
  const [tableContents, setTableContents] = useState<TableContent[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showDifferences, setShowDifferences] = useState(false);
    const [showErrorTable, setShowErrorTable] = useState(false); // New state for error table visibility
  const tableRef = useRef<HTMLTableElement>(null);
  const successRef = useRef<HTMLDivElement>(null);
  const [failedRecordsCount, setFailedRecordsCount] = useState(0);

  useEffect(() => {
    if (success === 'NO SE PUDO REALIZAR EL AJUSTE' && successRef.current) {
      successRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }
  }, [success]);

    useEffect(() => {
        if (success === 'Procedimiento ejecutado correctamente' && successRef.current) {
            successRef.current.scrollIntoView({
                behavior: 'smooth',
                block: 'center',
            });
        }
    }, [success]);

  const executeStoredProcedure = async () => {
    setIsLoading(true);
    setError(null);
    setSuccess(null);
    setShowDifferences(false); // Hide table on new execution
        setShowErrorTable(false); // Hide error table on new execution
    setFailedRecordsCount(0);
    setTableContents([]); // Clear table contents on new execution
    setProcedureResult(null); // Clear procedure result on new execution

    try {
      const response = await fetch(`${API_BASE_URL}/api/execute_procedure/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Error al ejecutar el procedimiento almacenado');
      }

      setProcedureResult(data.result);
      setTableContents(data.table_contents);

      if (data.result && data.result.startsWith('Error')) {
          setError('Error al ejecutar el procedimiento almacenado'); // Generic error message
          setSuccess(null);
          setProcedureResult(null);
          setFailedRecordsCount(data.table_contents.length);
      } else {
          setError(null);
          if (data.table_contents && data.table_contents.length > 0) {
              setSuccess(`NO SE PUDO REALIZAR EL AJUSTE. ${data.table_contents.length} registros fallidos.`);
              setFailedRecordsCount(data.table_contents.length);
          } else {
              setSuccess('Procedimiento ejecutado correctamente');
              setFailedRecordsCount(0);
          }
      }
    } catch (err) {
      setError('Error al ejecutar el procedimiento almacenado'); // Generic error message
      console.error("Error executing stored procedure:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const totalCantidadAjuste = useMemo(() => {
    if (!tableData) return 0;
    return tableData.rows.reduce((sum, row) => {
      const cantidadAjuste = parseInt(row[2], 10);
      return isNaN(cantidadAjuste) ? sum : sum + cantidadAjuste;
    }, 0);
  }, [tableData]);

  const totalRecords = tableData ? tableData.rows.length : 0;

    const handleViewErrorsClick = () => {
        setShowErrorTable(true);
    };

  const handleViewDifferencesClick = () => {
    setShowDifferences(true);
  };

    const closeModal = () => {
        setShowErrorTable(false);
    };

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-lg shadow-lg overflow-hidden">
          <div className="px-6 py-8">
            <div className="flex items-center justify-between mb-6">
              <h1 className="text-2xl font-bold text-gray-900">Tabla de Datos</h1>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-start gap-2">
                <Link
                  to="/"
                  className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
                >
                  Volver a la Página Principal
                </Link>

                {!(error || success) && (
                  <button
                    type="button"
                    onClick={executeStoredProcedure}
                    disabled={isLoading}
                    className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                  >
                    {isLoading ? 'Ajustando...' : 'Ajustar'}
                  </button>
                )}
              </div>

              {tableData && (
                <div className="overflow-x-auto">
                  <div className="flex items-center justify-between mb-2">
                    <h2 className="text-lg font-medium text-gray-900">Vista previa de datos</h2>
                    <div className="flex items-center gap-4">
                      <div>
                        <label htmlFor="totalRecords" className="block text-sm font-medium text-gray-700">
                          Total de registros:
                        </label>
                        <input
                          type="text"
                          id="totalRecords"
                          className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-24 sm:text-sm border-gray-300 rounded-md text-center"
                          value={totalRecords}
                          readOnly
                        />
                      </div>
                      <div className="ml-4">
                        <label htmlFor="totalCantidad" className="block text-sm font-medium text-gray-700">
                          Total Ajuste:
                        </label>
                        <input
                          type="text"
                          id="totalCantidad"
                          className="shadow-sm focus:ring-indigo-500 focus:border-indigo-500 block w-24 sm:text-sm border-gray-300 rounded-md text-center"
                          value={totalCantidadAjuste}
                          readOnly
                        />
                      </div>
                    </div>
                  </div>
                  <table id="temAjusteRecodificacionTable" className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        {tableData.headers.map((header, index) => (
                          <th
                            key={index}
                            scope="col"
                            className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            {header}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {tableData.rows.map((row, rowIndex) => (
                        <tr key={rowIndex}>
                          {row.map((cell, cellIndex) => (
                            <td
                              key={cellIndex}
                              className="px-6 py-4 whitespace-nowrap text-sm text-gray-500"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {procedureResult && !error && (
                <div ref={successRef} className="rounded-md bg-gray-50 p-4">
                  <h3 className="text-sm font-medium text-gray-800">Resultado del Procedimiento:</h3>
                  <p className="text-sm text-gray-500">{procedureResult}</p>
                </div>
              )}

              {error && (
                <div className="rounded-md bg-red-50 p-4">
                  <div className="flex items-center">
                    <AlertCircle className="h-5 w-5 text-red-400" />
                    <div className="ml-3 flex items-center">
                      <h3 className="text-sm font-medium text-red-800">Error al ejecutar el procedimiento almacenado</h3>
                      <button
                        type="button"
                        onClick={handleViewErrorsClick}
                        className="ml-4 inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                      >
                        Ver errores
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {success && (
                <div ref={successRef} className={`rounded-md p-4 flex items-center ${tableContents.length > 0 ? 'bg-red-50' : 'bg-green-50'}`}>
                  {tableContents.length > 0 ? (
                    <AlertCircle className="h-5 w-5 text-red-400" />
                  ) : (
                    <CheckCircle2 className="h-5 w-5 text-green-400" />
                    )}
                  <div className="ml-3 flex items-center">
                    <h3 className={`text-sm font-medium ${tableContents.length > 0 ? 'text-red-800' : 'text-green-800'}`}>
                      {success}
                    </h3>
                  </div>
                </div>
              )}

              {/* Modal */}
              {showErrorTable && (
                <div className="fixed z-10 inset-0 overflow-y-auto">
                  <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
                    <div className="fixed inset-0 transition-opacity" aria-hidden="true">
                      <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
                    </div>

                    <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>

                    <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-3xl sm:w-full"> {/* Increased max-w-3xl */}
                      <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                        <h3 className="text-lg leading-6 font-medium text-gray-900">
                          Contenido de temAjusteRecodificacion
                        </h3>
                        <div className="mt-2">
                          <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-gray-200">
                              <thead className="bg-gray-50">
                                <tr>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    CodigoUbicacion
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    CodigoArticulo
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    CantidadAjuste
                                  </th>
                                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Resultado
                                  </th>
                                </tr>
                              </thead>
                              <tbody className="bg-white divide-y divide-gray-200">
                                {tableContents && Array.isArray(tableContents) && tableContents.length > 0 ? (
                                  tableContents.map((row, index) => (
                                    <tr key={index}>
                                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {row?.CodigoUbicacion !== null ? row.CodigoUbicacion : ''}
                                      </td>
                                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {row?.CodigoArticulo !== null ? row.CodigoArticulo : ''}
                                      </td>
                                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {row?.CantidadAjuste !== null ? row.CantidadAjuste : ''}
                                      </td>
                                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                        {row?.Resultado !== null ? row.Resultado : ''}
                                      </td>
                                    </tr>
                                  ))
                                ) : (
                                  <tr>
                                    <td colSpan={4} className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                                      No hay datos disponibles.
                                    </td>
                                  </tr>
                                )}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </div>
                      <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                        <button
                          type="button"
                          className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                          onClick={closeModal}
                        >
                          Cerrar
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TablePage;
