import { useState } from "react"
import { useNavigate } from "react-router"
import { GoogleLogin } from "@react-oauth/google"
import API_URL from "../../config"

function Register() {
  const navigate = useNavigate()

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: ""
  })

  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  function handleChange(event) {
    const { name, value } = event.target

    setFormData({
      ...formData,
      [name]: value
    })
  }

  async function handleGoogleSuccess(credentialResponse) {
  setIsLoading(true)
  setError("")

  try {
    const response = await fetch(`${API_URL}/api/v1/auth/google`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        idToken: credentialResponse.credential
      })
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || "Google registration failed")
    }

    localStorage.setItem("token", data.token)
    localStorage.setItem("user", JSON.stringify(data.user))

    if (data.user.role === "STUDENT") {
      navigate("/student/dashboard")
    } else if (data.user.role === "INSTRUCTOR") {
      navigate("/instructor/dashboard")
    } else if (data.user.role === "ADMIN") {
      navigate("/admin/dashboard")
    }

  } catch (error) {
    setError(error.message)
  } finally {
    setIsLoading(false)
  }
}

  async function handleSubmit(event) {
    event.preventDefault()

    setError("")

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      return
    }

    setIsLoading(true)

    try {
      const response = await fetch(`${API_URL}/api/v1/auth/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name: formData.name,
          email: formData.email,
          password: formData.password
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || "Registration failed")
      }

      localStorage.setItem("token", data.token)
      localStorage.setItem("user", JSON.stringify(data.user))

      if (data.user.role === "STUDENT") {
        navigate("/student/dashboard")
      } else if (data.user.role === "INSTRUCTOR") {
        navigate("/instructor/dashboard")
      } else if (data.user.role === "ADMIN") {
        navigate("/admin/dashboard")
      }

    } catch (error) {
      setError(error.message)
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-lg border border-slate-200 p-8">

        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-blue-900">
            ExamForge
          </h1>

          <p className="mt-2 text-slate-500">
            Create your account
          </p>
        </div>

        <form onSubmit={handleSubmit}>

          <div className="mb-5">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Full Name
            </label>

            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="Enter your full name"
              required
              className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="mb-5">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Email Address
            </label>

            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter your email"
              required
              className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="mb-5">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Password
            </label>

            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Create a password"
              required
              className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="mb-5">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Confirm Password
            </label>

            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm your password"
              required
              className="w-full px-4 py-3 border border-slate-300 rounded-lg outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 mb-4">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-blue-700 text-white py-3 rounded-lg font-medium hover:bg-blue-800 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isLoading ? "Creating account..." : "Create Account"}
          </button>

        </form>
        <div className="mt-6">
        <div className="flex items-center gap-3 mb-5">
            <div className="flex-1 border-t border-slate-200"></div>
            <span className="text-sm text-slate-400">OR</span>
            <div className="flex-1 border-t border-slate-200"></div>
        </div>
            <div className="flex justify-center">
                <GoogleLogin
                onSuccess={handleGoogleSuccess}
                onError={() => setError("Google registration failed")}
                />
            </div>
            </div>

        <p className="text-center text-sm text-slate-500 mt-6">
          Already have an account?{" "}
          <button
            type="button"
            onClick={() => navigate("/login")}
            className="text-blue-700 font-semibold hover:text-blue-900"
          >
            Sign In
          </button>
        </p>

      </div>
    </div>
  )
}

export default Register