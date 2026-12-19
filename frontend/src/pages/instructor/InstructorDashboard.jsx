import { useState,useEffect } from "react"
import { useNavigate } from "react-router"

function InstructorDashboard() {
    const navigate = useNavigate()
    const [activeSection, setActiveSection] = useState("Overview")
    const [subjects,setSubjects] = useState([])
    const [questions,setQuestions] = useState([])
    const [questionType,setQuestionType] = useState("MCQ")
    const [questionText,setQuestionText] = useState("")
    const [subject,setSubject] = useState("")
    const [difficulty,setDifficulty] = useState("MEDIUM")
    const [marks,setMarks] = useState(1)
    const [negativeMarks,setNegativeMarks] = useState(0)
    const [options,setOptions] = useState(["","","",""])
    const [correctAnswers,setCorrectAnswers] = useState([])
    const [editingQuestionId,setEditingQuestionId] = useState(null)
    const [isLoading,setIsLoading] = useState(true)
    const [isSaving,setIsSaving] = useState(false)
    const [error,setError] = useState("")
    const [message,setMessage] = useState("")
    const [exams,setExams] = useState([])
    const [examTitle,setExamTitle] = useState("")
    const [examDescription,setExamDescription] = useState("")
    const [examInstructions,setExamInstructions] = useState("")
    const [examSubject,setExamSubject] = useState("")
    const [selectedQuestions,setSelectedQuestions] = useState([])
    const [duration,setDuration] = useState(30)
    const [passingMarks,setPassingMarks] = useState(0)
    const [negativeMarking,setNegativeMarking] = useState(false)
    const [randomizeQuestions,setRandomizeQuestions] = useState(false)
    const [randomizeOptions,setRandomizeOptions] = useState(false)
    const [startTime,setStartTime] = useState("")
    const [endTime,setEndTime] = useState("")
    const [editingExamId,setEditingExamId] = useState(null)
    const [isExamSaving,setIsExamSaving] = useState(false)
    const [isExamLoading,setIsExamLoading] = useState(true)
    const [submittedAttempts,setSubmittedAttempts] = useState([])
    const [selectedAttempt,setSelectedAttempt] = useState(null)
    const [awardedMarks,setAwardedMarks] = useState({})
    const [isEvaluationLoading,setIsEvaluationLoading] = useState(true)
    const [selectedExamId,setSelectedExamId] = useState("")
    const [examResults,setExamResults] = useState([])
    const [isResultsLoading,setIsResultsLoading] = useState(false)
    const [publishingResultId,setPublishingResultId] = useState(null)
    const [user,setUser] = useState(null)
    const [name,setName] = useState("")
    const [isEditingProfile,setIsEditingProfile] = useState(false)
    const [isSavingProfile,setIsSavingProfile] = useState(false)

  const menuItems = [
    "Overview",
    "Question Bank",
    "Examinations",
    "Evaluation",
    "Results",
    "Profile"
  ]

  useEffect(()=>{
    const token=localStorage.getItem("token")
    const parsedUser=JSON.parse(localStorage.getItem("user") || "null")

    if(!token || !parsedUser || parsedUser.role!=="INSTRUCTOR"){
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        navigate("/login")
    }
},[navigate])
  function handleLogout() {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    navigate("/login")
  }
  async function fetchSubjects() {
  try {
    const response = await fetch("http://localhost:5000/api/v1/subjects",{
      headers:{
        Authorization:`Bearer ${localStorage.getItem("token")}`
      }
    })

    const data = await response.json()

    if (response.ok) {
      setSubjects(data.subjects)
    } else {
      setError(data.message)
    }
  } catch (error) {
    setError("Unable to load subjects.")
  }
}

async function fetchQuestions() {
  try {
    const response = await fetch("http://localhost:5000/api/v1/questions",{
      headers:{
        Authorization:`Bearer ${localStorage.getItem("token")}`
      }
    })

    const data = await response.json()

    if (response.ok) {
      setQuestions(data.questions)
    } else {
      setError(data.message)
    }
  } catch (error) {
    setError("Unable to load questions.")
  }

  setIsLoading(false)
}

useEffect(() => {
  fetchSubjects()
  fetchQuestions()
  fetchExams()
}, [])

function resetQuestionForm() {
  setQuestionText("")
  setSubject("")
  setQuestionType("MCQ")
  setDifficulty("MEDIUM")
  setMarks(1)
  setNegativeMarks(0)
  setOptions(["","","",""])
  setCorrectAnswers([])
  setEditingQuestionId(null)
}

async function handleSaveQuestion(e) {
  e.preventDefault()
  setError("")
  setMessage("")

  if (!subject) {
    setError("Please select a subject.")
    return
  }

  if (questionType !== "DESCRIPTIVE") {
    if (options.some((option) => option.trim() === "")) {
      setError("Please fill in all options.")
      return
    }

    if (correctAnswers.length === 0) {
      setError("Please select the correct answer.")
      return
    }
  }

  setIsSaving(true)

  const questionData = {
    questionText,
    type:questionType,
    options:questionType === "DESCRIPTIVE" ? [] : options,
    correctAnswers:questionType === "DESCRIPTIVE" ? [] : correctAnswers,
    difficulty,
    marks:Number(marks),
    negativeMarks:Number(negativeMarks),
    subject
  }

  try {
    const url = editingQuestionId
      ? `http://localhost:5000/api/v1/questions/${editingQuestionId}`
      : "http://localhost:5000/api/v1/questions"

    const response = await fetch(url,{
      method:editingQuestionId ? "PATCH" : "POST",
      headers:{
        "Content-Type":"application/json",
        Authorization:`Bearer ${localStorage.getItem("token")}`
      },
      body:JSON.stringify(questionData)
    })

    const data = await response.json()

    if (response.ok) {
      setMessage(data.message)
      resetQuestionForm()
      await fetchQuestions()
    } else {
      setError(data.message)
    }
  } catch (error) {
    setError("Unable to save question.")
  }

  setIsSaving(false)
}

function handleEditQuestion(question) {
  setEditingQuestionId(question._id)
  setQuestionText(question.questionText)
  setQuestionType(question.type)
  setSubject(question.subject._id)
  setDifficulty(question.difficulty)
  setMarks(question.marks)
  setNegativeMarks(question.negativeMarks)
  setOptions(question.options.length > 0 ? question.options : ["",""])
  setCorrectAnswers(question.correctAnswers)
  setError("")
  setMessage("")
}

async function handleDeleteQuestion(questionId) {
  const confirmDelete = window.confirm("Are you sure you want to delete this question?")

  if (!confirmDelete) {
    return
  }

  try {
    const response = await fetch(`http://localhost:5000/api/v1/questions/${questionId}`,{
      method:"DELETE",
      headers:{
        Authorization:`Bearer ${localStorage.getItem("token")}`
      }
    })

    const data = await response.json()

    if (response.ok) {
      setMessage(data.message)
      await fetchQuestions()
    } else {
      setError(data.message)
    }
  } catch (error) {
    setError("Unable to delete question.")
  }
}

  async function fetchExams() {
  try {
    const response = await fetch("http://localhost:5000/api/v1/exams",{
      headers:{
        Authorization:`Bearer ${localStorage.getItem("token")}`
      }
    })

    const data = await response.json()

    if (response.ok) {
      setExams(data.exams)
    } else {
      setError(data.message)
    }
  } catch (error) {
    setError("Unable to load examinations.")
  }

  setIsExamLoading(false)
}

function resetExamForm() {
  setExamTitle("")
  setExamDescription("")
  setExamInstructions("")
  setExamSubject("")
  setSelectedQuestions([])
  setDuration(30)
  setPassingMarks(0)
  setNegativeMarking(false)
  setRandomizeQuestions(false)
  setRandomizeOptions(false)
  setStartTime("")
  setEndTime("")
  setEditingExamId(null)
}

function formatDateTimeLocal(date) {
  if (!date) {
    return ""
  }

  const value = new Date(date)
  const offset = value.getTimezoneOffset() * 60000

  return new Date(value.getTime() - offset).toISOString().slice(0,16)
}

async function handleSaveExam(e) {
  e.preventDefault()
  setError("")
  setMessage("")

  if (selectedQuestions.length === 0) {
    setError("Please select at least one question.")
    return
  }

  if (startTime && endTime && new Date(endTime) <= new Date(startTime)) {
    setError("End time must be after start time.")
    return
  }

  setIsExamSaving(true)

  const examData = {
    title:examTitle,
    description:examDescription,
    instructions:examInstructions,
    subject:examSubject,
    questions:selectedQuestions,
    duration:Number(duration),
    passingMarks:Number(passingMarks),
    negativeMarking,
    randomizeQuestions,
    randomizeOptions,
    startTime:startTime ? new Date(startTime).toISOString() : null,
    endTime:endTime ? new Date(endTime).toISOString() : null
  }

  try {
    const url = editingExamId
      ? `http://localhost:5000/api/v1/exams/${editingExamId}`
      : "http://localhost:5000/api/v1/exams"

    const response = await fetch(url,{
      method:editingExamId ? "PATCH" : "POST",
      headers:{
        "Content-Type":"application/json",
        Authorization:`Bearer ${localStorage.getItem("token")}`
      },
      body:JSON.stringify(examData)
    })

    const data = await response.json()

    if (response.ok) {
      setMessage(data.message)
      resetExamForm()
      await fetchExams()
    } else {
      setError(data.message)
    }
  } catch (error) {
    setError("Unable to save examination.")
  }

  setIsExamSaving(false)
}

function handleEditExam(exam) {
  setEditingExamId(exam._id)
  setExamTitle(exam.title)
  setExamDescription(exam.description || "")
  setExamInstructions(exam.instructions || "")
  setExamSubject(exam.subject?._id || exam.subject)
  setSelectedQuestions(exam.questions.map((question) =>
    question._id || question
  ))
  setDuration(exam.duration)
  setPassingMarks(exam.passingMarks)
  setNegativeMarking(exam.negativeMarking)
  setRandomizeQuestions(exam.randomizeQuestions)
  setRandomizeOptions(exam.randomizeOptions)
  setStartTime(formatDateTimeLocal(exam.startTime))
  setEndTime(formatDateTimeLocal(exam.endTime))
  setError("")
  setMessage("")
}

async function handleDeleteExam(examId) {
  const confirmDelete = window.confirm("Are you sure you want to deactivate this examination?")

  if (!confirmDelete) {
    return
  }

  try {
    const response = await fetch(`http://localhost:5000/api/v1/exams/${examId}`,{
      method:"DELETE",
      headers:{
        Authorization:`Bearer ${localStorage.getItem("token")}`
      }
    })

    const data = await response.json()

    if (response.ok) {
      setMessage(data.message)
      await fetchExams()
    } else {
      setError(data.message)
    }
  } catch (error) {
    setError("Unable to delete examination.")
  }
}

async function handlePublishExam(examId) {
  try {
    const response = await fetch(`http://localhost:5000/api/v1/exams/${examId}/publish`,{
      method:"PATCH",
      headers:{
        Authorization:`Bearer ${localStorage.getItem("token")}`
      }
    })

    const data = await response.json()

    if (response.ok) {
      setMessage(data.message)
      await fetchExams()
    } else {
      setError(data.message)
    }
  } catch (error) {
    setError("Unable to publish examination.")
  }
}

async function fetchSubmittedAttempts() {
  try {
    const response = await fetch("http://localhost:5000/api/v1/attempts/instructor/submitted",{
      headers:{
        Authorization:`Bearer ${localStorage.getItem("token")}`
      }
    })

    const data = await response.json()

    if (response.ok) {
      setSubmittedAttempts(data.data.attempts)
      return data.data.attempts
    } else {
      setError(data.message)
    }
  } catch (error) {
    setError("Unable to load submitted examinations.")
  }

  return []
}

async function handleEvaluateObjective(attemptId) {
  try {
    const response = await fetch(`http://localhost:5000/api/v1/attempts/${attemptId}/evaluate`,{
      method:"POST",
      headers:{
        Authorization:`Bearer ${localStorage.getItem("token")}`
      }
    })

    const data = await response.json()

    if (response.ok) {
      setMessage(data.message)
      const updatedAttempts = await fetchSubmittedAttempts()
      setSelectedAttempt(updatedAttempts.find((attempt) => attempt._id === attemptId))
    } else {
      setError(data.message)
    }
  } catch (error) {
    setError("Unable to evaluate objective answers.")
  }
}

async function handleEvaluateDescriptive(attemptId,questionId) {
  const marks = Number(awardedMarks[questionId])

  if (!Number.isFinite(marks) || awardedMarks[questionId] === undefined || awardedMarks[questionId] === "") {
    setError("Please enter awarded marks.")
    return
  }

  try {
    const response = await fetch(`http://localhost:5000/api/v1/attempts/${attemptId}/answers/${questionId}/evaluate`,{
      method:"PATCH",
      headers:{
        "Content-Type":"application/json",
        Authorization:`Bearer ${localStorage.getItem("token")}`
      },
      body:JSON.stringify({awardedMarks:marks})
    })

    const data = await response.json()

    if (response.ok) {
      setMessage(data.message)
      const updatedAttempts = await fetchSubmittedAttempts()
      setSelectedAttempt(updatedAttempts.find((attempt) => attempt._id === attemptId))
    } else {
      setError(data.message)
    }
  } catch (error) {
    setError("Unable to evaluate descriptive answer.")
  }
}
useEffect(() => {
  fetchSubmittedAttempts().then(() => {
    setIsEvaluationLoading(false)
  })
}, [])

async function fetchExamResults(examId) {
  if (!examId) {
    setExamResults([])
    return
  }

  setIsResultsLoading(true)
  setError("")
  setMessage("")

  try {
    const response = await fetch(`http://localhost:5000/api/v1/results/exam/${examId}`,{
      headers:{
        Authorization:`Bearer ${localStorage.getItem("token")}`
      }
    })

    const data = await response.json()

    if (response.ok) {
      setExamResults(data.data.results)
    } else {
      setError(data.message)
    }
  } catch (error) {
    setError("Unable to load examination results.")
  }

  setIsResultsLoading(false)
}

async function handlePublishResult(resultId) {
  setError("")
  setMessage("")
  setPublishingResultId(resultId)

  try {
    const response = await fetch(`http://localhost:5000/api/v1/results/${resultId}/publish`,{
      method:"POST",
      headers:{
        Authorization:`Bearer ${localStorage.getItem("token")}`
      }
    })

    const data = await response.json()

    if (response.ok) {
      setMessage(data.message)
      await fetchExamResults(selectedExamId)
    } else {
      setError(data.message)
    }
  } catch (error) {
    setError("Unable to publish result.")
  }

  setPublishingResultId(null)
}
useEffect(() => {
  fetchExamResults(selectedExamId)
}, [selectedExamId])

async function fetchProfile() {
  try {
    const response = await fetch("http://localhost:5000/api/v1/users/me",{
      headers:{
        Authorization:`Bearer ${localStorage.getItem("token")}`
      }
    })

    const data = await response.json()

    if (response.ok) {
      setUser(data.user)
      setName(data.user.name)
    } else {
      setError(data.message)
    }
  } catch (error) {
    setError("Unable to load profile.")
  }
}

async function handleUpdateProfile(e) {
  e.preventDefault()
  setError("")
  setMessage("")

  if (!name.trim()) {
    setError("Name cannot be empty.")
    return
  }

  setIsSavingProfile(true)

  try {
    const response = await fetch("http://localhost:5000/api/v1/users/me",{
      method:"PATCH",
      headers:{
        "Content-Type":"application/json",
        Authorization:`Bearer ${localStorage.getItem("token")}`
      },
      body:JSON.stringify({name:name.trim()})
    })

    const data = await response.json()

    if (response.ok) {
      setUser(data.user)
      setName(data.user.name)

      localStorage.setItem("user",JSON.stringify(data.user))

      setMessage(data.message)
      setIsEditingProfile(false)
    } else {
      setError(data.message)
    }
  } catch (error) {
    setError("Unable to update profile.")
  }

  setIsSavingProfile(false)
}
useEffect(() => {
  fetchProfile()
}, [])
  return (
    <div className="min-h-screen bg-slate-50 flex">
      <aside className="w-64 bg-white border-r border-slate-200 p-6 flex flex-col">
        <h1 className="text-2xl font-bold text-blue-900 mb-10">
          ExamForge
        </h1>
        <p className="text-xs font-semibold text-slate-400 uppercase mb-4">
          Instructor Menu
        </p>

        <nav className="space-y-2">
          {menuItems.map((section) => (
            <button
              key={section}
              onClick={() => setActiveSection(section)}
              className={`w-full text-left px-4 py-3 rounded-lg font-medium transition ${
                activeSection === section
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              {section}
            </button>
          ))}

        </nav>

        <div className="mt-auto pt-6">
          <button
            onClick={handleLogout}
            className="w-full text-left text-white px-4 py-3 rounded-lg bg-red-500 hover:bg-red-600 transition"
          >
            Logout
          </button>
        </div>
      </aside>

      <main className="flex-1 p-8">
        <header className="flex justify-between mb-10">
          <div>
            <h2 className="text-2xl font-bold text-slate-800">
              {activeSection}
            </h2>
            <p className="text-slate-500 mt-1">
              Manage your examinations and student assessments.
            </p>
          </div>

          <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold"> I
          </div>
        </header>

        {activeSection === "Overview" && (
          <div>
            <h3 className="text-xl font-semibold text-slate-800 mb-2">
              Your Teaching Overview
            </h3>
            <p className="text-slate-500">
              Manage your question bank, create examinations, evaluate student answers and publish results.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">

              {[
                {
                  title: "Question Bank",
                  description: "Create and manage your examination questions."
                },
                {
                  title: "Examinations",
                  description: "Create, configure and publish examinations."
                },
                {
                  title: "Evaluation",
                  description: "Evaluate submitted examination answers."
                },
                {
                  title: "Results",
                  description: "Review examination results and publish them."
                },
                {
                  title: "Profile",
                  description: "View and manage your instructor profile."
                }
              ].map((item) => (
                <button
                  key={item.title}
                  onClick={() => setActiveSection(item.title)}
                  className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition text-left"
                >
                  <h4 className="font-semibold text-slate-800">
                    {item.title}
                  </h4>

                  <p className="text-sm text-slate-500 mt-2">
                    {item.description}
                  </p>

                  <p className="text-sm font-medium text-blue-600 mt-5">
                    Open Section →
                  </p>
                </button>
              ))}

            </div>

          </div>
        )}

        {activeSection === "Question Bank" && (
  <div>
    <div>
      <h3 className="text-xl font-semibold text-slate-800">Question Bank</h3>
      <p className="text-slate-500 mt-1">
        Create, view, update and manage your examination questions.
      </p>
    </div>

    {error && (
      <p className="bg-red-50 text-red-600 p-3 rounded-lg mt-6">{error}</p>
    )}

    {message && (
      <p className="bg-green-50 text-green-700 p-3 rounded-lg mt-6">{message}</p>
    )}

    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mt-8">
      <h4 className="text-lg font-semibold text-slate-800 mb-6">
        {editingQuestionId ? "Update Question" : "Create New Question"}
      </h4>

      <form onSubmit={handleSaveQuestion} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Question
          </label>
          <textarea
            required
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            placeholder="Enter your question"
            rows="3"
            className="w-full border border-slate-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Subject
            </label>
            <select
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-4 py-3 bg-white"
            >
              <option value="">Select Subject</option>
              {subjects.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Question Type
            </label>
            <select
              value={questionType}
              onChange={(e) => {
                setQuestionType(e.target.value)
                setOptions(e.target.value === "TRUE_FALSE" ? ["True","False"] : ["","","",""])
                setCorrectAnswers([])
              }}
              className="w-full border border-slate-300 rounded-lg px-4 py-3 bg-white"
            >
              <option value="MCQ">Multiple Choice (Single Answer)</option>
              <option value="MULTI_SELECT">Multiple Select</option>
              <option value="TRUE_FALSE">True / False</option>
              <option value="DESCRIPTIVE">Descriptive</option>
            </select>
          </div>
        </div>

        {questionType !== "DESCRIPTIVE" && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-3">
              Answer Options
            </label>

            <div className="space-y-3">
              {options.map((option,index) => (
                <div key={index} className="flex items-center gap-3">
                  {questionType === "MULTI_SELECT" ? (
                    <input
                      type="checkbox"
                      checked={correctAnswers.includes(option) && option !== ""}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setCorrectAnswers([...correctAnswers,option])
                        } else {
                          setCorrectAnswers(correctAnswers.filter((answer) => answer !== option))
                        }
                      }}
                      className="w-4 h-4"
                    />
                  ) : (
                    <input
                      type="radio"
                      name="correctAnswer"
                      checked={correctAnswers[0] === option && option !== ""}
                      onChange={() => setCorrectAnswers([option])}
                      className="w-4 h-4"
                    />
                  )}

                  <input
                    type="text"
                    required
                    value={option}
                    disabled={questionType === "TRUE_FALSE"}
                    onChange={(e) => {
                      const updatedOptions = [...options]
                      updatedOptions[index] = e.target.value
                      setOptions(updatedOptions)
                      setCorrectAnswers([])
                    }}
                    placeholder={`Option ${index + 1}`}
                    className="flex-1 border border-slate-300 rounded-lg px-4 py-3 disabled:bg-slate-100"
                  />

                </div>
              ))}
            </div>

            <p className="text-sm text-slate-500 mt-3">
              {questionType === "MULTI_SELECT"
                ? "Select all correct answers using the checkboxes."
                : "Select the correct answer using the radio button."}
            </p>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Difficulty
            </label>
            <select
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-4 py-3 bg-white"
            >
              <option value="EASY">Easy</option>
              <option value="MEDIUM">Medium</option>
              <option value="HARD">Hard</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Marks
            </label>
            <input
              type="number"
              min="1"
              required
              value={marks}
              onChange={(e) => setMarks(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-4 py-3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Negative Marks
            </label>
            <input
              type="number"
              min="0"
              required
              value={negativeMarks}
              onChange={(e) => setNegativeMarks(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-4 py-3"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3">
          {editingQuestionId && (
            <button
              type="button"
              onClick={resetQuestionForm}
              className="px-6 py-3 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          )}

          <button
            type="submit"
            disabled={isSaving}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
          >
            {isSaving ? "Saving..." : editingQuestionId ? "Update Question" : "Save Question"}
          </button>
        </div>
      </form>
    </div>

    <div className="mt-8">
      <h4 className="text-lg font-semibold text-slate-800 mb-4">
        My Questions ({questions.length})
      </h4>

      {isLoading ? (
        <p className="text-slate-500">Loading questions...</p>
      ) : questions.length === 0 ? (
        <div className="bg-white p-10 rounded-xl border border-slate-200 text-center">
          <p className="text-slate-500">You haven't created any questions yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {questions.map((question) => (
            <div
              key={question._id}
              className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm"
            >
              <div className="flex justify-between items-start gap-4">
                <h5 className="font-semibold text-slate-800">
                  {question.questionText}
                </h5>
                <span className="text-xs bg-blue-50 text-blue-700 px-3 py-1 rounded-full">
                  {question.type}
                </span>
              </div>

              <div className="text-sm text-slate-500 mt-4 space-y-1">
                <p>Subject: {question.subject?.name}</p>
                <p>Difficulty: {question.difficulty}</p>
                <p>Marks: {question.marks}</p>
                <p>Negative Marks: {question.negativeMarks}</p>
              </div>

              {question.options.length > 0 && (
                <div className="mt-4 space-y-2">
                  {question.options.map((option,index) => (
                    <p key={index} className="text-sm text-slate-600">
                      {index + 1}. {option}
                    </p>
                  ))}
                </div>
              )}

              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => handleEditQuestion(question)}
                  className="text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  Edit
                </button>

                <button
                  onClick={() => handleDeleteQuestion(question._id)}
                  className="text-sm font-medium text-red-500 hover:text-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
)}

        {activeSection === "Examinations" && (
  <div>
    <div>
      <h3 className="text-xl font-semibold text-slate-800">My Examinations</h3>
      <p className="text-slate-500 mt-1">
        Create and manage your examinations.
      </p>
    </div>

    {error && (
      <p className="bg-red-50 text-red-600 p-3 rounded-lg mt-6">{error}</p>
    )}

    {message && (
      <p className="bg-green-50 text-green-700 p-3 rounded-lg mt-6">{message}</p>
    )}

    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mt-8">
      <h4 className="text-lg font-semibold text-slate-800 mb-6">
        {editingExamId ? "Update Examination" : "Create New Examination"}
      </h4>

      <form onSubmit={handleSaveExam} className="space-y-6">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Examination Title
          </label>
          <input
            type="text"
            required
            value={examTitle}
            onChange={(e) => setExamTitle(e.target.value)}
            placeholder="Enter examination title"
            className="w-full border border-slate-300 rounded-lg px-4 py-3"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Description
          </label>
          <textarea
            value={examDescription}
            onChange={(e) => setExamDescription(e.target.value)}
            placeholder="Enter examination description"
            rows="2"
            className="w-full border border-slate-300 rounded-lg px-4 py-3"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Instructions
          </label>
          <textarea
            value={examInstructions}
            onChange={(e) => setExamInstructions(e.target.value)}
            placeholder="Enter instructions for students"
            rows="3"
            className="w-full border border-slate-300 rounded-lg px-4 py-3"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Subject
          </label>
          <select
            required
            value={examSubject}
            onChange={(e) => {
              setExamSubject(e.target.value)
              setSelectedQuestions([])
            }}
            className="w-full border border-slate-300 rounded-lg px-4 py-3 bg-white"
          >
            <option value="">Select Subject</option>
            {subjects.map((item) => (
              <option key={item._id} value={item._id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-3">
            Select Questions
          </label>

          {!examSubject ? (
            <p className="text-xl text-slate-500">
              Select a subject to view its questions.
            </p>
          ) : questions.filter((question) =>
            question.subject?._id === examSubject
          ).length === 0 ? (
            <p className="text-xl text-slate-500">
              No questions available for this subject. Create questions in the Question Bank first.
            </p>
          ) : (
            <div className="border border-slate-200 rounded-lg p-4 space-y-3 max-h-72 overflow-y-auto">
              {questions
                .filter((question) => question.subject?._id === examSubject)
                .map((question) => (
                  <label
                    key={question._id}
                    className="flex items-start gap-3 p-3 rounded-lg hover:bg-slate-50 cursor-pointer"
                  >
                    <input
                      type="checkbox"
                      checked={selectedQuestions.includes(question._id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedQuestions([...selectedQuestions,question._id])
                        } else {
                          setSelectedQuestions(selectedQuestions.filter(
                            (id) => id !== question._id
                          ))
                        }
                      }}
                      className="mt-1"
                    />

                    <div>
                      <p className="text-sm font-medium text-slate-800">
                        {question.questionText}
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        {question.type} | {question.marks} Marks | {question.difficulty}
                      </p>
                    </div>
                  </label>
                ))}
            </div>
          )}

          <p className="text-sm text-blue-600 mt-2">
            Selected Questions: {selectedQuestions.length}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Duration (Minutes)
            </label>
            <input
              type="number"
              min="1"
              required
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-4 py-3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Passing Marks
            </label>
            <input
              type="number"
              min="0"
              required
              value={passingMarks}
              onChange={(e) => setPassingMarks(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-4 py-3"
            />
          </div>
        </div>

        <div>
          <label className="flex items-center gap-3 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={negativeMarking}
              onChange={(e) => setNegativeMarking(e.target.checked)}
            />
            Enable Negative Marking
          </label>
        </div>

        <div className="space-y-3">
          <label className="flex items-center gap-3 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={randomizeQuestions}
              onChange={(e) => setRandomizeQuestions(e.target.checked)}
            />
            Randomize Questions
          </label>

          <label className="flex items-center gap-3 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={randomizeOptions}
              onChange={(e) => setRandomizeOptions(e.target.checked)}
            />
            Randomize Options
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Start Time (Optional)
            </label>
            <input
              type="datetime-local"
              value={startTime}
              onChange={(e) => setStartTime(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-4 py-3"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              End Time (Optional)
            </label>
            <input
              type="datetime-local"
              value={endTime}
              onChange={(e) => setEndTime(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-4 py-3"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3">
          {editingExamId && (
            <button
              type="button"
              onClick={resetExamForm}
              className="px-6 py-3 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          )}

          <button
            type="submit"
            disabled={isExamSaving}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
          >
            {isExamSaving
              ? "Saving..."
              : editingExamId
                ? "Update Examination"
                : "Create Examination"}
          </button>
        </div>
      </form>
    </div>

    <div className="mt-8">
      <h4 className="text-lg font-semibold text-slate-800 mb-4">
        My Examinations ({exams.length})
      </h4>

      {isExamLoading ? (
        <p className="text-slate-500">Loading examinations...</p>
      ) : exams.length === 0 ? (
        <div className="bg-white p-10 rounded-xl border border-slate-200 text-center">
          <p className="text-slate-500">You haven't created any examinations yet.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {exams.map((exam) => (
            <div
              key={exam._id}
              className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm"
            >
              <div className="flex justify-between items-start gap-4">
                <h5 className="font-semibold text-slate-800">
                  {exam.title}
                </h5>

                <span className={`text-xs px-3 py-1 rounded-full ${
                  exam.status === "PUBLISHED"
                    ? "bg-green-50 text-green-700"
                    : "bg-yellow-50 text-yellow-700"
                }`}>
                  {exam.status}
                </span>
              </div>

              <div className="text-sm text-slate-500 mt-4 space-y-1">
                <p>Subject: {exam.subject?.name}</p>
                <p>Questions: {exam.questions?.length || 0}</p>
                <p>Duration: {exam.duration} minutes</p>
                <p>Total Marks: {exam.totalMarks}</p>
                <p>Passing Marks: {exam.passingMarks}</p>
              </div>

              <div className="flex flex-wrap gap-4 mt-6">
                <button
                  onClick={() => handleEditExam(exam)}
                  className="text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                  Edit
                </button>

                {exam.status === "DRAFT" && (
                  <button
                    onClick={() => handlePublishExam(exam._id)}
                    className="text-sm font-medium text-green-600 hover:text-green-700"
                  >
                    Publish
                  </button>
                )}

                <button
                  onClick={() => handleDeleteExam(exam._id)}
                  className="text-sm font-medium text-red-500 hover:text-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  </div>
)}

        {activeSection === "Evaluation" && (
  <div>
    <h3 className="text-xl font-semibold text-slate-800">
      Examination Evaluation
    </h3>
    <p className="text-slate-500 mt-1">
      Review submitted examinations and evaluate student answers.
    </p>

    {error && (
      <p className="bg-red-50 text-red-600 p-3 rounded-lg mt-6">{error}</p>
    )}

    {message && (
      <p className="bg-green-50 text-green-700 p-3 rounded-lg mt-6">{message}</p>
    )}

    {!selectedAttempt && (
      <div className="mt-8">
        <h4 className="text-lg font-semibold text-slate-800 mb-4">
          Submitted Examinations ({submittedAttempts.length})
        </h4>

        {isEvaluationLoading ? (
          <p className="text-slate-500">Loading submitted examinations...</p>
        ) : submittedAttempts.length === 0 ? (
          <div className="bg-white p-10 rounded-xl border border-slate-200 text-center">
            <p className="text-slate-500">
              No submitted examinations available for evaluation.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {submittedAttempts.map((attempt) => (
              <div
                key={attempt._id}
                className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm"
              >
                <h4 className="font-semibold text-slate-800">
                  {attempt.student?.name}
                </h4>

                <p className="text-sm text-slate-500 mt-1">
                  {attempt.student?.email}
                </p>

                <div className="text-sm text-slate-500 mt-4 space-y-1">
                  <p>Examination: {attempt.exam?.title}</p>
                  <p>Subject: {attempt.exam?.subject?.name}</p>
                  <p>
                    Submitted: {attempt.submittedAt
                      ? new Date(attempt.submittedAt).toLocaleString()
                      : "Not available"}
                  </p>
                  <p>Evaluation Status: {attempt.evaluationStatus}</p>
                </div>

                <button
                  onClick={() => {
                    setSelectedAttempt(attempt)
                    setAwardedMarks({})
                    setError("")
                    setMessage("")
                  }}
                  className="mt-5 bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                  View Answers
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    )}

    {selectedAttempt && (
      <div className="mt-8">
        <button
          onClick={() => {
            setSelectedAttempt(null)
            setError("")
            setMessage("")
          }}
          className="text-blue-600 font-medium mb-5 hover:text-blue-700"
        >
          ← Back to Submitted Examinations
        </button>

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
          <h4 className="text-lg font-semibold text-slate-800">
            {selectedAttempt.student?.name}
          </h4>

          <p className="text-sm text-slate-500 mt-1">
            {selectedAttempt.exam?.title}
          </p>

          <div className="flex flex-wrap gap-4 mt-4 text-sm text-slate-600">
            <p>Total Marks: {selectedAttempt.totalMarks}</p>
            <p>Evaluation: {selectedAttempt.evaluationStatus}</p>
          </div>

          <div className="mt-6 space-y-6">
            {selectedAttempt.questions.map((question,index) => {
              const answer = selectedAttempt.answers.find(
                (item) => item.questionId.toString() === question.questionId.toString()
              )

              return (
                <div
                  key={question.questionId}
                  className="border border-slate-200 rounded-lg p-5"
                >
                  <h5 className="font-semibold text-slate-800">
                    {index + 1}. {question.questionText}
                  </h5>

                  <p className="text-sm text-slate-500 mt-2">
                    Type: {question.type} | Maximum Marks: {question.marks}
                  </p>

                  <div className="bg-slate-50 p-4 rounded-lg mt-4">
                    <p className="text-sm font-medium text-slate-700">
                      Student Answer
                    </p>

                    <p className="text-sm text-slate-600 mt-2">
                      {answer?.answer === undefined || answer?.answer === null
                        ? "Not answered"
                        : Array.isArray(answer.answer)
                          ? answer.answer.join(", ")
                          : String(answer.answer)}
                    </p>
                  </div>

                  {question.type !== "DESCRIPTIVE" ? (
                    <div className="mt-4 text-sm text-slate-600 space-y-1">
                      <p>
                        Correct Answer: {question.correctAnswers.join(", ")}
                      </p>
                      <p>
                        Awarded Marks: {answer?.awardedMarks ?? "Pending"}
                      </p>
                      <p>
                        Status: {answer?.evaluationStatus || "PENDING"}
                      </p>
                    </div>
                  ) : (
                    <div className="mt-4">
                      <p className="text-sm text-slate-600 mb-2">
                        Status: {answer?.evaluationStatus || "PENDING"}
                      </p>

                      {answer?.evaluationStatus !== "EVALUATED" ? (
                        <div className="flex flex-wrap items-end gap-3">
                          <div>
                            <label className="block text-sm text-slate-700 mb-2">
                              Awarded Marks (Max: {question.marks})
                            </label>
                            <input
                              type="number"
                              min="0"
                              max={question.marks}
                              step="any"
                              value={awardedMarks[question.questionId] ?? ""}
                              onChange={(e) => setAwardedMarks({
                                ...awardedMarks,
                                [question.questionId]:e.target.value
                              })}
                              className="border border-slate-300 rounded-lg px-4 py-2 w-40"
                            />
                          </div>

                          <button
                            onClick={() => handleEvaluateDescriptive(
                              selectedAttempt._id,
                              question.questionId
                            )}
                            className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700"
                          >
                            Evaluate Answer
                          </button>
                        </div>
                      ) : (
                        <p className="text-sm text-green-700 mt-3">
                          Awarded Marks: {answer.awardedMarks}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )
            })}
          </div>

          {selectedAttempt.questions.some((question) =>
            question.type !== "DESCRIPTIVE" &&
            selectedAttempt.answers.find((answer) =>
              answer.questionId.toString() === question.questionId.toString()
            )?.evaluationStatus !== "EVALUATED"
          ) && (
            <button
              onClick={() => handleEvaluateObjective(selectedAttempt._id)}
              className="mt-6 bg-green-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-green-700"
            >
              Evaluate Objective Answers
            </button>
          )}
        </div>
      </div>
    )}
  </div>
)}

        
{activeSection === "Results" && (
  <div>
    <h3 className="text-xl font-semibold text-slate-800">
      Examination Results
    </h3>
    <p className="text-slate-500 mt-1">
      View examination results and publish evaluated results.
    </p>

    {error && (
      <p className="bg-red-50 text-red-600 p-3 rounded-lg mt-6">{error}</p>
    )}

    {message && (
      <p className="bg-green-50 text-green-700 p-3 rounded-lg mt-6">{message}</p>
    )}

    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mt-8">
      <label className="block text-sm font-medium text-slate-700 mb-2">
        Select Examination
      </label>

      <select
        value={selectedExamId}
        onChange={(e) => setSelectedExamId(e.target.value)}
        className="w-full border border-slate-300 rounded-lg px-4 py-3 bg-white"
      >
        <option value="">Select an Examination</option>

        {exams.map((exam) => (
          <option key={exam._id} value={exam._id}>
            {exam.title}
          </option>
        ))}
      </select>
    </div>

    {selectedExamId && (
      <div className="mt-8">
        <h4 className="text-lg font-semibold text-slate-800 mb-4">
          Student Results ({examResults.length})
        </h4>

        {isResultsLoading ? (
          <p className="text-slate-500">Loading results...</p>
        ) : examResults.length === 0 ? (
          <div className="bg-white p-10 rounded-xl border border-slate-200 text-center">
            <p className="text-slate-500">
              No evaluated results available for this examination yet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {examResults.map((result) => (
              <div
                key={result._id}
                className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm"
              >
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <h5 className="font-semibold text-slate-800">
                      {result.student?.name}
                    </h5>
                    <p className="text-sm text-slate-500 mt-1">
                      {result.student?.email}
                    </p>
                  </div>

                  <span className={`text-xs px-3 py-1 rounded-full ${
                    result.result === "PASS"
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  }`}>
                    {result.result}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="bg-slate-50 p-4 rounded-lg">
                    <p className="text-sm text-slate-500">Obtained Marks</p>
                    <p className="text-lg font-semibold text-slate-800 mt-1">
                      {result.obtainedMarks} / {result.totalMarks}
                    </p>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-lg">
                    <p className="text-sm text-slate-500">Percentage</p>
                    <p className="text-lg font-semibold text-slate-800 mt-1">
                      {result.totalMarks > 0
                        ? ((result.obtainedMarks / result.totalMarks) * 100).toFixed(2)
                        : "0.00"}%
                    </p>
                  </div>
                </div>

                <div className="text-sm text-slate-500 mt-4 space-y-1">
                  <p>Passing Marks: {result.passingMarks}</p>
                  <p>
                    Published: {result.isPublished ? "Yes" : "No"}
                  </p>
                  {result.publishedAt && (
                    <p>
                      Published At: {new Date(result.publishedAt).toLocaleString()}
                    </p>
                  )}
                </div>

                <div className="mt-6">
                  {result.isPublished ? (
                    <p className="text-sm font-medium text-green-700">
                      Result Published
                    </p>
                  ) : (
                    <button
                      onClick={() => handlePublishResult(result._id)}
                      disabled={publishingResultId === result._id}
                      className="bg-blue-600 text-white px-5 py-2 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
                    >
                      {publishingResultId === result._id
                        ? "Publishing..."
                        : "Publish Result"}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    )}
  </div>
)}


        
{activeSection === "Profile" && (
  <div>
    <h3 className="text-xl font-semibold text-slate-800">
      My Profile
    </h3>
    <p className="text-slate-500 mt-1">
      View and manage your instructor account information.
    </p>

    {error && (
      <p className="bg-red-50 text-red-600 p-3 rounded-lg mt-6">
        {error}
      </p>
    )}

    {message && (
      <p className="bg-green-50 text-green-700 p-3 rounded-lg mt-6">
        {message}
      </p>
    )}

    {!user ? (
      <p className="text-slate-500 mt-8">Loading profile...</p>
    ) : (
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mt-8 max-w-2xl">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-2xl font-bold">
            {user.name.charAt(0).toUpperCase()}
          </div>

          <div>
            <h4 className="text-lg font-semibold text-slate-800">
              {user.name}
            </h4>
            <p className="text-sm text-slate-500">
              Instructor Account
            </p>
          </div>
        </div>

        <form onSubmit={handleUpdateProfile} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Full Name
            </label>

            <input
              type="text"
              required
              value={name}
              disabled={!isEditingProfile}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-slate-300 rounded-lg px-4 py-3 disabled:bg-slate-50 disabled:text-slate-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Email Address
            </label>

            <input
              type="email"
              value={user.email}
              disabled
              className="w-full border border-slate-300 rounded-lg px-4 py-3 bg-slate-50 text-slate-600"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Role
            </label>

            <input
              type="text"
              value={user.role}
              disabled
              className="w-full border border-slate-300 rounded-lg px-4 py-3 bg-slate-50 text-slate-600"
            />
          </div>

          <div className="flex justify-end gap-3">
            {isEditingProfile ? (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setName(user.name)
                    setIsEditingProfile(false)
                  }}
                  className="px-6 py-3 rounded-lg border border-slate-300 text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSavingProfile}
                  className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50"
                >
                  {isSavingProfile ? "Saving..." : "Save Changes"}
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => setIsEditingProfile(true)}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700"
              >
                Edit Profile
              </button>
            )}
          </div>
        </form>
      </div>
    )}
  </div>
)}


      </main>

    </div>
  )
}

export default InstructorDashboard