const form = document.getElementById("trackForm");
const result = document.getElementById("result");

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    const complaintId =
        document.getElementById("complaintId").value.trim();

    result.innerHTML = "<p>🔍 Searching complaint...</p>";

    try {

        const response = await fetch(
            `http://https://campuscare-backend-mmf6.onrender.com/api/complaints/${complaintId}`
        );

        const data = await response.json();

        if (data.success) {

            const complaint = data.complaint;

            result.innerHTML = `
                <div class="complaint-card">

                    <h2>Complaint Details</h2>

                    <p>
                        <strong>Complaint ID:</strong>
                        ${complaint.complaintId}
                    </p>

                    <p>
                        <strong>Name:</strong>
                        ${complaint.name}
                    </p>

                    <p>
                        <strong>Category:</strong>
                        ${complaint.category}
                    </p>

                    <p>
                        <strong>Location:</strong>
                        ${complaint.location}
                    </p>

                    <p>
                        <strong>Description:</strong>
                        ${complaint.description}
                    </p>

                    <p>
                        <strong>Priority:</strong>
                        ${complaint.priority}
                    </p>

                    <p>
                        <strong>Status:</strong>
                        🟡 ${complaint.status || "Pending"}
                    </p>

                </div>
            `;

        } else {

            result.innerHTML = `
                <p>❌ ${data.message}</p>
            `;
        }

    } catch (error) {

        console.error(error);

        result.innerHTML = `
            <p>❌ Server connection failed.</p>
        `;
    }
});