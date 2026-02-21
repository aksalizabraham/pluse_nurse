let tasks = [];
let patients = [];
let priorityPatients = [];
let currentUser = null;
let filteredTasks = [];
let currentFilter = 'all';

// Task type colors mapping
const taskTypeColors = {
    'Medication': '#3498db',      // Blue
    'IV Change': '#9b59b6',       // Purple
    'Physiotherapy': '#f39c12',   // Orange
    'Vitals Check': '#1abc9c',    // Teal
    'Blood Test': '#e74c3c',      // Red
    'Wound Care': '#95a5a6'       // Gray
};

// LOGIN FUNCTIONALITY
function handleLogin(event) {
    event.preventDefault();
    
    let username = document.getElementById("username").value;
    let password = document.getElementById("password").value;
    let loginError = document.getElementById("loginError");

    console.log("Login attempt:", username, password);

    // Simple validation (in real app, this would be server-side)
    if(username === "staff" && password === "1234") {
        currentUser = username;
        loginError.style.display = "none";
        
        console.log("Login successful!");
        
        // Hide login section and show dashboard using classes
        document.getElementById("loginSection").classList.remove("active");
        document.getElementById("dashboard").classList.add("active");
        
        setTimeout(() => {
            document.getElementById("mainSection").style.display = "block";
            // Hide nav tabs initially
            document.querySelector(".nav-tabs").style.display = "none";
        }, 100);
    }
    else {
        console.log("Login failed - invalid credentials");
        loginError.innerHTML = "❌ Invalid username or password";
        loginError.style.display = "block";
    }
}

function handleLogout() {
    currentUser = null;
    
    // Clear form
    document.getElementById("username").value = "";
    document.getElementById("password").value = "";
    document.getElementById("loginError").style.display = "none";
    
    console.log("Logging out...");
    
    // Show login section and hide dashboard using classes
    document.getElementById("loginSection").classList.add("active");
    document.getElementById("dashboard").classList.remove("active");
    document.getElementById("mainSection").style.display = "none";
    
    console.log("Logged out successfully");
}

function openModule(module) {
    // Hide main section and show clinical tools
    document.getElementById("mainSection").style.display = "none";
    
    // Show nav tabs and sections
    document.querySelector(".nav-tabs").style.display = "flex";
    
    if(module === "dashboard") {
        showSection('dashboard');
    }
    else if(module === "patients") {
        showSection('patients');
    }
    else if(module === "scheduler") {
        showSection('task');
    }
    else if(module === "dosage") {
        showSection('dose');
    }
    else if(module === "priority") {
        showSection('priority');
    }
}

function backToMainDashboard() {
    // Show main section and hide clinical tools
    document.getElementById("mainSection").style.display = "block";
    document.querySelector(".nav-tabs").style.display = "none";
    
    // Hide all content sections
    document.getElementById("doseSection").classList.remove("active");
    document.getElementById("taskSection").classList.remove("active");
    document.getElementById("prioritySection").classList.remove("active");
}

function calculateDose(){
    let weight = document.getElementById("weight").value;
    let resultBox = document.getElementById("result");
    
    if(!weight || weight <= 0) {
        resultBox.innerHTML = "⚠️ Please enter a valid weight";
        resultBox.className = '';
        return;
    }

    let dose = weight * 15;

    if(dose > 4000){
        resultBox.innerHTML = "⚠️ UNSAFE DOSE - " + dose + " mg exceeds maximum safe limit (4000 mg)";
        resultBox.className = 'unsafe';
    }
    else{
        resultBox.innerHTML = "✅ Safe Dose: " + dose + " mg";
        resultBox.className = 'safe';
    }
}

function addTask(){
    let patient = document.getElementById("taskPatient").value;
    let type = document.getElementById("taskType").value;
    let newTime = document.getElementById("taskTime").value;
    let conflictMsg = document.getElementById("conflictMsg");

    if(!patient || !type || !newTime) {
        conflictMsg.innerHTML = "⚠️ Please fill all fields";
        conflictMsg.className = 'conflict';
        return;
    }

    // Create task object
    let taskObj = {
        id: tasks.length + 1,
        patient: patient,
        type: type,
        time: newTime,
        completed: false,
        createdDate: new Date().toLocaleTimeString(),
        isOverdue: false
    };

    // Check if task already exists
    let exists = tasks.some(t => t.patient === patient && t.type === type && t.time === newTime);
    
    if(exists) {
        conflictMsg.innerHTML = "⚠️ Task Conflict Detected - This task already exists!";
        conflictMsg.className = 'conflict';
    }
    else{
        tasks.push(taskObj);
        
        conflictMsg.innerHTML = "✅ Task Added for " + patient;
        conflictMsg.className = 'success';
        
        // Clear inputs
        document.getElementById("taskPatient").value = '';
        document.getElementById("taskTime").value = '';
        
        // Refresh display
        currentFilter = 'all';
        updateTaskDisplay();
        updateKPIs();
    }
}

function updateTaskDisplay(){
    let taskList = document.getElementById("taskList");
    
    // Filter tasks based on current filter
    if(currentFilter === 'all') {
        filteredTasks = tasks;
    } else if(currentFilter === 'pending') {
        filteredTasks = tasks.filter(t => !t.completed && !t.isOverdue);
    } else if(currentFilter === 'completed') {
        filteredTasks = tasks.filter(t => t.completed);
    } else if(currentFilter === 'overdue') {
        filteredTasks = tasks.filter(t => t.isOverdue && !t.completed);
    }
    
    if(filteredTasks.length === 0) {
        taskList.innerHTML = '<li style="text-align: center; color: #7f8c8d; padding: 20px;">No ' + currentFilter + ' tasks</li>';
        return;
    }

    let listHTML = '';
    for(let i = 0; i < filteredTasks.length; i++) {
        let task = filteredTasks[i];
        let statusClass = task.completed ? 'completed' : (task.isOverdue ? 'overdue' : 'pending');
        let bgColor = taskTypeColors[task.type] || '#667eea';
        
        listHTML += `
            <li class="task-item ${statusClass}" style="border-left-color: ${bgColor};">
                <div class="task-main">
                    <strong>${task.patient}</strong> - ${task.type} @ ${task.time}
                </div>
                <div class="task-actions">
                    <button class="task-btn edit-btn" onclick="editTask(${task.id})">✏️ Edit</button>
                    <button class="task-btn delete-btn" onclick="deleteTask(${task.id})">🗑️ Delete</button>
                    <button class="task-btn complete-btn" onclick="toggleTaskCompletion(${task.id})">${task.completed ? '↩️ Undo' : '✅ Done'}</button>
                </div>
            </li>
        `;
    }
    
    taskList.innerHTML = listHTML;
}

function filterTasks(filter){
    currentFilter = filter;
    
    // Update button styles
    document.querySelectorAll(".filter-btn").forEach(btn => {
        btn.classList.remove("active");
    });
    event.target.classList.add("active");
    
    updateTaskDisplay();
}

function searchTask(){
    let searchTerm = document.getElementById("taskSearch").value.toLowerCase();
    
    if(!searchTerm) {
        updateTaskDisplay();
        return;
    }
    
    filteredTasks = tasks.filter(t => {
        let matchFilter = true;
        if(currentFilter === 'pending') matchFilter = !t.completed && !t.isOverdue;
        else if(currentFilter === 'completed') matchFilter = t.completed;
        else if(currentFilter === 'overdue') matchFilter = t.isOverdue && !t.completed;
        
        return t.patient.toLowerCase().includes(searchTerm) && matchFilter;
    });
    
    let taskList = document.getElementById("taskList");
    if(filteredTasks.length === 0) {
        taskList.innerHTML = '<li style="text-align: center; color: #7f8c8d; padding: 20px;">No matching tasks found</li>';
        return;
    }

    let listHTML = '';
    for(let i = 0; i < filteredTasks.length; i++) {
        let task = filteredTasks[i];
        let statusClass = task.completed ? 'completed' : (task.isOverdue ? 'overdue' : 'pending');
        let bgColor = taskTypeColors[task.type] || '#667eea';
        
        listHTML += `
            <li class="task-item ${statusClass}" style="border-left-color: ${bgColor};">
                <div class="task-main">
                    <strong>${task.patient}</strong> - ${task.type} @ ${task.time}
                </div>
                <div class="task-actions">
                    <button class="task-btn edit-btn" onclick="editTask(${task.id})">✏️ Edit</button>
                    <button class="task-btn delete-btn" onclick="deleteTask(${task.id})">🗑️ Delete</button>
                    <button class="task-btn complete-btn" onclick="toggleTaskCompletion(${task.id})">${task.completed ? '↩️ Undo' : '✅ Done'}</button>
                </div>
            </li>
        `;
    }
    
    taskList.innerHTML = listHTML;
}

function editTask(taskId){
    let task = tasks.find(t => t.id === taskId);
    if(!task) return;
    
    let newTime = prompt("Edit task time:", task.time);
    if(!newTime) return;
    
    task.time = newTime;
    updateTaskDisplay();
    updateKPIs();
}

function deleteTask(taskId){
    if(confirm("Are you sure you want to delete this task?")) {
        tasks = tasks.filter(t => t.id !== taskId);
        updateTaskDisplay();
        updateKPIs();
    }
}

function toggleTaskCompletion(taskId){
    let task = tasks.find(t => t.id === taskId);
    if(task) {
        task.completed = !task.completed;
        updateTaskDisplay();
        updateKPIs();
    }
}

function viewPatientTasks(){
    let selectedPatient = document.getElementById("patientTaskFilter").value;
    
    if(!selectedPatient) {
        updateTaskDisplay();
        return;
    }
    
    filteredTasks = tasks.filter(t => t.patient === selectedPatient);
    
    let taskList = document.getElementById("taskList");
    if(filteredTasks.length === 0) {
        taskList.innerHTML = '<li style="text-align: center; color: #7f8c8d; padding: 20px;">No tasks for ' + selectedPatient + '</li>';
        return;
    }

    let listHTML = '';
    for(let i = 0; i < filteredTasks.length; i++) {
        let task = filteredTasks[i];
        let statusClass = task.completed ? 'completed' : (task.isOverdue ? 'overdue' : 'pending');
        let bgColor = taskTypeColors[task.type] || '#667eea';
        
        listHTML += `
            <li class="task-item ${statusClass}" style="border-left-color: ${bgColor};">
                <div class="task-main">
                    <strong>${task.patient}</strong> - ${task.type} @ ${task.time}
                </div>
                <div class="task-actions">
                    <button class="task-btn edit-btn" onclick="editTask(${task.id})">✏️ Edit</button>
                    <button class="task-btn delete-btn" onclick="deleteTask(${task.id})">🗑️ Delete</button>
                    <button class="task-btn complete-btn" onclick="toggleTaskCompletion(${task.id})">${task.completed ? '↩️ Undo' : '✅ Done'}</button>
                </div>
            </li>
        `;
    }
    
    taskList.innerHTML = listHTML;
}

function markDone(element) {
    element.classList.toggle('completed');
    updateKPIs();
}

function calculatePriority(){
    let age = document.getElementById("age").value;
    let pain = document.getElementById("pain").value;
    let priorityBox = document.getElementById("priorityResult");

    if(!age || !pain || age <= 0 || pain < 1 || pain > 10) {
        priorityBox.innerHTML = "⚠️ Please enter valid age and pain score (1-10)";
        priorityBox.className = '';
        return;
    }

    let score = 0;
    if(age > 60){
        score += 3;
    }

    if(pain > 7){
        score += 4;
    }

    if(score >= 5){
        priorityBox.innerHTML = "🔴 HIGH PRIORITY PATIENT - Score: " + score + "/7 - Immediate Attention Required";
        priorityBox.className = 'high';
        
        // Add to priority patients list
        let patientName = prompt("Enter patient name for high priority:");
        if(patientName && !priorityPatients.includes(patientName)) {
            priorityPatients.push(patientName);
            updatePriorityQueueDisplay();
        }
    }
    else{
        priorityBox.innerHTML = "🟢 NORMAL PRIORITY PATIENT - Score: " + score + "/7 - Standard Care Protocol";
        priorityBox.className = 'normal';
    }
}

function updatePriorityQueueDisplay(){
    let priorityList = document.getElementById("priorityQueueList");
    if(!priorityList) return;
    
    if(priorityPatients.length === 0) {
        priorityList.innerHTML = '<div style="text-align: center; color: #7f8c8d; padding: 20px;">No high priority patients</div>';
        return;
    }
    
    let html = '';
    for(let i = 0; i < priorityPatients.length; i++) {
        html += `
            <div class="priority-patient">
                <div class="priority-rank">#${i + 1}</div>
                <div class="priority-name">${priorityPatients[i]}</div>
                <button onclick="removePriorityPatient(${i})" class="priority-remove">✕</button>
            </div>
        `;
    }
    priorityList.innerHTML = html;
}

function removePriorityPatient(index){
    priorityPatients.splice(index, 1);
    updatePriorityQueueDisplay();
}

function showSection(section){
    // Hide all sections
    document.getElementById("dashboardSection").classList.remove("active");
    document.getElementById("doseSection").classList.remove("active");
    document.getElementById("taskSection").classList.remove("active");
    document.getElementById("prioritySection").classList.remove("active");
    document.getElementById("patientSection").classList.remove("active");

    // Remove active class from all buttons
    document.querySelectorAll(".nav-tabs button").forEach(btn => {
        btn.classList.remove("active");
    });

    // Show selected section
    if(section == "dashboard"){
        document.getElementById("dashboardSection").classList.add("active");
    }
    else if(section == "dose"){
        document.getElementById("doseSection").classList.add("active");
    }
    else if(section == "task"){
        document.getElementById("taskSection").classList.add("active");
    }
    else if(section == "priority"){
        document.getElementById("prioritySection").classList.add("active");
    }
    else if(section == "patients"){
        document.getElementById("patientSection").classList.add("active");
    }

    // Set active button (but not the back button)
    if(event && event.target && event.target !== document.querySelector(".nav-tabs button.nav-btn")) {
        event.target.classList.add("active");
    }
}

// Initialize with dose section
// showSection('dose');

// Function to update KPI values
function updateKPIs() {
    let totalTasks = tasks.length;
    let completedTasks = tasks.filter(t => t.completed).length;
    let pendingTasks = tasks.filter(t => !t.completed && !t.isOverdue).length;
    let overdueTasks = tasks.filter(t => t.isOverdue && !t.completed).length;
    let completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    // Update KPI card values
    if(document.getElementById("totalTasks")) document.getElementById("totalTasks").textContent = patients.length;
    if(document.getElementById("pendingTasks")) document.getElementById("pendingTasks").textContent = pendingTasks;
    if(document.getElementById("completedTasks")) document.getElementById("completedTasks").textContent = completedTasks;
    if(document.getElementById("overdueTasks")) document.getElementById("overdueTasks").textContent = overdueTasks;
    if(document.getElementById("completionRate")) document.getElementById("completionRate").textContent = completionRate + "%";
    if(document.getElementById("highPriorityPatients")) document.getElementById("highPriorityPatients").textContent = priorityPatients.length;
}

// Download Report Function
function downloadReport(){
    let reportContent = "=== HOSPITAL CLINICAL TASK OPTIMIZER REPORT ===\n";
    reportContent += "Generated: " + new Date().toLocaleString() + "\n";
    reportContent += "User: " + currentUser + "\n\n";
    
    // Patients Section
    reportContent += "=== REGISTERED PATIENTS ===\n";
    reportContent += "Total Patients: " + patients.length + "\n\n";
    for(let i = 0; i < patients.length; i++) {
        let p = patients[i];
        reportContent += `Patient #${i+1}: ${p.name}\n`;
        reportContent += `  Age: ${p.age} | Gender: ${p.gender} | Ward: ${p.ward}\n`;
        reportContent += `  Diagnosis: ${p.diagnosis}\n`;
        reportContent += `  Registered: ${p.registeredDate}\n\n`;
    }
    
    // Tasks Section
    reportContent += "=== SCHEDULED TASKS ===\n";
    reportContent += "Total Tasks: " + tasks.length + "\n\n";
    for(let i = 0; i < tasks.length; i++) {
        let t = tasks[i];
        reportContent += `Task #${i+1}: ${t.patient}\n`;
        reportContent += `  Type: ${t.type} | Time: ${t.time}\n`;
        reportContent += `  Status: ${t.completed ? 'COMPLETED' : (t.isOverdue ? 'OVERDUE' : 'PENDING')}\n`;
        reportContent += `  Created: ${t.createdDate}\n\n`;
    }
    
    // Summary Section
    reportContent += "=== SUMMARY ===\n";
    let completedCount = tasks.filter(t => t.completed).length;
    let pendingCount = tasks.filter(t => !t.completed && !t.isOverdue).length;
    let overdueCount = tasks.filter(t => t.isOverdue && !t.completed).length;
    
    reportContent += `Completed Tasks: ${completedCount}\n`;
    reportContent += `Pending Tasks: ${pendingCount}\n`;
    reportContent += `Overdue Tasks: ${overdueCount}\n`;
    reportContent += `Completion Rate: ${completedCount > 0 ? Math.round((completedCount / tasks.length) * 100) : 0}%\n`;
    reportContent += `High Priority Patients: ${priorityPatients.length}\n`;
    
    // Create download
    let blob = new Blob([reportContent], { type: 'text/plain' });
    let url = window.URL.createObjectURL(blob);
    let a = document.createElement('a');
    a.href = url;
    a.download = 'Clinical_Report_' + new Date().toISOString().split('T')[0] + '.txt';
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
}

// PATIENT REGISTRATION FUNCTIONS
function registerPatient(){
    let patientName = document.getElementById("patientName").value;
    let patientAge = document.getElementById("patientAge").value;
    let patientGender = document.getElementById("patientGender").value;
    let patientWard = document.getElementById("patientWard").value;
    let patientDiagnosis = document.getElementById("patientDiagnosis").value;
    let registrationMsg = document.getElementById("registrationMsg");

    if(!patientName || !patientAge || !patientGender || !patientWard || !patientDiagnosis) {
        registrationMsg.innerHTML = "⚠️ Please fill all patient details";
        registrationMsg.className = 'error';
        return;
    }

    // Create patient object
    let patientObj = {
        id: patients.length + 1,
        name: patientName,
        age: patientAge,
        gender: patientGender,
        ward: patientWard,
        diagnosis: patientDiagnosis,
        registeredDate: new Date().toLocaleDateString()
    };

    // Add to patients array
    patients.push(patientObj);
    
    // Show success message
    registrationMsg.innerHTML = "✅ Patient " + patientName + " registered successfully!";
    registrationMsg.className = 'success';

    // Clear form
    document.getElementById("patientName").value = '';
    document.getElementById("patientAge").value = '';
    document.getElementById("patientGender").value = '';
    document.getElementById("patientWard").value = '';
    document.getElementById("patientDiagnosis").value = '';

    // Update patient list display
    updatePatientList();
    
    // Update patient dropdown in scheduler
    updatePatientDropdown();
    
    // Update KPI
    document.getElementById("totalTasks").textContent = patients.length;
}

function updatePatientDropdown(){
    let patientDropdown = document.getElementById("taskPatient");
    
    // Clear existing options except the default one
    patientDropdown.innerHTML = '<option value="">-- Select a patient --</option>';
    
    // Add all registered patients to the dropdown
    for(let i = 0; i < patients.length; i++) {
        let option = document.createElement("option");
        option.value = patients[i].name;
        option.textContent = patients[i].name + " (Ward: " + patients[i].ward + ")";
        patientDropdown.appendChild(option);
    }
}

function updatePatientList(){
    let patientListContainer = document.getElementById("patientListContainer");
    
    if(patients.length === 0) {
        patientListContainer.innerHTML = '<div style="text-align: center; color: #7f8c8d; padding: 20px;">No patients registered yet</div>';
        return;
    }

    let listHTML = '';
    for(let i = 0; i < patients.length; i++) {
        listHTML += `
            <div class="patient-card">
                <div class="patient-header">
                    <div class="patient-name">${patients[i].name}</div>
                    <div class="patient-badge">Ward: ${patients[i].ward}</div>
                </div>
                <div class="patient-info">
                    <span>Age: ${patients[i].age}</span> | <span>Gender: ${patients[i].gender}</span> | <span>Diagnosis: ${patients[i].diagnosis}</span>
                </div>
            </div>
        `;
    }
    
    patientListContainer.innerHTML = listHTML;
}


function checkOverdue(){

let currentTime=new Date().toTimeString().slice(0,5);

let list=document.getElementById("taskList").getElementsByTagName("li");

for(let i=0;i<list.length;i++){

let taskTime=list[i].innerText.split(" - ")[2];

if(taskTime<currentTime){

list[i].style.color="red";

}

}

}
function markDone(task){

task.style.color="green";
task.style.textDecoration="line-through";

}