import React, { useState } from 'react';
import {
  Code2,
  Cpu,
  Layers,
  ShieldCheck,
  Zap,
  CheckCircle2,
  Workflow,
  Sparkles,
  GitPullRequest,
  Database,
  ArrowRight,
} from 'lucide-react';

export const ArchitectureView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'architecture' | 'concepts' | 'tradeoffs' | 'validation'>('architecture');

  return (
    <div id="architecture-view" className="space-y-6 max-w-6xl mx-auto">
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden">
        <div className="space-y-2 relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 text-xs font-semibold border border-blue-400/30">
            <Code2 className="w-3.5 h-3.5" /> Technical Presentation & Architecture Guide
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Enterprise Banking System Architecture
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 max-w-3xl leading-relaxed">
            Detailed walkthrough of architectural decisions, Angular concepts, reactive state streams, REST separation, validation rules, and trade-offs.
          </p>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 p-1.5 bg-white rounded-2xl border border-slate-200/80 shadow-xs">
        {[
          { id: 'architecture', label: '1. Architecture & Layers', icon: Layers },
          { id: 'concepts', label: '2. Angular / Enterprise Patterns', icon: Workflow },
          { id: 'validation', label: '3. Validation & Compliance Rules', icon: ShieldCheck },
          { id: 'tradeoffs', label: '4. Engineering Trade-offs', icon: GitPullRequest },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 min-w-[200px] flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                isActive
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab 1: Architecture & Layers */}
      {activeTab === 'architecture' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                1
              </div>
              <h3 className="font-bold text-slate-900 text-base">Client UI Layer (Presentational)</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Atomic, reusable components (badges, skeletons, modals, search bars) decoupled from business logic. Pure input/output bindings ensure zero unwanted side-effects.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center font-bold">
                2
              </div>
              <h3 className="font-bold text-slate-900 text-base">Service & Interceptor Layer</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Abstracted HTTP service layer (`accountService`, `transactionService`, `dashboardService`, `aiAdvisorService`) using central client with error interceptors and simulated latency controls.
              </p>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                3
              </div>
              <h3 className="font-bold text-slate-900 text-base">Secure Backend & Gemini SDK</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Express server handles data mutations, ledger balance validations, and proxies Gemini API calls with zero secret leakage to the client browser.
              </p>
            </div>
          </div>

          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900">End-to-End Data Flow</h3>
            <div className="p-4 bg-slate-900 rounded-2xl font-mono text-xs text-emerald-400 space-y-2 overflow-x-auto">
              <div>UI Component (Form / Table / Dashboard)</div>
              <div className="text-slate-500 pl-4">└── triggers Service Action (e.g. accountService.createAccount)</div>
              <div className="text-slate-400 pl-8">└── ApiClient Interceptor (applies auth headers, latency sim, error handling)</div>
              <div className="text-blue-400 pl-12">└── Express REST API (/api/accounts, /api/transactions, /api/chat)</div>
              <div className="text-amber-400 pl-16">└── In-Memory Transaction Engine + Gemini GenAI Engine</div>
              <div className="text-emerald-300 pl-8">└── Reactive Toast Notification + State Refetch</div>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Angular Concepts & Enterprise Patterns */}
      {activeTab === 'concepts' && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Mapping to Enterprise Angular Framework Concepts</h3>
            <p className="text-xs text-slate-500 mt-1">
              How the architectural patterns implemented in this system correspond directly to Angular enterprise standards:
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-blue-700 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4 text-blue-600" />
                <span>Services & Dependency Injection</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                {"Equivalent to @Injectable({ providedIn: 'root' }). Domain logic is isolated in singleton services (accountService, transactionService), allowing clean dependency swapping."}
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-blue-700 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4 text-blue-600" />
                <span>Reactive Forms & Async Validators</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Equivalent to `FormBuilder` and `FormGroup` with `Validators.required`, `Validators.pattern`, and custom Async Validators for uniqueness checks (`checkAccountNumberUnique`).
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-blue-700 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4 text-blue-600" />
                <span>RxJS Debounce & Stream Filtering</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Equivalent to `valueChanges.pipe(debounceTime(400), distinctUntilChanged(), switchMap(...))`. Prevents unnecessary API floods during rapid user typing.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-blue-700 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4 text-blue-600" />
                <span>HttpInterceptor Pipeline</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Equivalent to Angular `HttpInterceptorFn`. Centralizes network error catching, status code transformations (400, 404, 500), and test latency injectors.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-blue-700 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4 text-blue-600" />
                <span>Smart vs Presentational Components</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Page views manage state & API orchestration (`AccountListView`, `DashboardView`), while pure dumb components handle visuals (`AccountStatusBadge`, `StatCard`, `EmptyState`).
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center gap-2 text-blue-700 font-bold text-sm">
                <CheckCircle2 className="w-4 h-4 text-blue-600" />
                <span>Route Parameterization & Navigation</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Equivalent to `ActivatedRoute.paramMap` (`/accounts/:id`), enabling deep linking, breadcrumb navigation, and single reusable edit/add component switching.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Validation & Compliance */}
      {activeTab === 'validation' && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Enterprise Banking Business Rules & Validation Engine</h3>
            <p className="text-xs text-slate-500 mt-1">
              Guaranteed validation constraints enforced both on the client form and in the server transaction ledger:
            </p>
          </div>

          <div className="space-y-4">
            {[
              {
                rule: 'Account Number Uniqueness & Format',
                desc: 'Strict regex validation (6-16 numeric digits) with real-time uniqueness validation against existing database records.',
                status: 'Enforced (Client & Server)',
              },
              {
                rule: 'Withdrawal Balance Guard (No Overdrafts)',
                desc: 'Withdrawal transactions exceeding current available balance are blocked with real-time error messaging before submission.',
                status: 'Enforced (Client & Server)',
              },
              {
                rule: 'Inactive Account Lockout',
                desc: 'Accounts marked Inactive are frozen from performing deposits or withdrawals until reactivated by an authorized manager.',
                status: 'Enforced (Client & Server)',
              },
              {
                rule: 'Non-Zero Financial Mutations',
                desc: 'Transaction amounts must strictly be positive numbers greater than 0. Negative or non-numeric inputs are discarded.',
                status: 'Enforced (Client & Server)',
              },
              {
                rule: 'Immutable Ledger Trail',
                desc: 'Every financial mutation generates a timestamped Transaction Record with a unique reference number and balance-after snapshot.',
                status: 'Enforced (Server Ledger)',
              },
            ].map((item, idx) => (
              <div key={idx} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-slate-900">{item.rule}</h4>
                  <p className="text-xs text-slate-600">{item.desc}</p>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold border border-emerald-200 shrink-0 self-start sm:self-auto">
                  {item.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Engineering Trade-offs */}
      {activeTab === 'tradeoffs' && (
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs space-y-6">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Architectural Trade-offs & Production Considerations</h3>
            <p className="text-xs text-slate-500 mt-1">
              Key engineering decisions and rationale behind our technical choices:
            </p>
          </div>

          <div className="space-y-4">
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <h4 className="text-sm font-bold text-slate-900">1. In-Memory Persistence vs External SQL (PostgreSQL)</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>Choice:</strong> Fast in-memory state engine in `server.ts` with factory reset endpoints.<br />
                <strong>Trade-off:</strong> Instant, zero-config startup and zero credential overhead for sandbox evaluation, with easy one-click database reset for evaluators. In production, this service layer seamlessly swaps to PostgreSQL / Cloud SQL via Drizzle ORM.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <h4 className="text-sm font-bold text-slate-900">2. Client-Side Debouncing (400ms) for Table Search</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>Choice:</strong> 400ms debounce timer on search input before executing query streams.<br />
                <strong>Trade-off:</strong> Substantially reduces API request volume and server CPU load while maintaining fluid user typing experience.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <h4 className="text-sm font-bold text-slate-900">3. Unified Add / Edit Form Component</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>Choice:</strong> Single reusable `AccountFormView` supporting both creation and mutation modes.<br />
                <strong>Trade-off:</strong> Prevents code duplication of complex field validations and KYC rules, while ensuring fields like `initialBalance` are cleanly conditionally disabled during edits.
              </p>
            </div>

            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <h4 className="text-sm font-bold text-slate-900">4. Gemini AI Model Tiering (`gemini-3.5-flash` vs `gemini-3.1-pro-preview` High Thinking)</h4>
              <p className="text-xs text-slate-600 leading-relaxed">
                <strong>Choice:</strong> Multi-model selection with High Thinking toggle.<br />
                <strong>Trade-off:</strong> Fast sub-second response times for standard queries via 3.5 Flash, paired with deep multi-step mathematical reasoning and policy analysis via 3.1 Pro High Thinking.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
