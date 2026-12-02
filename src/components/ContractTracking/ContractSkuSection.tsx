'use client'

import { useMemo, useState } from 'react'

import { cn } from '@/lib/utils'
import type { ContractSku, SkuManufacturingOrder, SkuShortage, SkuTransferred } from '@/app/types/contractTracking'
import { formatDate, noCode, PILL, titleCase } from './contractTrackingConfig'
import { ErrorBanner } from './ContractTrackingParts'
import { useContractSkus } from './useContractTracking'

const num = (n: number | undefined) => (n ?? 0).toLocaleString('en-GB', { maximumFractionDigits: 2 })
const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`
const port = (s: string) => titleCase(s.replace(/\s+/g, ' ').trim())

type StepState = 'done' | 'current' | 'pending'

interface Step {
  label: string
  done: boolean
  detail: string
}

// The seven steps every SKU goes through, in order
function stepsOf(s: ContractSku): Step[] {
  const unit = s.UoM
  const materialDone = s.Material['Material Issued'] || s.Material.Percentage >= 100
  return [
    { label: 'Blend sheet', done: s.Blend.Released, detail: s.Blend.Released ? 'Released' : 'Not released' },
    { label: 'Blend closed', done: s.Blend.Closed, detail: s.Blend.Closed ? 'Closed' : 'Open' },
    {
      label: 'Material',
      done: materialDone,
      detail: s.Material['Material Issued']
        ? 'Issued'
        : s.Material['Short Components'] > 0
          ? `${s.Material['Short Components']} short`
          : `${Math.round(s.Material.Percentage)}%`,
    },
    {
      label: 'Production',
      done: s.Production.Done,
      detail: s.Production.Done
        ? formatDate(s.Production['Done Date']) ?? 'Done'
        : s.Production.Started
          ? `${s.Production['MO Done']}/${s.Production['MO Count']} MOs`
          : 'Not started',
    },
    {
      label: 'Shipped',
      done: s.Shipping.Shipped,
      detail: `${num(s.Shipping['Qty Delivered'])}/${num(s.Shipping['Qty Ordered'])} ${unit}`,
    },
    {
      label: 'Invoiced',
      done: s.Invoicing.Invoiced,
      detail: s.Invoicing.Invoiced ? 'Yes' : `${num(s.Invoicing['Qty Invoiced'])} ${unit}`,
    },
    {
      label: 'Payment',
      done: s.Invoicing['Payment Received'] === 'Full',
      detail: s.Invoicing['Payment Received'] || 'Not paid',
    },
  ]
}

// Finished steps are green; the first unfinished step is the stuck one (yellow, or red when
// the contract is late); later unfinished steps are not started.
function stepStates(steps: Step[]): StepState[] {
  const stuck = steps.findIndex((st) => !st.done)
  return steps.map((st, i) => (st.done ? 'done' : i === stuck ? 'current' : 'pending'))
}

const dotClass = (state: StepState, late: boolean) =>
  state === 'done'
    ? 'bg-green-500'
    : state === 'current'
      ? late
        ? 'bg-orange-400'
        : 'bg-yellow-400'
      : 'bg-gray-200'

const pillFor = (state: StepState, late: boolean) =>
  state === 'done' ? PILL.done : state === 'current' ? (late ? PILL.at_risk : PILL.in_progress) : PILL.pending

// Product names arrive as "[CODE] Name"; show the name, falling back to the code only if there is none
const skuName = (sku: ContractSku) => noCode(sku.Product) || noCode(sku.SKU) || sku.Product

function SkuItem({ sku, late, open }: { sku: ContractSku; late: boolean; open?: boolean }) {
  const steps = stepsOf(sku)
  const states = stepStates(steps)
  const completed = states.every((s) => s === 'done')
  const stuck = steps[states.indexOf('current')]

  return (
    <details open={open} className="group border-b last:border-b-0">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-1.5 text-xs hover:bg-gray-50">
        <span className="text-gray-400 transition-transform group-open:rotate-90">›</span>
        <span className="min-w-0 flex-1 truncate text-sm font-medium text-gray-900" title={sku.Product}>
          {sku.SKU && <span className="mr-2 font-mono text-xs font-normal text-gray-500">{sku.SKU}</span>}
          {skuName(sku)}
        </span>
        <span className="w-24 shrink-0 text-right tabular-nums text-gray-600">
          {num(sku['Qty Ordered'])} {sku.UoM}
        </span>
        <span className="flex shrink-0 gap-0.5" aria-hidden>
          {states.map((s, i) => (
            <span
              key={i}
              title={`${steps[i].label}: ${steps[i].detail}`}
              className={cn('h-1.5 w-4 rounded-full', dotClass(s, late))}
            />
          ))}
        </span>
        <span
          className={cn(
            'w-44 shrink-0 truncate rounded-full px-2 py-0.5 text-center text-[11px] font-medium',
            completed ? 'bg-green-100 text-green-800' : late ? 'bg-orange-100 text-orange-800' : 'bg-yellow-100 text-yellow-800',
          )}
          title={completed ? 'Completed' : `${stuck.label}: ${stuck.detail}`}
        >
          {completed ? 'Completed' : `${stuck.label}: ${stuck.detail}`}
        </span>
      </summary>

      <div className="space-y-3 bg-gray-50 px-3 pb-3 pt-2">
        <div className="grid grid-cols-4 gap-1.5 sm:grid-cols-7">
          {steps.map((st, i) => (
            <div
              key={st.label}
              className={cn('rounded-md border px-1.5 py-1 text-center', pillFor(states[i], late))}
              title={`${st.label}: ${st.detail}`}
            >
              <div className="text-[10px] font-medium leading-tight">{st.label}</div>
              <div className="mt-0.5 text-[11px] leading-tight">{st.detail}</div>
            </div>
          ))}
        </div>

        <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-xs">
          <Fact name="Line" value={sku['Line Ref']} />
          <Fact name="Manufactured" value={`${num(sku.Production['Qty Manufactured'])} ${sku.UoM}`} />
          {sku.Production['Start Date'] && (
            <Fact name="Production started" value={formatDate(sku.Production['Start Date']) ?? ''} />
          )}
          {sku.Blend.Blends.length > 0 && <Fact name="Blends" value={sku.Blend.Blends.join(', ')} />}
          {sku.Invoicing.Invoices.length > 0 && <Fact name="Invoices" value={sku.Invoicing.Invoices.join(', ')} />}
        </dl>

        <div className="grid gap-3 lg:grid-cols-2">
          <ShortageList shortages={sku.Material.Shortages ?? []} />
          <TransferredList items={sku.Material.Transferred ?? []} issued={sku.Material['Material Issued']} />
          <MoList mos={sku.Production.MOs ?? []} uom={sku.UoM} />
        </div>

        {sku['Pre Shipments'].length > 0 && (
          <div>
            <div className="mb-1 text-[10px] font-medium uppercase tracking-wide text-gray-500">
              Pre-shipments
            </div>
            <ul className="space-y-1">
              {sku['Pre Shipments'].map((p) => (
                <li key={p['Pre Shipment']} className="rounded-md border bg-white px-2.5 py-1.5 text-xs">
                  <div className="flex justify-between gap-2">
                    <span className="font-medium text-gray-800">{p['Pre Shipment']}</span>
                    <span className="text-gray-500">{formatDate(p.Date)}</span>
                  </div>
                  <div className="text-gray-600">
                    {num(p['Qty Delivered'])} of {num(p['Qty Planned'])} {sku.UoM} delivered
                    {p['Vessel Date'] ? ` · Vessel ${formatDate(p['Vessel Date'])}` : ''}
                  </div>
                  {(p['Container Status'] || p['Container No']) && (
                    <div className="text-gray-500">
                      Container: {[p['Container Status'], p['Container No']].filter(Boolean).join(' · ')}
                    </div>
                  )}
                  {(p.Transfers?.length ?? 0) > 0 && (
                    <div className="text-gray-500">Transfers: {p.Transfers?.map(refText).join(', ')}</div>
                  )}
                  {(p.Invoices?.length ?? 0) > 0 && (
                    <div className="text-gray-500">Invoices: {p.Invoices?.map(refText).join(', ')}</div>
                  )}
                  {p['Port of Discharge'] && (
                    <div className="text-gray-500">
                      {port(p['Port of Loading'])} → {port(p['Port of Discharge'])}
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </details>
  )
}

// Transfer / invoice entries may be plain references or objects carrying one
const refText = (x: unknown): string => {
  if (typeof x === 'string' || typeof x === 'number') return String(x)
  const o = (x ?? {}) as Record<string, unknown>
  return String(o.name ?? o.Name ?? o.Reference ?? o.Transfer ?? o.Invoice ?? JSON.stringify(x))
}

// Collapsible titled card shared by the SKU detail lists
function Section({
  title,
  count,
  tone,
  open,
  children,
}: {
  title: string
  count: number
  tone?: 'warn'
  open?: boolean
  children: React.ReactNode
}) {
  return (
    <details open={open} className="group/section self-start rounded-md border bg-white">
      <summary className="flex cursor-pointer list-none items-center gap-2 px-3 py-1.5 text-xs font-medium text-gray-700">
        <span className="text-gray-400 transition-transform group-open/section:rotate-90">›</span>
        {title}
        <span
          className={cn(
            'rounded-full px-1.5 text-[11px]',
            tone === 'warn' ? 'bg-orange-100 text-orange-700' : 'bg-gray-100 text-gray-600',
          )}
        >
          {count}
        </span>
      </summary>
      <ul className="max-h-56 divide-y overflow-y-auto border-t">{children}</ul>
    </details>
  )
}

function Row({ title, sub, aside, tone }: { title: string; sub?: string; aside: string; tone?: 'warn' }) {
  return (
    <li className="flex items-start justify-between gap-3 px-3 py-1.5 text-xs">
      <div className="min-w-0">
        <div className="text-gray-800">{title}</div>
        {sub && <div className="text-[11px] text-gray-500">{sub}</div>}
      </div>
      <span className={cn('shrink-0 font-medium tabular-nums', tone === 'warn' ? 'text-orange-600' : 'text-gray-700')}>
        {aside}
      </span>
    </li>
  )
}

const category = (c: string | undefined) => c?.split('/').pop()?.trim() || 'Other'
const code = (c: string) => (c.startsWith('[') ? c.slice(1, c.indexOf(']')) : '')

function ShortageList({ shortages }: { shortages: SkuShortage[] }) {
  if (shortages.length === 0) return null
  return (
    <Section title="Short components" count={shortages.length} tone="warn" open>
      {shortages.map((s, i) => (
        <Row
          key={i}
          title={noCode(s.Component)}
          sub={`${[code(s.Component), titleCase(category(s.Category))].filter(Boolean).join(' · ')} — need ${num(s.Required)}, ${
            s.Source === 'Blend allocation' ? 'allocated' : 'in stock'
          } ${num(s.Available)} ${s.UoM}`}
          aside={`${num(s.Short)} ${s.UoM} short`}
          tone="warn"
        />
      ))}
    </Section>
  )
}

// Material already moved to the production location
function TransferredList({ items, issued }: { items: SkuTransferred[]; issued: boolean }) {
  if (items.length === 0) return null
  return (
    <Section title={issued ? 'Transferred to production' : 'Transferred so far (not fully issued)'} count={items.length}>
      {items.map((t) => (
        <Row
          key={t.component_id}
          title={noCode(t.Component)}
          sub={t.Locations.join(', ')}
          aside={num(t['Qty Transferred'])}
        />
      ))}
    </Section>
  )
}

function MoList({ mos, uom }: { mos: SkuManufacturingOrder[]; uom: string }) {
  if (mos.length === 0) return null
  return (
    <Section title="Manufacturing orders" count={mos.length} open>
      {mos.map((m) => (
        <Row key={m.name} title={m.name} sub={m.pre_shipment} aside={`${num(m.qty)} ${uom} · ${titleCase(m.state)}`} />
      ))}
    </Section>
  )
}

function Fact({ name, value }: { name: string; value: string }) {
  return (
    <div className="flex gap-1.5">
      <dt className="shrink-0 text-gray-500">{name}:</dt>
      <dd className="text-gray-800">{value}</dd>
    </div>
  )
}

type Group = 'attention' | 'progress' | 'done'

interface Analysed {
  sku: ContractSku
  group: Group
  stuckLabel: string | null
}

// Blocked = not finished and either the contract is late or the SKU is held up before production
function analyse(sku: ContractSku, late: boolean): Analysed {
  const steps = stepsOf(sku)
  const states = stepStates(steps)
  const stuckIdx = states.indexOf('current')
  if (stuckIdx < 0) return { sku, group: 'done', stuckLabel: null }
  const blocked = late || stuckIdx <= 2
  return { sku, group: blocked ? 'attention' : 'progress', stuckLabel: steps[stuckIdx].label }
}

const GROUPS: { key: Group; title: string; open: boolean }[] = [
  { key: 'attention', title: 'Needs attention', open: true },
  { key: 'progress', title: 'In progress', open: false },
  { key: 'done', title: 'Completed', open: false },
]

export function ContractSkuSection({ orderId, atRisk }: { orderId: number | null; atRisk: boolean }) {
  const { data, isLoading, error } = useContractSkus(orderId)
  const [query, setQuery] = useState('')
  const [stage, setStage] = useState<string | null>(null)
  const late = atRisk || (data?.['Overdue Days'] ?? 0) > 0

  const all = useMemo(() => (data?.SKUs ?? []).map((s) => analyse(s, late)), [data, late])

  if (!isLoading && !error && all.length === 0) return null

  const completed = all.filter((a) => a.group === 'done').length
  const blocked = all.filter((a) => a.group === 'attention').length

  // Open SKUs rolled up by the step they are stuck on
  const stuckCounts = new Map<string, number>()
  for (const a of all) if (a.stuckLabel) stuckCounts.set(a.stuckLabel, (stuckCounts.get(a.stuckLabel) ?? 0) + 1)

  const q = query.trim().toLowerCase()
  const shown = all.filter(
    (a) => (!stage || a.stuckLabel === stage) && (!q || `${a.sku.SKU} ${skuName(a.sku)}`.toLowerCase().includes(q)),
  )
  const grouped = all.length > 5

  const renderItems = (items: Analysed[]) =>
    items.map((a) => <SkuItem key={a.sku.order_line_id} sku={a.sku} late={late} />)

  return (
    <section>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-xs font-medium uppercase tracking-wide text-gray-500">
          {all.length > 0 ? plural(all.length, 'SKU') : 'SKUs'}
        </h3>
        {all.length > 0 && (
          <span className="text-xs text-gray-500">
            {completed} completed{blocked > 0 ? ` · ${blocked} need attention` : ''}
            {late && data && data['Overdue Days'] > 0 ? ` · ${data['Overdue Days']} days overdue` : ''}
            {data && data['Pre Shipment Count'] > 0 ? ` · ${plural(data['Pre Shipment Count'], 'pre-shipment')}` : ''}
          </span>
        )}
      </div>
      {all.length > 0 && (
        <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-gray-200">
          <div className="h-full bg-green-500" style={{ width: `${(completed / all.length) * 100}%` }} />
        </div>
      )}
      <ErrorBanner error={error} fallback="Failed to load SKU stages" />
      {isLoading && <p className="py-6 text-center text-sm text-gray-400">Loading SKUs…</p>}

      {all.length > 0 && (
        <>
          {(all.length > 5 || stuckCounts.size > 1) && (
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              {all.length > 5 && (
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search SKU…"
                  className="h-7 w-44 rounded-md border px-2 text-xs"
                />
              )}
              {stuckCounts.size > 1 &&
                [...stuckCounts.entries()].map(([label, n]) => (
                  <button
                    key={label}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation()
                      setStage((cur) => (cur === label ? null : label))
                    }}
                    className={cn(
                      'rounded-full border px-2 py-0.5 text-[11px]',
                      stage === label ? 'border-blue-700 bg-blue-50 text-blue-800' : 'text-gray-600 hover:bg-gray-50',
                    )}
                  >
                    {label} ×{n}
                  </button>
                ))}
            </div>
          )}

          <div className="mt-2 max-h-80 overflow-y-auto rounded-md border bg-white">
            {shown.length === 0 && <p className="py-4 text-center text-xs text-gray-400">No matching SKUs.</p>}
            {grouped
              ? GROUPS.map((g) => {
                  const items = shown.filter((a) => a.group === g.key)
                  if (items.length === 0) return null
                  return (
                    <details key={`${g.key}-${stage}-${q}`} open={g.open || !!stage || !!q} className="group/g">
                      <summary className="sticky top-0 z-10 flex cursor-pointer list-none items-center justify-between border-b bg-gray-100 px-3 py-1 text-[11px] font-medium uppercase tracking-wide text-gray-600">
                        <span>
                          {g.title} ({items.length})
                        </span>
                        <span className="transition-transform group-open/g:rotate-90">›</span>
                      </summary>
                      {renderItems(items)}
                    </details>
                  )
                })
              : renderItems(shown)}
          </div>
        </>
      )}
    </section>
  )
}
