const loginForm = document.getElementById("loginForm");
const loginResult = document.getElementById("loginResult");

loginForm.addEventListener("submit", async (e) => {

    e.preventDefault();

    const email =
        document.getElementById("adminEmail").value;

    const password =
        document.getElementById("adminPassword").value;


    loginResult.innerHTML =
        "<p>🔐 Checking credentials...</p>";


    try {

        const response = await fetch(
            "http://https://campuscare-backend-mmf6.onrender.com/api/admin/login",
            {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email,
                    password
                })
            }
        );


        const data = await response.json();


        if (data.success) {

            // Save login state
            sessionStorage.setItem(
                "adminToken",
                 data.token
            );

            window.location.replace("admin.html");

        } else {

            loginResult.innerHTML = `
                <p>❌ ${data.message}</p>
            `;
        }


    } catch (error) {

        console.error(error);

        loginResult.innerHTML = `
            <p>❌ Server connection failed.</p>
        `;
    }

});