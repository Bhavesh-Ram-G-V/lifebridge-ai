import { CheckSquare, Clock } from 'lucide-react';
import type {
  ActionStep,
  ActionTimeframe,
  OutputLanguage,
} from '../types/emergency';

interface ActionChecklistProps {
  actionPlan: ActionStep[];
  completedStepNumbers: number[];
  onToggleStep: (stepNumber: number) => void;
  language: OutputLanguage;
}

const TIMEFRAME_ORDER: readonly ActionTimeframe[] = [
  'Immediate (0-5 min)',
  'Short-Term (5-30 min)',
  'Follow-Up',
];

function getTimeframeLabel(timeframe: ActionTimeframe, isHindi: boolean): string {
  if (!isHindi) return timeframe;
  switch (timeframe) {
    case 'Immediate (0-5 min)':
      return 'तत्काल (0-5 मिनट)';
    case 'Short-Term (5-30 min)':
      return 'अल्पकालिक (5-30 मिनट)';
    case 'Follow-Up':
      return 'अनुवर्ती कार्रवाई (Follow-Up)';
  }
}

export function ActionChecklist({
  actionPlan,
  completedStepNumbers,
  onToggleStep,
  language,
}: ActionChecklistProps) {
  const isHindi = language === 'hi';
  const totalSteps = actionPlan.length;
  const completedCount = actionPlan.filter((step) =>
    completedStepNumbers.includes(step.stepNumber)
  ).length;
  const progressPct = totalSteps > 0 ? Math.round((completedCount / totalSteps) * 100) : 0;

  return (
    <section
      aria-labelledby="action-planner-heading"
      className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <CheckSquare className="h-5 w-5 text-slate-800" aria-hidden="true" />
          <h2
            id="action-planner-heading"
            className="font-display text-lg font-semibold text-slate-900"
          >
            {isHindi ? 'चरणबद्ध सुरक्षा कार्य योजना' : 'Step-by-Step Safety Action Plan'}
          </h2>
        </div>

        <span
          aria-live="polite"
          className="font-mono text-xs font-semibold text-slate-700 tabular-nums"
        >
          {completedCount}/{totalSteps} {isHindi ? 'पूर्ण' : 'completed'} ({progressPct}%)
        </span>
      </div>

      {/* Progress Bar */}
      <div
        role="progressbar"
        aria-valuenow={progressPct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={isHindi ? 'कार्य प्रगति' : 'Action plan completion progress'}
        className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100"
      >
        <div
          className="h-full rounded-full bg-emerald-600 transition-all duration-200"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Grouped Action Steps */}
      <div className="mt-5 space-y-5">
        {TIMEFRAME_ORDER.map((timeframe) => {
          const groupSteps = actionPlan.filter((s) => s.timeframe === timeframe);
          if (groupSteps.length === 0) return null;

          return (
            <div key={timeframe} className="space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <Clock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                <span>{getTimeframeLabel(timeframe, isHindi)}</span>
              </div>

              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200">
                {groupSteps.map((step) => {
                  const isChecked = completedStepNumbers.includes(step.stepNumber);
                  const checkboxId = `action-step-${step.stepNumber}`;

                  return (
                    <label
                      key={step.stepNumber}
                      htmlFor={checkboxId}
                      className={`flex min-h-[56px] cursor-pointer items-start gap-3 p-3.5 transition-colors first:rounded-t-xl last:rounded-b-xl ${
                        isChecked
                          ? 'bg-emerald-50/50 text-slate-500'
                          : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      <input
                        id={checkboxId}
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => onToggleStep(step.stepNumber)}
                        className="mt-0.5 h-5 w-5 shrink-0 cursor-pointer rounded border-slate-300 accent-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
                      />
                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-sm font-semibold ${
                            isChecked ? 'line-through text-slate-500' : 'text-slate-900'
                          }`}
                        >
                          <span className="mr-1.5 font-mono text-xs text-slate-400 tabular-nums">
                            {String(step.stepNumber).padStart(2, '0')}.
                          </span>
                          {step.title}
                        </p>
                        <p
                          className={`mt-1 text-xs leading-relaxed ${
                            isChecked ? 'text-slate-400' : 'text-slate-600'
                          }`}
                        >
                          {step.instruction}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
