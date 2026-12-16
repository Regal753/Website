import React from 'react';
import { DeliverableSample as Sample } from '../types';

// 納品物の見本。中身は架空のデータで、表の形だけを見せる
const DeliverableSample: React.FC<{ sample: Sample }> = ({ sample }) => (
  <figure className="overflow-hidden rounded-md border border-slate-300 bg-white">
    <div className="flex items-center justify-between gap-3 border-b border-slate-200 bg-paper-alt px-3 py-2">
      <p className="text-sm font-semibold text-brand-ink">{sample.name}</p>
      <p className="shrink-0 text-xs font-medium text-slate-600">架空の記入例</p>
    </div>
    <div className="overflow-x-auto">
      <table className="w-full min-w-[18rem] border-collapse text-left text-[13px] leading-6 text-slate-700 sm:text-sm">
        <thead>
          <tr className="border-b border-slate-200">
            {sample.columns.map((column) => (
              <th key={column} scope="col" className="whitespace-nowrap px-3 py-1.5 font-semibold text-slate-600">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {sample.rows.map((row) => (
            <tr key={row.join('|')} className="border-b border-slate-100 last:border-b-0">
              {row.map((cell, index) => (
                <td key={`${index}-${cell}`} className="px-3 py-1.5 align-top">
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <figcaption className="sr-only">{sample.name}の見本（架空のデータ）</figcaption>
  </figure>
);

export default DeliverableSample;
