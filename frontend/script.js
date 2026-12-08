
// =====================================
// NEMSU ASKBOT - PAGE NAVIGATION
// =====================================

const pages = document.querySelectorAll(".page-section");
const navLinks = document.querySelectorAll(".nav-link");

function showPage(pageId, updateHistory = true) {
    const selectedPage = document.getElementById(pageId);

    if (!selectedPage || !selectedPage.classList.contains("page-section")) {
        return;
    }

    pages.forEach(page => page.classList.remove("active"));

    selectedPage.classList.add("active");

    navLinks.forEach(link => {
        link.classList.remove("active");

        if (link.getAttribute("href") === `#${pageId}`) {
            link.classList.add("active");
        }
    });

    if (updateHistory) {
        history.pushState(null, "", `#${pageId}`);
    }

    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}


// =====================================
// NAVIGATION LINKS
// =====================================

const allPageLinks = document.querySelectorAll('a[href^="#"]');

allPageLinks.forEach(link => {
    link.addEventListener("click", function(event) {
        const pageId = this.getAttribute("href").substring(1);
        const targetPage = document.getElementById(pageId);

        if (targetPage && targetPage.classList.contains("page-section")) {
            event.preventDefault();
            showPage(pageId);
        }
    });
});


// =====================================
// BROWSER BACK AND FORWARD
// =====================================

window.addEventListener("popstate", function() {
    const pageId = window.location.hash.substring(1) || "home";
    showPage(pageId, false);
});

const initialPage = window.location.hash.substring(1) || "home";
showPage(initialPage, false);


// =====================================
// CONCERN SUBMISSION
// =====================================

const concernForm = document.getElementById("concernForm");
const formMessage = document.getElementById("formMessage");

if (concernForm) {
    concernForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const submitButton = concernForm.querySelector('button[type="submit"]');

        const concernData = {
            student_name: document.getElementById("student_name").value.trim(),
            email: document.getElementById("email").value.trim(),
            concern: document.getElementById("concern").value.trim()
        };

        if (!concernData.email.toLowerCase().endsWith("@gmail.com")) {
            formMessage.textContent =
                "Please enter a Gmail address ending in @gmail.com.";
            formMessage.style.color = "red";
            return;
        }

        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

        formMessage.textContent =
            "Please wait while we submit your concern.";
        formMessage.style.color = "";

        try {
            const response = await fetch("/concerns", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(concernData)
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.detail || "Unable to submit your concern."
                );
            }

            formMessage.textContent =
                "Your concern was submitted successfully! Reference number: " +
                result.concern_id;

            formMessage.style.color = "green";

            concernForm.reset();

        } catch (error) {
            console.error("Submission error:", error);

            formMessage.textContent =
                "Sorry, your concern could not be submitted. Please try again.";

            formMessage.style.color = "red";

        } finally {
            submitButton.disabled = false;
            submitButton.textContent = "Submit Concern";
        }
    });
}


// =====================================
// AI CHATBOT
// =====================================

const chatForm = document.getElementById("chatForm");
const chatQuestion = document.getElementById("chatQuestion");
const chatMessages = document.getElementById("chatMessages");
const chatSendButton = document.getElementById("chatSendButton");


function addChatMessage(message, sender) {
    const messageElement = document.createElement("div");

    messageElement.classList.add(
        sender === "user" ? "user-message" : "bot-message"
    );

    messageElement.textContent = message;

    chatMessages.appendChild(messageElement);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}


if (chatForm) {
    chatForm.addEventListener("submit", async function(event) {
        event.preventDefault();

        const question = chatQuestion.value.trim();

        if (!question) {
            return;
        }

        addChatMessage(question, "user");
        chatQuestion.value = "";

        chatSendButton.disabled = true;
        chatSendButton.textContent = "Sending...";

        const loadingMessage = document.createElement("div");
        loadingMessage.classList.add("bot-message");
        loadingMessage.textContent = "NEMSU AskBot is thinking...";

        chatMessages.appendChild(loadingMessage);
        chatMessages.scrollTop = chatMessages.scrollHeight;

        try {
            const response = await fetch("/chat", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    question: question
                })
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.detail || "Unable to get an answer."
                );
            }

            loadingMessage.remove();
            addChatMessage(result.answer, "bot");

        } catch (error) {
            console.error("Chatbot error:", error);

            loadingMessage.remove();

            addChatMessage(
                "Sorry, I cannot answer your question right now. Please try again.",
                "bot"
            );

        } finally {
            chatSendButton.disabled = false;
            chatSendButton.textContent = "Send";
            chatQuestion.focus();
        }
    });
}
