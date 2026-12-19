import { useEffect, useState } from "react"
import { useNavigate } from "react-router"

  function formatExamDate(date) {
      if (!date) {
        return "Not specified"
      }
      const formattedDate = new Date(date).toLocaleDateString("en-GB")
      const formattedTime = new Date(date).toLocaleTimeString("en-US")

      return `${formattedDate}, ${formattedTime}`
  }

function StudentDashboard() {
  const navigate = useNavigate()

  const [isAuthorized, setIsAuthorized] = useState(false)
  const [user, setUser] = useState(null)
  const [activeSection, setActiveSection] = useState("Overview")
  const [exams, setExams] = useState([])
  const [isExamsLoading, setIsExamsLoading] = useState(false)
  const [examsError, setExamsError] = useState("")
  const [searchTerm, setSearchTerm] = useState("")
  const [subjects, setSubjects] = useState([])
  const [selectedSubject, setSelectedSubject] = useState("")
  const [attempts, setAttempts] = useState([])
  const [isAttemptsLoading, setIsAttemptsLoading] = useState(false)
  const [attemptsError, setAttemptsError] = useState("")
  const [startingExamId, setStartingExamId] = useState("")
  const [startAttemptError, setStartAttemptError] = useState({
    examId: "",
    message: ""
  })
  const [results, setResults] = useState([])
  const [isResultsLoading, setIsResultsLoading] = useState(false)
  const [resultsError, setResultsError] = useState("")
  const [isEditingProfile, setIsEditingProfile] = useState(false)
  const [profileName, setProfileName] = useState("")
  const [profileMessage, setProfileMessage] = useState("")
  const [profileError, setProfileError] = useState("")
  const [isProfileSaving, setIsProfileSaving] = useState(false)

  useEffect(() => {
  const fetchMyResults = async () => {
    try {
      setIsResultsLoading(true)
      setResultsError("")

      const token = localStorage.getItem("token")

      const response = await fetch(
        "http://localhost:5000/api/v1/results/my",
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Failed to fetch results")
      }

      setResults(data.data.results)

    } catch (error) {
      setResultsError(error.message)
    } finally {
      setIsResultsLoading(false)
    }
  }

  fetchMyResults()
}, [])

  useEffect(() => {
    const fetchMyAttempts = async () => {
      try {
        setIsAttemptsLoading(true)
        setAttemptsError("")

        const token = localStorage.getItem("token")

        const response = await fetch(
          "http://localhost:5000/api/v1/attempts/my",
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )

        const data = await response.json()

        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch attempts")
        }

        setAttempts(data.data.attempts)

      } catch (error) {
        setAttemptsError(error.message)
      } finally {
        setIsAttemptsLoading(false)
      }
    }

    fetchMyAttempts()
  }, [])

  useEffect(() => {
    const fetchExams = async () => {
      try {
        setIsExamsLoading(true)
        setExamsError("")

        const token = localStorage.getItem("token")
        const queryParams = new URLSearchParams()
        if (searchTerm.trim()) {
          queryParams.append("search", searchTerm.trim())
        }
        if (selectedSubject) {
          queryParams.append("subject", selectedSubject)
        }

        const queryString = queryParams.toString()
        const response = await fetch(
          `http://localhost:5000/api/v1/exams/available${queryString ? `?${queryString}` : ""}`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        )
        const data = await response.json()
        if (!response.ok) {
          throw new Error(data.message || "Failed to fetch examinations")
        }
        setExams(data.exams)
      } catch (error) {
        setExamsError(error.message)
      } finally {
        setIsExamsLoading(false)
      }
    }

    fetchExams()
  }, [searchTerm, selectedSubject])

    useEffect(() => {
      const fetchSubjects = async () => {
        try {
          const token = localStorage.getItem("token")
          const response = await fetch(
            "http://localhost:5000/api/v1/subjects",
            {
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          )
          const data = await response.json()
          if (!response.ok) {
            throw new Error(data.message || "Failed to fetch subjects")
          }
          setSubjects(data.subjects)
        } catch (error) {
          console.log(error.message)
        }
      }
      fetchSubjects()
    }, [])

  useEffect(() => {
    async function checkAuthentication() {
      const token = localStorage.getItem("token")
      const storedUser = localStorage.getItem("user")
      let parsedUser = null
      try {
        parsedUser = storedUser ? JSON.parse(storedUser) : null
      } catch (error) {
        parsedUser = null
      }

      if (!token || !parsedUser || parsedUser.role !== "STUDENT") {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        navigate("/login")
        return
      }
      try {
        const response = await fetch("http://localhost:5000/api/v1/users/me", {
          headers: {
            Authorization: `Bearer ${token}`
          }
        })
        const data = await response.json()
        if (!response.ok) {
          throw new Error("Authentication failed")
        }
        setUser(data.user)
        localStorage.setItem("user", JSON.stringify(data.user))
        setIsAuthorized(true)
      } catch (error) {
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        navigate("/login")
      }
    }
    checkAuthentication()
  }, [navigate])

    function handleLogout() {
    localStorage.removeItem("token")
    localStorage.removeItem("user")
    navigate("/login")
    }
      if (!isAuthorized) {
        return null
      } 

      async function handleStartAttempt(examId) {
        try {
          setStartingExamId(examId)
          setStartAttemptError({ examId: "", message: "" })

          const token = localStorage.getItem("token")

          const response = await fetch(
            `http://localhost:5000/api/v1/exams/${examId}/attempts`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${token}`
              }
            }
          )

          const data = await response.json()

          if (!response.ok) {
            throw new Error(data.message || "Failed to start examination")
          }

          navigate(`/student/attempt/${data.data.attempt._id}`)
        } catch (error) {
          setStartAttemptError({
            examId: examId,
            message: error.message
          })
        } finally {
          setStartingExamId("")
        }
      }
  async function handleUpdateProfile() {
  try {
    setIsProfileSaving(true)
    setProfileMessage("")
    setProfileError("")

    const token = localStorage.getItem("token")

    const response = await fetch(
      "http://localhost:5000/api/v1/users/me",
      {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: profileName
        })
      }
    )

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || "Failed to update profile")
    }

    setUser(data.user)
    localStorage.setItem("user", JSON.stringify(data.user))

    setIsEditingProfile(false)
    setProfileMessage(data.message)

  } catch (error) {
    setProfileError(error.message)
  } finally {
    setIsProfileSaving(false)
  }
}
return (
  <div className="min-h-screen bg-slate-50 flex">

    <aside className="w-64 bg-white border-r border-slate-200 p-6 flex flex-col">

      <h1 className="text-2xl font-bold text-blue-900 mb-10">
        ExamForge
      </h1>

      <p className="text-xs font-semibold text-slate-400 uppercase mb-4">
        Student Menu
      </p>

      <nav className="space-y-2">

        {["Overview", "Available Exams", "My Attempts", "Results", "Profile"].map((section) => (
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
            Welcome back, {user.name}
          </p>
        </div>

        <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold">
          {user.name.charAt(0).toUpperCase()}
        </div>
      </header>
            {activeSection === "Overview" && (
        <div>
          <h3 className="text-xl font-semibold text-slate-800 mb-2">
            Your Learning Overview
          </h3>

          <p className="text-slate-500">
            Manage your examinations, track attempts and view your results.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">

            {[
              {
                title: "Available Exams",
                description: "Explore examinations available to you."
              },
              {
                title: "My Attempts",
                description: "Continue or review your examination attempts."
              },
              {
                title: "Results",
                description: "View your published examination results."
              }
            ].map((item) => (
              <div
                key={item.title}
                className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm"
              >
                <h4 className="font-semibold text-slate-800">
                  {item.title}
                </h4>

                <p className="text-sm text-slate-500 mt-2">
                  {item.description}
                </p>
              </div>
            ))}

          </div>
        </div>
      )}

      {activeSection === "Available Exams" && (
      <div>
        <h3 className="text-xl font-semibold text-slate-800">
          Available Examinations
        </h3>

        <p className="text-slate-500 mt-1">
          Explore and find examinations available to you.
        </p>
        <div className="mt-6">
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search examinations..."
            className="w-full md:w-96 px-4 py-3 bg-white border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-400"
          />
        </div>
        <div className="mt-4">
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="w-full md:w-96 px-4 py-3 bg-white border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="">All Subjects</option>

            {subjects.map((subject) => (
              <option key={subject._id} value={subject._id}>
                {subject.name}
              </option>
            ))}
          </select>
        </div>
        {isExamsLoading && (
          <p className="text-slate-500 mt-6">
            Loading examinations...
          </p>
        )}

        {examsError && (
          <p className="text-red-600 mt-6">
            {examsError}
          </p>
        )}

        {!isExamsLoading && !examsError && exams.length === 0 && (
          <p className="text-slate-500 mt-6">
            No examinations are currently available.
          </p>
        )}
        {!isExamsLoading && !examsError && exams.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-8">

          {exams.map((exam) => (
            <div
              key={exam._id}
              className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition"
            >
              <div className="flex justify-between items-start gap-3">
                <h4 className="text-lg font-semibold text-slate-800">
                  {exam.title}
                </h4>

                <span className="text-xs font-medium text-green-700 bg-green-50 px-3 py-1 rounded-full">
                  Published
                </span>
              </div>

              <p className="text-xl font-semibold text-blue-600 mt-2">
                {exam.subject?.name}
              </p>

              <p className="text-sm text-slate-500 mt-3">
                {exam.description || "No description provided."}
              </p>

              <div className="grid grid-cols-3 gap-3 mt-6 py-4 border-y border-slate-100">

                <div>
                  <p className="text-lg font-semibold text-slate-800">
                    {exam.duration}
                  </p>
                  <p className="text-xs text-slate-600">Minutes</p>
                </div>

                <div>
                  <p className="text-lg font-semibold text-slate-800">
                    {exam.totalMarks}
                  </p>
                  <p className="text-xs text-slate-600">Total Marks</p>
                </div>

                <div>
                  <p className="text-lg font-semibold text-slate-800">
                    {exam.passingMarks}
                  </p>
                  <p className="text-xs text-slate-600">Passing Marks</p>
                </div>

              </div>

              <div className="mt-4 space-y-2 text-sm">
                <p className="text-slate-600">
                  Negative Marking:{" "}
                  <span className="font-medium text-slate-800">
                    {exam.negativeMarking ? "Enabled" : "Disabled"}
                  </span>
                </p>

                <p className="text-slate-600">
                  Starts:{" "}
                  <span className="font-medium text-slate-800">
                    {formatExamDate(exam.startTime)}
                  </span>
                </p>

                <p className="text-slate-600">
                  Ends:{" "}
                  <span className="font-medium text-slate-800">
                    {formatExamDate(exam.endTime)}
                  </span>
                </p>
                {(() => {
                  const existingAttempt = attempts.find(
                    (attempt) => attempt.exam?._id === exam._id
                  )

                  return (
                    <div>
                      <button
                        onClick={() => handleStartAttempt(exam._id)}
                        disabled={startingExamId !== "" || existingAttempt}
                        className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {startingExamId === exam._id
                          ? "Starting Examination..."
                          : existingAttempt
                          ? "Already Attempted"
                          : "Start Examination"}
                      </button>

                      {startAttemptError.examId === exam._id && (
                        <p className="text-red-600 text-sm mt-3">
                          {startAttemptError.message}
                        </p>
                      )}
                    </div>
                  )
                })()}
              </div>

            </div>
          ))}

        </div>
      )}
      </div>
    )}

    {activeSection === "My Attempts" && (
  <div>
    <h3 className="text-xl font-semibold text-slate-800">
      My Examination Attempts
    </h3>

    <p className="text-slate-500 mt-1">
      Track your examination history and evaluation progress.
    </p>

    {isAttemptsLoading && (
      <p className="text-slate-500 mt-6">
        Loading your attempts...
      </p>
    )}

    {attemptsError && (
      <p className="text-red-600 mt-6">
        {attemptsError}
      </p>
    )}

    {!isAttemptsLoading && !attemptsError && attempts.length === 0 && (
      <p className="text-slate-500 mt-6">
        You haven't attempted any examinations yet.
      </p>
    )}

    {!isAttemptsLoading && !attemptsError && attempts.length > 0 && (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-8">

        {attempts.map((attempt) => (
          <div
            key={attempt._id}
            className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition"
          >
            <div className="flex justify-between items-start gap-3">
              <h4 className="text-lg font-semibold text-slate-800">
                {attempt.exam?.title || "Examination"}
              </h4>

              <span className="text-xs font-medium px-3 py-1 rounded-full bg-blue-50 text-blue-700">
                {attempt.status.replace("_", " ")}
              </span>
            </div>

            <p className="text-blue-600 font-medium mt-2">
              {attempt.exam?.subject?.name || "Subject"}
            </p>

            <div className="grid grid-cols-2 gap-4 mt-6 py-4 border-y border-slate-100">
              <div>
                <p className="text-lg font-semibold text-slate-800">
                  {attempt.duration}
                </p>
                <p className="text-xs text-slate-500">Minutes</p>
              </div>

              <div>
                <p className="text-lg font-semibold text-slate-800">
                  {attempt.totalMarks}
                </p>
                <p className="text-xs text-slate-500">Total Marks</p>
              </div>
            </div>

            <div className="mt-4 space-y-2 text-sm">
              <p className="text-slate-600">
                Started:{" "}
                <span className="font-medium text-slate-800">
                  {formatExamDate(attempt.startTime)}
                </span>
              </p>

              <p className="text-slate-600">
                Submitted:{" "}
                <span className="font-medium text-slate-800">
                  {formatExamDate(attempt.submittedAt)}
                </span>
              </p>
              {attempt.status === "IN_PROGRESS" && (
                <button
                  onClick={() => navigate(`/student/attempt/${attempt._id}`)}
                  className="w-full mt-6 bg-blue-600 text-white py-3 rounded-lg font-medium hover:bg-blue-700 transition"
                >
                  Resume Examination
                </button>
              )}
            </div>
          </div>
        ))}

      </div>
    )}
  </div>
)}

    {activeSection === "Results" && (
  <div>
    <h3 className="text-xl font-semibold text-slate-800">
      My Examination Results
    </h3>

    <p className="text-slate-500 mt-1">
      View your published examination results and performance.
    </p>

    {isResultsLoading && (
      <p className="text-slate-500 mt-6">
        Loading your results...
      </p>
    )}

    {resultsError && (
      <p className="text-red-600 mt-6">
        {resultsError}
      </p>
    )}

    {!isResultsLoading && !resultsError && (
      <div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 mt-8">

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">
              Published Results
            </p>
            <h4 className="text-2xl font-bold text-slate-800 mt-3">
              {results.length}
            </h4>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">
              Passed
            </p>
            <h4 className="text-2xl font-bold text-green-600 mt-3">
              {results.filter(result => result.result === "PASS").length}
            </h4>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">
              Failed
            </p>
            <h4 className="text-2xl font-bold text-red-600 mt-3">
              {results.filter(result => result.result === "FAIL").length}
            </h4>
          </div>

          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-sm text-slate-500">
              Average Percentage
            </p>
            <h4 className="text-2xl font-bold text-blue-600 mt-3">
              {results.length > 0
                ? Math.round(
                    results.reduce((total, result) => {
                      const percentage = result.totalMarks > 0
                        ? (result.obtainedMarks / result.totalMarks) * 100
                        : 0

                      return total + percentage
                    }, 0) / results.length
                  ) + "%"
                : "0%"}
            </h4>
          </div>

        </div>

        <h3 className="text-lg font-semibold text-slate-800 mt-10">
          Examination Results
        </h3>

        {results.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-8 mt-6 text-center">
            <h4 className="text-lg font-semibold text-slate-800">
              No Published Results Yet
            </h4>

            <p className="text-slate-500 mt-2">
              Your examination results will appear here once they are published.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 mt-6">

            {results.map((result) => (
              <div
                key={result._id}
                className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition"
              >
                <div className="flex justify-between items-start gap-3">
                  <h4 className="text-lg font-semibold text-slate-800">
                    {result.exam?.title || "Examination"}
                  </h4>

                  <span className={`text-xs font-medium px-3 py-1 rounded-full ${
                    result.result === "PASS"
                      ? "bg-green-50 text-green-700"
                      : "bg-red-50 text-red-700"
                  }`}>
                    {result.result}
                  </span>
                </div>

                <p className="text-blue-600 font-medium mt-2">
                  {subjects.find(
                    subject => subject._id === result.exam?.subject
                  )?.name || "Subject"}
                </p>

                <div className="mt-6 py-4 border-y border-slate-100">

                  <p className="text-sm text-slate-500">
                    Marks Obtained
                  </p>

                  <h4 className="text-2xl font-bold text-slate-800 mt-1">
                    {result.obtainedMarks} / {result.totalMarks}
                  </h4>

                  <p className="text-sm text-slate-500 mt-3">
                    Percentage:{" "}
                    <span className="font-semibold text-slate-800">
                      {result.totalMarks > 0
                        ? ((result.obtainedMarks / result.totalMarks) * 100).toFixed(2)
                        : "0.00"}%
                    </span>
                  </p>

                  <p className="text-sm text-slate-500 mt-2">
                    Passing Marks:{" "}
                    <span className="font-semibold text-slate-800">
                      {result.passingMarks}
                    </span>
                  </p>

                </div>

                <div className="mt-4">
                  <p className="text-sm text-slate-600">
                    Published:{" "}
                    <span className="font-medium text-slate-800">
                      {formatExamDate(result.publishedAt)}
                    </span>
                  </p>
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
      View and manage your personal information.
    </p>

    <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-8 mt-8 max-w-3xl">

      <div className="flex items-center gap-4 pb-6 border-b border-slate-100">
        <div className="w-16 h-16 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-2xl font-bold">
          {user.name.charAt(0).toUpperCase()}
        </div>

        <div>
          <h4 className="text-xl font-semibold text-slate-800">
            {user.name}
          </h4>

          <p className="text-sm text-slate-500">
            Student Account
          </p>
        </div>
      </div>

      <div className="mt-6 space-y-6">

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Full Name
          </label>

          <input
            type="text"
            value={isEditingProfile ? profileName : user.name}
            onChange={(e) => setProfileName(e.target.value)}
            disabled={!isEditingProfile}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-slate-50 disabled:text-slate-600"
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
            className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-slate-50 text-slate-600"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-2">
            Account Role
          </label>

          <input
            type="text"
            value={user.role}
            disabled
            className="w-full px-4 py-3 border border-slate-300 rounded-lg bg-slate-50 text-slate-600"
          />
        </div>

      </div>

      {profileMessage && (
        <p className="text-green-600 text-sm mt-5">
          {profileMessage}
        </p>
      )}

      {profileError && (
        <p className="text-red-600 text-sm mt-5">
          {profileError}
        </p>
      )}

      <div className="flex gap-3 mt-8">

        {!isEditingProfile ? (
          <button
            onClick={() => {
              setProfileName(user.name)
              setProfileMessage("")
              setProfileError("")
              setIsEditingProfile(true)
            }}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition"
          >
            Edit Profile
          </button>
        ) : (
          <>
            <button
              onClick={handleUpdateProfile}
              disabled={isProfileSaving}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700 transition disabled:opacity-50"
            >
              {isProfileSaving ? "Saving..." : "Save Changes"}
            </button>

            <button
              onClick={() => {
                setProfileName(user.name)
                setProfileMessage("")
                setProfileError("")
                setIsEditingProfile(false)
              }}
              disabled={isProfileSaving}
              className="bg-slate-200 text-slate-700 px-6 py-3 rounded-lg font-medium hover:bg-slate-300 transition"
            >
              Cancel
            </button>
          </>
        )}

      </div>

    </div>
  </div>
)}
    </main>
  </div>
)
}

export default StudentDashboard