import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, Table, Upload } from 'lucide-react';
import { BrowserRouter as Router, Route, Link, Routes } from 'react-router-dom';
import TablePage from './TablePage';

interface TableData {
  headers: string[];
  rows: string[][];
}

const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:8000';

function App() {
  const [inputData, setInputData] = useState('');
  const [tableData, setTableData] = useState<TableData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const parseTableData = (text: string): TableData | null => {
    try {
      const lines = text.trim().split('\n');
      if (lines.length < 2) throw new Error('Los datos deben contener al menos un encabezado y una fila');

      const headers = lines[0].split('\t');
      const rows = lines.slice(1).map(line => line.split('\t'));

      // Validar que todas las filas tengan el mismo número de columnas
      if (rows.some(row => row.length !== headers.length)) {
        throw new Error('Todas las filas deben tener el mismo número de columnas');
      }

      return { headers, rows };
    } catch (err) {
      setError('Error al procesar los datos. Asegúrate de que el formato sea correcto.');
      console.error("Error parsing table data:", err);
      return null;
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInputData(e.target.value);
    setError(null);
    setSuccess(null);
    setTableData(null); // Clear table data on input change
  };

  const handleSubmit = async () => {
    setError(null);
    setSuccess(null);
    setTableData(null); // Clear table data on submit
    setIsLoading(true);

    const parsedData = parseTableData(inputData);
    if (!parsedData) {
      setIsLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/import_data/`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ data: parsedData.rows }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.detail || 'Error al importar los datos');
      }

      setTableData(parsedData);
      setSuccess('Datos importados correctamente');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al importar los datos');
      console.error("Error importing data:", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleRestartProcess = () => {
    window.location.reload();
  };

  return (
    <Router>
      <Routes>
        <Route path="/" element={
          <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
            <div className="max-w-4xl mx-auto">
              <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                <div className="px-6 py-8">
                  <div className="flex items-center justify-between mb-6">
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                      <Table className="h-6 w-6" />
                      Importador de Datos Tabulares
                    </h1>
                    <Upload className="h-6 w-6 text-gray-400" />
                  </div>

                  <div className="space-y-6">
                    <div>
                      <label htmlFor="data" className="block text-sm font-medium text-gray-700 mb-2">
                        Pega tus datos tabulares aquí
                      </label>
                      <textarea
                        id="data"
                        rows={8}
                        className="block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                        placeholder="Copia y pega los datos de tu hoja de cálculo aquí..."
                        value={inputData}
                        onChange={handleInputChange}
                      />
                      <p className="mt-2 text-sm text-gray-500">
                        Los datos deben estar separados por tabulaciones, con encabezados en la primera fila.
                      </p>
                    </div>

                    {error && (
                      <div className="rounded-md bg-red-50 p-4">
                        <div className="flex">
                          <AlertCircle className="h-5 w-5 text-red-400" />
                          <div className="ml-3">
                            <h3 className="text-sm font-medium text-red-800">{error}</h3>
                          </div>
                        </div>
                      </div>
                    )}

                    {success && (
                      <div className="rounded-md bg-green-50 p-4">
                        <div className="flex">
                          <CheckCircle2 className="h-5 w-5 text-green-400" />
                          <div className="ml-3">
                            <h3 className="text-sm font-medium text-green-800">{success}</h3>
                          </div>
                        </div>
                      </div>
                    )}

                    <div className="flex items-center justify-between">
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={handleSubmit}
                          disabled={isLoading || !inputData.trim() || error !== null}
                          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-gray-400 disabled:cursor-not-allowed"
                        >
                          {isLoading ? 'Importando...' : 'Importar Datos'}
                        </button>
                        {success && tableData && (
                          <Link
                            to="/table"
                            onClick={() => {
                              setTimeout(() => {
                                const tableElement = document.getElementById('temAjusteRecodificacionTable');
                                if (tableElement) {
                                  tableElement.scrollIntoView({
                                    behavior: 'smooth',
                                    block: 'center',
                                    inline: 'center',
                                  });
                                }
                              }, 100);
                            }}
                            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                          >
                            Ver Tabla
                          </Link>
                        )}
                      </div>
                      {success === 'Datos importados correctamente' && (
                        <button
                          type="button"
                          onClick={handleRestartProcess}
                          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                        >
                          Reiniciar Proceso
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        } />
        <Route path="/table" element={<TablePage tableData={tableData} />} />
      </Routes>
    </Router>
  );
}

export default App;
