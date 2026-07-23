import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axiosClient from '../api/axiosClient'

const emptyForm = {
  complaint_source: '',
  customer_name: '',
  product_name: '',
  product_strength_grade: '',
  batch_lot_number: '',
  manufacturing_date: '',
  expiry_date: '',
  quantity_affected: '',
  complaint_type: '',
  complaint_date: '',
  detailed_complaint_description: '',
  initial_severity: '',
  priority: '',
  status: 'Pending Triage',
}

export const extractFromFile = createAsyncThunk(
  'complaint/extractFromFile',
  async (file) => {
    const formData = new FormData()
    formData.append('file', file)
    const res = await axiosClient.post('/api/ai/extract-file', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    })
    return res.data
  }
)

export const extractFromText = createAsyncThunk(
  'complaint/extractFromText',
  async (text) => {
    const res = await axiosClient.post('/api/ai/extract-text', { text })
    return res.data
  }
)

export const runAiInsights = createAsyncThunk(
  'complaint/runAiInsights',
  async (formState) => {
    const res = await axiosClient.post('/api/ai/analyze', formState)
    return res.data
  }
)

export const saveComplaint = createAsyncThunk(
  'complaint/saveComplaint',
  async (formState) => {
    const res = await axiosClient.post('/api/complaints', formState)
    return res.data
  }
)

export const fetchComplaints = createAsyncThunk('complaint/fetchComplaints', async () => {
  const res = await axiosClient.get('/api/complaints')
  return res.data
})

const complaintSlice = createSlice({
  name: 'complaint',
  initialState: {
    form: { ...emptyForm },
    aiFilledFields: [],
    extractionStatus: 'idle', // idle | loading | succeeded | failed
    extractionProgress: 0,
    insights: null, // { completeness, risk, duplicates, capa, summary }
    insightsStatus: 'idle',
    savedComplaints: [],
    saveStatus: 'idle',
    error: null,
  },
  reducers: {
    updateField(state, action) {
      const { field, value } = action.payload
      state.form[field] = value
      state.aiFilledFields = state.aiFilledFields.filter((f) => f !== field)
    },
    resetForm(state) {
      state.form = { ...emptyForm }
      state.aiFilledFields = []
      state.insights = null
      state.extractionStatus = 'idle'
      state.extractionProgress = 0
    },
    setExtractionProgress(state, action) {
      state.extractionProgress = action.payload
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(extractFromFile.pending, (state) => {
        state.extractionStatus = 'loading'
        state.extractionProgress = 10
        state.error = null
      })
      .addCase(extractFromFile.fulfilled, (state, action) => applyExtraction(state, action.payload))
      .addCase(extractFromFile.rejected, (state, action) => {
        state.extractionStatus = 'failed'
        state.error = action.error.message
      })
      .addCase(extractFromText.pending, (state) => {
        state.extractionStatus = 'loading'
        state.extractionProgress = 10
        state.error = null
      })
      .addCase(extractFromText.fulfilled, (state, action) => applyExtraction(state, action.payload))
      .addCase(extractFromText.rejected, (state, action) => {
        state.extractionStatus = 'failed'
        state.error = action.error.message
      })
      .addCase(runAiInsights.pending, (state) => {
        state.insightsStatus = 'loading'
      })
      .addCase(runAiInsights.fulfilled, (state, action) => {
        state.insightsStatus = 'succeeded'
        state.insights = action.payload
      })
      .addCase(runAiInsights.rejected, (state, action) => {
        state.insightsStatus = 'failed'
        state.error = action.error.message
      })
      .addCase(saveComplaint.pending, (state) => {
        state.saveStatus = 'loading'
      })
      .addCase(saveComplaint.fulfilled, (state) => {
        state.saveStatus = 'succeeded'
      })
      .addCase(saveComplaint.rejected, (state, action) => {
        state.saveStatus = 'failed'
        state.error = action.error.message
      })
      .addCase(fetchComplaints.fulfilled, (state, action) => {
        state.savedComplaints = action.payload
      })
  },
})

function applyExtraction(state, payload) {
  state.extractionStatus = 'succeeded'
  state.extractionProgress = 100
  const data = payload.extracted_data || {}
  const filled = []
  Object.keys(emptyForm).forEach((key) => {
    if (data[key] !== undefined && data[key] !== null && data[key] !== '') {
      state.form[key] = data[key]
      filled.push(key)
    }
  })
  state.aiFilledFields = filled
  state.insights = {
    completeness: payload.completeness,
    risk: payload.risk,
    duplicates: payload.duplicates,
    capa: payload.capa,
    summary: payload.summary,
  }
  state.insightsStatus = 'succeeded'
}

export const { updateField, resetForm, setExtractionProgress } = complaintSlice.actions
export default complaintSlice.reducer
