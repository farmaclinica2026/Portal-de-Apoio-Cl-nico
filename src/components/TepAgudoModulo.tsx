import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ChevronDown,
  FlaskConical,
  HeartPulse,
  Printer,
  RefreshCw,
  Stethoscope,
  ExternalLink,
  Info,
} from 'lucide-react';

type StateOption = '' | 'stable' | 'A' | 'D1' | 'D2' | 'E1' | 'E2';

interface FormValues {
  state: StateOption;
  age: string;
  male: string;
  cancer: string;
  hf: string;
  lung: string;
  ams: string;
  hr: string;
  bp: string;
  rr: string;
  sat: string;
  temp: string;
  site: string;
  rv: string;
  bio: string;
  o2: string;
  dr: string;
  er: string;
}

const EMPTY_FORM: FormValues = {
  state: '',
  age: '',
  male: '',
  cancer: '',
  hf: '',
  lung: '',
  ams: '',
  hr: '',
  bp: '',
  rr: '',
  sat: '',
  temp: '',
  site: '',
  rv: '',
  bio: '',
  o2: '',
  dr: '',
  er: '',
};

const SAMPLE_FORM: FormValues = {
  state: 'stable',
  age: '69',
  male: '1',
  cancer: '0',
  hf: '0',
  lung: '1',
  ams: '0',
  hr: '120',
  bp: '115',
  rr: '32',
  sat: '88',
  temp: '36.5',
  site: '',
  rv: '1',
  bio: '1',
  o2: '1',
  dr: '0',
  er: '0',
};

const NUMERIC_SPECS: Record<
  'age' | 'hr' | 'bp' | 'rr' | 'sat' | 'temp',
  { label: string; min: number; max: number; step?: string; decimal?: boolean }
> = {
  age: { label: 'Idade (anos)', min: 18, max: 125 },
  hr: { label: 'FC (bpm)', min: 1, max: 350 },
  bp: { label: 'PAS (mmHg)', min: 1, max: 350 },
  rr: { label: 'FR (irpm)', min: 1, max: 120 },
  sat: { label: 'Saturação de O₂ (%)', min: 1, max: 100 },
  temp: { label: 'Temperatura (°C)', min: 20, max: 46, step: 'any', decimal: true },
};

const YES_NO_OPTIONS = [
  { value: '0', label: 'Não' },
  { value: '1', label: 'Sim' },
];

const EXTRA_FIELDS: {
  id: 'site' | 'rv' | 'bio' | 'o2' | 'dr' | 'er';
  label: string;
  options: { value: string; label: string }[];
}[] = [
  {
    id: 'site',
    label: 'Localização do TEP',
    options: [
      { value: '0', label: 'Apenas subsegmentar' },
      { value: '1', label: 'Segmentar ou mais proximal' },
    ],
  },
  {
    id: 'rv',
    label: 'Ventrículo direito na TC ou no eco',
    options: [
      { value: '0', label: 'Normal' },
      { value: '1', label: 'Alterado' },
    ],
  },
  {
    id: 'bio',
    label: 'Troponina e/ou BNP ou NT-proBNP',
    options: [
      { value: '0', label: 'Avaliação normal' },
      { value: '1', label: 'Ao menos um elevado' },
    ],
  },
  {
    id: 'o2',
    label: 'Necessita de O₂ suplementar?',
    options: YES_NO_OPTIONS,
  },
  {
    id: 'dr',
    label: 'Em D, cânula nasal > 6 L/min ou máscara não reinalante?',
    options: YES_NO_OPTIONS,
  },
  {
    id: 'er',
    label: 'Em E, insuficiência respiratória hipoxêmica ou ventilatória?',
    options: YES_NO_OPTIONS,
  },
];

const SCORE_FIELD_IDS: (keyof FormValues)[] = [
  'age',
  'male',
  'cancer',
  'hf',
  'lung',
  'ams',
  'hr',
  'bp',
  'rr',
  'sat',
  'temp',
];

const PESI_CLASSES = ['I', 'II', 'III', 'IV', 'V'];
const PESI_THRESHOLDS = [65, 85, 105, 125, Infinity];

function parseNumeric(raw: string, spec: { min: number; max: number; decimal?: boolean }) {
  if (raw.trim() === '') return { value: null, invalid: false };
  const normalized = raw.replace(',', '.');
  const num = Number(normalized);
  if (Number.isNaN(num) || num < spec.min || num > spec.max) {
    return { value: null, invalid: true };
  }
  if (!spec.decimal && !Number.isInteger(num)) {
    return { value: null, invalid: true };
  }
  return { value: num, invalid: false };
}

function parseSelect(raw: string): number | null {
  if (raw === '') return null;
  return Number(raw);
}

export default function TepAgudoModulo() {
  const [form, setForm] = useState<FormValues>(EMPTY_FORM);
  const [isDemo, setIsDemo] = useState(false);

  const setField = <K extends keyof FormValues>(key: K, value: FormValues[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSample = () => {
    setForm(SAMPLE_FORM);
    setIsDemo(true);
  };

  const handleClear = () => {
    setForm(EMPTY_FORM);
    setIsDemo(false);
  };

  const result = useMemo(() => {
    const invalidLabels: string[] = [];

    const ageRes = parseNumeric(form.age, NUMERIC_SPECS.age);
    const hrRes = parseNumeric(form.hr, NUMERIC_SPECS.hr);
    const bpRes = parseNumeric(form.bp, NUMERIC_SPECS.bp);
    const rrRes = parseNumeric(form.rr, NUMERIC_SPECS.rr);
    const satRes = parseNumeric(form.sat, NUMERIC_SPECS.sat);
    const tempRes = parseNumeric(form.temp, NUMERIC_SPECS.temp);

    const numericChecks: { key: keyof typeof NUMERIC_SPECS; invalid: boolean }[] = [
      { key: 'age', invalid: ageRes.invalid },
      { key: 'hr', invalid: hrRes.invalid },
      { key: 'bp', invalid: bpRes.invalid },
      { key: 'rr', invalid: rrRes.invalid },
      { key: 'sat', invalid: satRes.invalid },
      { key: 'temp', invalid: tempRes.invalid },
    ];
    for (const check of numericChecks) {
      if (check.invalid) invalidLabels.push(NUMERIC_SPECS[check.key].label);
    }

    const invalidMap = {
      age: ageRes.invalid,
      hr: hrRes.invalid,
      bp: bpRes.invalid,
      rr: rrRes.invalid,
      sat: satRes.invalid,
      temp: tempRes.invalid,
    };

    const age = ageRes.value;
    const hr = hrRes.value;
    const bp = bpRes.value;
    const rr = rrRes.value;
    const sat = satRes.value;
    const temp = tempRes.value;

    const male = parseSelect(form.male);
    const cancer = parseSelect(form.cancer);
    const hf = parseSelect(form.hf);
    const lung = parseSelect(form.lung);
    const ams = parseSelect(form.ams);
    const site = parseSelect(form.site);
    const rv = parseSelect(form.rv);
    const bio = parseSelect(form.bio);
    const o2 = parseSelect(form.o2);
    const dr = parseSelect(form.dr);
    const er = parseSelect(form.er);

    const point = (v: number | null, test: (n: number) => boolean, n = 1): number | null =>
      v === null ? null : test(v) ? n : 0;

    const lungHeart: number | null = hf || lung ? 1 : hf === 0 && lung === 0 ? 0 : null;

    const rows: { label: string; pesi: number | null | undefined; spesi: number | null | undefined }[] = [
      { label: 'Idade', pesi: age, spesi: point(age, (v) => v > 80) },
      { label: 'Sexo masculino', pesi: point(male, Boolean, 10), spesi: undefined },
      { label: 'Câncer', pesi: point(cancer, Boolean, 30), spesi: cancer },
      { label: 'Insuf. cardíaca', pesi: point(hf, Boolean, 10), spesi: undefined },
      { label: 'Doença pulmonar', pesi: point(lung, Boolean, 10), spesi: undefined },
      { label: 'Cardíaca ou pulmonar', pesi: undefined, spesi: lungHeart },
      { label: 'FC ≥ 110', pesi: point(hr, (v) => v >= 110, 20), spesi: point(hr, (v) => v >= 110) },
      { label: 'PAS < 100', pesi: point(bp, (v) => v < 100, 30), spesi: point(bp, (v) => v < 100) },
      { label: 'FR ≥ 30', pesi: point(rr, (v) => v >= 30, 20), spesi: undefined },
      { label: 'Temp. < 36 °C', pesi: point(temp, (v) => v < 36, 20), spesi: undefined },
      { label: 'Alteração mental', pesi: point(ams, Boolean, 60), spesi: undefined },
      { label: 'Sat. < 90%', pesi: point(sat, (v) => v < 90, 20), spesi: point(sat, (v) => v < 90) },
    ];

    const sumCol = (col: 'pesi' | 'spesi'): number | null => {
      let acc = 0;
      for (const r of rows) {
        const val = r[col];
        if (val === null) return null;
        if (typeof val === 'number') acc += val;
      }
      return acc;
    };

    const pesiTotal = sumCol('pesi');
    const spesiTotal = sumCol('spesi');

    const filledMap: Record<string, number | null> = {
      age,
      male,
      cancer,
      hf,
      lung,
      ams,
      hr,
      bp,
      rr,
      sat,
      temp,
    };
    const filledCount = SCORE_FIELD_IDS.filter((id) => filledMap[id] !== null).length;

    const pesiClass =
      pesiTotal === null
        ? 'Incompleto'
        : `Classe ${PESI_CLASSES[PESI_THRESHOLDS.findIndex((t) => pesiTotal <= t)]}`;

    const spesiClass =
      spesiTotal === null ? 'Incompleto' : spesiTotal > 0 ? 'Risco elevado' : 'Baixo risco';

    let category = 'Pendente';
    let why = 'Informe a situação clínica.';
    let warning = invalidLabels.length
      ? `Revise os valores inválidos em ${invalidLabels.join(', ')}. `
      : '';

    const state = form.state;

    if (state === 'D1' || state === 'D2' || state === 'E1' || state === 'E2') {
      const rMod = state[0] === 'D' ? dr : er;
      category = state + (rMod ? 'R' : '');
      why =
        rMod === null
          ? 'Modificador R pendente.'
          : 'Categoria segundo a avaliação clínica informada.';
      warning += 'Possível emergência. Priorize avaliação imediata, independentemente dos escores.';
    } else if ((bp !== null && bp < 90) || dr === 1 || er === 1) {
      warning += 'Reavalie imediatamente a possibilidade de D ou E.';
      why = 'Confira a estabilidade e o suporte respiratório.';
    } else if (invalidLabels.length > 0) {
      why = 'Corrija os campos destacados.';
    } else if (state === 'A') {
      category = 'A';
      why = 'TEP incidental e assintomático conforme avaliação informada.';
    } else if (state === 'stable') {
      if (pesiTotal === null || spesiTotal === null) {
        why = 'Complete os dados dos dois escores para comparar os resultados.';
      } else if ((pesiTotal > 85) !== (spesiTotal > 0)) {
        why = 'PESI e sPESI discordam quanto ao risco. Revise com a equipe.';
      } else if (spesiTotal === 0) {
        const siteLabel =
          site === 0 ? 'Apenas subsegmentar' : site === 1 ? 'Segmentar ou mais proximal' : '';
        if (rv === 1 || bio === 1 || o2 === 1 || (rr !== null && rr >= 30)) {
          category = 'Revisar';
          why = 'Escore baixo com achados adicionais. Reavalie a gravidade com a equipe.';
        } else {
          category = site === null ? 'B' : site === 1 ? 'B2' : 'B1';
          why =
            site === null ? 'Informe a localização do TEP.' : `Escore baixo. ${siteLabel}`;
        }
      } else {
        const sub = rv === null || bio === null ? '' : String(1 + rv + bio);
        const hasR = (sat !== null && sat < 90) || (rr !== null && rr >= 30) || o2 === 1;
        category = `C${sub}${hasR && sub ? 'R' : ''}`;
        const subText =
          sub && rv !== null && bio !== null
            ? [
                'VD e biomarcadores normais.',
                'Alteração em um dos dois componentes.',
                'VD e biomarcadores alterados.',
              ][rv + bio]
            : 'Falta avaliar VD ou biomarcadores. ';
        const rText = hasR
          ? ' Critério respiratório presente.'
          : o2 === null
            ? ' Modificador R pendente.'
            : ' Sem critério R informado.';
        why = subText + rText;
      }
    }

    return {
      invalidMap,
      rows,
      pesiTotal,
      spesiTotal,
      pesiClass,
      spesiClass,
      filledCount,
      category,
      why,
      warning: warning.trim(),
    };
  }, [form]);

  const inputClass = (invalid = false) =>
    `w-full mt-1.5 px-3 py-2.5 rounded-xl border text-sm bg-white text-slate-800 focus:outline-none focus:ring-2 transition-all ${
      invalid
        ? 'border-rose-400 focus:ring-rose-200 bg-rose-50/40'
        : 'border-slate-200 focus:border-[#086e69] focus:ring-teal-100'
    }`;

  const isCriticalCategory =
    /^(D|E|C3)/.test(result.category) || result.warning.includes('emergência');

  return (
    <div className="space-y-5" id="tep_agudo_container">
      {/* Header Banner */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-black tracking-widest uppercase text-teal-800 bg-teal-50 border border-teal-200/70 px-2.5 py-1 rounded-md mb-2">
            <HeartPulse className="w-3.5 h-3.5" />
            TEP • AHA / ACC 2026
          </span>
          <h3 className="text-xl font-black text-[#0c3366] tracking-tight">
            Gravidade do TEP Agudo
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Adultos com tromboembolismo pulmonar confirmado. Protótipo educacional sem validação clínica local.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0 print:hidden">
          <button
            type="button"
            onClick={handleSample}
            className="px-3.5 py-2 rounded-xl border border-teal-200 bg-teal-50 text-teal-800 hover:bg-teal-100 text-xs font-bold transition-colors cursor-pointer"
            id="btn_tep_sample"
          >
            Usar exemplo
          </button>
          <button
            type="button"
            onClick={handleClear}
            className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-slate-600 hover:bg-slate-100 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            id="btn_tep_clear"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Limpar
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl bg-[#0c3366] text-white hover:bg-blue-900 text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            id="btn_tep_print"
          >
            <Printer className="w-3.5 h-3.5" />
            Imprimir / PDF
          </button>
        </div>
      </div>

      {/* Simulation Notice */}
      {isDemo && (
        <div className="bg-amber-50 border border-amber-300 text-amber-900 px-4 py-3 rounded-xl text-xs font-bold flex items-center gap-2 shadow-sm">
          <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>Simulação ativa • Limpe os campos antes de iniciar outra avaliação clínica.</span>
        </div>
      )}

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Sections 01, 02, 03 */}
        <div className="lg:col-span-7 space-y-5">
          {/* 01 - Situação clínica */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h4 className="text-sm font-black text-[#0c3366] flex items-center gap-2 mb-3">
              <span className="bg-teal-600 text-white text-[11px] font-black px-2 py-0.5 rounded-md">
                01
              </span>
              <Stethoscope className="w-4 h-4 text-teal-700" />
              Situação clínica
            </h4>

            <label className="block text-xs font-bold text-slate-700">
              Estado avaliado pela equipe
              <select
                value={form.state}
                onChange={(e) => setField('state', e.target.value as StateOption)}
                className={inputClass()}
                id="tep_state"
              >
                <option value="">Selecione a avaliação</option>
                <option value="stable">Sintomático sem critérios D ou E</option>
                <option value="A">Incidental e assintomático, sem D ou E</option>
                <option value="D1">Hipotensão transitória sem hipoperfusão</option>
                <option value="D2">Choque normotensivo avaliado pela equipe</option>
                <option value="E1">Choque com hipotensão recorrente ou persistente</option>
                <option value="E2">Choque refratário ou parada cardíaca</option>
              </select>
            </label>

            <details className="mt-3 group">
              <summary className="text-xs font-bold text-teal-800 cursor-pointer flex items-center gap-1 select-none list-none">
                <ChevronDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" />
                Como reconhecer instabilidade?
              </summary>
              <div className="mt-2 p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 space-y-2 leading-relaxed">
                <p>
                  D1 envolve PAS abaixo de 90 mmHg ou queda superior a 40 mmHg por menos de 15 minutos ou com resposta a fluidos EV, sem hipoperfusão. Em D2, procure hipoperfusão mesmo com pressão preservada ou recuperada após hipotensão transitória. Lactato acima de 2 mmol/L, lesão renal aguda, diurese abaixo de 0,5 mL/kg/h ou alteração mental exigem avaliação da causa. Um achado isolado não confirma choque por TEP.
                </p>
                <p>
                  E1 e E2 referem-se a choque cardiogênico ou, em E2, também parada cardíaca. Em caso de instabilidade, priorize atendimento imediato.
                </p>
              </div>
            </details>
          </section>

          {/* 02 - Dados para os escores */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h4 className="text-sm font-black text-[#0c3366] flex items-center gap-2 mb-4">
              <span className="bg-teal-600 text-white text-[11px] font-black px-2 py-0.5 rounded-md">
                02
              </span>
              <Activity className="w-4 h-4 text-teal-700" />
              Dados para os escores (PESI / sPESI)
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Age */}
              <label className="block text-xs font-bold text-slate-700">
                {NUMERIC_SPECS.age.label}
                <input
                  type="number"
                  min={NUMERIC_SPECS.age.min}
                  max={NUMERIC_SPECS.age.max}
                  step={1}
                  inputMode="numeric"
                  placeholder="—"
                  value={form.age}
                  onChange={(e) => setField('age', e.target.value)}
                  className={inputClass(result.invalidMap.age)}
                />
              </label>

              {/* Sexo masculino */}
              <label className="block text-xs font-bold text-slate-700">
                Sexo masculino
                <select
                  value={form.male}
                  onChange={(e) => setField('male', e.target.value)}
                  className={inputClass()}
                >
                  <option value="">Não informado</option>
                  {YES_NO_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </label>

              {/* Câncer */}
              <label className="block text-xs font-bold text-slate-700">
                Histórico de câncer
                <select
                  value={form.cancer}
                  onChange={(e) => setField('cancer', e.target.value)}
                  className={inputClass()}
                >
                  <option value="">Não informado</option>
                  {YES_NO_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </label>

              {/* Insuficiência cardíaca */}
              <label className="block text-xs font-bold text-slate-700">
                Insuficiência cardíaca prévia
                <select
                  value={form.hf}
                  onChange={(e) => setField('hf', e.target.value)}
                  className={inputClass()}
                >
                  <option value="">Não informado</option>
                  {YES_NO_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </label>

              {/* Doença pulmonar crônica */}
              <label className="block text-xs font-bold text-slate-700">
                Doença pulmonar crônica
                <select
                  value={form.lung}
                  onChange={(e) => setField('lung', e.target.value)}
                  className={inputClass()}
                >
                  <option value="">Não informado</option>
                  {YES_NO_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </label>

              {/* Estado mental alterado */}
              <label className="block text-xs font-bold text-slate-700">
                Estado mental alterado
                <select
                  value={form.ams}
                  onChange={(e) => setField('ams', e.target.value)}
                  className={inputClass()}
                >
                  <option value="">Não informado</option>
                  {YES_NO_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </select>
              </label>

              {/* FC */}
              <label className="block text-xs font-bold text-slate-700">
                {NUMERIC_SPECS.hr.label}
                <input
                  type="number"
                  min={NUMERIC_SPECS.hr.min}
                  max={NUMERIC_SPECS.hr.max}
                  step={1}
                  inputMode="numeric"
                  placeholder="—"
                  value={form.hr}
                  onChange={(e) => setField('hr', e.target.value)}
                  className={inputClass(result.invalidMap.hr)}
                />
              </label>

              {/* PAS */}
              <label className="block text-xs font-bold text-slate-700">
                {NUMERIC_SPECS.bp.label}
                <input
                  type="number"
                  min={NUMERIC_SPECS.bp.min}
                  max={NUMERIC_SPECS.bp.max}
                  step={1}
                  inputMode="numeric"
                  placeholder="—"
                  value={form.bp}
                  onChange={(e) => setField('bp', e.target.value)}
                  className={inputClass(result.invalidMap.bp)}
                />
              </label>

              {/* FR */}
              <label className="block text-xs font-bold text-slate-700">
                {NUMERIC_SPECS.rr.label}
                <input
                  type="number"
                  min={NUMERIC_SPECS.rr.min}
                  max={NUMERIC_SPECS.rr.max}
                  step={1}
                  inputMode="numeric"
                  placeholder="—"
                  value={form.rr}
                  onChange={(e) => setField('rr', e.target.value)}
                  className={inputClass(result.invalidMap.rr)}
                />
              </label>

              {/* Sat O2 */}
              <label className="block text-xs font-bold text-slate-700">
                {NUMERIC_SPECS.sat.label}
                <input
                  type="number"
                  min={NUMERIC_SPECS.sat.min}
                  max={NUMERIC_SPECS.sat.max}
                  step={1}
                  inputMode="numeric"
                  placeholder="—"
                  value={form.sat}
                  onChange={(e) => setField('sat', e.target.value)}
                  className={inputClass(result.invalidMap.sat)}
                />
              </label>

              {/* Temp */}
              <label className="block text-xs font-bold text-slate-700 sm:col-span-2">
                {NUMERIC_SPECS.temp.label}
                <input
                  type="number"
                  min={NUMERIC_SPECS.temp.min}
                  max={NUMERIC_SPECS.temp.max}
                  step="any"
                  inputMode="decimal"
                  placeholder="—"
                  value={form.temp}
                  onChange={(e) => setField('temp', e.target.value)}
                  className={inputClass(result.invalidMap.temp)}
                />
              </label>
            </div>
          </section>

          {/* 03 - Imagem e respiração */}
          <section className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <h4 className="text-sm font-black text-[#0c3366] flex items-center gap-2 mb-4">
              <span className="bg-teal-600 text-white text-[11px] font-black px-2 py-0.5 rounded-md">
                03
              </span>
              <FlaskConical className="w-4 h-4 text-teal-700" />
              Imagem, biomarcadores e respiração
            </h4>

            <div className="space-y-3.5">
              {EXTRA_FIELDS.map((field) => (
                <label key={field.id} className="block text-xs font-bold text-slate-700">
                  {field.label}
                  <select
                    value={form[field.id]}
                    onChange={(e) => setField(field.id, e.target.value)}
                    className={inputClass()}
                  >
                    <option value="">Não informado</option>
                    {field.options.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>

            <details className="mt-3 group">
              <summary className="text-xs font-bold text-teal-800 cursor-pointer flex items-center gap-1 select-none list-none">
                <ChevronDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" />
                Critérios do modificador R
              </summary>
              <p className="mt-2 p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 leading-relaxed">
                C recebe R se houver saturação abaixo de 90%, FR de pelo menos 30 irpm ou necessidade de O₂ suplementar. Em D, considere cânula nasal acima de 6 L/min ou máscara não reinalante. Em E, considere insuficiência respiratória hipoxêmica ou ventilatória.
              </p>
            </details>
          </section>
        </div>

        {/* Right Column: Result Card + Calculation Memory */}
        <aside className="lg:col-span-5 space-y-5 lg:sticky lg:top-4">
          <div
            aria-live="polite"
            className={`rounded-2xl p-6 text-white shadow-lg border ${
              isCriticalCategory
                ? 'bg-gradient-to-br from-[#7f1d1d] to-[#103948] border-rose-400/30'
                : 'bg-gradient-to-br from-[#103948] to-[#0c3366] border-slate-700/40'
            }`}
            id="tep_result_card"
          >
            <span className="text-[10px] font-black tracking-widest uppercase text-teal-200 block">
              Classificação Orientativa
            </span>
            <div className="text-4xl font-black tracking-tight mt-1" id="tep_category">
              {result.category}
            </div>
            <p className="text-xs text-slate-200 mt-1.5 leading-relaxed">{result.why}</p>

            <div className="grid grid-cols-2 gap-4 my-5 py-4 border-y border-white/15">
              <div>
                <span className="text-[11px] font-bold text-teal-200 uppercase tracking-wider block">
                  PESI
                </span>
                <span className="text-3xl font-black block mt-0.5" id="tep_pesi_score">
                  {result.pesiTotal ?? '—'}
                </span>
                <span className="text-[11px] text-slate-200 font-medium">{result.pesiClass}</span>
              </div>
              <div>
                <span className="text-[11px] font-bold text-teal-200 uppercase tracking-wider block">
                  sPESI
                </span>
                <span className="text-3xl font-black block mt-0.5" id="tep_spesi_score">
                  {result.spesiTotal ?? '—'}
                </span>
                <span className="text-[11px] text-slate-200 font-medium">{result.spesiClass}</span>
              </div>
            </div>

            {result.warning && (
              <div className="mb-3 p-3 rounded-xl bg-amber-100 text-amber-950 text-xs font-bold flex items-start gap-2">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>{result.warning}</span>
              </div>
            )}

            <p className="text-[11px] text-slate-300 leading-relaxed">
              Não use o resultado isolado para decidir alta ou tratamento.
            </p>
          </div>

          {/* Calculation Memory */}
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-black text-[#0c3366]">Memória de cálculo</h4>
              <span className="text-[11px] font-bold text-slate-500">
                {result.filledCount} de 11 campos
              </span>
            </div>

            <div className="w-full bg-slate-100 rounded-full h-2 mb-4 overflow-hidden">
              <div
                className="bg-teal-600 h-2 rounded-full transition-all duration-200"
                style={{ width: `${(result.filledCount / 11) * 100}%` }}
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500">
                    <th className="text-left font-bold py-1.5">Critério</th>
                    <th className="text-right font-bold py-1.5">PESI</th>
                    <th className="text-right font-bold py-1.5">sPESI</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {result.rows.map((r) => (
                    <tr key={r.label}>
                      <td className="py-1.5 font-medium">{r.label}</td>
                      <td className="py-1.5 text-right font-mono">
                        {r.pesi === undefined ? '—' : r.pesi === null ? '?' : r.pesi}
                      </td>
                      <td className="py-1.5 text-right font-mono">
                        {r.spesi === undefined ? '—' : r.spesi === null ? '?' : r.spesi}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <details className="mt-4 group">
              <summary className="text-xs font-bold text-teal-800 cursor-pointer flex items-center gap-1 select-none list-none">
                <ChevronDown className="w-3.5 h-3.5 transition-transform group-open:rotate-180" />
                Como interpretar os pontos?
              </summary>
              <p className="mt-2 p-3 rounded-xl bg-slate-50 border border-slate-200/70 text-xs text-slate-600 leading-relaxed">
                PESI em classes de risco crescente de mortalidade em 30 dias: I até 65, II de 66 a 85, III de 86 a 105, IV de 106 a 125 e V a partir de 126. No sPESI, zero indica baixo risco e 1 ou mais indica risco elevado. Doença pulmonar crônica e insuficiência cardíaca juntas valem apenas 1 no sPESI. Os escores são independentes.
              </p>
            </details>
          </div>

          {/* Reference Box */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 text-[11px] text-slate-600 space-y-1.5">
            <div className="font-bold text-slate-800 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-teal-700" />
              Referência & Escopo (AHA/ACC 2026)
            </div>
            <p className="leading-relaxed">
              Aplicável apenas a adultos com TEP agudo confirmado. Não substitui julgamento clínico nem detecta choque automaticamente. Os dados ficam somente nesta tela durante o uso.
            </p>
            <a
              href="https://doi.org/10.1161/CIR.0000000000001415"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-bold text-teal-800 hover:underline pt-1"
            >
              Creager et al. Circulation, 2026 (Figura 2, seção 3.2 e Tabela 6)
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
