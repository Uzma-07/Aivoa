import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import axiosClient from '../api/axiosClient'

export const sendChatMessage = createAsyncThunk(
  'ai/sendChatMessage',
  async ({ message, formState }) => {
    const res = await axiosClient.post('/api/ai/chat', {
      message,
      form_state: formState,
    })
    return { message, reply: res.data.reply }
  }
)

const aiSlice = createSlice({
  name: 'ai',
  initialState: {
    messages: [
      {
        role: 'assistant',
        content:
          'Upload a complaint document or paste text above. I will automatically extract the details and populate the form for you.',
      },
    ],
    status: 'idle',
  },
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(sendChatMessage.pending, (state, action) => {
        state.status = 'loading'
        state.messages.push({ role: 'user', content: action.meta.arg.message })
      })
      .addCase(sendChatMessage.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.messages.push({ role: 'assistant', content: action.payload.reply })
      })
      .addCase(sendChatMessage.rejected, (state) => {
        state.status = 'failed'
        state.messages.push({
          role: 'assistant',
          content: 'Sorry, I ran into an error reaching the AI service. Please try again.',
        })
      })
  },
})

export default aiSlice.reducer
