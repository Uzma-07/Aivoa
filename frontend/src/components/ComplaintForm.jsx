import React from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { RotateCcw, Save, Sparkles, AlertTriangle, CheckCircle2, Copy, Wrench, FileText } from 'lucide-react'
import { updateField, resetForm, saveComplaint, runAiInsights } from '../store/complaintSlice'

const SOURCE_OPTIONS = ['Email', 'Phone Call', 'Customer Portal', 'Letter', 'Regulatory Authority', 'Other']
const TYPE_OPTIONS = ['Product Quality', 'Packaging Defect', 'Labeling Error', 'Adverse Event', 'Delivery/Shipping', 'Documentation', 'Other']
const SEVERITY_OPTIONS = ['Critical', 'Major', 'Minor']
const PRIORITY_OPTIONS = ['High', 'Medium', 'Low']

function Field({ label, name, form, aiFilled, onChange, placeholder, type = 'text', options }) {
  const isAi = aiFilled.includes(name)
  return (
    <div>
      <label className="field-label">{label}</label>
      {options ? (
        <select
          className={`field-input ${isAi ? 'ai-filled' : ''}`}
          value={form[name] || ''}
          onChange={(e) => onChange(name, e.target.value)}
        >
          <option value="">Select...</option>
          {options.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={type}
          className={`field-input ${isAi ? 'ai-filled' : ''}`}
          value={form[name] || ''}
          placeholder={placeholder || 'Awaiting AI extraction...'}
          onChange={(e) => onChange(name, e.target.value)}
        />
      )}
    </div>
  )
}

export default function ComplaintForm() {
  const dispatch = useDispatch()
  const { form, aiFilledFields, insights, insightsStatus, saveStatus } = useSelector((s) => s.complaint)

  const onChange = (field, value) => dispatch(updateField({ field, value }))

  const handleSave = () => dispatch(saveComplaint(form))
  const handleReset = () => dispatch(resetForm())
  const handleRunInsights = () => dispatch(runAiInsights(form))

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
      <div className="flex items-start justify-between mb-6">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Log Customer Complaint</h2>
          <p className="text-xs text-gray-500">API &amp; FDF Quality Assurance Module</p>
        </div>
        <span className="text-xs font-semibold px-3 py-1 rounded-full border border-amber-300 bg-amber-50 text-amber-700">
          {form.status || 'Pending Triage'}
        </span>
      </div>

      <section className="mb-6">
        <p className="section-title">1. Origin &amp; Customer Details</p>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Complaint Source" name="complaint_source" form={form} aiFilled={aiFilledFields} onChange={onChange} options={SOURCE_OPTIONS} />
          <Field label="Customer Name" name="customer_name" form={form} aiFilled={aiFilledFields} onChange={onChange} />
        </div>
      </section>

      <section className="mb-6">
        <p className="section-title">2. Product &amp; Batch Identification</p>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <Field label="Product Name" name="product_name" form={form} aiFilled={aiFilledFields} onChange={onChange} />
          <Field label="Product Strength/Grade" name="product_strength_grade" form={form} aiFilled={aiFilledFields} onChange={onChange} />
        </div>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <Field label="Batch/Lot Number" name="batch_lot_number" form={form} aiFilled={aiFilledFields} onChange={onChange} />
          <Field label="Manufacturing Date" name="manufacturing_date" type="date" form={form} aiFilled={aiFilledFields} onChange={onChange} />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Expiry Date" name="expiry_date" type="date" form={form} aiFilled={aiFilledFields} onChange={onChange} />
          <Field label="Quantity Affected" name="quantity_affected" form={form} aiFilled={aiFilledFields} onChange={onChange} placeholder="e.g. 25 kg / 100 units" />
        </div>
      </section>

      <section className="mb-6">
        <p className="section-title">3. Complaint Details</p>
        <div className="grid grid-cols-2 gap-4 mb-4">
          <Field label="Complaint Type" name="complaint_type" form={form} aiFilled={aiFilledFields} onChange={onChange} options={TYPE_OPTIONS} />
          <Field label="Complaint Date" name="complaint_date" type="date" form={form} aiFilled={aiFilledFields} onChange={onChange} />
        </div>
        <div>
          <label className="field-label">Detailed Complaint Description</label>
          <textarea
            rows={4}
            className={`field-input resize-none ${aiFilledFields.includes('detailed_complaint_description') ? 'ai-filled' : ''}`}
            placeholder="Awaiting AI extraction..."
            value={form.detailed_complaint_description || ''}
            onChange={(e) => onChange('detailed_complaint_description', e.target.value)}
          />
        </div>
      </section>

      <section className="mb-6">
        <p className="section-title">4. Initial Assessment &amp; Priority</p>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Initial Severity" name="initial_severity" form={form} aiFilled={aiFilledFields} onChange={onChange} options={SEVERITY_OPTIONS} />
          <Field label="Priority" name="priority" form={form} aiFilled={aiFilledFields} onChange={onChange} options={PRIORITY_OPTIONS} />
        </div>
      </section>

      {insights && <AiInsightsPanel insights={insights} loading={insightsStatus === 'loading'} />}

      <div className="flex items-center justify-between mt-6 pt-4 border-t border-gray-100">
        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 text-sm font-medium text-gray-600 hover:text-gray-900 px-3 py-2"
        >
          <RotateCcw size={15} /> Reset Form
        </button>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRunInsights}
            disabled={insightsStatus === 'loading'}
            className="flex items-center gap-1.5 text-sm font-medium text-brand-700 border border-brand-200 bg-brand-50 hover:bg-brand-100 px-3 py-2 rounded-md disabled:opacity-50"
          >
            <Sparkles size={15} /> Run AI Insights
          </button>
          <button
            onClick={handleSave}
            disabled={saveStatus === 'loading'}
            className="flex items-center gap-1.5 text-sm font-medium text-white bg-brand-600 hover:bg-brand-700 px-4 py-2 rounded-md disabled:opacity-50"
          >
            <Save size={15} /> {saveStatus === 'loading' ? 'Saving...' : 'Save Complaint'}
          </button>
        </div>
      </div>
      {saveStatus === 'succeeded' && (
        <p className="text-xs text-green-600 mt-2 text-right">Complaint saved successfully.</p>
      )}
    </div>
  )
}

function AiInsightsPanel({ insights, loading }) {
  const { completeness, risk, duplicates, capa, summary } = insights
  return (
    <section className="mb-2 rounded-lg border border-gray-200 bg-gray-50 p-4">
      <p className="section-title flex items-center gap-1.5">
        <Sparkles size={13} className="text-brand-600" /> AI Insights {loading && <span className="text-gray-400">(refreshing...)</span>}
      </p>

      {summary && (
        <div className="flex gap-2 mb-3 text-sm text-gray-700">
          <FileText size={15} className="text-gray-500 mt-0.5 shrink-0" />
          <p>{summary}</p>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        {completeness && (
          <InsightCard
            icon={<CheckCircle2 size={14} className="text-emerald-600" />}
            title={`Completeness: ${Math.round(completeness.score || 0)}%`}
            body={
              completeness.missing_fields?.length
                ? `Missing: ${completeness.missing_fields.join(', ')}`
                : completeness.notes || 'All required fields look complete.'
            }
          />
        )}
        {risk && (
          <InsightCard
            icon={<AlertTriangle size={14} className="text-amber-600" />}
            title={`Risk: ${risk.classification || 'N/A'}`}
            body={risk.justification}
          />
        )}
        {duplicates && (
          <InsightCard
            icon={<Copy size={14} className="text-purple-600" />}
            title={duplicates.is_duplicate ? 'Possible duplicate found' : 'No duplicates found'}
            body={duplicates.reasoning}
          />
        )}
        {capa && (capa.capa_recommendation || capa.root_cause_suggestion) && (
          <InsightCard
            icon={<Wrench size={14} className="text-blue-600" />}
            title="Draft CAPA suggestion"
            body={capa.capa_recommendation || capa.root_cause_suggestion}
          />
        )}
      </div>
    </section>
  )
}

function InsightCard({ icon, title, body }) {
  return (
    <div className="bg-white rounded-md border border-gray-200 p-3">
      <div className="flex items-center gap-1.5 mb-1">
        {icon}
        <span className="text-xs font-semibold text-gray-800">{title}</span>
      </div>
      {body && <p className="text-xs text-gray-600 leading-snug whitespace-pre-line">{body}</p>}
    </div>
  )
}
