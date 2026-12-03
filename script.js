



const demoEmail = "admin@gmail.com";
const demoPassword = "Admin@123";




const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;

        const errorMessage = document.getElementById("errorMessage");

        if (email === demoEmail && password === demoPassword) {

            sessionStorage.setItem("loggedIn", "true");
            sessionStorage.setItem("userEmail", email);

            window.location.href = "dashboard.html";

        } else {

            errorMessage.textContent = "Invalid email or password!";

        }

    });

}




const togglePassword = document.getElementById("togglePassword");

if (togglePassword) {

    togglePassword.addEventListener("click", function() {

        const passwordInput = document.getElementById("password");

        if (passwordInput.type === "password") {

            passwordInput.type = "text";
            togglePassword.textContent = "Hide";

        } else {

            passwordInput.type = "password";
            togglePassword.textContent = "Show";

        }

    });

}




const content = document.getElementById("content");

if (content) {

    function checkLogin() {

        if (sessionStorage.getItem("loggedIn") !== "true") {

            window.location.replace("index.html");

        }

    }

    checkLogin();

   
    window.addEventListener("pageshow", checkLogin);


   
    const userEmail = sessionStorage.getItem("userEmail");

    document.getElementById("userEmail").textContent = userEmail;



    const menuItems = document.querySelectorAll(".menu-item");

    menuItems.forEach(function(item) {

        item.addEventListener("click", function() {

            const page = item.getAttribute("data-page");

            menuItems.forEach(function(menu) {
                menu.classList.remove("active");
            });

            item.classList.add("active");

            if (page === "dashboard") {

                content.innerHTML = `
                    <h1>Welcome to Dashboard!</h1>
                    <p>This is your dashboard page.</p>
                `;

            }

            else if (page === "profile") {

                content.innerHTML = `
                    <h1>Profile</h1>
                    <p>Email: ${userEmail}</p>
                    <p>Role: Administrator</p>
                `;

            }

            else if (page === "settings") {

                content.innerHTML = `
                    <h1>Settings</h1>
                    <p>Manage your account settings here.</p>
                `;

            }

        });

    });


    

    const logoutButton = document.getElementById("logout");

    logoutButton.addEventListener("click", function() {

        sessionStorage.clear();

        window.location.replace("index.html");

    });

}
