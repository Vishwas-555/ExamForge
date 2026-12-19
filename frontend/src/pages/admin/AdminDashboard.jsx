import { useState,useEffect } from "react"
import { useNavigate } from "react-router"

function AdminDashboard(){
    const navigate=useNavigate()
    const [activeSection,setActiveSection]=useState("Overview")

    const user=JSON.parse(localStorage.getItem("user") || "{}")
    const currentUserId=String(user.id || user._id || "")

    const [users,setUsers]=useState([])
    const [isUsersLoading,setIsUsersLoading]=useState(false)
    const [usersError,setUsersError]=useState("")
    const [usersMessage,setUsersMessage]=useState("")
    const [updatingUserId,setUpdatingUserId]=useState("")
    const [subjects,setSubjects]=useState([])
    const [isSubjectsLoading,setIsSubjectsLoading]=useState(false)
    const [subjectsError,setSubjectsError]=useState("")
    const [subjectsMessage,setSubjectsMessage]=useState("")
    const [isSubjectSaving,setIsSubjectSaving]=useState(false)
    const [editingSubjectId,setEditingSubjectId]=useState(null)
    const [updatingSubjectId,setUpdatingSubjectId]=useState("")
    const [subjectForm,setSubjectForm]=useState({
        name:"",
        description:""
    })
    const [questions,setQuestions]=useState([])
    const [isQuestionsLoading,setIsQuestionsLoading]=useState(false)
    const [questionsError,setQuestionsError]=useState("")
    const [questionsMessage,setQuestionsMessage]=useState("")
    const [isQuestionSaving,setIsQuestionSaving]=useState(false)
    const [updatingQuestionId,setUpdatingQuestionId]=useState("")
    const [editingQuestionId,setEditingQuestionId]=useState(null)
    const [exams,setExams]=useState([])
    const [examQuestions,setExamQuestions]=useState([])
    const [isExamsLoading,setIsExamsLoading]=useState(false)
    const [isExamSaving,setIsExamSaving]=useState(false)
    const [examError,setExamError]=useState("")
    const [examMessage,setExamMessage]=useState("")
    const [editingExamId,setEditingExamId]=useState(null)
    const [examForm,setExamForm]=useState({
        title:"",
        description:"",
        instructions:"",
        subject:"",
        questions:[],
        duration:60,
        passingMarks:0,
        negativeMarking:false,
        randomizeQuestions:false,
        randomizeOptions:false,
        startTime:"",
        endTime:""
    })
    const [examResults,setExamResults]=useState([])
    const [selectedResultExam,setSelectedResultExam]=useState("")
    const [isResultsLoading,setIsResultsLoading]=useState(false)
    const [publishingResultId,setPublishingResultId]=useState("")
    const [resultsError,setResultsError]=useState("")
    const [resultsMessage,setResultsMessage]=useState("")
    const [profile,setProfile]=useState({
    name:"",
    email:"",
    role:""
    })
    const [profileName,setProfileName]=useState("")
    const [isProfileLoading,setIsProfileLoading]=useState(false)
    const [isProfileSaving,setIsProfileSaving]=useState(false)
    const [profileError,setProfileError]=useState("")
    const [profileMessage,setProfileMessage]=useState("")

    const menuItems=[
        "Overview",
        "User Management",
        "Subject Management",
        "Question Management",
        "Examination Management",
        "Results Management",
        "Profile"
    ]

    const handleLogout=()=>{
        localStorage.removeItem("token")
        localStorage.removeItem("user")
        navigate("/login")
    }

    useEffect(()=>{
        const token=localStorage.getItem("token")
        const parsedUser=JSON.parse(localStorage.getItem("user") || "null")

        if(!token || !parsedUser || parsedUser.role!=="ADMIN"){
            localStorage.removeItem("token")
            localStorage.removeItem("user")
            navigate("/login")
        }
    },[navigate])

    
    const fetchUsers=async()=>{
        try{
            setIsUsersLoading(true)
            setUsersError("")
            setUsersMessage("")

            const token=localStorage.getItem("token")

            const response=await fetch("http://localhost:5000/api/v1/users",{
                headers:{
                    Authorization:`Bearer ${token}`
                }
            })

            const data=await response.json()

            if(!response.ok){
                throw new Error(data.message || "Failed to fetch users")
            }

            setUsers(data.users)

        }catch(error){
            setUsersError(error.message)
        }finally{
            setIsUsersLoading(false)
        }
    }

    useEffect(()=>{
        if(activeSection==="User Management"){
            fetchUsers()
        }
    },[activeSection])

    
    const handleToggleStatus=async(userId,currentStatus)=>{
        try{
            setUpdatingUserId(userId)
            setUsersError("")
            setUsersMessage("")

            const token=localStorage.getItem("token")

            const response=await fetch(
                `http://localhost:5000/api/v1/users/${userId}/status`,
                {
                    method:"PATCH",
                    headers:{
                        "Content-Type":"application/json",
                        Authorization:`Bearer ${token}`
                    },
                    body:JSON.stringify({
                        isActive:!currentStatus
                    })
                }
            )

            const data=await response.json()

            if(!response.ok){
                throw new Error(data.message || "Failed to update status")
            }

            setUsers(prevUsers=>
                prevUsers.map(item=>
                    item._id===userId
                    ? {...item,isActive:data.user.isActive}
                    : item
                )
            )

            setUsersMessage(data.message)

        }catch(error){
            setUsersError(error.message)
        }finally{
            setUpdatingUserId("")
        }
    }

    
    const handleChangeRole=async(userId,newRole)=>{
        try{
            setUpdatingUserId(userId)
            setUsersError("")
            setUsersMessage("")

            const token=localStorage.getItem("token")

            const response=await fetch(
                `http://localhost:5000/api/v1/users/${userId}/role`,
                {
                    method:"PATCH",
                    headers:{
                        "Content-Type":"application/json",
                        Authorization:`Bearer ${token}`
                    },
                    body:JSON.stringify({
                        role:newRole
                    })
                }
            )

            const data=await response.json()

            if(!response.ok){
                throw new Error(data.message || "Failed to update role")
            }

            setUsers(prevUsers=>
                prevUsers.map(item=>
                    item._id===userId
                    ? {...item,role:data.user.role}
                    : item
                )
            )

            setUsersMessage(data.message)

        }catch(error){
            setUsersError(error.message)
        }finally{
            setUpdatingUserId("")
        }
    }
    
const fetchSubjects=async()=>{
    try{
        setIsSubjectsLoading(true)
        setSubjectsError("")
        setSubjectsMessage("")

        const token=localStorage.getItem("token")

        const response=await fetch("http://localhost:5000/api/v1/subjects",{
            headers:{
                Authorization:`Bearer ${token}`
            }
        })

        const data=await response.json()

        if(!response.ok){
            throw new Error(data.message || "Failed to fetch subjects")
        }

        setSubjects(data.subjects)

    }catch(error){
        setSubjectsError(error.message)
    }finally{
        setIsSubjectsLoading(false)
    }
}

useEffect(()=>{
    if(activeSection==="Subject Management"){
        fetchSubjects()
    }
},[activeSection])


const handleSubjectSubmit=async(e)=>{
    e.preventDefault()

    try{
        setIsSubjectSaving(true)
        setSubjectsError("")
        setSubjectsMessage("")

        const token=localStorage.getItem("token")

        const url=editingSubjectId
            ? `http://localhost:5000/api/v1/subjects/${editingSubjectId}`
            : "http://localhost:5000/api/v1/subjects"

        const response=await fetch(url,{
            method:editingSubjectId ? "PATCH" : "POST",
            headers:{
                "Content-Type":"application/json",
                Authorization:`Bearer ${token}`
            },
            body:JSON.stringify(subjectForm)
        })

        const data=await response.json()

        if(!response.ok){
            throw new Error(data.message || "Failed to save subject")
        }

        setSubjectsMessage(data.message)

        setSubjectForm({
            name:"",
            description:""
        })

        setEditingSubjectId(null)

        await fetchSubjects()

        setSubjectsMessage(data.message)

    }catch(error){
        setSubjectsError(error.message)
    }finally{
        setIsSubjectSaving(false)
    }
}


const handleEditSubject=(subject)=>{
    setEditingSubjectId(subject._id)

    setSubjectForm({
        name:subject.name,
        description:subject.description || ""
    })

    setSubjectsError("")
    setSubjectsMessage("")
}


const handleCancelEdit=()=>{
    setEditingSubjectId(null)

    setSubjectForm({
        name:"",
        description:""
    })
}


const handleToggleSubjectStatus=async(subjectId,currentStatus)=>{
    const action=currentStatus ? "deactivate" : "activate"

    const confirmed=window.confirm(
        `Are you sure you want to ${action} this subject?`
    )

    if(!confirmed){
        return
    }

    try{
        setUpdatingSubjectId(subjectId)
        setSubjectsError("")
        setSubjectsMessage("")

        const token=localStorage.getItem("token")

        const response=await fetch(
            `http://localhost:5000/api/v1/subjects/${subjectId}/status`,
            {
                method:"PATCH",
                headers:{
                    "Content-Type":"application/json",
                    Authorization:`Bearer ${token}`
                },
                body:JSON.stringify({
                    isActive:!currentStatus
                })
            }
        )

        const data=await response.json()

        if(!response.ok){
            throw new Error(data.message || "Failed to update subject status")
        }

        setSubjects(prevSubjects=>
            prevSubjects.map(subject=>
                subject._id===subjectId
                ? {...subject,isActive:data.subject.isActive}
                : subject
            )
        )

        setSubjectsMessage(data.message)

    }catch(error){
        setSubjectsError(error.message)
    }finally{
        setUpdatingSubjectId("")
    }
}

const [questionFilters,setQuestionFilters]=useState({
    search:"",
    subject:"",
    type:"",
    difficulty:""
})

const [questionForm,setQuestionForm]=useState({
    questionText:"",
    type:"MCQ",
    options:["","","",""],
    correctAnswers:[],
    difficulty:"MEDIUM",
    marks:"1",
    negativeMarks:"0",
    subject:""
})


const fetchQuestions=async()=>{
    try{
        setIsQuestionsLoading(true)
        setQuestionsError("")

        const token=localStorage.getItem("token")

        const params=new URLSearchParams()

        Object.entries(questionFilters).forEach(([key,value])=>{
            if(value){
                params.append(key,value)
            }
        })

        const response=await fetch(
            `http://localhost:5000/api/v1/questions?${params.toString()}`,
            {
                headers:{
                    Authorization:`Bearer ${token}`
                }
            }
        )

        const data=await response.json()

        if(!response.ok){
            throw new Error(data.message || "Failed to fetch questions")
        }

        setQuestions(data.questions)

    }catch(error){
        setQuestionsError(error.message)
    }finally{
        setIsQuestionsLoading(false)
    }
}

useEffect(()=>{
    if(activeSection==="Question Management"){
        fetchSubjects()
        fetchQuestions()
    }
},[activeSection])



const handleDeleteQuestion=async(questionId)=>{
    const confirmed=window.confirm(
        "Are you sure you want to deactivate this question?"
    )

    if(!confirmed){
        return
    }

    try{
        setUpdatingQuestionId(questionId)
        setQuestionsError("")
        setQuestionsMessage("")

        const token=localStorage.getItem("token")

        const response=await fetch(
            `http://localhost:5000/api/v1/questions/${questionId}`,
            {
                method:"DELETE",
                headers:{
                    Authorization:`Bearer ${token}`
                }
            }
        )

        const data=await response.json()

        if(!response.ok){
            throw new Error(data.message || "Failed to deactivate question")
        }

        setQuestions(prevQuestions=>
            prevQuestions.filter(question=>question._id!==questionId)
        )

        setQuestionsMessage(data.message)

    }catch(error){
        setQuestionsError(error.message)
    }finally{
        setUpdatingQuestionId("")
    }
}
const fetchExams=async()=>{
    try{
        setIsExamsLoading(true)
        setExamError("")

        const token=localStorage.getItem("token")

        const response=await fetch("http://localhost:5000/api/v1/exams",{
            headers:{
                Authorization:`Bearer ${token}`
            }
        })

        const data=await response.json()

        if(!response.ok){
            throw new Error(data.message || "Failed to fetch examinations")
        }

        setExams(data.exams)

    }catch(error){
        setExamError(error.message)
    }finally{
        setIsExamsLoading(false)
    }
}

const fetchExamQuestions=async(subjectId)=>{
    try{
        setExamQuestions([])

        if(!subjectId)return

        const token=localStorage.getItem("token")

        const response=await fetch(
            `http://localhost:5000/api/v1/questions?subject=${subjectId}`,
            {
                headers:{
                    Authorization:`Bearer ${token}`
                }
            }
        )

        const data=await response.json()

        if(!response.ok){
            throw new Error(data.message || "Failed to fetch questions")
        }

        setExamQuestions(data.questions)

    }catch(error){
        setExamError(error.message)
    }
}

useEffect(()=>{
    if(activeSection==="Examination Management"){
        fetchExams()
        fetchSubjects()
    }
},[activeSection])




const handlePublishExam=async(examId)=>{
    if(!window.confirm("Are you sure you want to publish this examination?")){
        return
    }

    try{
        setExamError("")
        setExamMessage("")

        const token=localStorage.getItem("token")

        const response=await fetch(
            `http://localhost:5000/api/v1/exams/${examId}/publish`,
            {
                method:"PATCH",
                headers:{
                    Authorization:`Bearer ${token}`
                }
            }
        )

        const data=await response.json()

        if(!response.ok){
            throw new Error(data.message || "Failed to publish examination")
        }

        setExamMessage(data.message)
        await fetchExams()

    }catch(error){
        setExamError(error.message)
    }
}


const handleDeactivateExam=async(examId)=>{
    if(!window.confirm("Are you sure you want to deactivate this examination?")){
        return
    }

    try{
        setExamError("")
        setExamMessage("")

        const token=localStorage.getItem("token")

        const response=await fetch(
            `http://localhost:5000/api/v1/exams/${examId}`,
            {
                method:"DELETE",
                headers:{
                    Authorization:`Bearer ${token}`
                }
            }
        )

        const data=await response.json()

        if(!response.ok){
            throw new Error(data.message || "Failed to deactivate examination")
        }

        setExamMessage(data.message)
        await fetchExams()

    }catch(error){
        setExamError(error.message)
    }
}


useEffect(()=>{
    if(activeSection==="Results Management"){
        fetchExams()
    }
},[activeSection])


const fetchExamResults=async(examId)=>{
    try{
        setSelectedResultExam(examId)
        setExamResults([])
        setResultsError("")
        setResultsMessage("")

        if(!examId)return

        setIsResultsLoading(true)

        const token=localStorage.getItem("token")

        const response=await fetch(
            `http://localhost:5000/api/v1/results/exam/${examId}`,
            {
                headers:{
                    Authorization:`Bearer ${token}`
                }
            }
        )

        const data=await response.json()

        if(!response.ok){
            throw new Error(data.message || "Failed to fetch results")
        }

        setExamResults(data.data.results)

    }catch(error){
        setResultsError(error.message)
    }finally{
        setIsResultsLoading(false)
    }
}


const handlePublishResult=async(resultId)=>{
    const confirmed=window.confirm(
        "Are you sure you want to publish this result?"
    )

    if(!confirmed)return

    try{
        setPublishingResultId(resultId)
        setResultsError("")
        setResultsMessage("")

        const token=localStorage.getItem("token")

        const response=await fetch(
            `http://localhost:5000/api/v1/results/${resultId}/publish`,
            {
                method:"POST",
                headers:{
                    Authorization:`Bearer ${token}`
                }
            }
        )

        const data=await response.json()

        if(!response.ok){
            throw new Error(data.message || "Failed to publish result")
        }

        setExamResults(prevResults=>
            prevResults.map(result=>
                result._id===resultId
                ? {
                    ...result,
                    isPublished:true,
                    publishedAt:data.data.result.publishedAt
                }
                : result
            )
        )

        setResultsMessage(data.message)

    }catch(error){
        setResultsError(error.message)
    }finally{
        setPublishingResultId("")
    }
}


const fetchProfile=async()=>{
    try{
        setIsProfileLoading(true)
        setProfileError("")

        const token=localStorage.getItem("token")

        const response=await fetch(
            "http://localhost:5000/api/v1/users/me",
            {
                headers:{
                    Authorization:`Bearer ${token}`
                }
            }
        )

        const data=await response.json()

        if(!response.ok){
            throw new Error(data.message || "Failed to fetch profile")
        }

        setProfile(data.user)
        setProfileName(data.user.name)

    }catch(error){
        setProfileError(error.message)
    }finally{
        setIsProfileLoading(false)
    }
}


const handleProfileUpdate=async(e)=>{
    e.preventDefault()

    try{
        setIsProfileSaving(true)
        setProfileError("")
        setProfileMessage("")

        if(!profileName.trim()){
            throw new Error("Please enter a valid name")
        }

        const token=localStorage.getItem("token")

        const response=await fetch(
            "http://localhost:5000/api/v1/users/me",
            {
                method:"PATCH",
                headers:{
                    "Content-Type":"application/json",
                    Authorization:`Bearer ${token}`
                },
                body:JSON.stringify({
                    name:profileName.trim()
                })
            }
        )

        const data=await response.json()

        if(!response.ok){
            throw new Error(data.message || "Failed to update profile")
        }

        setProfile(data.user)
        setProfileName(data.user.name)

        localStorage.setItem("user",JSON.stringify(data.user))

        setProfileMessage(data.message)

    }catch(error){
        setProfileError(error.message)
    }finally{
        setIsProfileSaving(false)
    }
}

useEffect(()=>{
    if(activeSection==="Profile"){
        fetchProfile()
    }
},[activeSection])

    return(
        <div className="min-h-screen bg-slate-50 flex">
            <aside className="w-64 bg-white border-r border-slate-200 p-6 flex flex-col">
                <h1 className="text-2xl font-bold text-blue-900 mb-10">
                    ExamForge
                </h1>

                <p className="text-xs font-semibold text-slate-400 uppercase mb-3">
                    Administration
                </p>

                <nav className="space-y-2">
                    {menuItems.map(item=>(
                        <button
                            key={item}
                            onClick={()=>setActiveSection(item)}
                            className={`w-full text-left px-4 py-3 rounded-lg transition ${
                                activeSection===item
                                ? "bg-blue-50 text-blue-700 font-semibold"
                                : "text-slate-600 hover:bg-slate-100"
                            }`}
                        >
                            {item}
                        </button>
                    ))}
                </nav>

                <div className="mt-auto">
                    <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-3 rounded-lg text-white bg-red-500 hover:bg-red-600"
                    >
                        Logout
                    </button>
                </div>
            </aside>

            <main className="flex-1 p-8 min-w-0">

                <header className="flex justify-between items-center mb-8">
                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">
                            {activeSection}
                        </h2>

                        <p className="text-slate-500 mt-1">
                            Manage and monitor your examination platform.
                        </p>
                    </div>

                    <div className="text-right">
                        <p className="font-semibold text-slate-800">
                            {user.name || "Administrator"}
                        </p>

                        <p className="text-sm text-slate-500">
                            Admin
                        </p>
                    </div>
                </header>

                
                {activeSection==="Overview" && (
                    <div className="bg-white p-8 rounded-xl border border-slate-200 shadow-sm">
                        <h3 className="text-xl font-semibold text-slate-800">
                            Welcome to ExamForge Admin
                        </h3>

                        <p className="text-slate-500 mt-2">
                            Use the sidebar to manage users, subjects, questions,
                            examinations and results.
                        </p>
                    </div>
                )}

                
                {activeSection==="User Management" && (
                    <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">

                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h3 className="text-xl font-semibold text-slate-800">
                                    Manage Users
                                </h3>

                                <p className="text-slate-500 mt-1">
                                    View and manage registered users.
                                </p>
                            </div>

                            <button
                                onClick={fetchUsers}
                                disabled={isUsersLoading}
                                className="px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                            >
                                {isUsersLoading ? "Loading..." : "Refresh"}
                            </button>
                        </div>

                        
                        {usersMessage && (
                            <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg">
                                {usersMessage}
                            </div>
                        )}

                        
                        {usersError && (
                            <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg">
                                {usersError}
                            </div>
                        )}

                        {isUsersLoading && users.length===0 ? (
                            <p className="text-center py-10 text-slate-500">
                                Loading users...
                            </p>
                        ):users.length===0 ? (
                            <p className="text-center py-10 text-slate-500">
                                No users found.
                            </p>
                        ):(
                            <div className="overflow-x-auto">
                                <table className="w-full text-left">

                                    <thead className="bg-slate-50 text-slate-600">
                                        <tr>
                                            <th className="px-4 py-4">Name</th>
                                            <th className="px-4 py-4">Email</th>
                                            <th className="px-4 py-4">Role</th>
                                            <th className="px-4 py-4">Status</th>
                                            <th className="px-4 py-4">Actions</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {users.map(item=>{
                                            const isCurrentUser=
                                                String(item._id)===currentUserId

                                            return(
                                                <tr
                                                    key={item._id}
                                                    className="border-b border-slate-100 hover:bg-slate-50"
                                                >
                                                    <td className="px-4 py-4 font-medium text-slate-800">
                                                        {item.name}
                                                        {isCurrentUser && (
                                                            <span className="ml-2 text-xs text-blue-600">
                                                                (You)
                                                            </span>
                                                        )}
                                                    </td>

                                                    <td className="px-4 py-4 text-slate-600">
                                                        {item.email}
                                                    </td>

                                                    <td className="px-4 py-4">
                                                        <select
                                                            value={item.role}
                                                            disabled={
                                                                isCurrentUser ||
                                                                updatingUserId===item._id
                                                            }
                                                            onChange={e=>
                                                                handleChangeRole(
                                                                    item._id,
                                                                    e.target.value
                                                                )
                                                            }
                                                            className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white disabled:bg-slate-100 disabled:cursor-not-allowed"
                                                        >
                                                            <option value="STUDENT">
                                                                STUDENT
                                                            </option>

                                                            <option value="INSTRUCTOR">
                                                                INSTRUCTOR
                                                            </option>

                                                            {item.role==="ADMIN" && (
                                                                <option value="ADMIN">
                                                                    ADMIN
                                                                </option>
                                                            )}
                                                        </select>
                                                    </td>

                                                    <td className="px-4 py-4">
                                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                            item.isActive
                                                            ? "bg-green-100 text-green-700"
                                                            : "bg-red-100 text-red-700"
                                                        }`}>
                                                            {item.isActive ? "Active" : "Inactive"}
                                                        </span>
                                                    </td>

                                                    <td className="px-4 py-4">
                                                        <button
                                                            disabled={
                                                                isCurrentUser ||
                                                                updatingUserId===item._id
                                                            }
                                                            onClick={()=>
                                                                handleToggleStatus(
                                                                    item._id,
                                                                    item.isActive
                                                                )
                                                            }
                                                            className={`px-3 py-2 rounded-lg text-sm font-medium text-white disabled:opacity-50 disabled:cursor-not-allowed ${
                                                                item.isActive
                                                                ? "bg-red-500 hover:bg-red-600"
                                                                : "bg-green-600 hover:bg-green-700"
                                                            }`}
                                                        >
                                                            {updatingUserId===item._id
                                                                ? "Updating..."
                                                                : item.isActive
                                                                ? "Deactivate"
                                                                : "Activate"
                                                            }
                                                        </button>
                                                    </td>
                                                </tr>
                                            )
                                        })}
                                    </tbody>

                                </table>
                            </div>
                        )}

                    </div>
                )}

                
{activeSection==="Subject Management" && (
    <div className="space-y-6">

        
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">

            <h3 className="text-xl font-semibold text-slate-800 mb-5">
                {editingSubjectId ? "Edit Subject" : "Create New Subject"}
            </h3>

            <form onSubmit={handleSubjectSubmit} className="space-y-4">

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                        Subject Name
                    </label>

                    <input
                        type="text"
                        value={subjectForm.name}
                        onChange={e=>setSubjectForm({
                            ...subjectForm,
                            name:e.target.value
                        })}
                        placeholder="Enter subject name"
                        required
                        className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                        Description
                    </label>

                    <textarea
                        value={subjectForm.description}
                        onChange={e=>setSubjectForm({
                            ...subjectForm,
                            description:e.target.value
                        })}
                        placeholder="Enter subject description"
                        rows="3"
                        className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                </div>

                <div className="flex gap-3">

                    <button
                        type="submit"
                        disabled={isSubjectSaving}
                        className="px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                    >
                        {isSubjectSaving
                            ? "Saving..."
                            : editingSubjectId
                            ? "Update Subject"
                            : "Create Subject"
                        }
                    </button>

                    {editingSubjectId && (
                        <button
                            type="button"
                            onClick={handleCancelEdit}
                            className="px-5 py-3 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
                        >
                            Cancel
                        </button>
                    )}

                </div>

            </form>
        </div>

       
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">

            <div className="flex justify-between items-center mb-6">

                <div>
                    <h3 className="text-xl font-semibold text-slate-800">
                        Manage Subjects
                    </h3>

                    <p className="text-slate-500 mt-1">
                        View and manage examination subjects.
                    </p>
                </div>

                <button
                    onClick={fetchSubjects}
                    disabled={isSubjectsLoading}
                    className="px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                    {isSubjectsLoading ? "Loading..." : "Refresh"}
                </button>

            </div>

            
            {subjectsMessage && (
                <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg">
                    {subjectsMessage}
                </div>
            )}

            
            {subjectsError && (
                <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg">
                    {subjectsError}
                </div>
            )}

            {isSubjectsLoading && subjects.length===0 ? (
                <p className="text-center py-10 text-slate-500">
                    Loading subjects...
                </p>
            ):subjects.length===0 ? (
                <p className="text-center py-10 text-slate-500">
                    No subjects found. Create your first subject.
                </p>
            ):(
                <div className="overflow-x-auto">

                    <table className="w-full text-left">

                        <thead className="bg-slate-50 text-slate-600">
                            <tr>
                                <th className="px-4 py-4">Subject Name</th>
                                <th className="px-4 py-4">Description</th>
                                <th className="px-4 py-4">Created By</th>
                                <th className="px-4 py-4">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
    {subjects.map(subject=>(
        <tr
            key={subject._id}
            className="border-b border-slate-100 hover:bg-slate-50"
        >
            <td className="px-4 py-4 font-medium text-slate-800">
                {subject.name}
            </td>

            <td className="px-4 py-4 text-slate-600">
                {subject.description || "No description"}
            </td>

            <td className="px-4 py-4 text-slate-600">
                {subject.createdBy?.name || "Unknown"}
            </td>

            <td className="px-4 py-4">
                <div className="flex gap-2">
                    <button
                        onClick={()=>handleEditSubject(subject)}
                        className="px-3 py-2 rounded-lg text-sm font-medium text-white bg-blue-500 hover:bg-blue-600"
                    >
                        Edit
                    </button>

                    <button
                        disabled={updatingSubjectId===subject._id}
                        onClick={()=>
                            handleToggleSubjectStatus(
                                subject._id,
                                subject.isActive
                            )
                        }
                        className={`px-3 py-2 rounded-lg text-sm font-medium text-white disabled:opacity-50 ${
                            subject.isActive
                            ? "bg-red-500 hover:bg-red-600"
                            : "bg-green-600 hover:bg-green-700"
                        }`}
                    >
                        {updatingSubjectId===subject._id
                            ? "Updating..."
                            : subject.isActive
                            ? "Deactivate"
                            : "Activate"
                        }
                    </button>
                </div>
            </td>
        </tr>
    ))}
</tbody>

                    </table>

                </div>
            )}

        </div>

    </div>
)}
    
{activeSection==="Question Management" && (
    <div className="space-y-6">

        


        
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">

            <div className="flex justify-between items-center mb-6">
                <div>
                    <h3 className="text-xl font-semibold text-slate-800">
                        Manage Questions
                    </h3>

                    <p className="text-slate-500 mt-1">
                        View, search and manage examination questions.
                    </p>
                </div>

                <button
                    onClick={fetchQuestions}
                    disabled={isQuestionsLoading}
                    className="px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                    {isQuestionsLoading ? "Loading..." : "Refresh"}
                </button>
            </div>

            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-5">

                <input
                    type="text"
                    value={questionFilters.search}
                    onChange={e=>setQuestionFilters({
                        ...questionFilters,
                        search:e.target.value
                    })}
                    placeholder="Search questions..."
                    className="border border-slate-300 rounded-lg px-4 py-3"
                />

                <select
                    value={questionFilters.subject}
                    onChange={e=>setQuestionFilters({
                        ...questionFilters,
                        subject:e.target.value
                    })}
                    className="border border-slate-300 rounded-lg px-4 py-3 bg-white"
                >
                    <option value="">All Subjects</option>

                    {subjects.filter(subject=>subject.isActive).map(subject=>(
                        <option key={subject._id} value={subject._id}>
                            {subject.name}
                        </option>
                    ))}
                </select>

                <select
                    value={questionFilters.type}
                    onChange={e=>setQuestionFilters({
                        ...questionFilters,
                        type:e.target.value
                    })}
                    className="border border-slate-300 rounded-lg px-4 py-3 bg-white"
                >
                    <option value="">All Types</option>
                    <option value="MCQ">MCQ</option>
                    <option value="MULTI_SELECT">Multiple Select</option>
                    <option value="TRUE_FALSE">True / False</option>
                    <option value="DESCRIPTIVE">Descriptive</option>
                </select>

                <select
                    value={questionFilters.difficulty}
                    onChange={e=>setQuestionFilters({
                        ...questionFilters,
                        difficulty:e.target.value
                    })}
                    className="border border-slate-300 rounded-lg px-4 py-3 bg-white"
                >
                    <option value="">All Difficulties</option>
                    <option value="EASY">Easy</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HARD">Hard</option>
                </select>

            </div>

            <div className="flex gap-3 mb-5">

                <button
                    onClick={fetchQuestions}
                    className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
                >
                    Apply Filters
                </button>

                <button
                    onClick={()=>{
                        setQuestionFilters({
                            search:"",
                            subject:"",
                            type:"",
                            difficulty:""
                        })
                        setTimeout(fetchQuestions,0)
                    }}
                    className="px-5 py-2 bg-slate-200 text-slate-700 rounded-lg hover:bg-slate-300"
                >
                    Clear Filters
                </button>

            </div>

           
            {questionsMessage && (
                <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg">
                    {questionsMessage}
                </div>
            )}

            {questionsError && (
                <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg">
                    {questionsError}
                </div>
            )}

            
            {isQuestionsLoading && questions.length===0 ? (
                <p className="text-center py-10 text-slate-500">
                    Loading questions...
                </p>
            ):questions.length===0 ? (
                <p className="text-center py-10 text-slate-500">
                    No questions found.
                </p>
            ):(
                <div className="overflow-x-auto">

                    <table className="w-full text-left">

                        <thead className="bg-slate-50 text-slate-600">
                            <tr>
                                <th className="px-4 py-4">Question</th>
                                <th className="px-4 py-4">Subject</th>
                                <th className="px-4 py-4">Type</th>
                                <th className="px-4 py-4">Difficulty</th>
                                <th className="px-4 py-4">Marks</th>
                                <th className="px-4 py-4">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {questions.map(question=>(
                                <tr
                                    key={question._id}
                                    className="border-b border-slate-100 hover:bg-slate-50"
                                >

                                    <td className="px-4 py-4 font-medium text-slate-800 max-w-md">
                                        {question.questionText}
                                    </td>

                                    <td className="px-4 py-4 text-slate-600">
                                        {question.subject?.name || "Unknown"}
                                    </td>

                                    <td className="px-4 py-4 text-slate-600">
                                        {question.type}
                                    </td>

                                    <td className="px-4 py-4">
                                        <span className="px-3 py-1 rounded-full text-xs bg-blue-50 text-blue-700">
                                            {question.difficulty}
                                        </span>
                                    </td>

                                    <td className="px-4 py-4 text-slate-600">
                                        {question.marks}
                                    </td>

                                    <td className="px-4 py-4">
                                        <div className="flex gap-2">

                                            

                                            <button
                                                disabled={updatingQuestionId===question._id}
                                                onClick={()=>handleDeleteQuestion(question._id)}
                                                className="px-3 py-2 rounded-lg text-sm font-medium text-white bg-red-500 hover:bg-red-600 disabled:opacity-50"
                                            >
                                                {updatingQuestionId===question._id
                                                    ? "Updating..."
                                                    : "Deactivate"
                                                }
                                            </button>

                                        </div>
                                    </td>

                                </tr>
                            ))}
                        </tbody>

                    </table>

                </div>
            )}

        </div>

    </div>
)}


{activeSection==="Examination Management" && (
    <div className="space-y-6">
   
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">

            <div className="flex justify-between items-center mb-6">

                <div>
                    <h3 className="text-xl font-semibold text-slate-800">
                        Manage Examinations
                    </h3>

                    <p className="text-slate-500 mt-1">
                        View and manage your examinations.
                    </p>
                </div>

                <button
                    onClick={fetchExams}
                    disabled={isExamsLoading}
                    className="px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                    {isExamsLoading ? "Loading..." : "Refresh"}
                </button>

            </div>

            {examMessage && (
                <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg">
                    {examMessage}
                </div>
            )}

            {examError && (
                <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg">
                    {examError}
                </div>
            )}

            {isExamsLoading && exams.length===0 ? (
                <p className="text-center py-10 text-slate-500">
                    Loading examinations...
                </p>
            ):exams.length===0 ? (
                <p className="text-center py-10 text-slate-500">
                    No examinations found.
                </p>
            ):(
                <div className="overflow-x-auto">

                    <table className="w-full text-left">

                        <thead className="bg-slate-50 text-slate-600">
                            <tr>
                                <th className="px-4 py-4">Title</th>
                                <th className="px-4 py-4">Subject</th>
                                <th className="px-4 py-4">Questions</th>
                                <th className="px-4 py-4">Duration</th>
                                <th className="px-4 py-4">Status</th>
                                <th className="px-4 py-4">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {exams.filter(exam=>exam.isActive).map(exam=>(
                                <tr
                                    key={exam._id}
                                    className="border-b border-slate-100 hover:bg-slate-50"
                                >

                                    <td className="px-4 py-4 font-medium text-slate-800">
                                        {exam.title}
                                    </td>

                                    <td className="px-4 py-4 text-slate-600">
                                        {exam.subject?.name || "Unknown"}
                                    </td>

                                    <td className="px-4 py-4 text-slate-600">
                                        {exam.questions?.length || 0}
                                    </td>

                                    <td className="px-4 py-4 text-slate-600">
                                        {exam.duration} min
                                    </td>

                                    <td className="px-4 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                            exam.status==="PUBLISHED"
                                            ? "bg-green-100 text-green-700"
                                            : "bg-yellow-100 text-yellow-700"
                                        }`}>
                                            {exam.status}
                                        </span>
                                    </td>

                                    <td className="px-4 py-4">
                                        <div className="flex gap-2">

                                    

                                            {exam.status==="DRAFT" && (
                                                <button
                                                    onClick={()=>handlePublishExam(exam._id)}
                                                    className="px-3 py-2 rounded-lg text-sm text-white bg-green-600 hover:bg-green-700"
                                                >
                                                    Publish
                                                </button>
                                            )}

                                            <button
                                                onClick={()=>handleDeactivateExam(exam._id)}
                                                className="px-3 py-2 rounded-lg text-sm text-white bg-red-500 hover:bg-red-600"
                                            >
                                                Deactivate
                                            </button>

                                        </div>
                                    </td>

                                </tr>
                            ))}
                        </tbody>

                    </table>

                </div>
            )}

        </div>

    </div>
)}

        
{activeSection==="Results Management" && (
    <div className="space-y-6">

        
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">

            <h3 className="text-xl font-semibold text-slate-800 mb-2">
                Examination Results
            </h3>

            <p className="text-slate-500 mb-5">
                Select an examination to view and publish student results.
            </p>

            <div className="flex flex-col md:flex-row gap-3">

                <select
                    value={selectedResultExam}
                    onChange={e=>fetchExamResults(e.target.value)}
                    className="flex-1 border border-slate-300 rounded-lg px-4 py-3 bg-white"
                >
                    <option value="">Select Examination</option>

                    {exams.filter(exam=>exam.isActive).map(exam=>(
                        <option key={exam._id} value={exam._id}>
                            {exam.title}
                        </option>
                    ))}

                </select>

                <button
                    onClick={()=>fetchExamResults(selectedResultExam)}
                    disabled={!selectedResultExam || isResultsLoading}
                    className="px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                    {isResultsLoading ? "Loading..." : "Refresh Results"}
                </button>

            </div>

        </div>

       
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">

            <div className="flex justify-between items-center mb-6">

                <div>
                    <h3 className="text-xl font-semibold text-slate-800">
                        Manage Results
                    </h3>

                    <p className="text-slate-500 mt-1">
                        View student performance and publish examination results.
                    </p>
                </div>

                {selectedResultExam && (
                    <span className="px-3 py-2 bg-blue-50 text-blue-700 rounded-lg text-sm font-medium">
                        {examResults.length} Results
                    </span>
                )}

            </div>

            
            {resultsMessage && (
                <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg">
                    {resultsMessage}
                </div>
            )}

            
            {resultsError && (
                <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg">
                    {resultsError}
                </div>
            )}

            {!selectedResultExam ? (
                <p className="text-center py-10 text-slate-500">
                    Select an examination to view its results.
                </p>
            ):isResultsLoading ? (
                <p className="text-center py-10 text-slate-500">
                    Loading results...
                </p>
            ):examResults.length===0 ? (
                <p className="text-center py-10 text-slate-500">
                    No results available for this examination yet.
                </p>
            ):(
                <div className="overflow-x-auto">

                    <table className="w-full text-left">

                        <thead className="bg-slate-50 text-slate-600">
                            <tr>
                                <th className="px-4 py-4">Student</th>
                                <th className="px-4 py-4">Email</th>
                                <th className="px-4 py-4">Obtained Marks</th>
                                <th className="px-4 py-4">Total Marks</th>
                                <th className="px-4 py-4">Result</th>
                                <th className="px-4 py-4">Publication</th>
                                <th className="px-4 py-4">Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {examResults.map(result=>(
                                <tr
                                    key={result._id}
                                    className="border-b border-slate-100 hover:bg-slate-50"
                                >

                                    <td className="px-4 py-4 font-medium text-slate-800">
                                        {result.student?.name || "Unknown"}
                                    </td>

                                    <td className="px-4 py-4 text-slate-600">
                                        {result.student?.email || "Unknown"}
                                    </td>

                                    <td className="px-4 py-4 text-slate-700 font-medium">
                                        {result.obtainedMarks}
                                    </td>

                                    <td className="px-4 py-4 text-slate-600">
                                        {result.totalMarks}
                                    </td>

                                    <td className="px-4 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                            result.result==="PASS"
                                            ? "bg-green-100 text-green-700"
                                            : "bg-red-100 text-red-700"
                                        }`}>
                                            {result.result}
                                        </span>
                                    </td>

                                    <td className="px-4 py-4">
                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                            result.isPublished
                                            ? "bg-green-100 text-green-700"
                                            : "bg-yellow-100 text-yellow-700"
                                        }`}>
                                            {result.isPublished ? "Published" : "Pending"}
                                        </span>
                                    </td>

                                    <td className="px-4 py-4">

                                        {result.isPublished ? (
                                            <span className="text-sm text-slate-400">
                                                Published
                                            </span>
                                        ):(
                                            <button
                                                disabled={publishingResultId===result._id}
                                                onClick={()=>
                                                    handlePublishResult(result._id)
                                                }
                                                className="px-3 py-2 rounded-lg text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                                            >
                                                {publishingResultId===result._id
                                                    ? "Publishing..."
                                                    : "Publish"
                                                }
                                            </button>
                                        )}

                                    </td>

                                </tr>
                            ))}
                        </tbody>

                    </table>

                </div>
            )}

        </div>

    </div>
)}
                
              
{activeSection==="Profile" && (
    <div className="space-y-6">

        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">

            <div className="mb-6">
                <h3 className="text-xl font-semibold text-slate-800">
                    My Profile
                </h3>

                <p className="text-slate-500 mt-1">
                    View and manage your administrator account details.
                </p>
            </div>

            {profileError && (
                <div className="mb-4 p-3 bg-red-50 text-red-600 rounded-lg">
                    {profileError}
                </div>
            )}

            {profileMessage && (
                <div className="mb-4 p-3 bg-green-50 text-green-700 rounded-lg">
                    {profileMessage}
                </div>
            )}

            {isProfileLoading ? (
                <p className="text-center py-10 text-slate-500">
                    Loading profile...
                </p>
            ):(
                <form onSubmit={handleProfileUpdate} className="space-y-5">

                    
                    <div className="flex items-center gap-4 mb-6">

                        <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center text-2xl font-bold text-blue-700">
                            {profile.name?.charAt(0).toUpperCase()}
                        </div>

                        <div>
                            <h4 className="font-semibold text-slate-800 text-lg">
                                {profile.name}
                            </h4>

                            <p className="text-sm text-slate-500">
                                Administrator
                            </p>
                        </div>

                    </div>

                  
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Full Name
                        </label>

                        <input
                            type="text"
                            value={profileName}
                            onChange={e=>setProfileName(e.target.value)}
                            required
                            placeholder="Enter your name"
                            className="w-full border border-slate-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                   
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Email Address
                        </label>

                        <input
                            type="email"
                            value={profile.email}
                            readOnly
                            className="w-full border border-slate-200 rounded-lg px-4 py-3 bg-slate-100 text-slate-500 cursor-not-allowed"
                        />

                        <p className="text-xs text-slate-400 mt-2">
                            Email address cannot be changed.
                        </p>
                    </div>

                   
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            Account Role
                        </label>

                        <input
                            type="text"
                            value={profile.role}
                            readOnly
                            className="w-full border border-slate-200 rounded-lg px-4 py-3 bg-slate-100 text-slate-500 cursor-not-allowed"
                        />
                    </div>

                   
                    <div>
                        <button
                            type="submit"
                            disabled={isProfileSaving || profileName.trim()===profile.name}
                            className="px-5 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isProfileSaving ? "Saving..." : "Update Profile"}
                        </button>
                    </div>

                </form>
            )}

        </div>

    </div>
)}

            </main>
        </div>
    )
}

export default AdminDashboard