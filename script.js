
document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {
        const togglePassword = document.getElementById("togglePassword");
        const passwordInput = document.getElementById("password");

        togglePassword.addEventListener("click", function () {
            if (passwordInput.type === "password") {
                passwordInput.type = "text";
                togglePassword.textContent = "Hide";
            } else {
                passwordInput.type = "password";
                togglePassword.textContent = "Show";
            }
        });

        loginForm.addEventListener("submit", function (event) {
            event.preventDefault();

            const email = document.getElementById("email").value.trim();
            const password = passwordInput.value;
            const error = document.getElementById("loginError");

            if (email === "admin@gmail.com" && password === "Admin@123") {
                sessionStorage.setItem("loggedIn", "true");
                sessionStorage.setItem("loggedInEmail", email);
                window.location.href = "dashboard.html";
            } else {
                error.textContent = "Invalid email or password.";
            }
        });
    }

    const content = document.getElementById("content");

    if (content) {
        if (sessionStorage.getItem("loggedIn") !== "true") {
            window.location.href = "index.html";
            return;
        }

        initializeDashboard();
    }

});

function initializeDashboard() {

    let users = loadUsers();
    let editingId = null;
    let currentPage = 1;
    let sortAscending = true;
    const recordsPerPage = 5;

    const content = document.getElementById("content");
    const modal = document.getElementById("userModal");
    const userForm = document.getElementById("userForm");

    document.getElementById("loggedInUser").textContent =
        sessionStorage.getItem("loggedInEmail") || "Admin";

    function loadUsers() {
        try {
            return JSON.parse(localStorage.getItem("employeeUsers")) || [];
        } catch (error) {
            return [];
        }
    }

    function saveUsers() {
        localStorage.setItem("employeeUsers", JSON.stringify(users));
    }

    function showNotification(message) {
        const notification = document.getElementById("notification");

        notification.textContent = message;
        notification.classList.add("show");

        setTimeout(function () {
            notification.classList.remove("show");
        }, 2500);
    }

    function updateDashboard() {
        const total = users.length;
        const active = users.filter(user => user.status === "Active").length;
        const inactive = total - active;

        const totalElement = document.getElementById("totalUsers");
        const activeElement = document.getElementById("activeUsers");
        const inactiveElement = document.getElementById("inactiveUsers");

        if (totalElement) totalElement.textContent = total;
        if (activeElement) activeElement.textContent = active;
        if (inactiveElement) inactiveElement.textContent = inactive;
    }

    function showDashboard() {
        content.innerHTML = `
            <div class="page-heading">
                <h2>Dashboard</h2>
            </div>

            <div class="stats-container">
                <div class="stat-card">
                    <h3>Total Employees</h3>
                    <p id="totalUsers">0</p>
                </div>

                <div class="stat-card">
                    <h3>Active Employees</h3>
                    <p id="activeUsers">0</p>
                </div>

                <div class="stat-card">
                    <h3>Inactive Employees</h3>
                    <p id="inactiveUsers">0</p>
                </div>
            </div>

            <div class="table-container">
                <h3>Welcome to Employee Management System</h3>
                <p>Manage employees, view their details and monitor their status from this dashboard.</p>
            </div>
        `;

        updateDashboard();
    }

    function showUserManagement() {
        content.innerHTML = `
            <div class="page-heading">
                <h2>User Management</h2>
                <button class="btn" id="addUserBtn">+ Add User</button>
            </div>

            <div class="table-container">

                <div class="toolbar">
                    <input type="text" id="searchInput" placeholder="Search by name or email">

                    <select id="statusFilter">
                        <option value="All">All Status</option>
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                    </select>

                    <select id="roleFilter">
                        <option value="All">All Roles</option>
                        <option value="Admin">Admin</option>
                        <option value="Manager">Manager</option>
                        <option value="Employee">Employee</option>
                        <option value="Intern">Intern</option>
                    </select>

                    <button class="btn" id="sortBtn">Sort A-Z</button>
                    <button class="btn" id="exportBtn">Export CSV</button>
                    <button class="btn" id="clearFilterBtn">Clear Filter</button?
                </div>

                <table>
                    <thead>
                        <tr>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Mobile</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>

                    <tbody id="userTableBody"></tbody>
                </table>

                <div class="pagination">
                    <span id="pageInfo"></span>

                    <div>
                        <button id="prevBtn">Previous</button>
                        <button id="nextBtn">Next</button>
                    </div>
                </div>

            </div>
        `;

        document.getElementById("addUserBtn").addEventListener("click", openAddModal);

        document.getElementById("searchInput").addEventListener("input", function () {
            currentPage = 1;
            renderUsers();
        });

        document.getElementById("statusFilter").addEventListener("change", function () {
            currentPage = 1;
            renderUsers();
        });

        document.getElementById("roleFilter").addEventListener("change", function () {
            currentPage = 1;
            renderUsers();
        });

        document.getElementById("sortBtn").addEventListener("click", function () {
            sortAscending = !sortAscending;
            this.textContent = sortAscending ? "Sort A-Z" : "Sort Z-A";
            renderUsers();
        });

        document.getElementById("exportBtn").addEventListener("click", exportCSV);
         document.getElementById("searchInput").value = "";
         document.getElementById("statusFilter").value = "All";
         document.getElementById("roleFilter").value = "All";

    renderUsers();

    showNotification("All filters cleared.");
});

        document.getElementById("prevBtn").addEventListener("click", function () {
            if (currentPage > 1) {
                currentPage--;
                renderUsers();
            }
        });

        document.getElementById("nextBtn").addEventListener("click", function () {
            currentPage++;
            renderUsers();
        });

        renderUsers();
    }

    function renderUsers() {
        const tableBody = document.getElementById("userTableBody");

        if (!tableBody) return;

        const search = document.getElementById("searchInput").value.toLowerCase();
        const status = document.getElementById("statusFilter").value;
        const role = document.getElementById("roleFilter").value;

        let filteredUsers = users.filter(function (user) {
            const matchesSearch =
                user.name.toLowerCase().includes(search) ||
                user.email.toLowerCase().includes(search) ||
                user.mobile.includes(search);
            const matchesStatus = status === "All" || user.status === status;
            const matchesRole = role === "All" || user.role === role;

            return matchesSearch && matchesStatus && matchesRole;
        });

        filteredUsers.sort(function (a, b) {
            return sortAscending
                ? a.name.localeCompare(b.name)
                : b.name.localeCompare(a.name);
        });

        const totalPages = Math.max(1, Math.ceil(filteredUsers.length / recordsPerPage));

        if (currentPage > totalPages) {
            currentPage = totalPages;
        }

        const start = (currentPage - 1) * recordsPerPage;
        const pageUsers = filteredUsers.slice(start, start + recordsPerPage);

        if (pageUsers.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="6" class="empty-message">No employees found.</td>
                </tr>
            `;
        } else {
            tableBody.innerHTML = pageUsers.map(function (user) {
                return `
                    <tr>
                        <td>${escapeHTML(user.name)}</td>
                        <td>${escapeHTML(user.email)}</td>
                        <td>${escapeHTML(user.mobile)}</td>
                        <td>${escapeHTML(user.role)}</td>
                        <td class="${user.status === "Active" ? "status-active" : "status-inactive"}">
                            ${escapeHTML(user.status)}
                        </td>
                        <td>
                            <button class="action-btn edit-btn" data-action="edit" data-id="${user.id}">Edit</button>
                            <button class="action-btn delete-btn" data-action="delete" data-id="${user.id}">Delete</button>
                        </td>
                    </tr>
                `;
            }).join("");
        }

        tableBody.querySelectorAll("button[data-action]").forEach(function (button) {
            button.addEventListener("click", function () {
                const id = this.dataset.id;

                if (this.dataset.action === "edit") {
                    editUser(id);
                } else {
                    deleteUser(id);
                }
            });
        });

        document.getElementById("pageInfo").textContent =
            `Page ${currentPage} of ${totalPages} | Total: ${filteredUsers.length} employees`;

        document.getElementById("prevBtn").disabled = currentPage === 1;
        document.getElementById("nextBtn").disabled = currentPage === totalPages;
    }

    function escapeHTML(value) {
        return String(value).replace(/[&<>"']/g, function (character) {
            return {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            }[character];
        });
    }

    function openAddModal() {
        editingId = null;
        userForm.reset();

        document.getElementById("editUserId").value = "";
        document.getElementById("modalTitle").textContent = "Add User";
        document.getElementById("formError").textContent = "";

        modal.classList.add("show");
    }

    function editUser(id) {
        const user = users.find(user => String(user.id) === String(id));

        if (!user) return;

        editingId = user.id;

        document.getElementById("name").value = user.name;
        document.getElementById("userEmail").value = user.email;
        document.getElementById("mobile").value = user.mobile;
        document.getElementById("role").value = user.role;
        document.getElementById("status").value = user.status;

        document.getElementById("editUserId").value = user.id;
        document.getElementById("modalTitle").textContent = "Edit User";
        document.getElementById("formError").textContent = "";

        modal.classList.add("show");
    }

    function deleteUser(id) {
        const confirmed = confirm("Are you sure you want to delete this employee?");

        if (!confirmed) return;

        users = users.filter(user => String(user.id) !== String(id));

        saveUsers();
        showUserManagement();
        updateDashboard();

        showNotification("Employee deleted successfully.");
    }

    function closeModal() {
        modal.classList.remove("show");
        userForm.reset();
        editingId = null;
        document.getElementById("editUserId").value = "";
        document.getElementById("formError").textContent = "";
    }

    userForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("userEmail").value.trim().toLowerCase();
        const mobile = document.getElementById("mobile").value.trim();
        const role = document.getElementById("role").value;
        const status = document.getElementById("status").value;
        const error = document.getElementById("formError");

        error.textContent = "";

        if (!name || !email || !mobile || !role || !status) {
            error.textContent = "Please fill in all the fields.";
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            error.textContent = "Please enter a valid email address.";
            return;
        }

        if (!/^\d{10}$/.test(mobile)) {
            error.textContent = "Mobile number must contain exactly 10 digits.";
            return;
        }

        const duplicateEmail = users.some(function (user) {
            return user.email.toLowerCase() === email &&
                String(user.id) !== String(editingId);
        });

        if (duplicateEmail) {
            error.textContent = "This email address is already registered.";
            return;
        }

        if (editingId !== null) {
            users = users.map(function (user) {
                if (String(user.id) === String(editingId)) {
                    return {
                        ...user,
                        name,
                        email,
                        mobile,
                        role,
                        status
                    };
                }

                return user;
            });

            showNotification("Employee updated successfully.");
        } else {
            const newUser = {
                id: Date.now().toString(),
                name,
                email,
                mobile,
                role,
                status
            };

            users.push(newUser);

            showNotification("Employee added successfully.");
        }

        saveUsers();
        closeModal();
        currentPage = 1;
        showUserManagement();
        updateDashboard();
    });

    function exportCSV() {
        const headers = ["Name", "Email", "Mobile", "Role", "Status"];

        const rows = users.map(function (user) {
            return [
                user.name,
                user.email,
                user.mobile,
                user.role,
                user.status
            ];
        });

        function csvValue(value) {
            return '"' + String(value).replace(/"/g, '""') + '"';
        }

        const csvContent = [
            headers.map(csvValue).join(","),
            ...rows.map(row => row.map(csvValue).join(","))
        ].join("\n");

        const blob = new Blob([csvContent], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "employee-list.csv";
        link.click();

        URL.revokeObjectURL(url);

        showNotification("CSV exported successfully.");
    }

    function showProfile() {
        const email = sessionStorage.getItem("loggedInEmail") || "Admin";

        content.innerHTML = `
            <div class="page-heading">
                <h2>Profile</h2>
            </div>

            <div class="info-card">
                <h3>Administrator Profile</h3>
                <p><strong>Email:</strong> ${escapeHTML(email)}</p>
                <p><strong>Role:</strong> Administrator</p>
                <p><strong>Account Status:</strong> Active</p>
            </div>
        `;
    }

    function showSettings() {
        content.innerHTML = `
            <div class="page-heading">
                <h2>Settings</h2>
            </div>

            <div class="info-card">
                <h3>Application Settings</h3>
                <p>Employee Management System</p>
                <p>Version: 1.0</p>
                <p>Storage: Browser Local Storage</p>
                <button class="btn" id="clearDataBtn">Clear All Employee Data</button>
            </div>
        `;

        document.getElementById("clearDataBtn").addEventListener("click", function () {
            const confirmed = confirm("Are you sure you want to delete all employee records?");

            if (!confirmed) return;

            users = [];
            saveUsers();
            showSettings();
            updateDashboard();
            showNotification("All employee data cleared.");
        });
    }

    document.querySelectorAll(".nav-btn[data-page]").forEach(function (button) {
        button.addEventListener("click", function () {
            document.querySelectorAll(".nav-btn").forEach(function (nav) {
                nav.classList.remove("active");
            });

            this.classList.add("active");

            const page = this.dataset.page;

            if (page === "dashboard") {
                showDashboard();
            } else if (page === "users") {
                showUserManagement();
            } else if (page === "profile") {
                showProfile();
            } else if (page === "settings") {
                showSettings();
            }
        });
    });

    document.getElementById("logoutBtn").addEventListener("click", function () {
        sessionStorage.removeItem("loggedIn");
        sessionStorage.removeItem("loggedInEmail");
        window.location.href = "index.html";
    });

    document.getElementById("closeModal").addEventListener("click", closeModal);
    document.getElementById("cancelBtn").addEventListener("click", closeModal);

    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    showDashboard();
}
