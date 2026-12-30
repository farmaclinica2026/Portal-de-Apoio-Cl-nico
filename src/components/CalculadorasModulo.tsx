import React, { useState } from 'react';
import {
  ArrowLeft,
  Clock,
  HeartPulse,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import AprazamentoModulo from './AprazamentoModulo';
import TepAgudoModulo from './TepAgudoModulo';

interface CalculadorasModuloProps {
  onBackToHome: () => void;
}

export default function CalculadorasModulo({ onBackToHome }: CalculadorasModuloProps) {
  const [selectedCalc, setSelectedCalc] = useState<'aprazamento' | 'tep2026'>('aprazamento');

  return (
    <div className="space-y-6" id="calculadoras_modulo_main">
      {/* Top Banner Navigation/Tabs */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm" id="calc_top_bar">
        <div className="flex items-center gap-3">
          <button
            onClick={onBackToHome}
            className="p-2 hover:bg-slate-100 rounded-xl transition-colors text-slate-500 hover:text-slate-700 shrink-0 border border-transparent hover:border-slate-200"
            title="Voltar ao Portal Principal"
            id="btn_calc_back"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div>
            <h2 className="text-lg font-bold text-[#0c3366] leading-none">Apoio Decisional Clínico</h2>
            <p className="text-xs text-slate-400 mt-1">Escores de risco validados e otimização de fluxos.</p>
          </div>
        </div>

        {/* Tab Selection Switcher */}
        <div className="flex flex-wrap bg-slate-50 p-1.5 rounded-xl border border-slate-200/50 self-start sm:self-center w-full sm:w-auto gap-1" id="calc_tab_switcher">
          <button
            onClick={() => setSelectedCalc('aprazamento')}
            className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-lg text-xs font-bold tracking-tight transition-all duration-200 flex items-center justify-center gap-2 ${
              selectedCalc === 'aprazamento'
                ? 'bg-[#0c3366] text-white shadow-md shadow-blue-900/10'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
            }`}
            id="tab_btn_aprazamento"
          >
            <Clock className="w-4 h-4" />
            <span>Aprazamento Técnico</span>
          </button>
          <button
            onClick={() => setSelectedCalc('tep2026')}
            className={`flex-1 sm:flex-initial px-3.5 py-2 rounded-lg text-xs font-bold tracking-tight transition-all duration-200 flex items-center justify-center gap-2 ${
              selectedCalc === 'tep2026'
                ? 'bg-[#086e69] text-white shadow-md shadow-teal-900/15'
                : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100'
            }`}
            id="tab_btn_tep2026"
          >
            <HeartPulse className="w-4 h-4" />
            <span>TEP Agudo (AHA/ACC 2026)</span>
          </button>
        </div>
      </div>

      {/* Main Feature Container */}
      <AnimatePresence mode="wait">
        {selectedCalc === 'aprazamento' && (
          <motion.div
            key="aprazamento_view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
          >
            <AprazamentoModulo onBackToHome={onBackToHome} embedded={true} />
          </motion.div>
        )}

        {selectedCalc === 'tep2026' && (
          <motion.div
            key="tep2026_view"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.15 }}
          >
            <TepAgudoModulo />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
