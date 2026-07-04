import { useState } from 'react'
import { useInputs, exporteraCSV } from './lib/storage'
import { Inputs } from './lib/model'
import { Dashboard } from './components/Dashboard'
import { PersonalForm } from './components/PersonalForm'
import { RentalForm } from './components/RentalForm'
import { Scenarios } from './components/Scenarios'
import { Sensitivity } from './components/Sensitivity'
import { Conclusion } from './components/Conclusion'
import { SavedScenarios } from './components/SavedScenarios'

const FLIKAR = [
  { id: 'oversikt', namn: 'Översikt' },
  { id: 'ekonomi', namn: 'Min ekonomi' },
  { id: 'uthyrning', namn: 'Uthyrningen' },
  { id: 'scenarier', namn: 'Scenarier' },
  { id: 'kanslighet', namn: 'Känslighet' },
  { id: 'slutsats', namn: 'Slutsats' },
] as const

type FlikId = (typeof FLIKAR)[number]['id']

export default function App() {
  const [inputs, patch, reset] = useInputs()
  const [flik, setFlik] = useState<FlikId>('oversikt')
  const ladda = (i: Inputs) => patch(i)

  return (
    <div className="mx-auto min-h-screen max-w-6xl px-3 pb-16 sm:px-5">
      <header className="flex flex-wrap items-center gap-x-4 gap-y-2 pb-2 pt-5">
        <div className="mr-auto">
          <h1 className="text-xl font-bold tracking-tight sm:text-2xl">
            AB-kalkylen <span className="font-normal text-[var(--ink-muted)]">· uthyrning</span>
          </h1>
          <p className="text-sm text-[var(--ink-2)]">Lönar det sig att flytta din uthyrning till ett aktiebolag?</p>
        </div>
        <div className="no-print flex gap-2">
          <button
            onClick={() => exporteraCSV(inputs)}
            className="rounded-lg border border-[var(--baseline)] bg-white px-3 py-1.5 text-sm font-medium hover:border-[var(--accent)]"
          >
            Exportera CSV
          </button>
          <button
            onClick={() => window.print()}
            className="rounded-lg border border-[var(--baseline)] bg-white px-3 py-1.5 text-sm font-medium hover:border-[var(--accent)]"
          >
            Spara som PDF
          </button>
          <button
            onClick={() => {
              if (confirm('Återställ alla antaganden till standardvärden?')) reset()
            }}
            className="rounded-lg border border-[var(--baseline)] bg-white px-3 py-1.5 text-sm text-[var(--ink-2)] hover:border-[var(--neg)] hover:text-[var(--neg)]"
          >
            Återställ
          </button>
        </div>
      </header>

      <nav className="no-print sticky top-0 z-10 -mx-3 mb-4 overflow-x-auto border-b border-[var(--grid)] bg-[var(--page)]/95 px-3 backdrop-blur sm:-mx-5 sm:px-5">
        <div className="flex gap-1">
          {FLIKAR.map((f) => (
            <button
              key={f.id}
              onClick={() => setFlik(f.id)}
              className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium transition-colors ${
                flik === f.id
                  ? 'border-[var(--accent)] text-[var(--accent)]'
                  : 'border-transparent text-[var(--ink-2)] hover:text-[var(--ink)]'
              }`}
            >
              {f.namn}
            </button>
          ))}
        </div>
      </nav>

      <main>
        {flik === 'oversikt' && <Dashboard inputs={inputs} />}
        {flik === 'ekonomi' && <PersonalForm inputs={inputs} patch={patch} />}
        {flik === 'uthyrning' && <RentalForm inputs={inputs} patch={patch} />}
        {flik === 'scenarier' && <Scenarios inputs={inputs} patch={patch} />}
        {flik === 'kanslighet' && <Sensitivity inputs={inputs} patch={patch} />}
        {flik === 'slutsats' && <Conclusion inputs={inputs} />}
        {(flik === 'scenarier' || flik === 'slutsats') && (
          <div className="mt-4">
            <SavedScenarios inputs={inputs} ladda={ladda} />
          </div>
        )}
      </main>

      <footer className="mt-8 border-t border-[var(--grid)] pt-4 text-xs leading-relaxed text-[var(--ink-muted)]">
        Detta är en simuleringsmodell. Kontrollera med redovisningskonsult eller Skatteverket innan beslut. Antaganden om skattesatser
        (bolagsskatt 20,6 %, arbetsgivaravgifter 31,42 %, utdelningsskatt 20 %, egenavgifter 28,97 %, moms 25 %) kan ändras över tid.
      </footer>
    </div>
  )
}
