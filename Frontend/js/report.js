const form = document.getElementById("complaintForm");
const result = document.getElementById("result");

console.log("report.js loaded successfully");

form.addEventListener("submit", async (e) => {
    e.preventDefault();

    console.log("Form submitted");

    const complaintData = {
        name: document.getElementById("name").value,
        email: document.getElementById("email").value,
        category: document.getElementById("category").value,
        location: document.getElementById("location").value,
        description: document.getElementById("description").value,
        priority: document.getElementById("priority").value
    };

    result.innerHTML = "<p>Submitting complaint...</p>";

    try {
        const response = await fetch(
            "http://https://campuscare-backend-mmf6.onrender.com/api/complaints",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(complaintData)
            }
        );

        console.log("Response status:", response.status);

        const data = await response.json();

        console.log("API response:", data);

        if (data.success) {
            result.innerHTML = `
                <h2>✅ Complaint Submitted!</h2>
                <p>Your Complaint ID:</p>
                <h3>${data.complaintId}</h3>
            `;
        } else {
            result.innerHTML = `
                <p>❌ ${data.message}</p>
            `;
        }

    } catch (error) {
        console.error("Fetch Error:", error);

        result.innerHTML = `
            <h3>❌ Server connection failed</h3>
            <p>${error.message}</p>
        `;
    }
});