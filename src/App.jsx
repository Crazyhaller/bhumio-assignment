import { useReducer, useRef } from 'react'
import { mockApi } from './mockApi'

const MAX_RETRIES = 3

const initialState = {
  status: 'idle',
  retries: 0,
  error: null,
}

function reducer(state, action) {
  switch (action.type) {
    case 'SUBMIT':
      return { status: 'pending', retries: 0, error: null }

    case 'RETRY':
      return { ...state, status: 'retrying', retries: state.retries + 1 }

    case 'SUCCESS':
      return { status: 'success', retries: state.retries, error: null }

    case 'ERROR':
      return { status: 'error', retries: state.retries, error: action.error }

    case 'RESET':
      return initialState

    default:
      return state
  }
}

export default function App() {
  const [state, dispatch] = useReducer(reducer, initialState)

  const requestIdRef = useRef(null)
  const inFlightRef = useRef(false)
  const retryCountRef = useRef(0)

  const isFormDisabled = state.status !== 'idle'

  async function submitWithRetry(payload, requestId) {
    try {
      const response = await mockApi(payload)

      if (requestIdRef.current !== requestId) return

      if (response.status === 200) {
        dispatch({ type: 'SUCCESS' })
        inFlightRef.current = false
      }
    } catch (err) {
      if (requestIdRef.current !== requestId) return

      if (err.status === 503 && retryCountRef.current < MAX_RETRIES) {
        retryCountRef.current += 1
        dispatch({ type: 'RETRY' })

        setTimeout(() => {
          submitWithRetry(payload, requestId)
        }, 1000)

        return
      }

      dispatch({ type: 'ERROR', error: 'Submission failed.' })
      inFlightRef.current = false
    }
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (inFlightRef.current) return

    const formData = new FormData(e.target)
    const payload = {
      email: formData.get('email'),
      amount: Number(formData.get('amount')),
    }

    inFlightRef.current = true
    retryCountRef.current = 0

    const requestId = crypto.randomUUID()
    requestIdRef.current = requestId

    dispatch({ type: 'SUBMIT' })
    submitWithRetry(payload, requestId)
  }

  function handleReset() {
    inFlightRef.current = false
    retryCountRef.current = 0
    requestIdRef.current = null
    dispatch({ type: 'RESET' })
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-linear-to-br from-slate-100 to-slate-200 px-4">
      <div className="w-full max-w-md rounded-2xl bg-white shadow-xl p-8 transition-all">
        <h1 className="text-2xl font-semibold text-slate-800 mb-6 text-center">
          Payment
        </h1>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="relative">
            <input
              name="email"
              type="email"
              required
              disabled={isFormDisabled}
              className="peer w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 placeholder-transparent focus:border-blue-500 focus:outline-none disabled:bg-slate-100"
              placeholder="Email"
            />
            <label
              className="
  pointer-events-none absolute left-3 bg-white px-1 text-slate-500 transition-all
  top-2.5 text-base
  peer-focus:-top-2 peer-focus:text-xs peer-focus:text-blue-500
  peer-not-placeholder-shown:-top-2 peer-not-placeholder-shown:text-xs
"
            >
              Email
            </label>
          </div>

          <div className="relative">
            <input
              name="amount"
              type="number"
              min="1"
              required
              disabled={isFormDisabled}
              className="peer w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 placeholder-transparent focus:border-blue-500 focus:outline-none disabled:bg-slate-100"
              placeholder="Amount"
            />
            <label
              className="
  pointer-events-none absolute left-3 bg-white px-1 text-slate-500 transition-all
  top-2.5 text-base
  peer-focus:-top-2 peer-focus:text-xs peer-focus:text-blue-500
  peer-not-placeholder-shown:-top-2 peer-not-placeholder-shown:text-xs
"
            >
              Amount
            </label>
          </div>

          {state.status === 'idle' && (
            <button
              type="submit"
              className="w-full rounded-lg bg-blue-600 py-2.5 font-medium text-white transition hover:bg-blue-700 active:scale-[0.98]"
            >
              Submit
            </button>
          )}
        </form>

        <div className="mt-6 text-center text-sm min-h-6">
          {(state.status === 'pending' || state.status === 'retrying') && (
            <div className="flex items-center justify-center gap-2 text-slate-600">
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-blue-500 border-t-transparent" />
              {state.status === 'pending'
                ? 'Processing…'
                : `Retrying (${state.retries}/${MAX_RETRIES})`}
            </div>
          )}

          {state.status === 'success' && (
            <p className="text-green-600 font-medium">✓ Payment successful</p>
          )}

          {state.status === 'error' && (
            <p className="text-red-600 font-medium">{state.error}</p>
          )}
        </div>

        {(state.status === 'success' || state.status === 'error') && (
          <button
            onClick={handleReset}
            className="mt-6 w-full rounded-lg border border-slate-300 py-2 text-slate-700 transition hover:bg-slate-100"
          >
            Submit another
          </button>
        )}
      </div>
    </div>
  )
}
