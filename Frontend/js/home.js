async function loadStats() {
    try {
        const response = await fetch(
            "http://https://campuscare-backend-mmf6.onrender.com/api/stats"
        );

        const data = await response.json();

        if (data.success) {

            document.getElementById("totalComplaints").textContent =
                data.total;

            document.getElementById("resolvedComplaints").textContent =
                data.resolved;

            const rate = data.total === 0
                ? 0
                : Math.round((data.resolved / data.total) * 100);

            document.getElementById("resolutionRate").textContent =
                rate + "%";
        }

    } catch (error) {
        console.error("Stats error:", error);
    }
}


async function loadLatestComplaint() {

    try {

        const response = await fetch(
            "http://https://campuscare-backend-mmf6.onrender.com/api/complaints/latest"
        );

        const data = await response.json();

        if (!data.success || !data.complaint) {

            document.getElementById("recentTitle").textContent =
                "No complaints yet";

            document.getElementById("recentDetails").textContent =
                "Be the first to report a campus problem.";

            document.getElementById("recentStatus").textContent =
                "● No Complaint";

            document.getElementById("recentId").textContent =
                "";

            return;
        }


        const complaint = data.complaint;


        // Complaint category
        document.getElementById("recentTitle").textContent =
            complaint.category || "Campus Issue";


        // Location + priority
        document.getElementById("recentDetails").textContent =
            `${complaint.location || "Campus"} • ${complaint.priority || "Medium"} Priority`;


        // Status
        document.getElementById("recentStatus").textContent =
            `● ${complaint.status || "Pending"}`;


        // Complaint ID
        document.getElementById("recentId").textContent =
            `Complaint #${complaint.complaintId}`;


        // Progress
        const progress =
            document.getElementById("recentProgress");


        if (complaint.status === "Resolved") {

            progress.style.width = "100%";

        } else if (complaint.status === "In Progress") {

            progress.style.width = "65%";

        } else {

            progress.style.width = "30%";
        }


    } catch (error) {

        console.error(
            "Latest complaint error:",
            error
        );

    }
}


loadStats();
loadLatestComplaint();