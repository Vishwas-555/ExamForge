import { useEffect, useState,useRef } from "react"
import { useNavigate, useParams } from "react-router"
import API_URL from "../../config"

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60)
  const remainingSeconds = seconds % 60

  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`
}
function hasAnswer(answer) {
  if (Array.isArray(answer)) {
    return answer.length > 0
  }

  return answer !== null && answer !== undefined && answer !== ""
}

function ExamAttempt() {
  const { attemptId } = useParams()
  const navigate = useNavigate()

  const [attempt, setAttempt] = useState(null)
  const [remainingTime, setRemainingTime] = useState(0)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")
  const [answers, setAnswers] = useState({})
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0)
  const [showSubmitConfirmation, setShowSubmitConfirmation] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState("")
  const [answerSaveError, setAnswerSaveError] = useState("")
  const pendingSaveRequests = useRef([])
  const failedSaveQuestions = useRef({})
  
    useEffect(() => {
    const fetchAttempt = async () => {
      try {
        setIsLoading(true)
        setError("")

        const token = localStorage.getItem("token")
        const response = await fetch(
          `${API_URL}/api/v1/attempts/${attemptId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )
        const data = await response.json()
        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch examination")
        }
        setAttempt(data.data.attempt)
        setRemainingTime(data.data.remainingTime)
        const savedAnswers = {}
        data.data.attempt.answers.forEach(item => {
        savedAnswers[item.questionId] = {
            answer: item.answer,
            isMarkedForReview: item.isMarkedForReview
        }
        })
        setAnswers(savedAnswers)
      } catch (error) {
        setError(error.message)
      } finally {
        setIsLoading(false)
      }
    }
    fetchAttempt()
  }, [attemptId])

  useEffect(() => {
  if (remainingTime <= 0) {
    return
  }

  const timer = setInterval(() => {
    setRemainingTime(prevTime => prevTime - 1)
  }, 1000)

  return () => clearInterval(timer)
}, [remainingTime])


function handleAnswerChange(value) {
  setAnswers(prev => ({
    ...prev,
    [currentQuestion.questionId]: {
      ...prev[currentQuestion.questionId],
      answer: value
    }
  }))

  queueSaveAnswer(currentQuestion.questionId, value, undefined)
}

function handleMultiSelectChange(option) {
  const previousAnswers = currentQuestionAnswer?.answer || []

  const updatedAnswers = previousAnswers.includes(option)
    ? previousAnswers.filter(item => item !== option)
    : [...previousAnswers, option]

  setAnswers(prev => ({
    ...prev,
    [currentQuestion.questionId]: {
      ...prev[currentQuestion.questionId],
      answer: updatedAnswers
    }
  }))

  queueSaveAnswer(currentQuestion.questionId, updatedAnswers, undefined)
}

function handleMarkForReview() {
  const updatedReviewStatus = !currentQuestionAnswer?.isMarkedForReview

  setAnswers(prev => ({
    ...prev,
    [currentQuestion.questionId]: {
      ...prev[currentQuestion.questionId],
      isMarkedForReview: updatedReviewStatus
    }
  }))

  queueSaveAnswer(currentQuestion.questionId, undefined, updatedReviewStatus)
}
useEffect(() => {
  if (attempt && remainingTime <= 0) {
    navigate("/student/dashboard")
  }
}, [remainingTime,attempt,navigate])

async function saveAnswer(questionId, answer, isMarkedForReview) {
  try {

    const token = localStorage.getItem("token")
    const requestBody = {}

    if (answer !== undefined) {
      requestBody.answer = answer
    }

    if (isMarkedForReview !== undefined) {
      requestBody.isMarkedForReview = isMarkedForReview
    }

    const response = await fetch(
      `${API_URL}/api/v1/attempts/${attemptId}/answers/${questionId}`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(requestBody)
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || "Failed to save answer")
    }
    delete failedSaveQuestions.current[questionId]
    if (Object.keys(failedSaveQuestions.current).length === 0) {
      setAnswerSaveError("")
    }
    return true
  } catch (error) {
    failedSaveQuestions.current[questionId] = true
  setAnswerSaveError(
    error.message || "Your answer could not be saved. Please try again."
  )
  return false
}
}

function queueSaveAnswer(questionId, answer, isMarkedForReview) {
  const saveRequest = saveAnswer(questionId, answer, isMarkedForReview)

  pendingSaveRequests.current.push(saveRequest)

  saveRequest.then(() => {
    pendingSaveRequests.current = pendingSaveRequests.current.filter(
      request => request !== saveRequest
    )
  })
}

async function handleSubmitAttempt() {
  try {
    setIsSubmitting(true)
    setSubmitError("")

    const pendingRequests = [...pendingSaveRequests.current]
    const saveResults = await Promise.all(pendingRequests)
    if (saveResults.includes(false) || Object.keys(failedSaveQuestions.current).length > 0) {
      setSubmitError("Some answers could not be saved. Please check your answers and try again.")
      return
    }
    const token = localStorage.getItem("token")

    const response = await fetch(
      `${API_URL}/api/v1/attempts/${attemptId}/submit`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`
        }
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || "Failed to submit examination")
    }

    setShowSubmitConfirmation(false)
    navigate("/student/dashboard")

  } catch (error) {
    setSubmitError(error.message)
  } finally {
    setIsSubmitting(false)
  }
}

const currentQuestion = attempt?.questions?.[currentQuestionIndex]
const currentQuestionAnswer = currentQuestion
  ? answers[currentQuestion.questionId]
  : undefined

 const answeredCount = attempt?.questions?.filter(question =>
  hasAnswer(answers[question.questionId]?.answer)
).length || 0

const unansweredCount = (attempt?.questions?.length || 0) - answeredCount

  if (isLoading) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50">
      <p className="text-lg font-medium text-slate-600">
        Loading examination...
      </p>
    </div>
  )
}

if (error) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-slate-50">
      <p className="text-red-600 font-medium">{error}</p>

      <button
        onClick={() => navigate("/student/dashboard")}
        className="rounded-lg bg-indigo-600 px-5 py-2.5 text-white hover:bg-indigo-700"
      >
        Back to Dashboard
      </button>
    </div>
  )
}
    return (
  <div className="min-h-screen bg-slate-50">

    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">

        <div>
          <h1 className="text-xl font-bold text-slate-900">
            ExamForge
          </h1>
          <p className="text-sm text-slate-500">
            Online Examination
          </p>
        </div>

        <div className="rounded-xl border border-indigo-200 bg-indigo-50 px-5 py-2 text-center">
          <p className="text-xs font-medium text-indigo-600">
            Time Remaining
          </p>
          <p className="text-xl font-bold tabular-nums text-indigo-700">
            {formatTime(remainingTime)}
          </p>
        </div>

      </div>
    </header>
        <main className="mx-auto max-w-7xl px-6 py-8">

      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">

        <div>
          <h2 className="text-2xl font-bold text-slate-900">
            Examination
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Answer all questions before the timer expires.
          </p>
        </div>

        <div className="flex gap-3">

          <div className="rounded-xl border border-slate-200 bg-white px-5 py-3">
            <p className="text-xs text-slate-500">Total Questions</p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {attempt.questions.length}
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white px-5 py-3">
            <p className="text-xs text-slate-500">Total Marks</p>
            <p className="mt-1 text-lg font-bold text-slate-900">
              {attempt.totalMarks}
            </p>
          </div>

        </div>
      </div>
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

        <section className="rounded-2xl border border-slate-200 bg-white p-6 lg:col-span-2">

          <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">

            <div>
              <div className="flex flex-wrap items-center gap-3">
                <p className="text-sm font-medium text-indigo-600">
                    Question {currentQuestionIndex + 1}
                </p>

                <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                    {currentQuestion.type}
                </span>
                </div>

              <h3 className="mt-1 text-lg font-semibold text-slate-900">
                Answer the following question
              </h3>
            </div>

            <div className="rounded-lg bg-slate-100 px-3 py-2 text-sm font-medium text-slate-600">
              {currentQuestion.marks} Marks
            </div>

          </div>

          <div>
            <p className="text-base leading-7 text-slate-800">
              {currentQuestion.questionText}
            </p>
          </div>
            <div className="mt-8">

            <p className="mb-4 text-sm font-semibold text-slate-700">
              Select your answer
            </p>

            {currentQuestion.type === "DESCRIPTIVE" ? (

  <textarea
    rows="5"
    placeholder="Write your answer here..."
    value={currentQuestionAnswer?.answer || ""}
    onChange={(e) => handleAnswerChange(e.target.value)}
    className="w-full min-h-36 rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-800 placeholder:text-slate-400 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 resize-y"
  />

) : currentQuestion.type === "MULTI_SELECT" ? (

  <div className="space-y-3">

    {currentQuestion.options?.map((option, index) => (
      <label
        key={index}
        className={`flex items-center gap-3 rounded-xl border p-4 cursor-pointer transition ${
          currentQuestionAnswer?.answer?.includes(option)
            ? "border-indigo-400 bg-indigo-50"
            : "border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40"
        }`}
      >
        <input
          type="checkbox"
          checked={currentQuestionAnswer?.answer?.includes(option) || false}
          onChange={() => handleMultiSelectChange(option)}
          className="h-5 w-5 accent-indigo-600"
        />

        <span className="text-sm text-slate-700">
          {option}
        </span>
      </label>
    ))}

  </div>

) : currentQuestion.type === "TRUE_FALSE" ? (

  <div className="space-y-3">

    {["true", "false"].map((option) => (
      <label
        key={option}
        className={`flex items-center gap-3 rounded-xl border p-4 cursor-pointer transition ${
          currentQuestionAnswer?.answer === option
            ? "border-indigo-400 bg-indigo-50"
            : "border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40"
        }`}
      >
        <input
          type="radio"
          name={currentQuestion.questionId}
          value={option}
          checked={currentQuestionAnswer?.answer === option}
          onChange={() => handleAnswerChange(option)}
          className="h-5 w-5 accent-indigo-600"
        />

        <span className="text-sm text-slate-700">
          {option === "true" ? "True" : "False"}
        </span>
      </label>
    ))}

  </div>

) : (

  <div className="space-y-3">

    {currentQuestion.options?.map((option, index) => (
      <label
        key={index}
        className={`flex items-center gap-3 rounded-xl border p-4 cursor-pointer transition ${
          currentQuestionAnswer?.answer === option
            ? "border-indigo-400 bg-indigo-50"
            : "border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/40"
        }`}
      >
        <input
          type="radio"
          name={currentQuestion.questionId}
          value={option}
          checked={currentQuestionAnswer?.answer === option}
          onChange={() => handleAnswerChange(option)}
          className="h-5 w-5 accent-indigo-600"
        />

        <span className="text-sm text-slate-700">
          {option}
        </span>
      </label>
    ))}

  </div>
  

)}
   {answerSaveError && (
  <p className="mt-3 text-sm text-red-600">
    {answerSaveError}
  </p>
)}

          </div>
            <div className="mt-8 flex items-center justify-between border-t border-slate-200 pt-5">
            <button
                onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                disabled={currentQuestionIndex === 0}
                className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
                Previous
            </button>

            <button
                onClick={() => setCurrentQuestionIndex(prev => Math.min(attempt.questions.length - 1, prev + 1))}
                disabled={currentQuestionIndex === attempt.questions.length - 1}
                className="rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
                Next Question
            </button>

            </div>
            
            <div className="mt-6">
            <button
                onClick={handleMarkForReview}
                className={`rounded-lg border px-4 py-2 text-sm font-medium transition ${
                currentQuestionAnswer?.isMarkedForReview
                    ? "border-amber-300 bg-amber-50 text-amber-700 hover:bg-amber-100"
                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                }`}
            >
                {currentQuestionAnswer?.isMarkedForReview
                ? "Remove Review Mark"
                : "Mark for Review"}
            </button>
            </div>
        </section>
        <aside className="rounded-2xl border border-slate-200 bg-white p-6">
        <h3 className="text-lg font-semibold text-slate-900">
            Question Palette
        </h3>

        <p className="mt-1 text-sm text-slate-500">
            Navigate between questions
        </p>
        <div className="mt-5 space-y-3 text-sm text-slate-600">
        <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-green-200 border border-green-400"></span>
            Answered
        </div>

        <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-slate-100 border border-slate-300"></span>
            Not Answered
        </div>

        <div className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-sm bg-amber-100 border border-amber-300"></span>
            Marked for Review
        </div>
        </div>
        <div className="mt-5 grid grid-cols-5 gap-3">

            {attempt.questions.map((question, index) => (
            <button
                key={question.questionId}
                onClick={() => setCurrentQuestionIndex(index)}
                className={`flex h-10 w-10 items-center justify-center rounded-lg border text-sm font-semibold transition ${
                currentQuestionIndex === index
                    ? "border-indigo-600 bg-indigo-600 text-white"
                    : answers[question.questionId]?.isMarkedForReview
                    ? "border-amber-300 bg-amber-100 text-amber-800"
                    : hasAnswer(answers[question.questionId]?.answer)
                        ? "border-green-300 bg-green-100 text-green-800"
                        : "border-slate-200 bg-slate-100 text-slate-600 hover:border-indigo-300"
                }`}
            >
                {index + 1}
            </button>
            ))}

        </div>
            <div className="mt-8 border-t border-slate-200 pt-5">
        <p className="mb-3 text-sm text-slate-500">
            Finished answering all questions?
        </p>

        <button
            onClick={() => setShowSubmitConfirmation(true)}
            className="w-full rounded-lg bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700"
        >
            Submit Examination
        </button>
        </div>
        </aside>
                
        </div>
        {showSubmitConfirmation && (
  <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">

    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">

      <h2 className="text-xl font-bold text-slate-900">
        Submit Examination?
      </h2>

      <p className="mt-2 text-sm text-slate-500">
        Are you sure you want to submit your examination?
      </p>

      <div className="mt-6 grid grid-cols-3 gap-3">

        <div className="rounded-xl bg-slate-50 p-3 text-center">
          <p className="text-xs text-slate-500">Total</p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            {attempt.questions.length}
          </p>
        </div>

        <div className="rounded-xl bg-green-50 p-3 text-center">
          <p className="text-xs text-green-700">Answered</p>
          <p className="mt-1 text-xl font-bold text-green-700">
            {answeredCount}
          </p>
        </div>

        <div className="rounded-xl bg-red-50 p-3 text-center">
          <p className="text-xs text-red-700">Unanswered</p>
          <p className="mt-1 text-xl font-bold text-red-700">
            {unansweredCount}
          </p>
        </div>

      </div>

      <p className="mt-5 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
        Once submitted, you cannot change your answers.
      </p>
        {submitError && (
            <p className="mt-4 text-sm font-medium text-red-600">
                {submitError}
            </p>
        )}
      <div className="mt-6 flex justify-end gap-3">

        <button
          onClick={() => setShowSubmitConfirmation(false)}
          disabled={isSubmitting}
          className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Continue Exam
        </button>
        
       <button
        onClick={handleSubmitAttempt}
        disabled={isSubmitting}
        className="rounded-lg bg-red-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
        {isSubmitting ? "Submitting..." : "Confirm Submission"}
        </button>

      </div>

    </div>
  </div>
)}
    </main>
  </div>
  )
}
export default ExamAttempt