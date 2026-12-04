import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowRight,
  BarChart3,
  BookOpen,
  Bot,
  Database,
  Download,
  FileSpreadsheet,
  FolderKanban,
  ScanSearch,
  Type,
} from 'lucide-react';
import type { NavRoute } from '../types/index.ts';
import { HelpVideoGuide } from './HelpVideoGuide.tsx';
import { GLOSSARY, SAMPLE_FORMATS, TEST_PICKER, downloadSample } from '../lib/sampleData.ts';
import { type TextSize, getTextSize, setTextSize } from '../lib/textSize.ts';

interface HelpGuideViewProps {
  onNavigate: (route: NavRoute, contextLabel?: string) => void;
}

const card = 'rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 sm:p-6';
const h2 = 'font-display text-lg font-bold text-slate-900 dark:text-white';
const sub = 'text-sm text-slate-600 dark:text-slate-300';
const btn =
  'min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2 cursor-pointer transition-colors';

const STEPS: Array<{
  n: number;
  title: string;
  text: string;
  icon: React.ComponentType<{ className?: string }>;
  route: NavRoute;
  cta: string;
}> = [
  {
    n: 1,
    title: 'Make a research project',
    text: 'A project is a folder for one study. Give it a name, such as "Study Habits of Grade 11". Everything you do will be kept inside it.',
    icon: FolderKanban,
    route: 'projects',
    cta: 'Go to Research Projects',
  },
  {
    n: 2,
    title: 'Add your data',
    text: 'Upload a file (CSV or Excel) or type your data into a table. Not sure how your file should look? See the sample files below.',
    icon: Database,
    route: 'data-analysis',
    cta: 'Go to Data Analysis',
  },
  {
    n: 3,
    title: 'Check your data',
    text: 'The app looks for blank cells and repeated rows and tells you in simple words. Tap Clean to fix them. Your original data stays safe.',
    icon: ScanSearch,
    route: 'data-analysis',
    cta: 'Check my data',
  },
  {
    n: 4,
    title: 'Pick a test',
    text: 'Choose the question you want answered, for example "Are two groups different?". Not sure? Ask STATY and describe your study.',
    icon: BarChart3,
    route: 'statistical-tests',
    cta: 'Go to Statistical Tests',
  },
  {
    n: 5,
    title: 'Read your results',
    text: 'You will see the numbers, a graph, and an explanation in simple words. You can also ask STATY to explain any result.',
    icon: Bot,
    route: 'ai-assistant',
    cta: 'Ask STATY',
  },
  {
    n: 6,
    title: 'Save and make a report',
    text: 'Save your result in My Analyses, then create a report as PDF, Word, or Excel to put in your paper.',
    icon: FileSpreadsheet,
    route: 'reports',
    cta: 'Go to Reports',
  },
];

const SIZES: Array<{ id: TextSize; label: string }> = [
  { id: 'normal', label: 'Normal' },
  { id: 'large', label: 'Large' },
  { id: 'xlarge', label: 'Extra Large' },
];

export const HelpGuideView: React.FC<HelpGuideViewProps> = ({ onNavigate }) => {
  const [size, setSize] = useState<TextSize>(() => getTextSize());

  const pickSize = (next: TextSize) => {
    setTextSize(next);
    setSize(next);
  };

  return (
    <div className="max-w-4xl space-y-6">
      <section className={card}>
        <div className="flex items-start gap-3">
          <BookOpen className="w-6 h-6 text-[#2563EB] shrink-0 mt-1" />
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900 dark:text-white">Help and Guide</h1>
            <p className={`${sub} mt-1`}>
              New to STATLYTICS? Follow the steps below. Everything is explained in simple words, and you do not need
              any experience with statistics software.
            </p>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2" aria-label="Overview of the steps">
          {['Project', 'Data', 'Check', 'Test', 'Results', 'Report'].map((label, i, arr) => (
            <React.Fragment key={label}>
              <span className="px-3 py-1.5 rounded-full bg-blue-50 dark:bg-blue-950/40 text-[#1D4ED8] dark:text-blue-200 text-xs font-bold">
                {i + 1}. {label}
              </span>
              {i < arr.length - 1 && <ArrowRight className="w-4 h-4 text-slate-400" />}
            </React.Fragment>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 p-3">
          <span className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
            <Type className="w-4 h-4" />
            Text size
          </span>
          {SIZES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => pickSize(s.id)}
              aria-pressed={size === s.id}
              className={`${btn} ${
                size === s.id
                  ? 'bg-[#2563EB] text-white'
                  : 'border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </section>

      <HelpVideoGuide onNavigate={onNavigate} />

      <section className={card}>
        <h2 className={h2}>How to use STATLYTICS in 6 steps</h2>
        <ol className="mt-4 space-y-3">
          {STEPS.map((s, i) => (
            <li key={s.n}>
              <div className="flex gap-4 rounded-xl border border-slate-200 dark:border-slate-700 p-4">
                <div className="w-10 h-10 shrink-0 rounded-full bg-[#2563EB] text-white font-bold flex items-center justify-center">
                  {s.n}
                </div>
                <div className="space-y-2">
                  <h3 className="font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <s.icon className="w-4 h-4 text-[#2563EB]" />
                    {s.title}
                  </h3>
                  <p className={sub}>{s.text}</p>
                  <button
                    type="button"
                    onClick={() => onNavigate(s.route)}
                    className={`${btn} border border-[#2563EB] text-[#2563EB] hover:bg-blue-50 dark:hover:bg-blue-950/30`}
                  >
                    <span>{s.cta}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
              {i < STEPS.length - 1 && (
                <div className="flex justify-center py-1" aria-hidden="true">
                  <ArrowDown className="w-4 h-4 text-slate-400" />
                </div>
              )}
            </li>
          ))}
        </ol>
      </section>

      <section className={card}>
        <h2 className={h2}>Which test should I use?</h2>
        <p className={`${sub} mt-1`}>Find your question in the left column. The right column is the test to pick.</p>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-sm border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-slate-800 text-left">
                <th className="p-3 border border-slate-200 dark:border-slate-700">My question</th>
                <th className="p-3 border border-slate-200 dark:border-slate-700">Pick this test</th>
              </tr>
            </thead>
            <tbody>
              {TEST_PICKER.map((row) => (
                <tr key={row.question}>
                  <td className="p-3 border border-slate-200 dark:border-slate-700">{row.question}</td>
                  <td className="p-3 border border-slate-200 dark:border-slate-700 font-medium">{row.test}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className={card}>
        <h2 className={h2}>Sample files: how your data should look</h2>
        <p className={`${sub} mt-1`}>
          Each row is one person or one answer. Each column is one question or measurement. The first row holds the
          column names. Download a sample, open it, and replace the numbers with your own.
        </p>
        <div className="mt-4 space-y-4">
          {SAMPLE_FORMATS.map((f) => (
            <article key={f.id} className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-3">
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">{f.title}</h3>
                <p className={sub}>{f.question}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Used for: {f.tests}</p>
              </div>
              <div className="overflow-x-auto">
                <table className="text-xs border-collapse">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800">
                      {f.columns.map((c) => (
                        <th key={c} className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 text-left">
                          {c}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {f.rows.slice(0, 4).map((r, i) => (
                      <tr key={i}>
                        {r.map((cell, j) => (
                          <td key={j} className="px-3 py-1.5 border border-slate-200 dark:border-slate-700">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                    <tr>
                      <td
                        colSpan={f.columns.length}
                        className="px-3 py-1.5 border border-slate-200 dark:border-slate-700 text-slate-500"
                      >
                        ... and so on
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-300">
                <strong>Tip:</strong> {f.tip}
              </p>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => downloadSample(f)}
                  className={`${btn} bg-[#2563EB] hover:bg-[#1D4ED8] text-white`}
                >
                  <Download className="w-4 h-4" />
                  <span>Download sample file</span>
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('data-analysis')}
                  className={`${btn} border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800`}
                >
                  <span>Upload my own file</span>
                </button>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
          Accepted files: CSV, TSV, TXT, Excel (.xlsx, .xls, .xlsm), and ODS, up to 10 MB. These sample numbers are made
          up for practice only.
        </p>
      </section>

      <section className={card}>
        <h2 className={h2}>What if some cells are blank?</h2>
        <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-200 list-disc pl-5">
          <li>A test can only use rows where every column it needs has a value. Rows with a blank in those columns are skipped.</li>
          <li>If too many rows are skipped, the app tells you in simple words how many rows it needs.</li>
          <li>Best fix: fill in the blanks, or delete the incomplete rows. The Clean button in Data Analysis can help.</li>
          <li>Write numbers as plain numbers (85, not "85 points"), and spell every group the same way each time.</li>
        </ul>
      </section>

      <section className={card}>
        <h2 className={h2}>Simple words (glossary)</h2>
        <dl className="mt-3 divide-y divide-slate-200 dark:divide-slate-800">
          {GLOSSARY.map((g) => (
            <div key={g.term} className="py-3">
              <dt className="font-semibold text-slate-900 dark:text-white text-sm">{g.term}</dt>
              <dd className={`${sub} mt-0.5`}>{g.meaning}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className={`${card} flex flex-wrap items-center justify-between gap-3`}>
        <div>
          <h2 className={h2}>Still stuck?</h2>
          <p className={sub}>Ask STATY. Tell it what you want to find out, and it will guide you in simple words.</p>
        </div>
        <button type="button" onClick={() => onNavigate('ai-assistant')} className={`${btn} bg-[#2563EB] hover:bg-[#1D4ED8] text-white`}>
          <Bot className="w-4 h-4" />
          <span>Ask STATY</span>
        </button>
      </section>
    </div>
  );
};
