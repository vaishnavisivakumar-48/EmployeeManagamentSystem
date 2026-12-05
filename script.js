


const demoEmail = "admin@gmail.com";
const demoPassword = "Admin@123";

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    
    if (sessionStorage.getItem("loggedIn") === "true") {
        window.location.replace("dashboard.html");
    }

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const error = document.getElementById("loginError");

        if (email === demoEmail && password === demoPassword) {

            sessionStorage.setItem("loggedIn", "true");
            sessionStorage.setItem("userEmail", email);

            window.location.href = "dashboard.html";

        } else {

            error.textContent = "Invalid email or password!";

        }

    });

}





if (window.location.pathname.endsWith("dashboard.html")) {

    if (sessionStorage.getItem("loggedIn") !== "true") {

        window.location.replace("index.html");

    } else {

    
        document.getElementById("userEmail").textContent =
            sessionStorage.getItem("userEmail");

    }

    window.addEventListener("pageshow", function() {

        if (sessionStorage.getItem("loggedIn") !== "true") {
            window.location.replace("index.html");
        }

    });

}




if (document.getElementById("userForm")) {

    let users = JSON.parse(localStorage.getItem("users")) || [];

    let editIndex = null;

    const modal = document.getElementById("userModal");
    const userForm = document.getElementById("userForm");
    const content = document.getElementById("content");


    

    function saveUsers() {

        localStorage.setItem("users", JSON.stringify(users));

    }




    function updateDashboard() {

        document.getElementById("totalUsers").textContent =
            users.length;

        document.getElementById("activeUsers").textContent =
            users.filter(user => user.status === "Active").length;

        document.getElementById("inactiveUsers").textContent =
            users.filter(user => user.status === "Inactive").length;

        document.getElementById("totalAdmins").textContent =
            users.filter(user => user.role === "Admin").length;

    }

    updateDashboard();


  

    function showNotification(message) {

        const notification = document.getElementById("notification");

        notification.textContent = message;
        notification.style.display = "block";

        setTimeout(function() {
            notification.style.display = "none";
        }, 2500);

    }


   

    function clearErrors() {

        document.querySelectorAll(".error").forEach(function(error) {
            error.textContent = "";
        });

    }


   

    function openAddModal() {

        editIndex = null;

        userForm.reset();
        clearErrors();

        document.getElementById("modalTitle").textContent = "Add User";

        modal.style.display = "flex";

    }


    

    function showUserManagement() {

        content.innerHTML = `

            <div class="user-header">

                <h2>User Management</h2>

                <button class="primary-btn" id="addUser">
                    + Add User
                </button>

            </div>

            <div class="filters">

                <input type="text" id="searchUser"
                       placeholder="Search by name or email">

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

                <button id="clearFilters">Clear Filter</button>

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

        `;



        document.getElementById("addUser").addEventListener("click", openAddModal);


      

        document.getElementById("searchUser").addEventListener("input", renderUsers);



        document.getElementById("filterRole").addEventListener("change", renderUsers);

        document.getElementById("filterStatus").addEventListener("change", renderUsers);


    

        document.getElementById("clearFilters").addEventListener("click", function() {

            document.getElementById("searchUser").value = "";
            document.getElementById("filterRole").value = "";
            document.getElementById("filterStatus").value = "";

            renderUsers();

        });


        renderUsers();

    }



    function renderUsers() {

        const table = document.getElementById("userTable");

        if (!table) return;

        const search = document.getElementById("searchUser").value.toLowerCase();

        const role = document.getElementById("filterRole").value;

        const status = document.getElementById("filterStatus").value;


       

        const filteredUsers = users.filter(function(user) {

            const matchesSearch =
                user.name.toLowerCase().includes(search) ||
                user.email.toLowerCase().includes(search);

            const matchesRole = !role || user.role === role;

            const matchesStatus = !status || user.status === status;

            return matchesSearch && matchesRole && matchesStatus;

        });


        table.innerHTML = "";


        if (filteredUsers.length === 0) {

            table.innerHTML = `
                <tr>
                    <td colspan="7">No records found</td>
                </tr>
            `;

            return;

        }


        filteredUsers.forEach(function(user, index) {

            const originalIndex = users.indexOf(user);

            const row = document.createElement("tr");

            row.innerHTML = `

                <td>${index + 1}</td>

                <td>${escapeHTML(user.name)}</td>

                <td>${escapeHTML(user.email)}</td>

                <td>${escapeHTML(user.mobile)}</td>

                <td>${escapeHTML(user.role)}</td>

                <td class="${user.status === "Active" ? "active-status" : "inactive-status"}">
                    ${escapeHTML(user.status)}
                </td>

                <td>
                    <button class="edit-btn" data-index="${originalIndex}">
                        Edit
                    </button>

                    <button class="delete-btn" data-index="${originalIndex}">
                        Delete
                    </button>
                </td>

            `;

            table.appendChild(row);

        });


        

        document.querySelectorAll(".edit-btn").forEach(function(button) {

            button.addEventListener("click", function() {

                editUser(Number(button.dataset.index));

            });

        });



        document.querySelectorAll(".delete-btn").forEach(function(button) {

            button.addEventListener("click", function() {

                deleteUser(Number(button.dataset.index));

            });

        });

    }


    
    function escapeHTML(value) {

        return String(value).replace(/[&<>"']/g, function(character) {

            const entities = {
                "&": "&amp;",
                "<": "&lt;",
                ">": "&gt;",
                '"': "&quot;",
                "'": "&#39;"
            };

            return entities[character];

        });

    }


  

    userForm.addEventListener("submit", function(event) {

        event.preventDefault();

        clearErrors();


        const name = document.getElementById("name").value.trim();

        const email = document.getElementById("userEmailInput").value.trim();

        const mobile = document.getElementById("mobile").value.trim();

        const role = document.getElementById("role").value;

        const status = document.getElementById("status").value;


        let valid = true;


       

        if (!name) {

            document.getElementById("nameError").textContent =
                "Name is required";

            valid = false;

        }


        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailPattern.test(email)) {

            document.getElementById("emailError").textContent =
                "Enter a valid email";

            valid = false;

        }


       

        const duplicateEmail = users.some(function(user, index) {

            return user.email.toLowerCase() === email.toLowerCase()
                && index !== editIndex;

        });


        if (duplicateEmail) {

            document.getElementById("emailError").textContent =
                "Email already exists";

            valid = false;

        }


       

        if (!/^\d{10}$/.test(mobile)) {

            document.getElementById("mobileError").textContent =
                "Enter a valid 10-digit mobile number";

            valid = false;

        }


       

        if (!role) {

            document.getElementById("roleError").textContent =
                "Please select a role";

            valid = false;

        }


     

        if (!status) {

            document.getElementById("statusError").textContent =
                "Please select a status";

            valid = false;

        }


        if (!valid) return;


   

        const user = {
            name: name,
            email: email,
            mobile: mobile,
            role: role,
            status: status
        };


     

        if (editIndex !== null) {

            users[editIndex] = user;

            showNotification("User updated successfully!");

        }


      

        else {

            users.push(user);

            showNotification("User added successfully!");

        }


        saveUsers();

        updateDashboard();

        modal.style.display = "none";

        userForm.reset();

        renderUsers();

    });


   

    function editUser(index) {

        editIndex = index;

        const user = users[index];

        document.getElementById("modalTitle").textContent = "Edit User";

        document.getElementById("name").value = user.name;

        document.getElementById("userEmailInput").value = user.email;

        document.getElementById("mobile").value = user.mobile;

        document.getElementById("role").value = user.role;

        document.getElementById("status").value = user.status;

        clearErrors();

        modal.style.display = "flex";

    }




    function deleteUser(index) {

        const confirmDelete = confirm(
            "Are you sure you want to delete this user?"
        );

        if (confirmDelete) {

            users.splice(index, 1);

            saveUsers();

            updateDashboard();

            renderUsers();

            showNotification("User deleted successfully!");

        }

    }


 

    document.getElementById("cancelModal").addEventListener("click", function() {

        modal.style.display = "none";

        userForm.reset();

        clearErrors();

    });


  
    modal.addEventListener("click", function(event) {

        if (event.target === modal) {

            modal.style.display = "none";

            userForm.reset();

            clearErrors();

        }

    });


    

    const menuItems = document.querySelectorAll(".menu-item");

    menuItems.forEach(function(item) {

        item.addEventListener("click", function() {

            menuItems.forEach(function(menu) {
                menu.classList.remove("active");
            });

            item.classList.add("active");

            const page = item.dataset.page;


            if (page === "dashboard") {

                content.innerHTML = `

                    <h2>Welcome to Dashboard!</h2>

                    <p>User Management System</p>

                    <div class="cards">

                        <div class="card">
                            <h3>Total Users</h3>
                            <h2 id="totalUsers">0</h2>
                        </div>

                        <div class="card">
                            <h3>Active Users</h3>
                            <h2 id="activeUsers">0</h2>
                        </div>

                        <div class="card">
                            <h3>Inactive Users</h3>
                            <h2 id="inactiveUsers">0</h2>
                        </div>

                        <div class="card">
                            <h3>Total Administrators</h3>
                            <h2 id="totalAdmins">0</h2>
                        </div>

                    </div>

                `;

                updateDashboard();

            }


            else if (page === "users") {

                showUserManagement();

            }

        });

    });



    document.getElementById("logout").addEventListener("click", function() {

        sessionStorage.clear();

        window.location.replace("index.html");

    });

}
