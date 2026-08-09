const complaintsContainer =
    document.getElementById("complaintsContainer");


// =================================
// LOAD ALL COMPLAINTS
// =================================

async function loadComplaints() {

    complaintsContainer.innerHTML =
        "<p>🔄 Loading complaints...</p>";

    const token =
        sessionStorage.getItem("adminToken");

    if (!token) {
        window.location.href = "admin-login.html";
        return;
    }

    try {

        const response = await fetch(
            "http://https://campuscare-backend-mmf6.onrender.com/api/complaints",
            {
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        console.log("Complaints response:", data);

        if (!response.ok) {

            if (response.status === 401 ||
                response.status === 403) {

                sessionStorage.removeItem("adminToken");

                window.location.href =
                    "admin-login.html";

                return;
            }

            throw new Error(data.message);
        }


        if (!data.success) {

            complaintsContainer.innerHTML =
                "<p>❌ Failed to load complaints.</p>";

            return;
        }


        const complaints = data.complaints;


        // Statistics

        document.getElementById("total").textContent =
            complaints.length;

        document.getElementById("pending").textContent =
            complaints.filter(
                c => (c.status || "Pending") === "Pending"
            ).length;

        document.getElementById("progress").textContent =
            complaints.filter(
                c => c.status === "In Progress"
            ).length;

        document.getElementById("resolved").textContent =
            complaints.filter(
                c => c.status === "Resolved"
            ).length;


        // No complaints

        if (complaints.length === 0) {

            complaintsContainer.innerHTML = `
                <div class="complaint-card">
                    <p>No complaints found.</p>
                </div>
            `;

            return;
        }


        // Display complaints

        complaintsContainer.innerHTML =
            complaints.map(complaint => {

                const status =
                    complaint.status || "Pending";

                return `

                    <div class="complaint-card">

                        <h3>
                            ${complaint.complaintId}
                        </h3>

                        <p>
                            <strong>Category:</strong>
                            ${complaint.category || "N/A"}
                        </p>

                        <p>
                            <strong>Location:</strong>
                            ${complaint.location || "N/A"}
                        </p>

                        <p>
                            <strong>Priority:</strong>
                            ${complaint.priority || "N/A"}
                        </p>

                        <p>
                            <strong>Description:</strong>
                            ${complaint.description || "N/A"}
                        </p>

                        <label>
                            <strong>Status:</strong>
                        </label>

                        <select
                            onchange="updateStatus(
                                '${complaint.complaintId}',
                                this.value
                            )"
                        >

                            <option
                                value="Pending"
                                ${status === "Pending" ? "selected" : ""}
                            >
                                Pending
                            </option>

                            <option
                                value="In Progress"
                                ${status === "In Progress" ? "selected" : ""}
                            >
                                In Progress
                            </option>

                            <option
                                value="Resolved"
                                ${status === "Resolved" ? "selected" : ""}
                            >
                                Resolved
                            </option>

                        </select>

                    </div>

                `;

            }).join("");


    } catch (error) {

        console.error(
            "Load complaints error:",
            error
        );

        complaintsContainer.innerHTML = `
            <div class="complaint-card">
                <p>❌ ${error.message}</p>
            </div>
        `;
    }
}


// =================================
// UPDATE STATUS
// =================================

async function updateStatus(
    complaintId,
    status
) {

    const token =
        sessionStorage.getItem("adminToken");

    if (!token) {

        window.location.href =
            "admin-login.html";

        return;
    }


    try {

        const response = await fetch(
            `http://https://campuscare-backend-mmf6.onrender.com/api/complaints/${complaintId}/status`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json",

                    "Authorization":
                        `Bearer ${token}`
                },

                body: JSON.stringify({
                    status: status
                })
            }
        );


        const data =
            await response.json();


        if (response.status === 401 ||
            response.status === 403) {

            sessionStorage.removeItem(
                "adminToken"
            );

            window.location.href =
                "admin-login.html";

            return;
        }


        if (data.success) {

            alert(
                "✅ Status updated successfully!"
            );

            loadComplaints();

        } else {

            alert(
                "❌ " +
                (data.message ||
                "Failed to update status.")
            );
        }


    } catch (error) {

        console.error(
            "Status update error:",
            error
        );

        alert(
            "❌ Server connection failed."
        );
    }
}


// =================================
// INITIAL LOAD
// =================================

loadComplaints();