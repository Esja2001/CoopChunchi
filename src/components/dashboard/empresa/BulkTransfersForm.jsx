// src/components/dashboard/empresa/BulkTransfersForm.jsx
import React, { useState } from 'react';

const BulkTransfersForm = () => {
  const [transfers, setTransfers] = useState([
    { id: 1, account: '1234567890', name: 'Juan Pérez', amount: 1250.00, concept: 'Salario Noviembre' },
    { id: 2, account: '1234567891', name: 'María González', amount: 1400.00, concept: 'Salario Noviembre' },
    { id: 3, account: '1234567892', name: 'Carlos López', amount: 1180.00, concept: 'Salario Noviembre' },
  ]);

  const totalAmount = transfers.reduce((sum, transfer) => sum + transfer.amount, 0);

  return (
    <div className="p-8 h-full bg-[#F5F9F6]">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-green-700 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg shadow-green-500/20">
            <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5h.01"></path>
            </svg>
          </div>
          <h2 className="text-3xl font-bold text-green-900 mb-2">Transferencias Masivas</h2>
          <p className="text-gray-600">Procesa múltiples transferencias simultáneamente</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200/80">
            <div className="text-2xl font-bold text-green-800">{transfers.length}</div>
            <div className="text-sm text-gray-600">Transferencias</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200/80">
            <div className="text-2xl font-bold text-green-800">${totalAmount.toFixed(2)}</div>
            <div className="text-sm text-gray-600">Monto Total</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200/80">
            <div className="text-2xl font-bold text-yellow-600">Pendiente</div>
            <div className="text-sm text-gray-600">Estado</div>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200/80">
            <div className="text-2xl font-bold text-gray-700">Hoy</div>
            <div className="text-sm text-gray-600">Fecha Proceso</div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-lg border border-gray-200/60">
          <div className="p-6 border-b border-gray-200/80">
            <div className="flex flex-wrap justify-between items-center gap-4">
              <h3 className="text-xl font-semibold text-green-900">Lista de Transferencias</h3>
              <div className="space-x-2">
                <button className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                  Importar CSV
                </button>
                <button className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
                  Procesar Todo
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="text-left p-4 font-medium text-gray-600">Cuenta</th>
                  <th className="text-left p-4 font-medium text-gray-600">Beneficiario</th>
                  <th className="text-right p-4 font-medium text-gray-600">Monto</th>
                  <th className="text-left p-4 font-medium text-gray-600">Concepto</th>
                  <th className="text-center p-4 font-medium text-gray-600">Estado</th>
                  <th className="text-center p-4 font-medium text-gray-600">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {transfers.map((transfer) => (
                  <tr key={transfer.id} className="border-b border-gray-100 hover:bg-green-50/50">
                    <td className="p-4 font-mono text-sm text-gray-700">{transfer.account}</td>
                    <td className="p-4 text-gray-800">{transfer.name}</td>
                    <td className="p-4 text-right font-semibold text-gray-800">${transfer.amount.toFixed(2)}</td>
                    <td className="p-4 text-sm text-gray-600">{transfer.concept}</td>
                    <td className="p-4 text-center">
                      <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                        Pendiente
                      </span>
                    </td>
                    <td className="p-4 text-center space-x-2">
                      <button className="text-green-600 hover:text-green-800 font-medium">Editar</button>
                      <button className="text-red-600 hover:text-red-800 font-medium">Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BulkTransfersForm;