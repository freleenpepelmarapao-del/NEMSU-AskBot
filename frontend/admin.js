
const API_URL = "";

// =====================================
// NEMSU ASKBOT - ADMIN DASHBOARD
// =====================================

const concernsTable = document.getElementById("concernsTable");
const totalConcerns = document.getElementById("totalConcerns");
const pendingConcerns = document.getElementById("pendingConcerns");
const resolvedConcerns = document.getElementById("resolvedConcerns");
const dashboardMessage = document.getElementById("dashboardMessage");

const statusFilter = document.getElementById("statusFilter");

let allConcerns = [];


// =====================================
// LOAD CONCERNS
// =====================================

async function loadConcerns() {
    dashboardMessage.textContent = "Loading student concerns...";

    try {
        const response = await fetch(`${API_URL}/concerns`);

        if (!response.ok) {
            throw new Error("Could not load concerns.");
        }

        const data = await response.json();

        allConcerns = data.concerns || [];

        updateSummaryCards();
        displayConcerns();

        dashboardMessage.textContent =
            `Successfully loaded ${allConcerns.length} student concern(s).`;

    } catch (error) {
        console.error("Loading concerns error:", error);

        dashboardMessage.textContent =
            "Unable to load concerns. Please check if the backend server is running.";
    }
}


// =====================================
// UPDATE SUMMARY CARDS
// =====================================

function updateSummaryCards() {
    totalConcerns.textContent = allConcerns.length;

    pendingConcerns.textContent = allConcerns.filter(
        concern => concern.status === "Pending"
    ).length;

    resolvedConcerns.textContent = allConcerns.filter(
        concern => concern.status === "Resolved"
    ).length;
}


// =====================================
// DISPLAY CONCERNS
// =====================================

function displayConcerns() {
    concernsTable.innerHTML = "";

    const selectedStatus = statusFilter.value;

    const filteredConcerns = allConcerns.filter(concern => {
        return selectedStatus === "All" ||
               concern.status === selectedStatus;
    });

    if (filteredConcerns.length === 0) {
        concernsTable.innerHTML = `
            <tr>
                <td colspan="7" class="empty-message">
                    No concerns found.
                </td>
            </tr>
        `;
        return;
    }

    filteredConcerns.forEach(concern => {
        const row = document.createElement("tr");

        const statusClass =
            concern.status === "Resolved" ? "resolved" : "pending";

        row.innerHTML = `
            <td>${escapeHTML(concern.id)}</td>

            <td>
                <strong>${escapeHTML(concern.student_name)}</strong><br>
                ${escapeHTML(concern.email)}
            </td>

            <td>
                <span class="ai-label">
                    ${escapeHTML(concern.ai_category || "Not available")}
                </span>
            </td>

            <td>
                ${escapeHTML(concern.summary || "No AI summary available")}
            </td>

            <td>
                ${escapeHTML(concern.concern)}
            </td>

            <td>
                <span class="status ${statusClass}">
                    ${escapeHTML(concern.status)}
                </span>
            </td>

            <td>
                ${
                    concern.status === "Pending"
                    ? `<button class="action-button resolve-button"
                        data-action="resolve"
                        data-id="${escapeHTML(concern.id)}">
                        Resolve
                       </button>`
                    : ""
                }

                <button class="action-button delete-button"
                    data-action="delete"
                    data-id="${escapeHTML(concern.id)}">
                    Delete
                </button>
            </td>
        `;

        concernsTable.appendChild(row);
    });
}


// =====================================
// SAFELY DISPLAY CONTENT
// =====================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const replacements = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return replacements[character];
    });
}


// =====================================
// FILTER BY STATUS
// =====================================

statusFilter.addEventListener("change", displayConcerns);


// =====================================
// HANDLE RESOLVE AND DELETE
// =====================================

concernsTable.addEventListener("click", async function(event) {
    const button = event.target.closest("button[data-action]");

    if (!button) {
        return;
    }

    const concernId = button.dataset.id;
    const action = button.dataset.action;

    if (action === "resolve") {
        const confirmed = confirm(
            "Are you sure you want to mark this concern as Resolved?"
        );

        if (confirmed) {
            await updateConcernStatus(concernId);
        }
    }

    if (action === "delete") {
        const confirmed = confirm(
            "Are you sure you want to delete this concern? This cannot be undone."
        );

        if (confirmed) {
            await deleteConcern(concernId);
        }
    }
});


// =====================================
// UPDATE CONCERN STATUS
// =====================================

async function updateConcernStatus(concernId) {
    try {
        const response = await fetch(
            `${API_URL}/concerns/${encodeURIComponent(concernId)}/status`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    status: "Resolved"
                })
            }
        );

        if (!response.ok) {
            throw new Error("Unable to update concern status.");
        }

        await loadConcerns();

        dashboardMessage.textContent =
            "Concern successfully marked as Resolved.";

    } catch (error) {
        console.error("Update status error:", error);

        dashboardMessage.textContent =
            "Failed to update concern. Please try again.";
    }
}


// =====================================
// DELETE CONCERN
// =====================================

async function deleteConcern(concernId) {
    try {
        const response = await fetch(
            `${API_URL}/concerns/${encodeURIComponent(concernId)}`,
            {
                method: "DELETE"
            }
        );

        if (!response.ok) {
            throw new Error("Unable to delete concern.");
        }

        await loadConcerns();

        dashboardMessage.textContent =
            "Concern successfully deleted.";

    } catch (error) {
        console.error("Delete concern error:", error);

        dashboardMessage.textContent =
            "Failed to delete concern. Please try again.";
    }
}


// =====================================
// LOAD DATA WHEN PAGE OPENS
// =====================================

loadConcerns();
