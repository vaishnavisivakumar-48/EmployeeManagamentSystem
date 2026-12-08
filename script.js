
const DEMO_EMAIL = "admin@gmail.com";
const DEMO_PASSWORD = "Admin@123";
const STORAGE_KEY = "employeeUsers";

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    if (sessionStorage.getItem("loggedIn") === "true") {
        window.location.replace("dashboard.html");
    }

    const password = document.getElementById("password");
    const togglePassword = document.getElementById("togglePassword");

    togglePassword.addEventListener("click", function () {
        if (password.type === "password") {
            password.type = "text";
            togglePassword.textContent = "Hide";
        } else {
            password.type = "password";
            togglePassword.textContent = "Show";
        }
    });

    loginForm.addEventListener("submit", function (event) {
        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const enteredPassword = password.value;
        const error = document.getElementById("loginError");

        if (email === DEMO_EMAIL && enteredPassword === DEMO_PASSWORD) {
            sessionStorage.setItem("loggedIn", "true");
            sessionStorage.setItem("userEmail", email);
            window.location.href = "dashboard.html";
        } else {
            error.textContent = "Invalid email or password.";
        }
    });
}

const content = document.getElementById("content");

if (content) {
    if (sessionStorage.getItem("loggedIn") !== "true") {
        window.location.replace("index.html");
    } else {
        initializeDashboard();
    }
}

function initializeDashboard() {
    const loggedInEmail = document.getElementById("loggedInEmail");
    loggedInEmail.textContent = sessionStorage.getItem("userEmail");

    const menuItems = document.querySelectorAll(".menu-item");
    const modal = document.getElementById("userModal");
    const userForm = document.getElementById("userForm");

    let users = loadUsers();
    let editingId = null;
    let currentPage = 1;
    let sortAscending = true;
    let notificationTimer;

    function loadUsers() {
        try {
            const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
            return Array.isArray(data) ? data : [];
        } catch (error) {
            return [];
        }
    }

    function saveUsers() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
    }

    function showNotification(message) {
        const notification = document.getElementById("notification");
        notification.textContent = message;
        notification.style.display = "block";

        clearTimeout(notificationTimer);

        notificationTimer = setTimeout(function () {
            notification.style.display = "none";
        }, 2500);
    }

    function updateDashboard() {
        const total = document.getElementById("totalUsers");

        if (!total) return;

        total.textContent = users.length;

        document.getElementById("activeUsers").textContent =
            users.filter(user => user.status === "Active").length;

        document.getElementById("inactiveUsers").textContent =
            users.filter(user => user.status === "Inactive").length;

        document.getElementById("totalAdmins").textContent =
            users.filter(user => user.role === "Admin").length;
    }

    function navigateTo(page) {
        menuItems.forEach(item => {
            item.classList.toggle("active", item.dataset.page === page);
        });

        const titles = {
            dashboard: "Dashboard",
            users: "User Management",
            profile: "Profile",
            settings: "Settings"
        };

        document.getElementById("pageTitle").textContent = titles[page];

        if (page === "dashboard") showDashboardPage();
        if (page === "users") showUserManagement();
        if (page === "profile") showProfile();
        if (page === "settings") showSettings();
    }

    menuItems.forEach(item => {
        item.addEventListener("click", function () {
            navigateTo(item.dataset.page);
        });
    });

    function showDashboardPage() {
        content.innerHTML = `
            <h1>Welcome to Dashboard!</h1>
            <p style="margin:15px 0 25px">Employee Management System</p>

            <div class="cards">
                <div class="card">
                    <h3>Total Users</h3>
                    <p class="stat" id="totalUsers">0</p>
                </div>

                <div class="card">
                    <h3>Active Users</h3>
                    <p class="stat" id="activeUsers">0</p>
                </div>

                <div class="card">
                    <h3>Inactive Users</h3>
                    <p class="stat" id="inactiveUsers">0</p>
                </div>

                <div class="card">
                    <h3>Total Administrators</h3>
                    <p class="stat" id="totalAdmins">0</p>
                </div>
            </div>
        `;

        updateDashboard();
    }

    function showUserManagement() {
        content.innerHTML = `
            <div class="user-toolbar">
                <h1>User Management</h1>
                <button class="btn" id="addUser">+ Add User</button>
            </div>

            <div class="filters">
                <input type="text" id="search" placeholder="Search by name or email">

                <select id="filterRole">
                    <option value="">All Roles</option>
                    <option value="Admin">Admin</option>
                    <option value="Manager">Manager</option>
                    <option value="Employee">Employee</option>
                </select>

                <select id="filterStatus">
                    <option value="">All Status</option>
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                </select>

                <button class="cancel-btn" id="clearFilters">Clear Filters</button>
                <button class="cancel-btn" id="sortName">Sort: A-Z</button>
                <button class="btn" id="exportCSV">Export CSV</button>
            </div>

            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>S.No</th>
                            <th>Name</th>
                            <th>Email</th>
                            <th>Mobile Number</th>
                            <th>Role</th>
                            <th>Status</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody id="userTable"></tbody>
                </table>
            </div>

            <div class="pagination">
                <span id="pageInfo"></span>
                <div>
                    <button id="previousPage">Previous</button>
                    <span id="pageNumber"></span>
                    <button id="nextPage">Next</button>
                </div>
            </div>
        `;

        document.getElementById("addUser").addEventListener("click", openAddModal);

        document.getElementById("search").addEventListener("input", function () {
            currentPage = 1;
            renderUsers();
        });

        document.getElementById("filterRole").addEventListener("change", function () {
            currentPage = 1;
            renderUsers();
        });

        document.getElementById("filterStatus").addEventListener("change", function () {
            currentPage = 1;
            renderUsers();
        });

        document.getElementById("clearFilters").addEventListener("click", function () {
            document.getElementById("search").value = "";
            document.getElementById("filterRole").value = "";
            document.getElementById("filterStatus").value = "";
            currentPage = 1;
            renderUsers();
        });

        document.getElementById("sortName").addEventListener("click", function () {
            sortAscending = !sortAscending;
            this.textContent = sortAscending ? "Sort: A-Z" : "Sort: Z-A";
            currentPage = 1;
            renderUsers();
        });

        document.getElementById("exportCSV").addEventListener("click", exportCSV);

        document.getElementById("previousPage").addEventListener("click", function () {
            if (currentPage > 1) {
                currentPage--;
                renderUsers();
            }
        });

        document.getElementById("nextPage").addEventListener("click", function () {
            const totalPages = Math.ceil(getFilteredUsers().length / 5);

            if (currentPage < totalPages) {
                currentPage++;
                renderUsers();
            }
        });

        renderUsers();
    }

    function getFilteredUsers() {
        const search = document.getElementById("search").value.toLowerCase().trim();
        const role = document.getElementById("filterRole").value;
        const status = document.getElementById("filterStatus").value;

        let filtered = users.filter(user => {
            const matchesSearch =
                user.name.toLowerCase().includes(search) ||
                user.email.toLowerCase().includes(search);

            const matchesRole = role === "" || user.role === role;
            const matchesStatus = status === "" || user.status === status;

            return matchesSearch && matchesRole && matchesStatus;
        });

        filtered.sort((a, b) => {
            const result = a.name.localeCompare(b.name);
            return sortAscending ? result : -result;
        });

        return filtered;
    }

    function renderUsers() {
        const filtered = getFilteredUsers();
        const table = document.getElementById("userTable");
        const totalPages = Math.ceil(filtered.length / 5);

        if (currentPage > totalPages && totalPages > 0) {
            currentPage = totalPages;
        }

        const start = (currentPage - 1) * 5;
        const pageUsers = filtered.slice(start, start + 5);

        if (pageUsers.length === 0) {
            table.innerHTML = `
                <tr>
                    <td colspan="7" class="empty-row">No records found</td>
                </tr>
            `;
        } else {
            table.innerHTML = pageUsers.map((user, index) => `
                <tr>
                    <td>${start + index + 1}</td>
                    <td>${escapeHTML(user.name)}</td>
                    <td>${escapeHTML(user.email)}</td>
                    <td>${escapeHTML(user.mobile)}</td>
                    <td>${escapeHTML(user.role)}</td>
                    <td class="${user.status === "Active" ? "status-active" : "status-inactive"}">
                        ${escapeHTML(user.status)}
                    </td>
                    <td>
                        <button class="edit-btn" data-id="${user.id}">Edit</button>
                        <button class="delete-btn" data-id="${user.id}">Delete</button>
                    </td>
                </tr>
            `).join("");
        }

        table.querySelectorAll(".edit-btn").forEach(button => {
            button.addEventListener("click", function () {
                openEditModal(this.dataset.id);
            });
        });

        table.querySelectorAll(".delete-btn").forEach(button => {
            button.addEventListener("click", function () {
                deleteUser(this.dataset.id);
            });
        });

        document.getElementById("pageInfo").textContent =
            `Showing ${filtered.length === 0 ? 0 : start + 1} to ${Math.min(start + 5, filtered.length)} of ${filtered.length} records`;

        document.getElementById("pageNumber").textContent =
            `Page ${totalPages === 0 ? 0 : currentPage} of ${totalPages}`;

        document.getElementById("previousPage").disabled = currentPage === 1;
        document.getElementById("nextPage").disabled =
            currentPage >= totalPages || totalPages === 0;
    }

    function openAddModal() {
        editingId = null;
        userForm.reset();
        clearErrors();

        document.getElementById("modalTitle").textContent = "Add User";
        modal.classList.add("open");
    }

    function openEditModal(id) {
        const user = users.find(user => user.id === id);

        if (!user) return;

        editingId = id;
        clearErrors();

        document.getElementById("modalTitle").textContent = "Edit User";
        document.getElementById("name").value = user.name;
        document.getElementById("userEmail").value = user.email;
        document.getElementById("mobile").value = user.mobile;
        document.getElementById("role").value = user.role;
        document.getElementById("status").value = user.status;

        modal.classList.add("open");
    }

    function closeModal() {
        modal.classList.remove("open");
        userForm.reset();
        clearErrors();
        editingId = null;
    }

    document.getElementById("cancelModal").addEventListener("click", closeModal);

    modal.addEventListener("click", function (event) {
        if (event.target === modal) {
            closeModal();
        }
    });

    function clearErrors() {
        document.querySelectorAll("#userForm small").forEach(element => {
            element.textContent = "";
        });
    }

    userForm.addEventListener("submit", function (event) {
        event.preventDefault();
        clearErrors();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("userEmail").value.trim().toLowerCase();
        const mobile = document.getElementById("mobile").value.trim();
        const role = document.getElementById("role").value;
        const status = document.getElementById("status").value;

        let valid = true;

        if (name.length < 2) {
            document.getElementById("nameError").textContent = "Enter a valid name.";
            valid = false;
        }

        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {
            document.getElementById("emailError").textContent = "Enter a valid email.";
            valid = false;
        }

        const duplicate = users.some(user =>
            user.email.toLowerCase() === email && user.id !== editingId
        );

        if (duplicate) {
            document.getElementById("emailError").textContent = "Email already exists.";
            valid = false;
        }

        if (!/^\d{10}$/.test(mobile)) {
            document.getElementById("mobileError").textContent = "Enter a valid 10-digit mobile number.";
            valid = false;
        }

        if (!role) {
            document.getElementById("roleError").textContent = "Please select a role.";
            valid = false;
        }

        if (!status) {
            document.getElementById("statusError").textContent = "Please select a status.";
            valid = false;
        }

        if (!valid) return;

        const userData = {
            name,
            email,
            mobile,
            role,
            status
        };

        if (editingId) {
            const index = users.findIndex(user => user.id === editingId);

            if (index === -1) return;

            users[index] = {
                ...users[index],
                ...userData
            };

            showNotification("User updated successfully!");
        } else {
            users.push({
                id: Date.now().toString() + Math.random().toString(16).slice(2),
                ...userData
            });

            showNotification("User added successfully!");
        }

        saveUsers();
        closeModal();
        renderUsers();
        updateDashboard();
    });

    function deleteUser(id) {
        const user = users.find(user => user.id === id);

        if (!user) return;

        const confirmDelete = confirm("Are you sure you want to delete " + user.name + "?");

        if (confirmDelete) {
            users = users.filter(user => user.id !== id);

            saveUsers();
            renderUsers();
            updateDashboard();

            showNotification("User deleted successfully!");
        }
    }

    function exportCSV() {
        const filtered = getFilteredUsers();

        if (filtered.length === 0) {
            showNotification("No records available to export.");
            return;
        }

        const headers = [
            "S.No",
            "Name",
            "Email",
            "Mobile Number",
            "Role",
            "Status"
        ];

        const rows = filtered.map((user, index) => [
            index + 1,
            user.name,
            user.email,
            user.mobile,
            user.role,
            user.status
        ]);

        function escapeCSV(value) {
            let text = String(value ?? "");

            if (/^[\s]*[=+\-@]/.test(text)) {
                text = "'" + text;
            }

            return '"' + text.replace(/"/g, '""') + '"';
        }

        const csv = [headers, ...rows]
            .map(row => row.map(escapeCSV).join(","))
            .join("\r\n");

        const blob = new Blob(["\uFEFF" + csv], {
            type: "text/csv;charset=utf-8;"
        });

        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");

        link.href = url;
        link.download = "employee-users.csv";

        document.body.appendChild(link);
        link.click();
        link.remove();

        URL.revokeObjectURL(url);

        showNotification("CSV exported successfully!");
    }

    function showProfile() {
        const email = sessionStorage.getItem("userEmail");

        content.innerHTML = `
            <h1>My Profile</h1>

            <div class="card info-card">
                <h2>Administrator Details</h2>
                <p><strong>Email:</strong> ${escapeHTML(email)}</p>
                <p><strong>Role:</strong> Administrator</p>
                <p><strong>Status:</strong> Active</p>
            </div>
        `;
    }

    function showSettings() {
        content.innerHTML = `
            <h1>Settings</h1>

            <div class="card info-card">
                <h2>Application Settings</h2>
                <p>Application: Employee Management System</p>
                <p>Storage: Browser Local Storage</p>
                <p>Records per page: 5</p>
                <p>CSV Export: Enabled</p>
            </div>
        `;
    }

    document.getElementById("logout").addEventListener("click", function () {
        sessionStorage.removeItem("loggedIn");
        sessionStorage.removeItem("userEmail");
        window.location.replace("index.html");
    });

    navigateTo("dashboard");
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

window.addEventListener("pageshow", function () {
    if (
        document.getElementById("content") &&
        sessionStorage.getItem("loggedIn") !== "true"
    ) {
        window.location.replace("index.html");
    }
});
